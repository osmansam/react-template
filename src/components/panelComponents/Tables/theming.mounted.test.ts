// @vitest-environment jsdom
import { createElement as h, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import GenericTable from "./GenericTable";
import { PageThemeScope } from "../../../ui-theme";
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (value: string) => value }) }));
vi.mock("../../../context/General.context", () => ({ useGeneralContext: () => ({ rowsPerPage: 10, setRowsPerPage: vi.fn(), expandedRows: {}, setExpandedRows: vi.fn(), searchQuery: "", setSearchQuery: vi.fn(), sortConfigKey: null, setSortConfigKey: vi.fn(), tableColumns: {}, setTableColumns: vi.fn(), selectedRows: [], setSelectedRows: vi.fn(), isSelectionActive: false, setIsSelectionActive: vi.fn(), tabOrientation: "horizontal", setTabOrientation: vi.fn() }) }));
vi.mock("../TabPanel/UnifiedTabPanel", () => ({ useTabPanelContext: () => ({ allowOrientationToggle: false }) }));
vi.mock("@material-tailwind/react", () => ({ Tooltip: ({ children }: { children: ReactNode }) => children }));
afterEach(cleanup);
const rows = [{ _id: "a", name: "Alice" }, { _id: "b", name: "Bob" }];
const basic = { rows, columns: [{ key: "Name", isSortable: true }], rowKeys: [{ key: "name" as const }], isActionsActive: false };
it("renders independent themed semantic tables with named search, selection, sort, and pagination", () => {
  const select = vi.fn();
  const { container } = render(h(MemoryRouter, {}, h(PageThemeScope, { theme: { page: { accent: "#115e59" } } },
    h(GenericTable<(typeof rows)[number]>, { ...basic, title: "People", theme: { preset: "night" }, isSelectionEnabled: true, localIsSelectionActive: true, localSetSelectedRows: select }),
    h(GenericTable<(typeof rows)[number]>, { ...basic, title: "Directory", theme: { preset: "minimal" } }))));
  const scopes = container.querySelectorAll<HTMLElement>('[data-ui-scope="table"]');
  expect(scopes[0].style.getPropertyValue("--ui-table-surface")).toBe("#192231");
  expect(scopes[1].style.getPropertyValue("--ui-table-surface")).toBe("#ffffff");
  const people = within(scopes[0]);
  expect(people.getByRole("table", { name: "People" })).toBeTruthy();
  expect(people.getByRole("searchbox", { name: "Search" })).toBeTruthy();
  fireEvent.click(people.getByRole("checkbox", { name: "Select row 1" }));
  expect(select).toHaveBeenCalledTimes(1);
  expect(select).toHaveBeenCalledWith([rows[0]]);
  expect(people.getByRole("button", { name: "Previous page" }).hasAttribute("disabled")).toBe(true);
  fireEvent.click(people.getByRole("button", { name: "Sort ascending" }));
  expect(people.getByRole("columnheader", { name: /Name/ }).getAttribute("aria-sort")).toBe("ascending");
  expect(container.querySelector("th th")).toBeNull();
  expect(container.querySelector(".__className_a182b8")).toBeNull();
});
it("has a proper empty state and no forced blank body height", () => {
  const { container } = render(h(MemoryRouter, {}, h(GenericTable, { ...basic, rows: [], title: "Empty" })));
  expect(screen.getByRole("status").textContent).toContain("No records found");
  expect(container.querySelector(".min-h-60")).toBeNull();
  expect(screen.getByRole("table", { name: "Empty" }).querySelector("tbody td")?.getAttribute("colspan")).toBe("1");
});
it("keeps Excel and column popovers themed in portals and supports Escape/outside dismissal", () => {
  const download = vi.fn();
  const { container } = render(h(MemoryRouter, {}, h(GenericTable, { ...basic, title: "Exportable", isExcel: true, theme: { preset: "night" }, onExcelExport: download })));
  fireEvent.click(screen.getByRole("button", { name: "Excel" }));
  const dialog = screen.getByRole("dialog", { name: "Excel" });
  expect(container.contains(dialog)).toBe(false);
  expect(dialog.closest<HTMLElement>('[data-ui-scope="portal"]')?.style.getPropertyValue("--ui-table-surface")).toBe("#192231");
  fireEvent.click(within(dialog).getByRole("button", { name: "Download Excel" }));
  expect(download).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Filter Columns" }));
  const columns = screen.getByRole("dialog", { name: "Filter Columns" });
  expect(within(columns).getByRole("checkbox", { name: "Name" })).toBeTruthy();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Excel" }));
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("does not dismiss an upper filter when interacting with its owned child portal", async () => {
  const { createPortal } = await import("react-dom");
  const { ThemePortalScope } = await import("../../../ui-theme");
  function ChildPortal() { return createPortal(h(ThemePortalScope, {}, h("button", {}, "Calendar day")), document.body); }
  render(h(MemoryRouter, {}, h(GenericTable, { ...basic, title: "Filters", filters: [{ isUpperSide: true, label: "Date", node: h(ChildPortal) }] })));
  fireEvent.click(screen.getByRole("button", { name: "Filters" }));
  fireEvent.pointerDown(screen.getAllByRole("button", { name: "Calendar day" }).at(-1)!);
  expect(screen.getByRole("dialog", { name: "Filters" })).toBeTruthy();
});
it("restores focus after an Excel command and labels external sorting accurately", () => {
  const sort = vi.fn();
  render(h(MemoryRouter, {}, h(GenericTable, { ...basic, title: "Server sort", columns: [{ key: "Name", correspondingKey: "name", isSortable: true }], isExcel: true, onExcelExport: vi.fn(), outsideSortProps: { filterPanelFormElements: {}, setFilterPanelFormElements: sort } })));
  const excel = screen.getByRole("button", { name: "Excel" });
  excel.focus(); fireEvent.click(excel);
  fireEvent.click(screen.getByRole("button", { name: "Download Excel" }));
  expect(document.activeElement).toBe(excel);
  fireEvent.click(screen.getByRole("button", { name: "Sort descending" }));
  expect(sort).toHaveBeenCalledWith({ sort: "name", asc: 0 });
});
it("sorts the right data key with actions at the front and retains collapse/drag callbacks", () => {
  const drag = vi.fn();
  const nested = [{ _id: "a", name: "Alice", collapsible: { collapsibleHeader: "Detail", collapsibleColumns: [{ key: "Value" }], collapsibleRowKeys: [{ key: "value" }], collapsibleRows: [{ value: "Nested value" }] } }, { _id: "b", name: "Bob" }];
  const { container } = render(h(MemoryRouter, {}, h(GenericTable, { ...basic, rows: nested, title: "Nested", columns: [{ key: "Actions", isSortable: false }, { key: "Name", isSortable: true }], actions: [{ name: "Edit", isButton: true }], isActionsActive: true, isActionsAtFront: true, isCollapsible: true, isDraggable: true, onDragEnter: drag })));
  fireEvent.click(screen.getByRole("button", { name: "Sort ascending" }));
  expect(screen.getByRole("columnheader", { name: /Name/ }).getAttribute("aria-sort")).toBe("ascending");
  fireEvent.click(screen.getByRole("button", { name: "Expand row" }));
  expect(screen.getByText("Nested value")).toBeTruthy();
  expect(screen.getByText("Nested value").closest("table")?.closest("td")?.getAttribute("colspan")).toBe("3");
  const bodyRows = container.querySelectorAll('tr[draggable="true"]');
  const transfer = { setData: vi.fn(), getData: () => JSON.stringify(nested[0]) };
  fireEvent.dragStart(bodyRows[0], { dataTransfer: transfer });
  fireEvent.dragOver(bodyRows[1], { dataTransfer: transfer });
  fireEvent.drop(bodyRows[1], { dataTransfer: transfer });
  expect(drag).toHaveBeenCalledWith(nested[0], nested[1]);
});

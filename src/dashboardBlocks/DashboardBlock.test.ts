// @vitest-environment jsdom
import { createElement as h, type ComponentProps } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DashboardBlock from "./DashboardBlock";
import DashboardBlockView from "./DashboardBlockView";
import { DASHBOARD_VARIANTS, buildTree, formatValue, readField, rowsFrom, safeHref, toneOf, type DashboardBlockConfig, type DashboardVariant } from "./types";

const data = vi.hoisted(() => ({ page: undefined as unknown, mutateAsync: vi.fn() }));
vi.mock("../utils/dynamic", () => ({
  useGetTableSourceItems: () => data.page,
  useGetWorkflowData: () => undefined,
  useDynamicCrud: () => ({ updateMutation: { mutateAsync: data.mutateAsync } }),
}));
vi.mock("../hooks/useTenantProject", () => ({ useTenantProject: () => ({ buildPath: (path: string) => `/t/a/p/b${path}` }) }));

beforeEach(() => {
  data.page = { items: [{ _id: "1", name: "Acme", stage: "Open" }, { _id: "2", name: "Globex", stage: "Done" }] };
  data.mutateAsync.mockReset();
});
afterEach(cleanup);

const block = (props: ComponentProps<typeof DashboardBlock>) => h(DashboardBlock, props);
const view = (props: ComponentProps<typeof DashboardBlockView>) => h(DashboardBlockView, props);
const board: DashboardBlockConfig = { variant: "kanban", source: "schema", fields: { lane: "stage", title: "name" }, options: { allowMove: true } };
const binding = { kind: "schema" as const, schemaName: "deals" };
const lane = (name: string) => within(screen.getByRole("region", { name }));

describe("dashboard helpers", () => {
  it("reads nested fields, lists and links safely", () => {
    expect(readField({ owner: { name: "Dana" } }, "owner.name")).toBe("Dana");
    expect(rowsFrom({ items: [{ a: 1 }, null, 3] })).toEqual([{ a: 1 }]);
    expect(rowsFrom({ total: 3 })).toEqual([{ total: 3 }]);
    expect(["/orders", "https://a.test", "javascript:alert(1)", "//evil.test", "/\\evil.test"].map(safeHref)).toEqual(["/orders", "https://a.test", undefined, undefined, undefined]);
    expect(formatValue(4097.5, { prefix: "$" })).toBe("$4,097.50");
  });

  it("colours statuses by meaning", () => {
    expect(["Low stock", "Low", "Inactive", "Active", "Out of stock", "Paid", "Unpaid"].map((value) => toneOf(value)))
      .toEqual(["warning", "neutral", "neutral", "success", "danger", "success", "danger"]);
    expect(toneOf("Low", { Low: "danger" })).toBe("danger");
  });

  it("shows everyone once even when reporting lines form a loop", () => {
    const rows = [{ id: "1", parent: "2" }, { id: "2", parent: "1" }, { id: "3", parent: "missing" }];
    const count = (nodes: ReturnType<typeof buildTree>): number => nodes.reduce((sum, node) => sum + 1 + count(node.children), 0);
    expect(count(buildTree(rows, (row, slot) => row[slot]))).toBe(3);
  });
});

describe("DashboardBlockView", () => {
  it.each(Object.keys(DASHBOARD_VARIANTS) as DashboardVariant[])("renders %s without rows", (variant) => {
    const fields = Object.fromEntries(DASHBOARD_VARIANTS[variant].slots.map((slot) => [slot.key, slot.key]));
    const { container } = render(view({ config: { variant, source: "static", fields }, rows: [], title: "Title" }));
    expect(container.textContent).toContain(variant === "hero" ? "Title" : "No data yet");
  });

  it("gives charts a readable table and leaves gaps for missing values", () => {
    const { container } = render(view({ title: "Sales", rows: [{ x: "Jan", y: 1 }, { x: "Feb", y: null }, { x: "Mar", y: 3 }, { x: "Apr", y: 4 }], config: { variant: "chart", source: "static", fields: { x: "x" }, options: { chart: "line", series: [{ field: "y", label: "Orders" }] } } }));
    expect(screen.getByRole("table", { name: "Sales" }).textContent).toContain("Jan1Feb–Mar3Apr4");
    expect(container.querySelectorAll(".db-line")).toHaveLength(1);
  });

  it("keeps app links inside the project and drops unsafe ones", () => {
    render(view({ title: "Hi", rows: [], resolveHref: (path) => `/t/a/p/b${path}`, config: { variant: "hero", source: "static", options: { actions: [{ label: "Orders", href: "/orders" }, { label: "Bad", href: "javascript:alert(1)" }] } } }));
    expect(screen.getByRole("link", { name: "Orders" }).getAttribute("href")).toBe("/t/a/p/b/orders");
    expect(screen.queryByText("Bad")).toBeNull();
  });
});

describe("DashboardBlock", () => {
  it("moves a card at once and saves only the stage", async () => {
    data.mutateAsync.mockResolvedValue({});
    render(block({ config: board, dataBinding: binding }));
    await act(async () => { fireEvent.change(screen.getByLabelText("Move Acme to"), { target: { value: "Done" } }); });
    expect(lane("Done").getByText("Acme")).toBeTruthy();
    expect(data.mutateAsync.mock.calls).toEqual([[{ id: "1", updates: { stage: "Done" } }]]);
  });

  it("puts the card back when saving fails", async () => {
    data.mutateAsync.mockRejectedValue(new Error("no"));
    render(block({ config: board, dataBinding: binding }));
    await act(async () => { fireEvent.change(screen.getByLabelText("Move Acme to"), { target: { value: "Done" } }); });
    expect(lane("Open").getByText("Acme")).toBeTruthy();
  });

  it("shows newer saved rows after a move", async () => {
    data.mutateAsync.mockResolvedValue({});
    const page = render(block({ config: board, dataBinding: binding }));
    await act(async () => { fireEvent.change(screen.getByLabelText("Move Acme to"), { target: { value: "Done" } }); });
    data.page = { items: [{ _id: "1", name: "Acme", stage: "Archived" }] };
    page.rerender(block({ config: { ...board }, dataBinding: binding }));
    expect(lane("Archived").getByText("Acme")).toBeTruthy();
  });

  it("does not offer moving when the stage is a linked record", () => {
    data.page = { items: [{ _id: "1", name: "Acme", stage: { _id: "s1", name: "Open" } }] };
    render(block({ config: board, dataBinding: binding }));
    expect(lane("Open").getByText("Acme")).toBeTruthy();
    expect(screen.queryByLabelText("Move Acme to")).toBeNull();
  });

  it("explains missing setup and missing data", () => {
    const page = render(block({ config: board }));
    data.page = undefined;
    page.rerender(block({ config: { ...board } }));
    expect(screen.getByText("Choose a data source for this block.")).toBeTruthy();
    page.rerender(block({ config: board, dataBinding: binding, title: "Deals" }));
    expect(screen.getByText("Data is not available yet")).toBeTruthy();
  });
});

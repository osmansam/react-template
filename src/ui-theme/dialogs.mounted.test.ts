// @vitest-environment jsdom
import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TableThemeScope } from "./ThemeScope";
import ExportModal from "../components/panelComponents/Modals/ExportModal";
import ImageModal from "../components/panelComponents/Modals/ImageModal";
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (s: string) => s }) }));
afterEach(cleanup);
it("themes export dialogs inside their portal and traps/restores keyboard focus", () => {
  const close = vi.fn();
  const trigger = document.createElement("button"); document.body.appendChild(trigger); trigger.focus();
  const view = render(h(TableThemeScope, { theme: { preset: "night" } }, h(ExportModal, { isOpen: true, close, fields: [], onExport: vi.fn(), schemaName: "Accounts", currentPage: 1, totalPages: 1 })));
  const dialog = screen.getByRole("dialog", { name: "Export" });
  expect(dialog.closest<HTMLElement>('[data-ui-scope="portal"]')?.style.getPropertyValue("--ui-table-surface")).toBe("#192231");
  const first = screen.getByRole("button", { name: "Close export" });
  expect(document.activeElement).toBe(first);
  fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(close).toHaveBeenCalledOnce();
  view.unmount(); expect(document.activeElement).toBe(trigger); trigger.remove();
});
it("keeps image previews scoped and keyboard closable", () => {
  const close = vi.fn();
  render(h(TableThemeScope, { theme: { table: { accent: "#115e59" } } }, h(ImageModal, { isOpen: true, close, img: "preview.png" })));
  const button = screen.getByRole("button", { name: "Close image preview" });
  expect(document.activeElement).toBe(button);
  expect(button.closest<HTMLElement>('[data-ui-scope="portal"]')?.style.getPropertyValue("--ui-table-accent")).toBe("#115e59");
  fireEvent.keyDown(button, { key: "Escape" }); expect(close).toHaveBeenCalledOnce();
});
it("gives standalone dialogs safe local defaults without changing document styles", () => {
  render(h(ImageModal, { isOpen: true, close: vi.fn(), img: "standalone.png" }));
  const button = screen.getByRole("button", { name: "Close image preview" });
  expect(button.closest<HTMLElement>('[data-ui-scope="portal"]')?.style.getPropertyValue("--ui-table-surface")).toBe("#ffffff");
  expect(document.body.style.cssText).toBe("");
});

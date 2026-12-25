// @vitest-environment jsdom
import { createElement as h } from "react";
import { createPortal } from "react-dom";
import { afterEach, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { PageThemeScope, TableThemeScope, ThemePortalScope, UIThemeProvider, useUITheme } from "./ThemeScope";
import { H1, P1 } from "../components/panelComponents/Typography";
import { getTableConfig } from "../utils/dynamicPageTableConfig";
afterEach(cleanup);
function Probe() { return h("output", {}, useUITheme()?.theme.table.accent); }
function Portalled() { return createPortal(h(ThemePortalScope, {}, h("span", {}, "dialog")), document.body); }
it("keeps page/table tokens local and gives sibling tables independent complete variables", () => {
  const { container } = render(h(UIThemeProvider, { theme: { table: { radius: "2rem" } } },
    h(PageThemeScope, { theme: { page: { accent: "#115e59" } } },
      h(TableThemeScope, { theme: { preset: "night", table: { accent: "#aabbcc" } } }, h(Probe)),
      h(TableThemeScope, { theme: { preset: "minimal" } }, h(Probe))),
    h(PageThemeScope, {}, h(TableThemeScope, {}, h(Probe)))));
  const tables = container.querySelectorAll<HTMLElement>('[data-ui-scope="table"]');
  expect(tables[0].style.getPropertyValue("--ui-table-surface")).toBe("#192231");
  expect(tables[1].style.getPropertyValue("--ui-table-surface")).toBe("#ffffff");
  expect(tables[0].style.getPropertyValue("--ui-table-accent")).toBe("#aabbcc");
  expect(tables[1].textContent).toBe("#115e59");
  expect(tables[2].textContent).toBe("#18181b");
  expect(tables[2].style.getPropertyValue("--ui-table-radius")).toBe("2rem");
  expect(document.documentElement.getAttribute("style")).toBeNull();
  expect(document.body.getAttribute("style")).toBeNull();
});
it("resets nested page ancestry and carries the originating theme through portals", () => {
  const { container } = render(h(PageThemeScope, { theme: { preset: "night" } },
    h(PageThemeScope, {}, h(TableThemeScope, {}, h(Probe))),
    h(TableThemeScope, { theme: { table: { accent: "#abcdef" } } }, h(Portalled))));
  expect(container.querySelector("output")?.textContent).toBe("#18181b");
  const portal = document.querySelector<HTMLElement>('[data-ui-scope="portal"]');
  expect(portal?.style.getPropertyValue("--ui-table-accent")).toBe("#abcdef");
});
it("uses typography role classes with consumer overrides, without inline defaults", () => {
  const { container } = render(h(PageThemeScope, { theme: { typography: { h1: { fontSize: "3rem" } } } },
    h(H1, { className: "text-sm font-normal", children: "Title" }), h(P1, { style: { fontSize: "22px" }, children: "Body" })));
  const heading = container.querySelector("h1")!;
  expect(heading.className).toBe("ui-type-h1 text-sm font-normal");
  expect(heading.style.fontSize).toBe("");
  expect(container.querySelector("p")?.style.fontSize).toBe("22px");
});
it("reads themes from all supported config placements, even a theme-only props object", () => {
  expect(getTableConfig(undefined, { theme: { preset: "night" } })?.theme).toEqual({ preset: "night" });
  expect(getTableConfig(undefined, { table: { theme: { preset: "minimal" } } })?.theme?.preset).toBe("minimal");
  expect(getTableConfig({ theme: { preset: "compact" } }, { theme: { preset: "night" } })?.theme?.preset).toBe("compact");
});

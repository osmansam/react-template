import { describe, expect, it } from "vitest";
import { resolveUITheme } from "./resolver";
import { sanitizeUITheme } from "./validation";
import { uiThemeVariables } from "./css";
import { UI_THEME_PRESETS } from "./presets";

describe("admin theme resolution", () => {
  it("resolves defaults and every preset without sharing mutable objects", () => {
    for (const preset of Object.keys(UI_THEME_PRESETS)) {
      const theme = resolveUITheme({ table: { preset } });
      expect(theme.table.surface).toMatch(/^#/);
      expect(theme.typography.tableCell.fontSize).toBeTruthy();
    }
    const changed = resolveUITheme();
    changed.table.surface = "#123456";
    expect(resolveUITheme().table.surface).toBe("#ffffff");
  });
  it("applies defaults, preset, page, table and typography overrides deeply", () => {
    const theme = resolveUITheme({
      defaults: { table: { radius: "2rem" } },
      page: { preset: "executive", page: { accent: "#115e59" }, table: { cellPaddingX: "2rem" }, typography: { heading: { fontFamily: "Georgia, serif" } } },
      table: { preset: "compact", table: { radius: "0.25rem" }, typography: { tableCell: { fontWeight: 500 } } },
    });
    expect(theme.table.radius).toBe("0.25rem");
    expect(theme.table.cellPaddingX).toBe("2rem");
    expect(theme.table.cellPaddingY).toBe("0.375rem");
    expect(theme.table.accent).toBe("#115e59");
    expect(theme.typography.h1.fontFamily).toBe("Georgia, serif");
    expect(theme.typography.tableCell.fontWeight).toBe(500);
  });
  it("supports explicit mode, density and stable leaf fallback for invalid JSON", () => {
    expect(resolveUITheme({ table: { mode: "dark" } }).mode).toBe("dark");
    expect(resolveUITheme({ table: { preset: "night", mode: "light" } }).table.surface).toBe("#ffffff");
    const theme = resolveUITheme({ table: { preset: "not-a-preset", density: "nope", table: { surface: "url(evil)", radius: "1rem" } } });
    expect(theme.table.surface).toBe("#ffffff");
    expect(theme.table.radius).toBe("1rem");
    expect(theme.density).toBe("comfortable");
  });
  it("drops unknown keys, arrays, prototypes and unsafe CSS while preserving safe leaves", () => {
    const { value, issues } = sanitizeUITheme(JSON.parse('{"__proto__":{"polluted":true},"page":{"canvas":"#f8fafc","padding":"calc(1px + 2px)"},"typography":{"body":{"fontFamily":"url(evil)","fontSize":"100000px","fontWeight":500}},"table":{"shadow":"0 0 url(x)","surface":"#fff; color:red"}}'));
    expect(value).toEqual({ page: { canvas: "#f8fafc" }, typography: { body: { fontWeight: 500 } } });
    expect(issues.length).toBeGreaterThan(3);
    for (const input of [null, [], "night", Object.create({ preset: "night" })]) expect(sanitizeUITheme(input).value).toEqual({});
    expect({}).not.toHaveProperty("polluted");
  });
  it("serializes only known namespaced validated variables", () => {
    const vars = uiThemeVariables(resolveUITheme({ table: { table: { surface: "#123456" } } }));
    expect(vars["--ui-table-surface"]).toBe("#123456");
    expect(vars["--ui-type-table-cell-font-size"]).toBe("0.875rem");
    expect(Object.keys(vars).every(key => key.startsWith("--ui-"))).toBe(true);
  });
});

it("keeps heading and table type scales independent of body overrides", () => {
  const theme = resolveUITheme({ page: { typography: { body: { fontSize: "1.125rem", fontWeight: 500, fontFamily: "Georgia, serif" } } } });
  expect(theme.typography.p1.fontSize).toBe("1.125rem");
  expect(theme.typography.h1.fontSize).toBe("1.875rem");
  expect(theme.typography.tableHeader.fontSize).toBe("0.75rem");
  expect(theme.typography.tableCell.fontSize).toBe("0.875rem");
  expect(theme.typography.h1.fontFamily).not.toBe("Georgia, serif");
});

it("validates literal colors, lengths, numeric typography and enum boundaries", () => {
  for (const color of ["#123", "#abcd", "#AABBCC", "#aabbccdd", "rgb(12, 45, 255)", "rgba(100%, 0%, 0%, 0.5)", "hsl(360, 50%, 40%)", "hsla(120, 20%, 30%, 40%)"]) {
    expect(sanitizeUITheme({ table: { text: color } }).value.table?.text).toBe(color);
  }
  for (const color of ["red", "transparent", "var(--evil)", "#12345", "rgb(256,0,0)", "rgb(1,2,3,1)", "rgba(1,2,3)", "rgba(1,2,3,2)", "hsl(361,30%,20%)", "hsl(120,30,20)", "#fff\n;color:red", 1, "x".repeat(101)]) expect(sanitizeUITheme({ table: { text: color } }).value.table).toBeUndefined();
  const good = sanitizeUITheme({ table: { stickyHeader: false, zebra: true, sortStyle: "outlined", shadow: "none", radius: "0", scrollHeight: "60vh", filterWidth: "30vw" }, typography: { tableCell: { fontFamily: "'Source Sans 3', system-ui", fontWeight: 900, lineHeight: 3, letterSpacing: "-1px", textTransform: "capitalize", fontSize: "12px" } } });
  expect(good.issues).toEqual([]);
  for (const input of [
    { typography: { tableCell: { fontFamily: "x; color:red", fontWeight: 1000, lineHeight: Infinity, letterSpacing: "2em", fontSize: "0px" } } },
    { table: { radius: "-1px", scrollHeight: "101vh", zebra: "yes", unknown: 1 } },
    { page: [] }, { typography: [] }, { typography: { evil: {} } },
    { table: { radius: 4, cellPaddingY: "1e9px" } },
  ]) expect(sanitizeUITheme(input).issues.length).toBeGreaterThan(0);
});

function luminance(hex: string): number {
  const rgb = hex.slice(1).match(/../g)!.slice(0,3).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
function contrast(a: string, b: string) { const l = [luminance(a), luminance(b)].sort((x,y) => y-x); return (l[0]+.05)/(l[1]+.05); }
it("provides WCAG AA text contrast in every shipped preset and both modes", () => {
  for (const preset of Object.keys(UI_THEME_PRESETS)) for (const mode of ["light", "dark"]) {
    const theme = resolveUITheme({ page: { preset, mode } }), p = theme.page, t = theme.table;
    for (const [text, background] of [[p.text,p.canvas],[p.muted,p.canvas],[p.title,p.canvas],[p.accent,p.canvas],[p.accentForeground,p.accent],[t.text,t.surface],[t.muted,t.surface],[t.headerText,t.headerBackground],[t.text,t.hoverBackground],[t.text,t.zebraBackground],[t.selectedText,t.selectedBackground],[t.activeText,t.activeBackground],[t.disabledText,t.disabledBackground],[t.inputText,t.inputBackground],[t.chipText,t.chipBackground],[t.footerText,t.footerBackground],[t.accentForeground,t.accent],[t.dangerForeground,t.danger],[t.successForeground,t.success],[t.warningForeground,t.warning],[t.danger,t.surface]]) expect(contrast(text, background), `${preset}/${mode}: ${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.accent, t.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.inputBorder, t.inputBackground)).toBeGreaterThanOrEqual(3);
  }
});
it("serializes behavioral tokens locally so opposite ancestor settings cannot leak", () => {
  const vars = uiThemeVariables(resolveUITheme({ page: { preset: "executive", table: { sortStyle: "outlined" } }, table: { table: { stickyHeader: false, zebra: false, sortStyle: "subtle" } } }));
  expect(vars["--ui-table-header-position"]).toBe("static");
  expect(vars["--ui-table-alternate-background"]).toBe(vars["--ui-table-surface"]);
  expect(vars["--ui-table-sort-border"]).toBe("transparent");
});

it("validates system mode and personalization flags and keeps the configured mode setting", () => {
  expect(sanitizeUITheme({ mode: "system", allowPersonalization: true }).value).toEqual({ mode: "system", allowPersonalization: true });
  expect(sanitizeUITheme({ mode: "auto", allowPersonalization: "yes" }).issues).toHaveLength(2);
  const theme = resolveUITheme({ page: { preset: "night", mode: "system" }, systemMode: "light" });
  expect(theme.mode).toBe("light");
  expect(theme.modeSetting).toBe("system");
  expect(theme.table.surface).toBe("#ffffff");
  expect(resolveUITheme({ page: { preset: "night" } }).modeSetting).toBe("dark");
});

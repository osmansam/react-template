import type { CSSProperties } from "react";
import type { ResolvedUITheme, ThemeShadow } from "./types";
const shadows: Record<ThemeShadow, string> = { none: "none", subtle: "0 1px 3px #1020440a, 0 1px 2px #10204406", elevated: "0 12px 36px #10204426, 0 2px 6px #10204414" };
const kebab = (value: string) => value.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
/** Accepts only resolver output, never raw configuration. No style-tag injection. */
export function uiThemeVariables(theme: ResolvedUITheme): CSSProperties & Record<`--ui-${string}`, string> {
  const vars: Record<string, string> = {};
  for (const group of ["page", "table"] as const) {
    for (const [key, value] of Object.entries(theme[group])) {
      if (typeof value === "boolean") continue;
      vars[`--ui-${group}-${kebab(key)}`] = key.toLowerCase().endsWith("shadow") ? shadows[value as ThemeShadow] : String(value);
    }
  }
  for (const [role, tokens] of Object.entries(theme.typography)) {
    for (const [key, value] of Object.entries(tokens)) vars[`--ui-type-${kebab(role)}-${kebab(key)}`] = String(value);
  }
  vars["--ui-table-header-position"] = theme.table.stickyHeader ? "sticky" : "static";
  vars["--ui-table-alternate-background"] = theme.table.zebra ? theme.table.zebraBackground : theme.table.surface;
  vars["--ui-table-sort-border"] = theme.table.sortStyle === "outlined" ? theme.table.inputBorder : "transparent";
  return vars;
}

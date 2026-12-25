import { DEFAULT_UI_THEME } from "./defaults";
import { UI_THEME_PRESETS } from "./presets";
import { TYPE_ROLES, type ThemeValidationIssue, type UIThemeConfig } from "./types";
export function isThemeRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
}
/** Deliberately a literal subset. No var(), url(), calc(), escapes or CSS statements. */
export function isSafeThemeColor(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 100) return false;
  const color = value.trim();
  if (/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)) return true;
  const match = /^(rgb|rgba|hsl|hsla)\(\s*([\d.]+%?)\s*,\s*([\d.]+%?)\s*,\s*([\d.]+%?)(?:\s*,\s*([\d.]+%?))?\s*\)$/i.exec(color);
  if (!match) return false;
  const values = match.slice(2).filter(v => v !== undefined);
  if (values.length !== (match[1].toLowerCase().endsWith("a") ? 4 : 3)) return false;
  return values.every((v, i) => {
    const n = Number(v.replace("%", ""));
    if (!Number.isFinite(n) || n < 0) return false;
    if (i === 3) return n <= (v.endsWith("%") ? 100 : 1);
    if (match[1].toLowerCase().startsWith("hsl")) return i === 0 ? !v.endsWith("%") && n <= 360 : v.endsWith("%") && n <= 100;
    return n <= (v.endsWith("%") ? 100 : 255);
  });
}
function isLength(value: unknown, kind: "size" | "space" | "tracking" = "space"): boolean {
  if (typeof value !== "string") return false;
  if (value === "0" && kind !== "size") return true;
  const match = /^(-?\d+(?:\.\d+)?)(px|rem|em|%|vh|vw)$/.exec(value);
  if (!match) return false;
  const n = Number(match[1]);
  const unit = match[2];
  if (kind === "tracking") return ["em", "px"].includes(unit) && Math.abs(n) <= (unit === "em" ? 1 : 10);
  if (n < 0 || (kind === "size" && n === 0)) return false;
  return n <= (unit === "px" ? (kind === "size" ? 128 : 4096) : ["%", "vh", "vw"].includes(unit) ? 100 : kind === "size" ? 8 : 256);
}
function isFont(value: unknown): boolean {
  return typeof value === "string" && value.length <= 250 && value.split(",").every(part => /^(?:[a-zA-Z_-][a-zA-Z\d _-]*|"[a-zA-Z\d _-]+"|'[a-zA-Z\d _-]+')$/.test(part.trim()));
}
const enums: Record<string, readonly unknown[]> = { preset: Object.keys(UI_THEME_PRESETS), mode: ["light", "dark", "system"], density: ["compact", "comfortable", "spacious"], shadow: ["none", "subtle", "elevated"], popoverShadow: ["none", "subtle", "elevated"], sortStyle: ["subtle", "outlined"], textTransform: ["none", "uppercase", "lowercase", "capitalize"] };
function validLeaf(key: string, value: unknown, fallback: unknown): boolean {
  if (enums[key]) return enums[key].includes(value);
  if (typeof fallback === "boolean") return typeof value === "boolean";
  if (key === "fontFamily") return isFont(value);
  if (key === "fontWeight") return typeof value === "number" && Number.isInteger(value) && value >= 100 && value <= 900;
  if (key === "lineHeight") return typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 3;
  if (key === "letterSpacing") return isLength(value, "tracking");
  if (key === "fontSize") return isLength(value, "size");
  if (typeof fallback === "string" && fallback.startsWith("#")) return isSafeThemeColor(value);
  return isLength(value);
}
export function sanitizeUITheme(input: unknown): { value: UIThemeConfig; issues: ThemeValidationIssue[] } {
  const issues: ThemeValidationIssue[] = [];
  const reject = (path: string) => issues.push({ path, message: "Unknown or invalid theme value; inherited value retained" });
  if (input === undefined) return { value: {}, issues };
  if (!isThemeRecord(input)) { reject("$"); return { value: {}, issues }; }
  const output: Record<string, unknown> = {};
  const parseTokens = (source: unknown, schema: Record<string, unknown>, path: string) => {
    const tokens: Record<string, unknown> = {};
    if (!isThemeRecord(source)) { reject(path); return tokens; }
    for (const [key, value] of Object.entries(source)) {
      if (Object.hasOwn(schema, key) && validLeaf(key, value, schema[key])) tokens[key] = typeof value === "string" ? value.trim() : value;
      else reject(`${path}.${key}`);
    }
    return tokens;
  };
  for (const [key, value] of Object.entries(input)) {
    if (["preset", "mode", "density"].includes(key)) {
      if (enums[key].includes(value)) output[key] = value; else reject(`$.${key}`);
    } else if (key === "allowPersonalization") {
      if (typeof value === "boolean") output[key] = value; else reject(`$.${key}`);
    } else if (key === "page" || key === "table") {
      const tokens = parseTokens(value, { ...DEFAULT_UI_THEME[key] }, `$.${key}`);
      if (Object.keys(tokens).length) output[key] = tokens;
    } else if (key === "typography" && isThemeRecord(value)) {
      const roles: Record<string, unknown> = {};
      for (const [role, style] of Object.entries(value)) {
        if (!TYPE_ROLES.includes(role as never)) { reject(`$.typography.${role}`); continue; }
        const tokens = parseTokens(style, { ...DEFAULT_UI_THEME.typography.body }, `$.typography.${role}`);
        if (Object.keys(tokens).length) roles[role] = tokens;
      }
      if (Object.keys(roles).length) output.typography = roles;
    } else reject(`$.${key}`);
  }
  return { value: output as UIThemeConfig, issues };
}

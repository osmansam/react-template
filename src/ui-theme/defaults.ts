import type { ResolvedUITheme, TypeStyle, TypographyTokens } from "./types";
import { TYPE_ROLES } from "./types";
const sans = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const body: TypeStyle = { fontFamily: sans, fontSize: "0.9375rem", fontWeight: 400, lineHeight: 1.5, letterSpacing: "-0.01em", textTransform: "none" };
const typography = Object.fromEntries(TYPE_ROLES.map(role => [role, { ...body }])) as TypographyTokens;
for (const [role, size] of Object.entries({ h1: "1.875rem", h2: "1.5rem", h3: "1.3125rem", h4: "1.125rem", h5: "1rem", h6: "0.875rem" })) {
  Object.assign(typography[role as keyof TypographyTokens], { fontSize: size, fontWeight: 600, lineHeight: 1.35, letterSpacing: "-0.02em" });
}
Object.assign(typography.heading, { fontWeight: 600, lineHeight: 1.35, letterSpacing: "-0.02em" });
for (const role of ["tableCell", "p2", "subtitle2"] as const) typography[role].fontSize = "0.875rem";
Object.assign(typography.tableHeader, { fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" });
for (const role of ["caption", "overline"] as const) typography[role].fontSize = "0.75rem";
typography.overline.textTransform = "uppercase";
typography.overline.letterSpacing = "0.08em";
typography.mono.fontFamily = '"SFMono-Regular", Consolas, "Liberation Mono", monospace';
export const DEFAULT_UI_THEME: ResolvedUITheme = {
  preset: "modern", mode: "light", modeSetting: "light", density: "comfortable", typography,
  page: {
    canvas: "#ffffff", surface: "#ffffff", text: "#111827", muted: "#596477", title: "#111827",
    accent: "#18181b", accentForeground: "#ffffff", border: "#e5e7eb", borderWidth: "1px", radius: "0.75rem", shadow: "subtle",
    padding: "1.5rem", sectionGap: "1.5rem", maxWidth: "100%", headerBackground: "#ffffff", headerPadding: "1rem",
  },
  table: {
    surface: "#ffffff", text: "#111827", muted: "#596477", border: "#e5e7eb", borderWidth: "1px", radius: "0.75rem", shadow: "subtle",
    danger: "#b91c1c", dangerForeground: "#ffffff", success: "#166534", successForeground: "#ffffff", warning: "#854d0e", warningForeground: "#ffffff",
    accent: "#18181b", accentForeground: "#ffffff", headerBackground: "#f9fafb", headerText: "#4b5563", headerBorder: "#f3f4f6", stickyHeader: true, sortStyle: "subtle",
    cellPaddingX: "1rem", cellPaddingY: "0.875rem", headerPaddingY: "0.75rem", rowBorder: "#f3f4f6", hoverBackground: "#f9fafb", zebraBackground: "#f9fafb", zebra: false,
    selectedBackground: "#eef2ff", selectedText: "#1e3a8a", activeBackground: "#eef2ff", activeText: "#1e3a8a", disabledBackground: "#f3f4f6", disabledText: "#596477", nestedBackground: "#f9fafb",
    toolbarBackground: "#ffffff", toolbarPadding: "1.25rem", toolbarGap: "0.75rem", inputBackground: "#ffffff", inputText: "#111827", inputBorder: "#8b95a5", inputRadius: "0.5rem",
    controlHeight: "2.25rem", controlPadding: "0.625rem", iconSize: "1rem", controlGap: "0.5rem", searchWidth: "18rem", chipBackground: "#f3f4f6", chipText: "#374151",
    popoverBackground: "#ffffff", popoverWidth: "18rem", popoverShadow: "elevated", footerBackground: "#ffffff", footerText: "#596477", footerPadding: "0.875rem", emptyPadding: "3rem",
    scrollHeight: "70vh", scrollbarThumb: "#cbd5e1", scrollbarTrack: "#f8fafc", scrollbarSize: "0.5rem", imageSize: "3rem", filterWidth: "20rem", focusWidth: "2px", focusOffset: "2px", backdrop: "#11182780",
  },
};
export const DENSITY_TOKENS = {
  compact: { cellPaddingY: "0.375rem", headerPaddingY: "0.5rem", controlHeight: "2rem", toolbarPadding: "0.75rem" },
  comfortable: { cellPaddingY: "0.8125rem", headerPaddingY: "0.75rem", controlHeight: "2.25rem", toolbarPadding: "1rem" },
  spacious: { cellPaddingY: "1.125rem", headerPaddingY: "1rem", controlHeight: "2.75rem", toolbarPadding: "1.25rem" },
};

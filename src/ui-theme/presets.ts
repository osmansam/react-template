import type { ThemePreset, UIThemeConfig } from "./types";
export const DARK_THEME: UIThemeConfig = {
  page: { canvas: "#0f172a", surface: "#192231", text: "#f1f5f9", muted: "#94a3b8", title: "#f8fafc", accent: "#93c5fd", accentForeground: "#0f172a", border: "#2b3950", headerBackground: "#192231" },
  table: {
    danger: "#fda4af", dangerForeground: "#4c0519", success: "#86efac", successForeground: "#082f21", warning: "#fde68a", warningForeground: "#422006",
    surface: "#192231", text: "#f1f5f9", muted: "#94a3b8", border: "#2b3950", accent: "#93c5fd", accentForeground: "#0f172a", headerBackground: "#1f2b3f", headerText: "#cbd5e1", headerBorder: "#2b3950",
    rowBorder: "#263348", hoverBackground: "#223047", zebraBackground: "#1c283b", selectedBackground: "#263c5e", selectedText: "#f8fafc", activeBackground: "#263c5e", activeText: "#f8fafc", disabledBackground: "#1d283b", disabledText: "#94a3b8", nestedBackground: "#131c2b",
    toolbarBackground: "#192231", inputBackground: "#131c2b", inputText: "#f1f5f9", inputBorder: "#64748b", chipBackground: "#24334a", chipText: "#e2e8f0", popoverBackground: "#1f2b3f", footerBackground: "#192231", footerText: "#94a3b8", scrollbarThumb: "#475569", scrollbarTrack: "#131c2b",
  },
};
export const UI_THEME_PRESETS: Record<ThemePreset, UIThemeConfig> = {
  modern: {},
  minimal: { page: { canvas: "#ffffff", shadow: "none", radius: "0.375rem" }, table: { shadow: "none", radius: "0.375rem", headerBackground: "#ffffff", footerBackground: "#ffffff" } },
  executive: { page: { canvas: "#f5f3ef", accent: "#285548", title: "#252b28" }, table: { headerBackground: "#eeece7", headerText: "#3c4540", radius: "0.5rem", zebra: true, zebraBackground: "#faf9f6" }, typography: { heading: { fontFamily: "Georgia, Cambria, serif", letterSpacing: "-0.025em" } } },
  compact: { density: "compact", table: { radius: "0.5rem", shadow: "none", zebra: true }, typography: { tableCell: { fontSize: "0.8125rem" }, tableHeader: { fontSize: "0.8125rem" } } },
  night: { mode: "dark" },
};

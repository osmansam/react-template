/** Admin UI themes are independent from visual-builder --theme-* variables. */
export type ThemePreset = "modern" | "minimal" | "executive" | "compact" | "night";
export type ThemeMode = "light" | "dark";
/** Configured mode; "system" follows the viewer's prefers-color-scheme. */
export type ThemeModeSetting = ThemeMode | "system";
export const THEME_MODE_SETTINGS = ["light", "dark", "system"] as const;
export type TableDensity = "compact" | "comfortable" | "spacious";
export type ThemeShadow = "none" | "subtle" | "elevated";
export interface PageTokens {
  canvas: string; surface: string; text: string; muted: string; title: string;
  accent: string; accentForeground: string; border: string; radius: string;
  borderWidth: string; shadow: ThemeShadow; padding: string; sectionGap: string;
  maxWidth: string; headerBackground: string; headerPadding: string;
}
export interface TableTokens {
  surface: string; text: string; muted: string; border: string; borderWidth: string;
  radius: string; shadow: ThemeShadow; accent: string; accentForeground: string;
  danger: string; dangerForeground: string; success: string; successForeground: string; warning: string; warningForeground: string;
  headerBackground: string; headerText: string; headerBorder: string;
  stickyHeader: boolean; sortStyle: "subtle" | "outlined";
  cellPaddingX: string; cellPaddingY: string; headerPaddingY: string;
  rowBorder: string; hoverBackground: string; zebraBackground: string; zebra: boolean;
  selectedBackground: string; selectedText: string; activeBackground: string; activeText: string;
  disabledBackground: string; disabledText: string; nestedBackground: string;
  toolbarBackground: string; toolbarPadding: string; toolbarGap: string;
  inputBackground: string; inputText: string; inputBorder: string; inputRadius: string;
  controlHeight: string; controlPadding: string; iconSize: string; controlGap: string;
  searchWidth: string; chipBackground: string; chipText: string;
  popoverBackground: string; popoverWidth: string; popoverShadow: ThemeShadow;
  footerBackground: string; footerText: string; footerPadding: string;
  emptyPadding: string; scrollHeight: string; scrollbarThumb: string; scrollbarTrack: string;
  scrollbarSize: string; imageSize: string; filterWidth: string; focusWidth: string;
  focusOffset: string; backdrop: string;
}
export interface TypeStyle {
  fontFamily: string; fontSize: string; fontWeight: number; lineHeight: number;
  letterSpacing: string; textTransform: "none" | "uppercase" | "lowercase" | "capitalize";
}
export const TYPE_ROLES = ["body", "heading", "tableHeader", "tableCell", "mono", "h1", "h2", "h3", "h4", "h5", "h6", "p1", "p2", "caption", "subtitle1", "subtitle2", "overline"] as const;
export type TypeRole = typeof TYPE_ROLES[number];
export type TypographyTokens = Record<TypeRole, TypeStyle>;
export interface UIThemeConfig {
  preset?: ThemePreset; mode?: ThemeModeSetting; density?: TableDensity;
  /** Page-level: lets viewers pick a personal preset/mode (stored per tenant, project and page). */
  allowPersonalization?: boolean;
  page?: Partial<PageTokens>; table?: Partial<TableTokens>;
  typography?: Partial<Record<TypeRole, Partial<TypeStyle>>>;
}
export interface ResolvedUITheme {
  preset: ThemePreset; mode: ThemeMode; modeSetting: ThemeModeSetting; density: TableDensity;
  page: PageTokens; table: TableTokens; typography: TypographyTokens;
}
export interface ThemeValidationIssue { path: string; message: string }

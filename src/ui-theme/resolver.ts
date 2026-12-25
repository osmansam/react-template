import { DEFAULT_UI_THEME, DENSITY_TOKENS } from "./defaults";
import { DARK_THEME, UI_THEME_PRESETS } from "./presets";
import { sanitizeUITheme } from "./validation";
import { TYPE_ROLES, type ResolvedUITheme, type ThemeMode, type ThemeModeSetting, type UIThemeConfig } from "./types";
export interface ThemeLayers { defaults?: unknown; page?: unknown; table?: unknown; /** Viewer's OS preference, used when the configured mode is "system". */ systemMode?: ThemeMode }
/** Pure resolution; callers may safely pass persisted, untrusted JSON. */
export function resolveUITheme({ defaults, page, table, systemMode = "light" }: ThemeLayers = {}): ResolvedUITheme {
  const layers = [defaults, page, table].map(input => sanitizeUITheme(input).value);
  const preset = layers.reduce((name, layer) => layer.preset ?? name, DEFAULT_UI_THEME.preset);
  const selected = UI_THEME_PRESETS[preset];
  const modeSetting = layers.reduce<ThemeModeSetting>((value, layer) => layer.mode ?? value, selected.mode ?? DEFAULT_UI_THEME.mode);
  const mode: ThemeMode = modeSetting === "system" ? systemMode : modeSetting;
  const result = structuredClone(DEFAULT_UI_THEME);
  const apply = (layer: UIThemeConfig) => {
    if (layer.density) { result.density = layer.density; Object.assign(result.table, DENSITY_TOKENS[layer.density]); }
    Object.assign(result.page, layer.page);
    // Page accent sets the default for table controls, focus and links.
    if (layer.page?.accent) result.table.accent = layer.page.accent;
    if (layer.page?.accentForeground) result.table.accentForeground = layer.page.accentForeground;
    Object.assign(result.table, layer.table);
    if (layer.typography?.body) {
      Object.assign(result.typography.p1, layer.typography.body);
      // Body family carries through text variants; headings, mono and table roles
      // keep independent scales and families unless explicitly configured.
      if (layer.typography.body.fontFamily) {
        for (const role of ["p2", "caption", "subtitle1", "subtitle2", "overline"] as const) result.typography[role].fontFamily = layer.typography.body.fontFamily;
      }
    }
    if (layer.typography?.heading) {
      for (const role of ["heading", "h1", "h2", "h3", "h4", "h5", "h6"] as const) Object.assign(result.typography[role], layer.typography.heading);
    }
    for (const role of TYPE_ROLES) Object.assign(result.typography[role], layer.typography?.[role]);
  };
  apply(layers[0]);
  apply(selected);
  if (mode === "dark") apply(DARK_THEME);
  for (const layer of layers.slice(1)) apply(layer);
  result.preset = preset; result.mode = mode; result.modeSetting = modeSetting;
  return result;
}

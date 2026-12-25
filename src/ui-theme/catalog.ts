import type { TableDensity, ThemeModeSetting, ThemePreset } from "./types";

/** Human-readable choices shared by runtime switchers and editors. Keep in sync with tenantPanel. */
export const THEME_PRESET_OPTIONS: readonly { value: ThemePreset; label: string; description: string }[] = [
  { value: "modern", label: "Modern", description: "Clean white surfaces, crisp dark ink accent" },
  { value: "minimal", label: "Minimal", description: "Flat border-first surfaces, small corners" },
  { value: "executive", label: "Executive", description: "Warm stone canvas, serif headings, forest accent" },
  { value: "compact", label: "Compact", description: "High-density rows and tighter table scale" },
  { value: "night", label: "Night", description: "Deep slate surfaces, high-contrast sky accent" },
];

export const THEME_MODE_OPTIONS: readonly { value: ThemeModeSetting; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const THEME_DENSITY_OPTIONS: readonly { value: TableDensity; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "spacious", label: "Spacious" },
];

/** Literal font stacks accepted by validation (no url()/@import). */
export const THEME_FONT_OPTIONS: readonly { value: string; label: string }[] = [
  { value: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', label: "Inter / System sans" },
  { value: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif", label: "System UI" },
  { value: "\"Helvetica Neue\", Helvetica, Arial, sans-serif", label: "Helvetica" },
  { value: "Georgia, Cambria, serif", label: "Georgia (serif)" },
  { value: "\"Times New Roman\", Times, serif", label: "Times (serif)" },
  { value: "\"SFMono-Regular\", Consolas, \"Liberation Mono\", monospace", label: "Monospace" },
];

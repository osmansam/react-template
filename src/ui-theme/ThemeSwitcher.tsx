import { useId } from "react";
import { THEME_MODE_OPTIONS, THEME_PRESET_OPTIONS } from "./catalog";
import { useUITheme } from "./ThemeScope";
import type { ThemeModeSetting, ThemePreset } from "./types";

/**
 * Personal appearance picker for the nearest PageThemeScope with a preferenceKey.
 * Changes stay local to that page scope (never html/body) and persist per key.
 */
export function ThemeSwitcher({ className = "" }: { className?: string }) {
  const context = useUITheme();
  const id = useId();
  const preference = context?.preference;
  if (!context || !preference) return null;
  const update = (patch: { preset?: ThemePreset | ""; mode?: ThemeModeSetting | "" }) => {
    const next = { ...preference.value, ...patch };
    preference.set({ ...(next.preset ? { preset: next.preset } : {}), ...(next.mode ? { mode: next.mode } : {}) });
  };
  return <div className={`ui-theme-switcher ${className}`.trim()} role="group" aria-label="Page appearance">
    <label htmlFor={`${id}-preset`} className="ui-theme-switcher__label">Theme</label>
    <select id={`${id}-preset`} aria-label="Appearance preset" className="ui-theme-switcher__select" value={preference.value.preset ?? ""}
      onChange={event => update({ preset: event.target.value as ThemePreset | "" })}>
      <option value="">Page default</option>
      {THEME_PRESET_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    <select aria-label="Color mode" className="ui-theme-switcher__select" value={preference.value.mode ?? ""}
      onChange={event => update({ mode: event.target.value as ThemeModeSetting | "" })}>
      <option value="">Default mode</option>
      {THEME_MODE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </div>;
}

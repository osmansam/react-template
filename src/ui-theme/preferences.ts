import { useEffect, useState } from "react";
import { UI_THEME_PRESETS } from "./presets";
import { THEME_MODE_SETTINGS, type ThemeMode, type ThemeModeSetting, type ThemePreset } from "./types";

/** A viewer's personal appearance choice for one page scope. Only preset and mode are personalizable. */
export interface ThemePreference { preset?: ThemePreset; mode?: ThemeModeSetting }

export function sanitizeThemePreference(input: unknown): ThemePreference {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return {};
  const source = input as Record<string, unknown>;
  const result: ThemePreference = {};
  if (typeof source.preset === "string" && Object.hasOwn(UI_THEME_PRESETS, source.preset)) result.preset = source.preset as ThemePreset;
  if (THEME_MODE_SETTINGS.includes(source.mode as ThemeModeSetting)) result.mode = source.mode as ThemeModeSetting;
  return result;
}

/** Storage may be unavailable (privacy mode, sandboxed iframes); failures fall back to in-memory state. */
export function readThemePreference(key: string | undefined): ThemePreference {
  if (!key) return {};
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? sanitizeThemePreference(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export function writeThemePreference(key: string | undefined, preference: ThemePreference): void {
  if (!key) return;
  try {
    if (preference.preset || preference.mode) globalThis.localStorage?.setItem(key, JSON.stringify(preference));
    else globalThis.localStorage?.removeItem(key);
  } catch {
    // Blocked storage: the choice still applies for this session.
  }
}

/** Builds a storage key that isolates preferences per tenant, project and page. */
export function themePreferenceKey(parts: { tenant?: string | null; project?: string | null; page?: string | null }): string | undefined {
  if (!parts.page) return undefined;
  return `ui-theme:tenant:${parts.tenant ?? "-"}:project:${parts.project ?? "-"}:page:${parts.page}`;
}

const DARK_QUERY = "(prefers-color-scheme: dark)";
function currentSystemMode(): ThemeMode {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** Tracks prefers-color-scheme without touching html/body. Only subscribes when needed. */
export function useSystemMode(enabled = true): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>(currentSystemMode);
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(DARK_QUERY);
    setMode(query.matches ? "dark" : "light");
    const listener = (event: { matches: boolean }) => setMode(event.matches ? "dark" : "light");
    query.addEventListener?.("change", listener);
    return () => query.removeEventListener?.("change", listener);
  }, [enabled]);
  return mode;
}

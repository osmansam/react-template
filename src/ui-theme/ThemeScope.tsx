/* eslint-disable react-refresh/only-export-components -- colocated theme scopes and context hook */
import { createContext, useCallback, useContext, useEffect, useMemo, useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { uiThemeVariables } from "./css";
import { readThemePreference, useSystemMode, writeThemePreference, type ThemePreference } from "./preferences";
import { resolveUITheme, type ThemeLayers } from "./resolver";
import { isThemeRecord } from "./validation";
import type { ResolvedUITheme, ThemeMode, UIThemeConfig } from "./types";
interface PreferenceControl { key: string; value: ThemePreference; set: (next: ThemePreference) => void }
interface ThemeContext {
  ownerId?: string; defaults?: UIThemeConfig; page?: UIThemeConfig; table?: UIThemeConfig; theme: ResolvedUITheme;
  systemMode?: ThemeMode; preference?: PreferenceControl;
}
const Context = createContext<ThemeContext | null>(null);
export const useUITheme = () => useContext(Context);
interface ScopeProps extends HTMLAttributes<HTMLDivElement> {
  theme?: UIThemeConfig; children?: ReactNode;
  /** Page scopes only: enables a personal preset/mode stored under this key (e.g. tenant/project/page). */
  preferenceKey?: string;
}
const usesSystem = (...layers: unknown[]) => layers.some(layer => isThemeRecord(layer) && layer.mode === "system");
export function UIThemeProvider({ theme, children }: { theme?: UIThemeConfig; children?: ReactNode }) {
  const systemMode = useSystemMode(usesSystem(theme));
  const value = useMemo(() => ({ defaults: theme, systemMode, theme: resolveUITheme({ defaults: theme, systemMode }) }), [theme, systemMode]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
function usePreference(key: string | undefined) {
  const [state, setState] = useState(() => ({ key, value: readThemePreference(key) }));
  // Re-read when the scope key changes (navigating to another tenant/project/page).
  const value = state.key === key ? state.value : readThemePreference(key);
  useEffect(() => { if (state.key !== key) setState({ key, value }); }, [key, state.key, value]);
  const set = useCallback((next: ThemePreference) => { writeThemePreference(key, next); setState({ key, value: next }); }, [key]);
  return useMemo<PreferenceControl | undefined>(() => (key ? { key, value, set } : undefined), [key, value, set]);
}
function Scope({ kind, theme, preferenceKey, className = "", style, children, ...props }: ScopeProps & { kind: "page" | "table" }) {
  const parent = useUITheme();
  const ownerId = useId();
  const defaults = parent?.defaults;
  const preference = usePreference(kind === "page" ? preferenceKey : undefined);
  const page = useMemo(() => {
    if (kind !== "page") return parent?.page;
    if (!preference || (!preference.value.preset && !preference.value.mode)) return theme;
    // Personal choices replace the configured preset/mode; explicit token overrides remain.
    return { ...(isThemeRecord(theme) ? theme : {}), ...preference.value } as UIThemeConfig;
  }, [kind, parent?.page, preference, theme]);
  const table = kind === "table" ? theme ?? parent?.table : undefined;
  const systemMode = useSystemMode(usesSystem(defaults, page, table));
  const value = useMemo<ThemeContext>(() => ({
    defaults, page, table, ownerId, systemMode,
    preference: kind === "page" ? preference : parent?.preference,
    theme: resolveUITheme({ defaults, page, table, systemMode } satisfies ThemeLayers),
  }), [defaults, page, table, ownerId, systemMode, kind, preference, parent?.preference]);
  return <Context.Provider value={value}>
    <div {...props} data-ui-owner={ownerId} data-ui-scope={kind} data-ui-mode={value.theme.mode} data-ui-mode-setting={value.theme.modeSetting} data-ui-preset={value.theme.preset}
      data-ui-density={value.theme.density} data-ui-zebra={value.theme.table.zebra} data-ui-sticky={value.theme.table.stickyHeader} data-ui-sort={value.theme.table.sortStyle}
      className={`${kind === "page" ? "ui-page-scope" : "ui-table-scope"} ${className}`.trim()} style={{ ...uiThemeVariables(value.theme), ...style }}>{children}</div>
  </Context.Provider>;
}
export function PageThemeScope(props: ScopeProps) { return <Scope {...props} kind="page" />; }
export function TableThemeScope(props: ScopeProps) { return <Scope {...props} kind="table" />; }
/** Place inside a createPortal target: context crosses portals, CSS inheritance does not. */
export function ThemePortalScope({ children, className = "", style }: { children?: ReactNode; className?: string; style?: CSSProperties }) {
  const parent = useUITheme();
  const fallbackOwner = useId();
  const active = useMemo<ThemeContext>(() => parent ?? { ownerId: fallbackOwner, theme: resolveUITheme() }, [parent, fallbackOwner]);
  return <Context.Provider value={active}><div data-ui-owner={active.ownerId} data-ui-scope="portal" data-ui-mode={active.theme.mode} className={`ui-portal-scope ${className}`} style={{ ...uiThemeVariables(active.theme), ...style }}>{children}</div></Context.Provider>;
}

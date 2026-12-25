// @vitest-environment jsdom
import { createElement as h } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PageThemeScope, TableThemeScope } from "./ThemeScope";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { resolveUITheme } from "./resolver";
let systemListener: ((event: { matches: boolean }) => void) | undefined;
beforeEach(() => {
 localStorage.clear();
 vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true, addEventListener: (_: string, listener: typeof systemListener) => { systemListener = listener; }, removeEventListener: vi.fn() })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it("resolves system mode without losing the configured mode", () => {
 expect(resolveUITheme({ page: { mode: "system" }, systemMode: "dark" }).mode).toBe("dark");
 expect(resolveUITheme({ page: { mode: "system" }, systemMode: "light" }).mode).toBe("light");
});
it("switches and persists page appearance, leaves independent table settings and document untouched", () => {
 const view = render(h(PageThemeScope, { preferenceKey: "tenant:a:project:a:page:one", theme: { preset: "modern" } }, h(ThemeSwitcher), h(TableThemeScope, { theme: { mode: "light" } }, "Independent")));
 fireEvent.change(screen.getByRole("combobox", { name: "Color mode" }), { target: { value: "system" } });
 expect(view.container.firstElementChild?.getAttribute("data-ui-mode")).toBe("dark");
 act(() => systemListener?.({ matches: false }));
 expect(view.container.firstElementChild?.getAttribute("data-ui-mode")).toBe("light");
 fireEvent.change(screen.getByRole("combobox", { name: "Appearance preset" }), { target: { value: "executive" } });
 expect(view.container.firstElementChild?.getAttribute("data-ui-preset")).toBe("executive");
 expect(view.container.querySelector('[data-ui-scope="table"]')?.getAttribute("data-ui-mode")).toBe("light");
 view.unmount();
 const restored = render(h(PageThemeScope, { preferenceKey: "tenant:a:project:a:page:one" }, h(ThemeSwitcher)));
 expect(restored.container.firstElementChild?.getAttribute("data-ui-preset")).toBe("executive");
 restored.rerender(h(PageThemeScope, { preferenceKey: "tenant:b:project:b:page:one" }, h(ThemeSwitcher)));
 expect(restored.container.firstElementChild?.getAttribute("data-ui-preset")).toBe("modern");
 expect(document.documentElement.getAttribute("data-theme")).toBeNull();
 expect(document.body.style.cssText).toBe("");
});
it("ignores invalid persisted preferences and works when storage is blocked", () => {
 localStorage.setItem("invalid", '{"preset":"evil","mode":"url(x)"}');
 const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Blocked"); });
 const { container } = render(h(PageThemeScope, { preferenceKey: "invalid" }, h(ThemeSwitcher)));
 expect(container.firstElementChild?.getAttribute("data-ui-preset")).toBe("modern");
 fireEvent.change(screen.getByRole("combobox", { name: "Color mode" }), { target: { value: "dark" } });
 expect(container.firstElementChild?.getAttribute("data-ui-mode")).toBe("dark");
 blocked.mockRestore();
});

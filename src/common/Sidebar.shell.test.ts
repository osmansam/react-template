// @vitest-environment jsdom
import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "./Sidebar";

const mocks = vi.hoisted(() => {
  const Icon = () => null;
  const routes = [
    {
      name: "Sales",
      isOnSidebar: true,
      children: [
        {
          name: "Orders",
          path: "/orders",
          isOnSidebar: true,
          tabs: [{ label: "All" }, { label: "Open" }],
        },
        { name: "Invoices", path: "/invoices", isOnSidebar: true },
      ],
    },
    { name: "Audit Logs", path: "/audit-logs", isOnSidebar: true },
  ];
  return {
    routes,
    general: {
      isSidebarOpen: true,
      setIsSidebarOpen: vi.fn(),
      isHoverExpanded: false,
      setIsHoverExpanded: vi.fn(),
      resetGeneralContext: vi.fn(),
    },
    navigation: {
      routes,
      currentRoute: "/orders",
      openGroups: { Sales: true, "Sales-Orders": true } as Record<string, boolean>,
      setOpenGroups: vi.fn(),
      toggleGroup: vi.fn(),
      getActiveTab: () => "open",
      getAllowedTabs: (item: { tabs?: { label: string }[] }) => item.tabs ?? [],
      getFilteredChildren: (item: { children?: { isOnSidebar: boolean }[] }) =>
        item.children?.filter((child) => child.isOnSidebar),
      handleRouteNavigation: vi.fn(),
      menuOptions: [],
      handleMenuSelect: vi.fn(),
      searchValue: "",
      setSearchValue: vi.fn(),
      handleLogoutClick: vi.fn(),
    },
    Icon,
  };
});

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (value: string) => value }),
}));
vi.mock("../context/General.context", () => ({
  useGeneralContext: () => mocks.general,
}));
vi.mock("../context/useBranding", () => ({
  useBranding: () => ({
    displayName: "Acme Portal",
    logoUrl: "",
    logoAlt: "Acme Portal",
    compactLogoUrl: "",
  }),
}));
vi.mock("../hooks/useSidebarNavigation", () => ({
  useSidebarNavigation: () => mocks.navigation,
}));
vi.mock("../hooks/useTenantProject", () => ({
  useTenantProject: () => ({
    buildPath: (path: string) => `/t/acme/p/portal${path}`,
    tenant: "acme",
    project: "portal",
  }),
}));
vi.mock("../utils/menuIcons", () => ({
  getIconByName: () => mocks.Icon,
  getMenuIcon: () => mocks.Icon,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.general.isSidebarOpen = true;
  mocks.general.isHoverExpanded = false;
});

describe("runtime sidebar", () => {
  it("exposes navigation landmarks, active route state and workspace identity", () => {
    render(h(MemoryRouter, {}, h(Sidebar)));

    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeTruthy();
    expect(screen.getByText("acme / portal")).toBeTruthy();

    const orders = screen.getByRole("button", { name: "Orders" });
    expect(orders.getAttribute("aria-current")).toBe("page");
    const openTab = screen.getByRole("button", { name: "Open" });
    expect(openTab.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-current")).toBeNull();

    const group = screen.getByRole("button", { name: "Sales" });
    expect(group.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(group);
    expect(mocks.navigation.toggleGroup).toHaveBeenCalledWith("Sales");

    fireEvent.click(screen.getByRole("button", { name: "Orders" }));
    expect(mocks.navigation.handleRouteNavigation).toHaveBeenCalledWith(
      expect.objectContaining({ path: "/orders" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(mocks.navigation.handleLogoutClick).toHaveBeenCalledTimes(1);
  });

  it("collapses to an icon rail with an explicit search action", () => {
    mocks.general.isSidebarOpen = false;
    render(h(MemoryRouter, {}, h(Sidebar)));

    expect(document.querySelector(".rt-sidebar")?.className).not.toContain(
      "rt-sidebar--expanded",
    );
    expect(screen.queryByText("acme / portal")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Search menu..." }));
    expect(mocks.general.setIsSidebarOpen).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(mocks.general.setIsSidebarOpen).toHaveBeenCalledWith(true);
  });
});

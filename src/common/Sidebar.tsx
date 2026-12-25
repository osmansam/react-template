import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
} from "react-icons/fi";
import { IoIosLogOut } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import AutocompleteInput from "../components/panelComponents/FormElements/AutocompleteInput";
import { useGeneralContext } from "../context/General.context";
import {
  SidebarRouteItem,
  useSidebarNavigation,
} from "../hooks/useSidebarNavigation";
import { useTenantProject } from "../hooks/useTenantProject";
import { getIconByName, getMenuIcon } from "../utils/menuIcons";
import { getTabSlug } from "../utils/slug";
import SidebarTooltip from "./SidebarTooltip";
import { useBranding } from "../context/useBranding";
import { BrandedImage } from "../components/BrandedImage";
import { navigationLogo } from "../components/brandingSelection";

const getRouteIcon = (item: SidebarRouteItem) =>
  item.icon && /^[A-Z][a-z]+[A-Z]/.test(item.icon)
    ? getIconByName(item.icon)
    : getMenuIcon(item.icon || item.name);

export const Sidebar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    isSidebarOpen,
    setIsSidebarOpen,
    isHoverExpanded,
    setIsHoverExpanded,
    resetGeneralContext,
  } = useGeneralContext();
  const { buildPath, tenant, project } = useTenantProject();
  const previousRouteRef = useRef<string | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isExpanded = isSidebarOpen || isHoverExpanded;
  const branding = useBranding();

  const {
    routes,
    currentRoute,
    openGroups,
    setOpenGroups,
    toggleGroup,
    getActiveTab,
    getAllowedTabs,
    getFilteredChildren,
    handleRouteNavigation,
    menuOptions,
    handleMenuSelect,
    searchValue,
    setSearchValue,
    handleLogoutClick,
  } = useSidebarNavigation();

  const clearHoverTimeout = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleMouseEnter = () => {
    if (isSidebarOpen) return;

    clearHoverTimeout();
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHoverExpanded(true);
    }, 200);
  };

  const handleMouseLeave = () => {
    clearHoverTimeout();
    setIsHoverExpanded(false);
  };

  const renderTabs = (item: SidebarRouteItem) => {
    if (!isExpanded || !item.path) return null;

    const allowedTabs = getAllowedTabs(item);
    if (allowedTabs.length <= 1) return null;

    const itemPath = item.path;
    if (!itemPath) return null;

    const activeTab = getActiveTab();

    return (
      <div className="rt-sidebar__tabs">
        {allowedTabs.map((tab) => {
          const tabSlug = getTabSlug(tab.label);
          const isActive = itemPath === currentRoute && activeTab === tabSlug;

          return (
            <button
              key={`${item.path}-${tab.label}`}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => {
                resetGeneralContext();
                navigate(`${buildPath(itemPath)}?tab=${tabSlug}`);
                window.scrollTo(0, 0);
              }}
              className="rt-sidebar__tab"
            >
              {t(tab.label)}
            </button>
          );
        })}
      </div>
    );
  };

  useEffect(() => {
    if (!isExpanded) {
      setOpenGroups({});
    }
  }, [isExpanded, setOpenGroups]);

  useEffect(() => {
    if (
      !isExpanded ||
      !routes.length ||
      previousRouteRef.current === currentRoute
    ) {
      return;
    }

    previousRouteRef.current = currentRoute;

    setOpenGroups((prev) => {
      const nextOpenGroups = { ...prev };

      const markActiveGroups = (route: SidebarRouteItem, parentName = "") => {
        const children = route.children ?? [];
        const activeChild = children.find((child) => child.path === currentRoute);

        if (activeChild) {
          nextOpenGroups[route.name] = true;

          if (getAllowedTabs(activeChild).length > 1) {
            nextOpenGroups[`${route.name}-${activeChild.name}`] = true;
          }
        }

        if (route.path === currentRoute && getAllowedTabs(route).length > 1) {
          nextOpenGroups[parentName ? `${parentName}-${route.name}` : route.name] =
            true;
        }

        children.forEach((child) => markActiveGroups(child, route.name));
      };

      routes.forEach((route) => markActiveGroups(route));
      return nextOpenGroups;
    });
  }, [currentRoute, getAllowedTabs, isExpanded, routes, setOpenGroups]);

  useEffect(() => {
    const resetHoverExpansion = () => {
      clearHoverTimeout();
      setIsHoverExpanded(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetHoverExpansion();
      }
    };

    window.addEventListener("blur", resetHoverExpansion);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("blur", resetHoverExpansion);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resetHoverExpansion();
    };
  }, [clearHoverTimeout, setIsHoverExpanded]);

  if (routes.length === 0) {
    return null;
  }

  return (
    <aside
      className={`rt-sidebar ${isExpanded ? "rt-sidebar--expanded" : ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="rt-sidebar__head">
        <button
          type="button"
          onClick={() => {
            if (isHoverExpanded && !isSidebarOpen) {
              setIsHoverExpanded(false);
              return;
            }

            if (isSidebarOpen) {
              setOpenGroups({});
            }
            setIsSidebarOpen(!isSidebarOpen);
          }}
          className="rt-sidebar__collapse"
          aria-label={isExpanded ? t("Collapse sidebar") : t("Expand sidebar")}
          aria-expanded={isExpanded}
        >
          {isExpanded ? (
            <FiChevronLeft className="text-lg" aria-hidden="true" />
          ) : (
            <FiChevronRight className="text-lg" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="rt-sidebar__scroll custom-scrollbar">
        <div className="rt-sidebar__brand">
          <BrandedImage
            src={navigationLogo(branding, isExpanded)}
            alt={branding.logoAlt}
            className="h-8 w-8 shrink-0"
            fallbackSize={32}
          />
          {isExpanded && (
            <span className="rt-sidebar__brand-copy">
              <span className="rt-sidebar__brand-name">
                {branding.displayName}
              </span>
              {(tenant || project) && (
                <span className="rt-sidebar__brand-scope">
                  {[tenant, project].filter(Boolean).join(" / ")}
                </span>
              )}
            </span>
          )}
        </div>
        <div className="rt-sidebar__search">
          {isExpanded ? (
            <AutocompleteInput
              placeholder={t("Search menu...") || "Search menu..."}
              value={searchValue}
              options={menuOptions}
              onChange={(optionValue) => {
                const selectedOption = menuOptions.find(
                  (option) => option.value === optionValue,
                );

                if (selectedOption) {
                  handleMenuSelect(selectedOption);
                } else {
                  setSearchValue(optionValue);
                }
              }}
              onClear={() => setSearchValue("")}
              disabled={false}
              isOnClearActive={true}
              className="rt-sidebar__search-input"
              minCharacters={1}
              clearOnFocus={true}
            />
          ) : (
            <button
              type="button"
              className="rt-sidebar__search-trigger"
              aria-label={t("Search menu...")}
              onClick={() => setIsSidebarOpen(true)}
            >
              <span className="rt-sidebar__search-icon">
                <FiSearch className="text-sm" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>

        <nav className="rt-sidebar__nav" aria-label={t("Primary navigation")}>
            {routes.map((route) => {
              const filteredRouteChildren = getFilteredChildren(route);

              if (filteredRouteChildren && filteredRouteChildren.length > 1) {
                const IconComponent = getRouteIcon(route);
                const isGroupOpen = openGroups[route.name];

                return (
                  <div key={route.name}>
                    <SidebarTooltip content={t(route.name)}>
                      <button
                        type="button"
                        aria-expanded={Boolean(isGroupOpen)}
                        onClick={() => {
                          if (!isExpanded) {
                            setIsHoverExpanded(true);
                            setTimeout(() => toggleGroup(route.name), 100);
                          } else {
                            toggleGroup(route.name);
                          }
                        }}
                        className="rt-sidebar__item rt-sidebar__group"
                      >
                        <span className="rt-sidebar__icon">
                          <IconComponent
                            className="text-lg"
                            aria-hidden="true"
                          />
                        </span>
                        {isExpanded && <span>{t(route.name)}</span>}
                        {isExpanded && (
                          <span className="ml-auto">
                            {isGroupOpen ? (
                              <FiChevronDown
                                className="text-xs"
                                aria-hidden="true"
                              />
                            ) : (
                              <FiChevronRight
                                className="text-xs"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        )}
                      </button>
                    </SidebarTooltip>

                    {isExpanded &&
                      isGroupOpen &&
                      filteredRouteChildren.map((child) => {
                        const childHasTabs = getAllowedTabs(child).length > 1;
                        const childKey = `${route.name}-${child.name}`;
                        const isChildOpen = openGroups[childKey];

                        return (
                          <div key={child.name}>
                            <div className="rt-sidebar__row">
                              <button
                                type="button"
                                aria-current={
                                  child.path === currentRoute
                                    ? "page"
                                    : undefined
                                }
                                className="rt-sidebar__item rt-sidebar__item--child"
                                onClick={() => handleRouteNavigation(child)}
                              >
                                {t(child.name)}
                              </button>

                              {isExpanded && childHasTabs && (
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    toggleGroup(childKey);
                                  }}
                                  className="rt-sidebar__disclosure"
                                  aria-expanded={Boolean(isChildOpen)}
                                  aria-label={`Toggle ${child.name} tabs`}
                                >
                                  {isChildOpen ? (
                                    <FiChevronDown
                                      className="text-xs"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <FiChevronRight
                                      className="text-xs"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              )}
                            </div>

                            {isChildOpen && renderTabs(child)}
                          </div>
                        );
                      })}
                  </div>
                );
              }

              if (filteredRouteChildren && filteredRouteChildren.length === 1) {
                const child = filteredRouteChildren[0];
                if (!child.isOnSidebar) return null;

                const IconComponent = getRouteIcon(child);
                const childHasTabs = getAllowedTabs(child).length > 1;
                const childKey = `${route.name}-${child.name}`;
                const isChildOpen = openGroups[childKey];

                return (
                  <div key={child.name}>
                    <SidebarTooltip content={t(child.name)}>
                      <div className="rt-sidebar__row">
                        <button
                          type="button"
                          aria-current={
                            child.path === currentRoute ? "page" : undefined
                          }
                          className="rt-sidebar__item"
                          onClick={() => handleRouteNavigation(child)}
                        >
                          <span className="rt-sidebar__icon">
                            <IconComponent
                              className="text-lg"
                              aria-hidden="true"
                            />
                          </span>
                          {isExpanded && <span>{t(child.name)}</span>}
                        </button>

                        {isExpanded && childHasTabs && (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              toggleGroup(childKey);
                            }}
                            className="rt-sidebar__disclosure"
                            aria-expanded={Boolean(isChildOpen)}
                            aria-label={`Toggle ${child.name} tabs`}
                          >
                            {isChildOpen ? (
                              <FiChevronDown
                                className="text-xs"
                                aria-hidden="true"
                              />
                            ) : (
                              <FiChevronRight
                                className="text-xs"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )}
                      </div>
                    </SidebarTooltip>

                    {isChildOpen && renderTabs(child)}
                  </div>
                );
              }

              if (!route.isOnSidebar) return null;

              const IconComponent = getRouteIcon(route);
              const routeHasTabs = getAllowedTabs(route).length > 1;
              const isRouteOpen = openGroups[route.name];

              return (
                <div key={route.name}>
                  <SidebarTooltip content={t(route.name)}>
                    <div className="rt-sidebar__row">
                      <button
                        type="button"
                        aria-current={
                          route.path === currentRoute ? "page" : undefined
                        }
                        className="rt-sidebar__item"
                        onClick={() => handleRouteNavigation(route)}
                      >
                        <span className="rt-sidebar__icon">
                          <IconComponent
                            className="text-lg"
                            aria-hidden="true"
                          />
                        </span>
                        {isExpanded && <span>{t(route.name)}</span>}
                      </button>

                      {isExpanded && routeHasTabs && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleGroup(route.name);
                          }}
                          className="rt-sidebar__disclosure"
                          aria-expanded={Boolean(isRouteOpen)}
                          aria-label={`Toggle ${route.name} tabs`}
                        >
                          {isRouteOpen ? (
                            <FiChevronDown
                              className="text-xs"
                              aria-hidden="true"
                            />
                          ) : (
                            <FiChevronRight
                              className="text-xs"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )}
                    </div>
                  </SidebarTooltip>

                  {isRouteOpen && renderTabs(route)}
                </div>
              );
            })}
          </nav>

          <div className="rt-sidebar__footer">
            <SidebarTooltip content={t("Logout")}>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="rt-sidebar__logout"
              >
                <span className="rt-sidebar__icon">
                  <IoIosLogOut className="text-lg" aria-hidden="true" />
                </span>
                {isExpanded && <span>{t("Logout")}</span>}
              </button>
            </SidebarTooltip>
          </div>
      </div>
    </aside>
  );
};

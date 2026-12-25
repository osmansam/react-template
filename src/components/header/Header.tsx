import type { ReactNode } from "react";
import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useFilteredRoutes } from "../../hooks/useFilteredRoutes";
import { Logo } from "../Logo";
import { PageSelector } from "./PageSelector";
import { LanguageSelector } from "./LanguageSelector";
import { useBranding } from "../../context/useBranding";
import { BrandedImage } from "../BrandedImage";

interface HeaderProps {
  logoSrc?: string;
  logoAlt?: string;
  appName?: string;
  pageTitle?: string;
  actions?: ReactNode;
  homeRoute?: string;
  showMobileMenu?: boolean;
  className?: string;
}

export function Header({
  logoSrc,
  logoAlt,
  appName,
  pageTitle,
  actions,
  homeRoute = "/test",
  showMobileMenu = true,
  className = "",
}: HeaderProps) {
  const routes = useFilteredRoutes();
  const branding = useBranding();
  const effectiveLogo = logoSrc ?? branding.logoUrl;
  const effectiveAlt = logoAlt ?? branding.logoAlt;
  const effectiveName = appName ?? branding.displayName;

  const handleScrollToTop = () => {
    if (location.pathname === homeRoute) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className={`sticky top-0 z-40 ${className}`}>
      <nav className="w-full bg-white border-b border-neutral-200 backdrop-blur-md bg-white/85">
        <div className="h-14 flex justify-between items-center gap-3 px-4 lg:px-6">
          <div className="flex min-w-0 flex-row gap-2.5 items-center">
            <Link
              to={homeRoute}
              onClick={handleScrollToTop}
              className="flex shrink-0 items-center"
            >
              <BrandedImage
                src={effectiveLogo}
                alt={effectiveAlt}
                className="h-8 w-8 rounded-md object-contain"
                fallback={<Logo size={32} label={effectiveAlt} />}
              />
            </Link>
            <Link
              to={homeRoute}
              className="hidden sm:block group shrink-0"
              onClick={handleScrollToTop}
            >
              <span className="text-sm font-semibold tracking-tight opacity-85 group-hover:opacity-100 transition-opacity">
                {effectiveName}
              </span>
            </Link>
            {pageTitle && (
              <div className="hidden sm:flex min-w-0 items-center gap-2">
                <FiChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45" aria-hidden="true" />
                <span className="truncate text-sm font-semibold tracking-tight">
                  {pageTitle}
                </span>
              </div>
            )}
          </div>
          <div className="w-auto h-full flex shrink-0 items-center justify-end gap-x-2.5">
            {actions}
            <LanguageSelector />
            {showMobileMenu && (
              <div className="lg:hidden">
                <PageSelector routes={routes} />
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}

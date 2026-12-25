import {
  lazy,
  Suspense,
  useMemo,
  useEffect,
  type ComponentType,
} from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDynamicPages } from "../hooks/useDynamicPages";
import { allRoutes, PublicRoutes } from "./constants";
import { RouteLoadingFallback } from "./RouteLoadingFallback";
import { FiAlertCircle, FiCompass } from "react-icons/fi";
import { PageState, Spinner } from "../common/PageState";
import { useTenantProject } from "../hooks/useTenantProject";
import { getPreferredLandingPath } from "./landingRoute";
import { PrivateRoutes } from "./PrivateRoutes";
import {
  getDynamicPagesAuthFailureRedirect,
  shouldLoadDynamicPages,
} from "./dynamicPagesLoading";
import {
  getProjectSessionItem,
  clearProjectSession,
} from "../utils/projectSessionStorage";

const GoogleCallback = lazy(() => import("../pages/GoogleCallback"));
const Login = lazy(() => import("../pages/Login"));

const stateActionClass =
  "inline-flex h-9 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-900 shadow-xs transition-colors hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";

interface RouteConfig {
  name: string;
  path?: string;
  isOnSidebar: boolean;
  isMainPage?: boolean;
  icon?: string;
  element?: ComponentType;
  children?: RouteConfig[];
  link?: string;
  tabs?: {
    label: string;
    icon?: string;
  }[];
}

const NotFound = () => {
  const { buildPath } = useTenantProject();
  return (
    <PageState
      fullScreen
      icon={<FiCompass size={18} />}
      title="Page not found"
      description="The page you're looking for doesn't exist or may have been moved."
      action={
        <Link to={buildPath("/")} className={stateActionClass}>
          Go to home
        </Link>
      }
    />
  );
};

const RouterContainer = () => {
  const location = useLocation();
  const loadDynamicPages = shouldLoadDynamicPages(
    location.pathname,
    getProjectSessionItem("loggedIn", location.pathname) === "true",
  );
  const { dynamicRoutes, isLoading, isError, error } = useDynamicPages(loadDynamicPages);

  // Combine static routes with dynamic routes
  const combinedRoutes = useMemo(() => {
    return [...allRoutes, ...dynamicRoutes];
  }, [dynamicRoutes]);

  // Flatten routes to include children
  const flattenedRoutes = useMemo(() => {
    const routes: RouteConfig[] = [];

    const addRoute = (route: RouteConfig) => {
      if (route.path && route.element) {
        routes.push(route);
      }

      route.children?.forEach(addRoute);
    };

    combinedRoutes.forEach(addRoute);
    return routes;
  }, [combinedRoutes]);

  const landingPath = useMemo(
    () => getPreferredLandingPath(combinedRoutes),
    [combinedRoutes]
  );
  const tenantLandingPath = landingPath.replace(/^\/+/, "") || ".";

  const loginRedirect = loadDynamicPages && isError ? getDynamicPagesAuthFailureRedirect(location.pathname, error) : undefined;
  useEffect(() => {
    if (loginRedirect) clearProjectSession(location.pathname);
  }, [loginRedirect, location.pathname]);

  // Show loading screen while fetching dynamic pages to prevent 404 flash
  if (loadDynamicPages && isLoading) {
    return (
      <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-sm text-neutral-500">
        <Spinner />
        Loading pages...
      </div>
    );
  }

  if (loadDynamicPages && isError) {
    if (loginRedirect) {
      return <Navigate to={loginRedirect} state={{ from: location }} replace />;
    }
    return (
      <PageState
        fullScreen
        role="alert"
        icon={<FiAlertCircle size={18} />}
        title="Pages failed to load"
        description="Refresh the page or try again later."
        action={
          <button type="button" className={stateActionClass} onClick={() => window.location.reload()}>
            Refresh page
          </button>
        }
      />
    );
  }

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Tenant/Project scoped routes - ALL routes including login */}
        <Route path="/t/:tenant/p/:project">
          <Route path="login" element={<Login />} />
          <Route path="auth/google/callback" element={<GoogleCallback />} />

          {/* Private routes */}
          <Route element={<PrivateRoutes />}>
            <Route
              index
              element={<Navigate to={tenantLandingPath} replace />}
            />
            {flattenedRoutes.map((route) => (
              <Route
                key={route.path}
                path={
                  route.path?.startsWith("/") ? route.path.slice(1) : route.path
                }
                element={route.element && <route.element />}
              />
            ))}
            {/* Catch-all for 404 within tenant/project context */}
            <Route
              path="*"
              element={<NotFound />}
            />
          </Route>
        </Route>

        {/* Legacy routes without tenant/project (for backward compatibility) */}
        <Route path={PublicRoutes.Login} element={<Login />} />
        <Route element={<PrivateRoutes />}>
          <Route index element={<Navigate to={landingPath} replace />} />
          {flattenedRoutes.map((route) => (
            <Route
              key={`legacy-${route.path}`}
              path={route.path}
              element={route.element && <route.element />}
            />
          ))}
        </Route>
      </Routes>
    </Suspense>
  );
};

export default RouterContainer;

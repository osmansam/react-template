import { useEffect } from "react";
import { useUserContext } from "../context/User.context";
import { clearProjectSession, setProjectSessionItem } from "../utils/projectSessionStorage";
import { getDynamicPagesAuthFailureRedirect } from "./dynamicPagesLoading";
import { useQuery } from "@tanstack/react-query";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useTenantProject } from "../hooks/useTenantProject";
import { axiosClient } from "../utils/api/axiosClient";
import { PublicRoutes } from "./constants";
import { FiAlertCircle } from "react-icons/fi";
import { PageState } from "../common/PageState";

export function PrivateRoutes() {
  const location = useLocation();
  const { user, setUser, signedIn } = useUserContext();
  const { requestConfig, tenant, project, buildPath } = useTenantProject();
  const session = useQuery({
    queryKey: ["auth", "session", tenant, project],
    queryFn: async ({ signal }) => (await axiosClient.get("/auth/session", { ...requestConfig, signal })).data,
    retry: false,
    staleTime: 30_000,
  });

  const expired = session.data?.authenticated === false || Boolean(getDynamicPagesAuthFailureRedirect(location.pathname, session.error));
  const verifiedUser = session.data?.authenticated && session.data.user;
  const verifiedId = verifiedUser?._id || verifiedUser?.id;
  useEffect(() => {
    if (expired) clearProjectSession(location.pathname);
    else if (verifiedId) {
      if (user?._id !== verifiedId) setUser(verifiedUser);
      if (!signedIn) setProjectSessionItem("loggedIn", "true", location.pathname);
    }
  }, [expired, location.pathname, verifiedId, verifiedUser, user?._id, setUser, signedIn]);

  // Show loading/blank during initial check to prevent 404 flash
  if (session.isPending || (verifiedId && user?._id !== verifiedId && !expired)) {
    return <div className="min-h-screen" />;
  }

  if (session.isError && !expired) {
    return (
      <PageState
        fullScreen
        role="alert"
        icon={<FiAlertCircle size={18} />}
        title="We couldn't check your session"
        description="Your session could not be checked. Please try again."
        action={
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            onClick={() => void session.refetch()}
          >
            Try again
          </button>
        }
      />
    );
  }

  // If no token, redirect to login
  if (!session.data?.authenticated) {
    const loginPath =
      tenant && project ? buildPath("/login") : PublicRoutes.Login;
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  return <Outlet />;
}

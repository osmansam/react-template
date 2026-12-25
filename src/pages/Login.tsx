import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FcGoogle } from "react-icons/fc";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { toast } from "react-toastify";
import { GenericButton } from "../components/panelComponents/FormElements/GenericButton";
import TextInput from "../components/panelComponents/FormElements/TextInput";
import { useUserContext } from "../context/User.context";
import { useTenantProject } from "../hooks/useTenantProject";
import {
  getLoginConfigFieldLabel,
  useLogin,
  useLoginConfig,
  useRegister,
} from "../utils/api/auth";
import { getApiErrorMessage } from "../utils/api/errorMessage";
import { redirectAfterGoogleLogin } from "./googleCallbackAuth";
import { setProjectSessionItem } from "../utils/projectSessionStorage";
import { useBranding } from "../context/useBranding";
import { BrandedImage } from "../components/BrandedImage";
import { Logo } from "../components/Logo";
import { loginBranding } from "../components/brandingSelection";

interface RuntimeAuthShellProps {
  branding: ReturnType<typeof loginBranding>;
  tenant: string | null;
  project: string | null;
  children: ReactNode;
}

function RuntimeAuthShell({
  branding,
  tenant,
  project,
  children,
}: RuntimeAuthShellProps) {
  const { t } = useTranslation();
  const productName = branding?.displayName || t("AutoTable Studio");

  return (
    <main className="rt-auth">
      <aside className="rt-auth__context" aria-label={t("Workspace access")}>
        <div className="rt-auth__brand">
          {branding?.logoUrl ? (
            <BrandedImage
              src={branding.logoUrl}
              alt={branding.logoAlt}
              className="h-8 max-w-40"
              fallbackSize={32}
            />
          ) : (
            <Logo size={34} />
          )}
          <strong>{productName}</strong>
        </div>

        <div className="rt-auth__intro">
          <p className="rt-auth__eyebrow">{t("Workspace access")}</p>
          <h2>{t("Sign in to continue to your workspace.")}</h2>
          {(tenant || project) && (
            <dl className="rt-auth__scope">
              {tenant && (
                <>
                  <dt>{t("Workspace")}</dt>
                  <dd>{tenant}</dd>
                </>
              )}
              {project && (
                <>
                  <dt>{t("Project")}</dt>
                  <dd>{project}</dd>
                </>
              )}
            </dl>
          )}
          <p className="rt-auth__note">
            {t(
              "Use the credentials provided for this workspace. Your session stays scoped to this tenant and project.",
            )}
          </p>
        </div>

        <p className="rt-auth__footnote">{t("AutoTable Studio")}</p>
      </aside>

      <section className="rt-auth__panel" aria-labelledby="runtime-auth-title">
        <div className="rt-auth__body">{children}</div>
      </section>
    </main>
  );
}

const Login = () => {
  const { t } = useTranslation();
  const {
    data: loginConfig,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useLoginConfig();
  const popupCleanup = useRef<() => void>();
  useEffect(() => () => popupCleanup.current?.(), []);
  const { buildPath, scope, tenant, project } = useTenantProject();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);
  const { setUser } = useUserContext();
  const effectiveBranding = loginBranding(useBranding());

  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);

  // Don't pass redirectPath - let useLogin determine the first page automatically
  const { login, isPending: loginPending } = useLogin(undefined, (error) =>
    setSubmitError(
      getApiErrorMessage(error, t("Login failed. Please try again.")),
    ),
  );
  const { register, isPending: registerPending } = useRegister(
    undefined,
    (error) =>
      setSubmitError(
        getApiErrorMessage(error, t("Registration failed. Please try again.")),
      ),
  );

  const handleInputChange = (fieldName: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPending || registerPending) return;
    setSubmitError("");
    if (isRegisterMode) {
      register({
        ...formData,
        schemaName: loginConfig?.schemaName || "",
      });
    } else {
      login(formData);
    }
  };

  const handleGoogleLogin = () => {
    // Open Google OAuth in a popup window
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    popupCleanup.current?.();
    const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");
    const prefix = scope
      ? `/${encodeURIComponent(scope.tenant)}/${encodeURIComponent(scope.project)}`
      : "";
    const googleLoginUrl = `${baseUrl}${prefix}/auth/google/login`;

    const popup = window.open(
      googleLoginUrl,
      "Google Login",
      `width=${width},height=${height},left=${left},top=${top}`,
    );

    if (!popup) {
      setSubmitError(
        t("Unable to open the Google sign-in window. Allow pop-ups and try again."),
      );
      return;
    }

    // Listen for messages from the popup
    const handleMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (event.origin !== window.location.origin || event.source !== popup) return;

      if (event.data?.type === "GOOGLE_AUTH_SUCCESS") {
        const { user } = event.data;
        popupCleanup.current?.();
        setProjectSessionItem("loggedIn", "true", buildPath("/"));
        setUser(user);
        toast.success(t("Logged in successfully"));
        redirectAfterGoogleLogin(buildPath);
        popup.close();
      } else if (event.data?.type === "GOOGLE_AUTH_ERROR") {
        toast.error(t("Google login failed"));
        setSubmitError(t("Google login failed"));
        if (popup) popup.close();
      }
    };

    window.addEventListener("message", handleMessage);

    // Clean up listener when component unmounts or popup closes
    const checkPopupClosed = setInterval(() => {
      if (popup?.closed) {
        window.removeEventListener("message", handleMessage);
        clearInterval(checkPopupClosed);
      }
    }, 500);
    popupCleanup.current = () => {
      window.removeEventListener("message", handleMessage);
      clearInterval(checkPopupClosed);
    };
  };

  const toggleRegisterMode = () => {
    setSubmitError("");
    setIsRegisterMode((previous) => !previous);
    setFormData({});
  };

  if (isError && !loginConfig) {
    return (
      <RuntimeAuthShell
        branding={effectiveBranding}
        tenant={tenant}
        project={project}
      >
        <p className="rt-auth__eyebrow">{t("Workspace access")}</p>
        <div className="rt-auth__state" role="alert">
          <span className="rt-auth__state-icon" aria-hidden="true">
            <FiAlertCircle size={18} />
          </span>
          <h1 id="runtime-auth-title">
            {t("Sign-in is temporarily unavailable")}
          </h1>
          <p>
            {t(
              "No sign-in configuration could be loaded for this workspace. Try again, or contact your workspace administrator.",
            )}
          </p>
          <GenericButton
            type="button"
            variant="primary"
            isLoading={isFetching}
            onClick={() => void refetch()}
            iconLeft={<FiRefreshCw aria-hidden="true" />}
          >
            {t("Try again")}
          </GenericButton>
        </div>
      </RuntimeAuthShell>
    );
  }

  if (isLoading || !loginConfig) {
    return (
      <RuntimeAuthShell
        branding={effectiveBranding}
        tenant={tenant}
        project={project}
      >
        <p className="rt-auth__eyebrow">{t("Workspace access")}</p>
        <h1 id="runtime-auth-title">{t("Preparing sign in")}</h1>
        <div className="rt-auth__state" role="status" aria-live="polite">
          <span className="rt-auth__spinner" aria-hidden="true" />
          <p>{t("Loading sign-in options…")}</p>
        </div>
      </RuntimeAuthShell>
    );
  }

  const fieldsToShow = isRegisterMode
    ? loginConfig.registerFields
    : loginConfig.loginFields;

  return (
    <RuntimeAuthShell
      branding={effectiveBranding}
      tenant={tenant}
      project={project}
    >
      <p className="rt-auth__eyebrow">
        {effectiveBranding?.displayName || t("AutoTable Studio")}
      </p>
      <h1 id="runtime-auth-title">
        {isRegisterMode ? t("Create Account") : t("Welcome Back")}
      </h1>
      <p className="rt-auth__subtitle">
        {isRegisterMode
          ? t("Create your account to get started.")
          : t("Sign in to continue.")}
      </p>

      {submitError && (
        <div
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="rt-auth__alert"
        >
          <FiAlertCircle size={16} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rt-auth__form" noValidate>
        {fieldsToShow.map((field) => (
          <TextInput
            key={field.name}
            label={getLoginConfigFieldLabel(field)}
            name={field.name}
            autoComplete={
              field.isHashed
                ? isRegisterMode
                  ? "new-password"
                  : "current-password"
                : "username"
            }
            type={field.isHashed ? "password" : "text"}
            value={formData[field.name] || ""}
            onChange={(val) => handleInputChange(field.name, val)}
            placeholder={t(`Enter your ${field.name}`)}
            className="rt-auth__input"
          />
        ))}

        <GenericButton
          type="submit"
          isLoading={loginPending || registerPending}
          aria-busy={loginPending || registerPending}
          variant="primary"
          size="lg"
          fullWidth
          className="rt-auth__submit"
          style={
            effectiveBranding
              ? { backgroundColor: effectiveBranding.primaryColor }
              : undefined
          }
        >
          {isRegisterMode ? t("Sign Up") : t("Sign In")}
        </GenericButton>
      </form>

      {loginConfig.isGoogleLoginActive && (
        <>
          <div className="rt-auth__divider">{t("Or continue with")}</div>
          <div>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="rt-auth__google"
            >
              <FcGoogle className="h-5 w-5" aria-hidden="true" />
              <span>{t("Sign in with Google")}</span>
            </button>
          </div>
        </>
      )}

      <div className="rt-auth__switch">
        {loginConfig.isRegisterActive ? (
          <p>
            {isRegisterMode
              ? t("Already have an account?")
              : t("Don't have an account?")}{" "}
            <button type="button" onClick={toggleRegisterMode}>
              {isRegisterMode ? t("Sign In") : t("Sign Up")}
            </button>
          </p>
        ) : (
          <p>
            {t("Don't have an account?")}{" "}
            {t("Contact your workspace administrator.")}
          </p>
        )}
      </div>
    </RuntimeAuthShell>
  );
};

export default Login;

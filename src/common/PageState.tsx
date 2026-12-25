import type { ReactNode } from "react";

type PageStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  role?: "alert" | "status";
  /** Fill the viewport (route-level states) instead of the parent. */
  fullScreen?: boolean;
};

/** One centred layout for not-found, error, empty and unavailable states. */
export function PageState({ title, description, icon, action, role, fullScreen = false }: PageStateProps) {
  return (
    <div
      role={role}
      className={`flex flex-col items-center justify-center px-6 text-center ${fullScreen ? "min-h-screen bg-white" : "min-h-[60vh]"}`}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 shadow-xs"
        >
          {icon}
        </span>
      )}
      <h1 className="text-lg font-semibold text-neutral-900">{title}</h1>
      {description && <p className="mt-1 max-w-sm text-sm text-neutral-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-900 motion-reduce:animate-none ${className}`}
    />
  );
}

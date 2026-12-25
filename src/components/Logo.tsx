interface LogoProps {
  size?: number;
  className?: string;
  /** Accessible name. Leave out when the product name is written next to the logo. */
  label?: string;
}

/** The AutoTable logo. Keep it in step with public/favicon.svg. */
export function Logo({ size = 32, className = "", label }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <rect width="32" height="32" rx="8" fill="#c9f27b" />
      <g fill="none" stroke="#12200c" strokeWidth="2">
        <rect x="8" y="8" width="16" height="16" rx="2" />
        <path d="M8 13.3h16M8 18.6h16M13.3 8v16M18.6 8v16" />
      </g>
    </svg>
  );
}

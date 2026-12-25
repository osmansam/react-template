import type { HTMLAttributes } from "react";
export default function H2({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 {...props} className={`ui-type-h2 ${className}`.trim()} />;
}

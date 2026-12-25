import type { HTMLAttributes } from "react";
export default function H6({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h6 {...props} className={`ui-type-h6 ${className}`.trim()} />;
}

import type { HTMLAttributes } from "react";
export default function H3({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 {...props} className={`ui-type-h3 ${className}`.trim()} />;
}

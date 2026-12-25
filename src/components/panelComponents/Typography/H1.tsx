import type { HTMLAttributes } from "react";
export default function H1({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h1 {...props} className={`ui-type-h1 ${className}`.trim()} />;
}

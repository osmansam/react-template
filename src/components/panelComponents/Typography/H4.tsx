import type { HTMLAttributes } from "react";
export default function H4({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h4 {...props} className={`ui-type-h4 ${className}`.trim()} />;
}

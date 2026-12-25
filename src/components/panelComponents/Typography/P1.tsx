import type { HTMLAttributes } from "react";
export default function P1({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-p1 ${className}`.trim()} />;
}

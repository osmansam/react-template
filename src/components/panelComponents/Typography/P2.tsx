import type { HTMLAttributes } from "react";
export default function P2({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-p2 ${className}`.trim()} />;
}

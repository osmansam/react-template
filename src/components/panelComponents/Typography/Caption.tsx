import type { HTMLAttributes } from "react";
export default function Caption({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-caption ${className}`.trim()} />;
}

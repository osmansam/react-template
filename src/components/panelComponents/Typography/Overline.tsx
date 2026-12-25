import type { HTMLAttributes } from "react";
export default function Overline({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-overline ${className}`.trim()} />;
}

import type { HTMLAttributes } from "react";
export default function Subtitle2({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-subtitle2 ${className}`.trim()} />;
}

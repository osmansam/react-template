import type { HTMLAttributes } from "react";
export default function Subtitle1({ className = "", ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={`ui-type-subtitle1 ${className}`.trim()} />;
}

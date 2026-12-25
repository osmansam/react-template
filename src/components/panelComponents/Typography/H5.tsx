import type { HTMLAttributes } from "react";
export default function H5({ className = "", ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h5 {...props} className={`ui-type-h5 ${className}`.trim()} />;
}

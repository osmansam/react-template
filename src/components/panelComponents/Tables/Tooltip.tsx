import { useUITheme } from "../../../ui-theme";
import React, { useState } from "react";

type Props = {
  children: React.ReactNode;
  content: React.ReactNode;
};

export default function CustomTooltip({ children, content }: Props) {
  const themed = useUITheme();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className={themed ? "ui-table-tooltip" : undefined}
      tabIndex={0}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
      onKeyDown={event => { if (event.key === "Escape") setIsVisible(false); }}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      style={{ position: "relative", display: "inline-block" }}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={themed ? "ui-table-tooltip-content" : undefined}
          style={themed ? undefined : {
            position: "absolute",
            transform: "translateX(-20%)",
            top: "100%",
            left: "30%",
            marginBottom: "1px",
            width: "300px",
            overflow: "auto",
            padding: "5px",
            backgroundColor: "#fff",
            color: "black",
            borderRadius: "6px",
            border: "1px solid #ccc",
            whiteSpace: "normal",
            zIndex: "9999",
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
}

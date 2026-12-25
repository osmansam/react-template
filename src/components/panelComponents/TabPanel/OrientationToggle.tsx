import { Tooltip } from "@material-tailwind/react";
import { useTranslation } from "react-i18next";
import { MdViewColumn, MdViewDay } from "react-icons/md";
import { TabOrientation } from "../../../context/General.context";

type Props = {
  orientation: TabOrientation;
  onChange: (orientation: TabOrientation) => void;
  className?: string;
};

export function OrientationToggle({
  orientation,
  onChange,
  className = "",
}: Props) {
  const { t } = useTranslation();

  return (
    <Tooltip
      content={t(
        orientation === "horizontal"
          ? "Switch to Vertical Layout"
          : "Switch to Horizontal Layout"
      )}
      placement="top"
    >
      <button
        onClick={() =>
          onChange(orientation === "horizontal" ? "vertical" : "horizontal")
        }
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--ui-table-border,#e5e5e5)] text-[var(--ui-table-muted,#737373)] transition-colors hover:bg-[var(--ui-table-hover-background,#fafafa)] ${className}`}
        aria-label="Toggle tab orientation"
      >
        {orientation === "horizontal" ? (
          <MdViewColumn className="text-lg" />
        ) : (
          <MdViewDay className="text-lg" />
        )}
      </button>
    </Tooltip>
  );
}

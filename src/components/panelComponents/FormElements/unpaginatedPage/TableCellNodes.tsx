import { IoCheckmark, IoCloseOutline } from "react-icons/io5";
import { CheckSwitch } from "../../../../common/CheckSwitch";
import type { GrowthPercentagePresentation } from "./cellFormatters";

export type ProgressBarCellProps = {
  width: number | string;
  height: number | string;
  trackColor: string;
  percent: number;
  color: string;
  showValue: boolean;
  value: number;
  max: number;
};

export function ProgressBarCell({
  width,
  height,
  trackColor,
  percent,
  color,
  showValue,
  value,
  max,
}: ProgressBarCellProps) {
  return (
    <span className="inline-flex items-center gap-3 align-middle">
      <span
        className="inline-flex overflow-hidden rounded-full"
        style={{
          width,
          // Configured width is the ceiling; narrow screens keep other columns readable.
          maxWidth: "max(5rem, 11vw)",
          height,
          backgroundColor: trackColor,
        }}
      >
        <span
          className="h-full rounded-full"
          style={{
            width: `${percent}%`,
            backgroundColor: color,
          }}
        />
      </span>
      {showValue && (
        <span className="whitespace-nowrap text-xs tabular-nums text-[var(--ui-table-muted,#737373)]">
          {value}/{max}
        </span>
      )}
    </span>
  );
}

export function GrowthPercentageCell({
  presentation,
}: {
  presentation: Extract<GrowthPercentagePresentation, { kind: "formatted" }>;
}) {
  return (
    <span
      style={{
        color: presentation.color,
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
      }}
    >
      <span>{presentation.arrow}</span>
      <span>
        {presentation.sign}
        {presentation.formattedNumber}%
      </span>
    </span>
  );
}

export function BooleanBadgeCell({ isTrue }: { isTrue: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        isTrue
          ? "bg-[color-mix(in_srgb,var(--ui-table-success,#15803d)_12%,transparent)] text-[var(--ui-table-success,#15803d)]"
          : "bg-[var(--ui-table-chip-background,#f5f5f5)] text-[var(--ui-table-muted,#737373)]"
      }`}
    >
      {isTrue ? "Yes" : "No"}
    </span>
  );
}

export function BooleanSwitchCell({
  isChecked,
  isInteractive,
  label,
  onToggle,
}: {
  isChecked: boolean;
  isInteractive: boolean;
  label?: string;
  onToggle: () => void;
}) {
  if (!isInteractive) {
    return (
      <span aria-label={`${label}: ${isChecked ? "Yes" : "No"}`}>
        {isChecked ? (
          <IoCheckmark className="text-[var(--ui-table-text)] text-xl" />
        ) : (
          <IoCloseOutline className="text-[var(--ui-table-muted)] text-xl" />
        )}
      </span>
    );
  }

  return <CheckSwitch checked={isChecked} onChange={onToggle} />;
}

export function BadgeCell({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--ui-table-chip-background,#f5f5f5)] px-2.5 py-0.5 text-xs font-medium text-[var(--ui-table-chip-text,#404040)]">
      {text}
    </span>
  );
}

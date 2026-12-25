import React from "react";
import { IoCheckmark, IoCloseOutline } from "react-icons/io5";
import { CheckSwitch } from "../../../../common/CheckSwitch";

export type ProgressBarData = {
  width: number | string;
  height: number | string;
  trackColor: string;
  percent: number;
  color: string;
  showValue?: boolean;
  value: number | string;
  max: number | string;
};

export function ProgressBarCell({
  progress,
}: {
  progress: ProgressBarData | null | undefined;
}) {
  if (!progress) return <span>-</span>;

  return (
    <span className="inline-flex items-center gap-3 align-middle">
      <span
        className="inline-flex overflow-hidden rounded-full"
        style={{
          width: progress.width,
          // Configured width is the ceiling; narrow screens keep other columns readable.
          maxWidth: "max(5rem, 11vw)",
          height: progress.height,
          backgroundColor: progress.trackColor,
        }}
      >
        <span
          className="h-full rounded-full"
          style={{
            width: `${progress.percent}%`,
            backgroundColor: progress.color,
          }}
        />
      </span>
      {progress.showValue && (
        <span className="whitespace-nowrap text-xs tabular-nums text-[var(--ui-table-muted,#737373)]">
          {progress.value}/{progress.max}
        </span>
      )}
    </span>
  );
}

export function GrowthPercentageCell({ value }: { value: number }) {
  const isPositive = value > 0;
  const isNegative = value < 0;
  const sign = isPositive ? "+" : "";
  const arrow = isPositive ? "↑" : isNegative ? "↓" : "→";
  const color = isPositive
    ? "#2e7d32"
    : isNegative
      ? "#c62828"
      : "#827717";

  return (
    <span
      style={{
        color,
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
      }}
    >
      <span>{arrow}</span>
      <span>
        {sign}
        {value.toLocaleString()}%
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
  isEditableSwitch,
  label,
  onToggle,
}: {
  isChecked: boolean;
  isEditableSwitch: boolean;
  label?: string;
  onToggle: () => void;
}) {
  if (!isEditableSwitch) {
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

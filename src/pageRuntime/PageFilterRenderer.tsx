import React, { useEffect, useState } from "react";
import type { PageFilterDefinition } from "../types/page";
import {
  usePageRuntimeSelector,
  usePageRuntimeStore,
} from "./PageRuntimeProvider";
import MonthYearInput from "../components/panelComponents/FormElements/MonthYearInput";

type PageFilterRendererProps = {
  filter: PageFilterDefinition;
};

type DateRangeValue = {
  start: string;
  end: string;
  preset?: string;
  timezone?: string;
};

const stringifyValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(", ");
  if (value === undefined || value === null) return "";
  return String(value);
};

const isDateRangeValue = (value: unknown): value is DateRangeValue =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof (value as Record<string, unknown>).start === "string" &&
  typeof (value as Record<string, unknown>).end === "string";

const dateInputValue = (value: unknown): string => {
  if (typeof value !== "string") return "";
  const match = /^(\d{4}-\d{2}-\d{2})T/.exec(value);
  return match?.[1] ?? "";
};

const startOfDayUtc = (date: string): string =>
  `${date}T00:00:00.000Z`;

const endOfDayUtc = (date: string): string =>
  `${date}T23:59:59.999Z`;

const singleDateValue = (date: string): string | null =>
  date ? startOfDayUtc(date) : null;

const visibleFilterLabel = (filter: PageFilterDefinition): string => {
  return filter.label.trim();
};

const buildDateRangeValue = (
  startDate: string,
  endDate: string,
): DateRangeValue | null => {
  if (!startDate || !endDate) return null;
  const start = startOfDayUtc(startDate);
  const end = endOfDayUtc(endDate);
  return Date.parse(start) < Date.parse(end) ? { start, end } : null;
};

const parseValue = (raw: string, filter: PageFilterDefinition): unknown => {
  if (filter.type === "number") return raw === "" ? null : Number(raw);
  if (filter.type === "boolean") return raw === "true";
  if (filter.type === "stringArray") {
    return raw.split(",").map((item) => item.trim()).filter(Boolean);
  }
  if (filter.type === "numberArray") {
    return raw
      .split(",")
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isFinite(item));
  }
  return raw;
};

export const PageFilterRenderer: React.FC<PageFilterRendererProps> = ({
  filter,
}) => {
  const store = usePageRuntimeStore();
  const label = visibleFilterLabel(filter);
  const runtimeValue = usePageRuntimeSelector(
    (snapshot) => snapshot.pageFilters[filter.id],
  );
  const value = runtimeValue?.status === "available" ? runtimeValue.value : "";

  const setValue = (next: unknown) => {
    store.setPageFilterValue(filter.id, next);
  };

  if (filter.type === "dateRange") {
    return (
      <DateRangeFilter
        filter={filter}
        value={runtimeValue?.status === "available" ? runtimeValue.value : null}
        onChange={setValue}
      />
    );
  }

  if (filter.type === "date") {
    return (
      <label className="flex min-w-44 flex-col gap-1 text-sm">
        {label && (
          <span className="text-xs font-medium text-[var(--ui-page-muted,#737373)]">{label}</span>
        )}
        <input
          className="rounded-lg border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] px-3 py-2 text-sm text-[var(--ui-page-text,#171717)]"
          type="date"
          value={dateInputValue(value)}
          onChange={(event) => setValue(singleDateValue(event.target.value))}
        />
      </label>
    );
  }

  if (filter.type === "monthYear") {
    return (
      <div className="min-w-44">
        <MonthYearInput
          language={filter.language}
          label={label || undefined}
          value={typeof value === "string" ? value : ""}
          onChange={setValue}
        />
      </div>
    );
  }

  if (filter.type === "boolean") {
    return (
      <label className="flex items-center gap-2 rounded-lg border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] px-3 py-2 text-sm text-[var(--ui-page-text,#171717)]">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => setValue(event.target.checked)}
        />
        {label && <span>{label}</span>}
      </label>
    );
  }

  return (
    <label className="flex min-w-44 flex-col gap-1 text-sm">
      {label && (
        <span className="text-xs font-medium text-[var(--ui-page-muted,#737373)]">{label}</span>
      )}
      <input
        className="rounded-lg border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] px-3 py-2 text-sm text-[var(--ui-page-text,#171717)]"
        type={filter.type === "number" ? "number" : "text"}
        value={stringifyValue(value)}
        onChange={(event) => setValue(parseValue(event.target.value, filter))}
      />
    </label>
  );
};

const DateRangeFilter: React.FC<{
  filter: PageFilterDefinition;
  value: unknown;
  onChange: (value: DateRangeValue | null) => void;
}> = ({ filter, value, onChange }) => {
  const [draft, setDraft] = useState({ start: "", end: "" });
  const label = visibleFilterLabel(filter);

  useEffect(() => {
    if (!isDateRangeValue(value)) {
      setDraft({ start: "", end: "" });
      return;
    }
    setDraft({
      start: dateInputValue(value.start),
      end: dateInputValue(value.end),
    });
  }, [value]);

  const updateDraft = (next: { start: string; end: string }) => {
    setDraft(next);
    const nextValue = buildDateRangeValue(next.start, next.end);
    if (nextValue) {
      onChange(nextValue);
    } else if (!next.start && !next.end) {
      onChange(null);
    }
  };

  return (
    <div className="flex min-w-72 flex-col gap-1 text-sm">
      {label && (
        <span className="text-xs font-medium text-[var(--ui-page-muted,#737373)]">{label}</span>
      )}
      <div className="flex items-center gap-2">
        <label className="flex min-w-0 flex-1">
          <span className="sr-only">Start date</span>
          <input
            className="w-full rounded-lg border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] px-3 py-2 text-sm text-[var(--ui-page-text,#171717)]"
            type="date"
            value={draft.start}
            onChange={(event) =>
              updateDraft({ ...draft, start: event.target.value })
            }
          />
        </label>
        <span aria-hidden="true" className="text-[var(--ui-page-muted,#737373)]">–</span>
        <label className="flex min-w-0 flex-1">
          <span className="sr-only">End date</span>
          <input
            className="w-full rounded-lg border border-[var(--ui-page-border,#e5e5e5)] bg-[var(--ui-page-surface,#fff)] px-3 py-2 text-sm text-[var(--ui-page-text,#171717)]"
            type="date"
            value={draft.end}
            onChange={(event) =>
              updateDraft({ ...draft, end: event.target.value })
            }
          />
        </label>
      </div>
    </div>
  );
};

export default PageFilterRenderer;

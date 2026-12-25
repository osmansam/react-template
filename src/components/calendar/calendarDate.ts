import { formatTableDate } from "../../utils/tableDateFormat";

/**
 * Calendar day (YYYY-MM-DD) of a stored value or a grid cell. ISO strings keep
 * the day as written, like table cells; Date objects use the local day.
 */
export const toDayKey = (value: unknown): string | null =>
  formatTableDate(value, "YYYY-MM-DD");

export const formatLongDay = (value: unknown): string => {
  const key = toDayKey(value);
  if (!key) return value ? String(value) : "No date";
  const [year, month, day] = key.split("-").map(Number);
  // Built from local parts: parsing "YYYY-MM-DD" directly would mean UTC midnight.
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

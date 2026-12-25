import type { CalendarConfig, CalendarEvent } from "./DynamicCalendar";

const EDITABLE_FIELDS = [
  "title",
  "date",
  "startTime",
  "endTime",
  "description",
  "color",
  "category",
  "status",
] as const;

/**
 * Turns calendar form values into a record using the schema's own field names.
 * With `original`, only the fields that changed are included, so editing one
 * value never rewrites the rest of the record.
 */
export const toRecordPayload = (
  form: Partial<CalendarEvent>,
  fieldMappings: CalendarConfig["fieldMappings"] = {},
  original?: CalendarEvent,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    const value = form[field];
    if (value === undefined || (original && value === original[field])) continue;
    payload[fieldMappings[field] || field] = value;
  }
  return payload;
};

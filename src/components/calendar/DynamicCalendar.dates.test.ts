// @vitest-environment jsdom
import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import DynamicCalendar from "./DynamicCalendar";

const rows = [
  { _id: "1", title: "Plain day", date: "2026-12-08" },
  { _id: "2", title: "Full timestamp", date: "2026-12-10T00:00:00.000Z" },
];
vi.mock("../../utils/dynamic", () => ({
  useGetDynamicItems: () => rows,
  useDynamicCrud: () => ({ createDynamicItem: vi.fn(), updateDynamicItem: vi.fn(), deleteDynamicItem: vi.fn() }),
}));

const originalZone = process.env.TZ;
beforeEach(() => vi.useFakeTimers({ toFake: ["Date"] }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

const dayOf = (title: string) =>
  screen.getByText(title).closest(".calendar-day")?.querySelector(".calendar-day-number")?.textContent;

it.each([
  ["Europe/Istanbul", -180],
  ["America/Los_Angeles", 480],
  ["Pacific/Auckland", -780],
  ["UTC", 0],
])("shows and creates events on their own day in %s", (zone, offset) => {
  process.env.TZ = zone;
  vi.setSystemTime(new Date("2026-12-15T12:00:00Z"));
  expect(new Date().getTimezoneOffset()).toBe(offset);

  render(h(DynamicCalendar, { config: { schemaName: "deliveries" } }));
  expect(dayOf("Plain day")).toBe("8");
  expect(dayOf("Full timestamp")).toBe("10");

  fireEvent.click(screen.getByText("Plain day"));
  expect(screen.getByText("Tuesday, December 8, 2026")).toBeTruthy();
  cleanup();

  const view = render(h(DynamicCalendar, { config: { schemaName: "deliveries" } }));
  const cell = [...view.container.querySelectorAll(".calendar-day:not(.other-month)")]
    .find((el) => el.querySelector(".calendar-day-number")?.textContent === "20");
  fireEvent.click(cell!);
  expect((view.container.querySelector("#new-event-date") as HTMLInputElement).value).toBe("2026-12-20");
});

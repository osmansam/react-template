// @vitest-environment jsdom
import { createElement as h } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import DynamicCalendar, { type CalendarConfig } from "./DynamicCalendar";

const crud = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], create: vi.fn(), update: vi.fn() }));
vi.mock("../../utils/dynamic", () => ({
  useGetDynamicItems: () => crud.rows,
  useDynamicCrud: () => ({ createDynamicItem: crud.create, updateDynamicItem: crud.update, deleteDynamicItem: vi.fn() }),
}));

const fieldMappings = { title: "customer", date: "day", startTime: "start_time", description: "details", status: "state" };
const open = (config: Partial<CalendarConfig> = {}) =>
  render(h(DynamicCalendar, { config: { schemaName: "deliveries", ...config } })).container;
const type = (el: Element | null, value: string) => fireEvent.change(el!, { target: { value } });
const clickDay = (root: HTMLElement, day: string) =>
  fireEvent.click([...root.querySelectorAll(".calendar-day:not(.other-month)")]
    .find((el) => el.querySelector(".calendar-day-number")?.textContent === day)!);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T12:00:00Z"));
  crud.create.mockClear();
  crud.update.mockClear();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

it("creates records with the configured field names", () => {
  crud.rows = [];
  const root = open({ fieldMappings });
  clickDay(root, "20");
  type(root.querySelector("form input[type=text]"), "Acme");
  fireEvent.submit(root.querySelector("form")!);
  expect(crud.create.mock.calls).toEqual([[{ customer: "Acme", day: "2026-12-20", state: "scheduled" }]]);
});

it("creates records with the standard names when nothing is mapped", () => {
  crud.rows = [];
  const root = open();
  clickDay(root, "20");
  type(root.querySelector("form input[type=text]"), "Acme");
  fireEvent.submit(root.querySelector("form")!);
  expect(crud.create.mock.calls).toEqual([[{ title: "Acme", date: "2026-12-20", status: "scheduled" }]]);
});

it("edits only the changed field, under its configured name", () => {
  crud.rows = [{ _id: "7", customer: "Acme", day: "2026-12-10T09:30:00.000Z", state: "scheduled", total: 5 }];
  const root = open({ fieldMappings });
  fireEvent.click(screen.getByText("Acme"));
  fireEvent.click(screen.getByText("Edit"));
  type(root.querySelector("form input[type=text]"), "Acme Studio");
  fireEvent.submit(root.querySelector("form")!);
  expect(crud.update.mock.calls).toEqual([["7", { customer: "Acme Studio" }]]);
});

it("sends nothing when an edit changes nothing", () => {
  crud.rows = [{ _id: "8", day: "2026-12-10" }];
  const root = open({ fieldMappings });
  fireEvent.click(screen.getByText("Untitled"));
  fireEvent.click(screen.getByText("Edit"));
  fireEvent.submit(root.querySelector("form")!);
  expect(crud.update).not.toHaveBeenCalled();
  expect(root.querySelector("form")).toBeNull();
});

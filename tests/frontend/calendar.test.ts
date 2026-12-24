import { describe, expect, it } from "vitest";
import type { Assignment, Schedule } from "../../frontend/types/api";
import { calendarFile } from "../../frontend/utils/calendar";

const course = { id: "c", code: "CSE 4113", title: "Pattern Recognition, and Machine Learning", department: "CSE" };
const lesson = (dayOfWeek: string) => ({
  id: dayOfWeek, dayOfWeek, startTime: "1970-01-01T08:00:00.000Z", endTime: "1970-01-01T09:15:00.000Z",
  instructor: "A. Teacher", section: "A", course, room: { number: "7A01" }
}) as Schedule;
const work = (id: string, dueAt: string, status?: string) => ({ id, title: "Report", dueAt, course, submissions: status ? [{ status }] : [] }) as Assignment;

// Wednesday, 9 September 2026, 10:00 on the campus clock
const now = new Date("2026-09-09T10:00:00.000Z");

describe("calendarFile", () => {
  it("repeats a class every week from its next day on, in UTC", () => {
    const file = calendarFile([lesson("WEDNESDAY"), lesson("MONDAY")], [], now);
    expect(file).toContain("DTSTART:20260909T020000Z\r\nDTEND:20260909T031500Z\r\nRRULE:FREQ=WEEKLY");
    expect(file).toContain("DTSTART:20260914T020000Z");
    expect(file).toContain("LOCATION:Room 7A01");
  });

  it("adds only the deadlines that are still open", () => {
    const list = [work("open", "2026-09-10T23:59:00.000Z"), work("done", "2026-09-10T23:59:00.000Z", "GRADED"), work("past", "2026-09-01T23:59:00.000Z")];
    const file = calendarFile([], list, now);
    expect(file.match(/UID:assignment-/g)).toHaveLength(1);
    expect(file).toContain("DTSTART:20260910T175900Z");
  });

  it("escapes commas and keeps every line within 75 bytes", () => {
    const file = calendarFile([{ ...lesson("SUNDAY"), instructor: "অধ্যাপক ".repeat(12) }], [], now);
    expect(file.replace(/\r\n /g, "")).toContain("Pattern Recognition\\, and Machine Learning");
    for (const line of file.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});

import { describe, expect, it } from "vitest";
import type { Assignment, DashboardData, Schedule } from "../../frontend/types/api";
import { todayIntelligence } from "../../frontend/utils/todayIntelligence";

const course = { id: "c", code: "CSE 4113", title: "Machine Learning", department: "CSE" };
const lesson = (startTime: string, endTime: string, dayOfWeek = "WEDNESDAY") => ({
  id: startTime, dayOfWeek, startTime: `1970-01-01T${startTime}:00.000Z`, endTime: `1970-01-01T${endTime}:00.000Z`, course, room: { number: "7A01" }
}) as Schedule;
const work = (dueAt: string, status?: string) => ({ id: dueAt, title: "Report", dueAt, course, submissions: status ? [{ status }] : [] }) as Assignment;
const data = (part: Partial<DashboardData>): DashboardData => ({ schedules: [], rooms: [], events: [], assignments: [], announcements: [], ...part });

// Wednesday, 9 September 2026, 10:00 on the campus clock
const now = new Date("2026-09-09T10:00:00.000Z");

describe("todayIntelligence", () => {
  it("finds the next class and the free time around it", () => {
    const today = todayIntelligence(data({ schedules: [lesson("08:00", "09:00"), lesson("13:00", "14:30"), lesson("11:00", "12:00", "MONDAY")] }), now);
    expect(today.todayClasses).toHaveLength(2);
    expect(today.nextClass?.startTime).toContain("13:00");
    expect(today.freeSlots.map((slot) => slot.label)).toEqual(["10 AM–1 PM", "2:30 PM–6 PM"]);
  });

  it("says today for a deadline at the end of the same day", () => {
    const { insightLines } = todayIntelligence(data({ assignments: [work("2026-09-09T23:59:59.000Z")] }), now);
    expect(insightLines.join(" ")).toContain("is due today");
  });

  it("skips submitted and graded work", () => {
    const list = [work("2026-09-09T12:00:00.000Z", "SUBMITTED"), work("2026-09-09T13:00:00.000Z", "GRADED"), work("2026-09-10T23:59:00.000Z")];
    const { nextDeadline, insightLines } = todayIntelligence(data({ assignments: list }), now);
    expect(nextDeadline?.dueAt).toContain("2026-09-10");
    expect(insightLines.join(" ")).toContain("is due tomorrow");
  });
});

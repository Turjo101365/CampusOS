import { describe, expect, it } from "vitest";
import { formatCampusDateTime, formatDateTime, formatTime, isoToLocalInput, localInputToIso, titleCase } from "../../frontend/utils/format";

describe("frontend format utilities", () => {
  it("formats Prisma TIME values in UTC without timezone drift", () => {
    expect(formatTime("1970-01-01T08:00:00.000Z")).toContain("8:00");
  });

  it("shows the time that was entered in a form", () => {
    const saved = localInputToIso("2026-09-10T14:00");
    expect(formatCampusDateTime(saved)).toMatch(/10.*2:00/);
    expect(isoToLocalInput(saved)).toBe("2026-09-10T14:00");
  });

  it("shows a real moment in Bangladesh time", () => {
    expect(formatDateTime("2026-09-10T14:00:00.000Z")).toMatch(/8:00/);
  });

  it("formats enum values for the interface", () => {
    expect(titleCase("IN_PROGRESS")).toBe("In Progress");
  });
});

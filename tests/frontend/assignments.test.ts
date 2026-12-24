import { describe, expect, it } from "vitest";
import { assignmentState, filterAssignments } from "../../frontend/utils/assignments";

const now = new Date("2026-09-08T12:00:00.000Z");
const item = (status?: string, dueAt = "2026-09-09T23:59:00.000Z") => ({
  dueAt,
  submissions: status ? [{ id: "s", status, submittedAt: null }] : []
});

describe("assignmentState", () => {
  it("keeps graded and submitted work as it is, even after the deadline", () => {
    expect(assignmentState(item("GRADED", "2026-09-01T00:00:00.000Z"), now)).toBe("GRADED");
    expect(assignmentState(item("SUBMITTED", "2026-09-01T00:00:00.000Z"), now)).toBe("SUBMITTED");
  });

  it("marks open work as overdue once the deadline has passed", () => {
    expect(assignmentState(item("IN_PROGRESS", "2026-09-08T11:59:00.000Z"), now)).toBe("OVERDUE");
    expect(assignmentState(item(undefined, "2026-09-08T11:59:00.000Z"), now)).toBe("OVERDUE");
  });

  it("treats an assignment without a submission as pending", () => {
    expect(assignmentState(item(), now)).toBe("PENDING");
    expect(assignmentState(item("IN_PROGRESS"), now)).toBe("IN_PROGRESS");
  });
});

describe("filterAssignments", () => {
  const list = [item(), item("IN_PROGRESS"), item("GRADED"), item(undefined, "2026-09-01T00:00:00.000Z")];

  it("puts every assignment in exactly one group", () => {
    expect(filterAssignments(list, "OPEN", now)).toEqual([list[0], list[1]]);
    expect(filterAssignments(list, "OVERDUE", now)).toEqual([list[3]]);
    expect(filterAssignments(list, "DONE", now)).toEqual([list[2]]);
    expect(filterAssignments(list, "ALL", now)).toHaveLength(4);
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { database } from "../../backend/config/database.js";
import { assignmentsModel } from "../../backend/modules/assignments/assignments.model.js";

afterEach(() => vi.restoreAllMocks());

describe("assignment status filter", () => {
  it("finds work that was never started when asked for pending assignments", async () => {
    const findMany = vi.spyOn(database.assignment, "findMany").mockResolvedValue([]);
    await assignmentsModel.findMany({ userId: "student-1", status: "PENDING" });
    expect(findMany.mock.calls[0]?.[0]?.where?.submissions).toEqual({
      none: { status: { not: "PENDING" }, user: { externalId: "student-1" } }
    });
  });

  it("looks for a submission with the status otherwise", async () => {
    const findMany = vi.spyOn(database.assignment, "findMany").mockResolvedValue([]);
    await assignmentsModel.findMany({ userId: "student-1", status: "SUBMITTED" });
    expect(findMany.mock.calls[0]?.[0]?.where?.submissions).toEqual({
      some: { status: "SUBMITTED", user: { externalId: "student-1" } }
    });
  });
});

import type { Assignment } from "../types/api";
import { campusNow } from "./format";

export type AssignmentState = "PENDING" | "IN_PROGRESS" | "SUBMITTED" | "GRADED" | "OVERDUE";

/** What the student sees: open work whose deadline has passed is overdue, whatever its saved status. */
export function assignmentState(assignment: Pick<Assignment, "dueAt" | "submissions">, now: Date = campusNow()): AssignmentState {
  const status = assignment.submissions?.[0]?.status ?? "PENDING";
  if (status === "SUBMITTED" || status === "GRADED") return status;
  if (new Date(assignment.dueAt) <= now) return "OVERDUE";
  return status === "IN_PROGRESS" ? "IN_PROGRESS" : "PENDING";
}

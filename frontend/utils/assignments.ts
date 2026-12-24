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

export type AssignmentFilter = "ALL" | "OPEN" | "OVERDUE" | "DONE";

export const ASSIGNMENT_FILTERS: { value: AssignmentFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "DONE", label: "Done" }
];

const FILTER_STATES: Record<Exclude<AssignmentFilter, "ALL">, AssignmentState[]> = {
  OPEN: ["PENDING", "IN_PROGRESS"],
  OVERDUE: ["OVERDUE"],
  DONE: ["SUBMITTED", "GRADED"]
};

export function filterAssignments<T extends Pick<Assignment, "dueAt" | "submissions">>(list: T[], filter: AssignmentFilter, now: Date = campusNow()): T[] {
  return filter === "ALL" ? list : list.filter((item) => FILTER_STATES[filter].includes(assignmentState(item, now)));
}

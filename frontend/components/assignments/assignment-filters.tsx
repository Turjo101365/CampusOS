import type { Assignment } from "../../types/api";
import { ASSIGNMENT_FILTERS, filterAssignments, type AssignmentFilter } from "../../utils/assignments";
import { Button } from "../shared/ui/button";

interface AssignmentFiltersProps {
  assignments: Assignment[];
  value: AssignmentFilter;
  onChange: (filter: AssignmentFilter) => void;
}

/** Buttons to show only open, overdue or finished work, each with its number of assignments. */
export function AssignmentFilters({ assignments, value, onChange }: AssignmentFiltersProps) {
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Filter assignments">
      {ASSIGNMENT_FILTERS.map((filter) => (
        <Button
          key={filter.value}
          type="button"
          size="sm"
          variant={value === filter.value ? "default" : "ghost"}
          aria-pressed={value === filter.value}
          onClick={() => onChange(filter.value)}
        >
          {filter.label} ({filterAssignments(assignments, filter.value).length})
        </Button>
      ))}
    </div>
  );
}

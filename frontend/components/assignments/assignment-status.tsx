import type { AssignmentState } from "../../utils/assignments";
import { Badge } from "../shared/ui/badge";
import { CheckCircle2, Loader2 } from "lucide-react";

interface AssignmentStatusProps {
  isUpdating: boolean;
  status: AssignmentState;
}

/** The status of an assignment with the buttons to change it. */
export function AssignmentStatus({ isUpdating, status }: AssignmentStatusProps) {
  return (
    <div className="flex items-center gap-1.5">
      {status === "SUBMITTED" ? (
        <Badge className="bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="mr-1 size-3.5" /> Submitted
        </Badge>
      ) : status === "GRADED" ? (
        <Badge className="bg-violet-50 text-violet-700">
          <CheckCircle2 className="mr-1 size-3.5" /> Graded
        </Badge>
      ) : status === "OVERDUE" ? (
        <Badge className="bg-red-50 text-red-700">Overdue</Badge>
      ) : status === "IN_PROGRESS" ? (
        <Badge className="bg-blue-50 text-blue-700">In Progress</Badge>
      ) : (
        <Badge className="bg-amber-50 text-amber-700">Pending</Badge>
      )}
      {isUpdating && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
    </div>
  );
}

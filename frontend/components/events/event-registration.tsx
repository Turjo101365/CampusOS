import type { CampusEvent } from "../../types/api";
import { Badge } from "../shared/ui/badge";
import { Button } from "../shared/ui/button";
import { CheckCircle2, UserMinus } from "lucide-react";

interface EventRegistrationProps {
  cancellingId: string | null;
  event: CampusEvent;
  handleCancelRegistration: (event: CampusEvent) => Promise<void>;
}

/** The registration state of an event with the button to register or cancel. */
export function EventRegistration({ cancellingId, event, handleCancelRegistration }: EventRegistrationProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge className="bg-emerald-50 text-emerald-700">
        <CheckCircle2 className="mr-1 size-3.5" /> Registered
      </Badge>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => void handleCancelRegistration(event)}
        disabled={cancellingId !== null}
      >
        <UserMinus className="size-3.5" />
        {cancellingId === event.id ? "Cancelling…" : "Cancel"}
      </Button>
    </div>
  );
}

import type { ChatMessage } from "../../features/ai-assistant/useAssistant";
import type { PendingAction } from "../../types/api";
import { Button } from "../shared/ui/button";
import { Check, ShieldCheck, X } from "lucide-react";

interface PendingActionCardProps {
  cancelAction: (messageId: string) => void;
  confirmAction: (messageId: string, action: PendingAction) => Promise<void>;
  confirmingMessageId: string | null;
  message: ChatMessage;
}

/** The card that asks before the assistant books or changes something. */
export function PendingActionCard({ cancelAction, confirmAction, confirmingMessageId, message }: PendingActionCardProps) {
  return (
    <div className="mt-3 rounded-lg border border-primary/20 bg-accent/50 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
        <ShieldCheck className="size-4 text-primary" /> Confirmation required
      </div>
      <p className="mt-1.5 text-sm text-foreground/90">{message.pendingAction?.summary}</p>
      <p className="mt-1 text-xs text-muted-foreground">Permissions and conflicts are checked again before saving.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void confirmAction(message.id, message.pendingAction!)} disabled={confirmingMessageId !== null}>
          <Check className="size-4" />{confirmingMessageId === message.id ? "Confirming…" : "Confirm action"}
        </Button>
        <Button size="sm" variant="outline" onClick={() => cancelAction(message.id)} disabled={confirmingMessageId !== null}>
          <X className="size-4" />Cancel
        </Button>
      </div>
    </div>
  );
}

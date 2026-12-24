import { Check, Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";
import { toolLabel } from "./toolLabels";
import { type ToolStep } from "../../features/ai-assistant/useAssistant";

/** Live tool-execution status feed — reflects the agent's real, currently-running backend tool calls. */
export function ToolStatusFeed({ steps }: { steps: ToolStep[] }) {
  return (
    <div className="flex items-start gap-3 border-l-2 border-primary/30 pl-4" role="status" aria-busy="true">
      <div className="min-w-0 flex-1 space-y-2">
        {steps.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin text-primary" /> Understanding your question…
          </p>
        ) : (
          steps.map((step, index) => (
            <p key={`${step.tool}-${index}`} className={cn("flex items-center gap-2 text-sm transition-standard", step.status === "done" ? "text-muted-foreground" : "text-foreground")}>
              {step.status === "done" ? <Check className="size-3.5 shrink-0 text-success" /> : <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />}
              {toolLabel(step.tool)}…
            </p>
          ))
        )}
      </div>
    </div>
  );
}

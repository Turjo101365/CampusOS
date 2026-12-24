export interface Feedback {
  type: "success" | "error";
  message: string;
}

/** The green or red line above a list after an action. */
export function FeedbackMessage({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;
  const color = feedback.type === "success"
    ? "border-success/20 bg-success/5 text-success"
    : "border-destructive/20 bg-destructive/5 text-destructive";
  return <div className={`rounded-lg border p-3 text-sm font-medium ${color}`} role="alert">{feedback.message}</div>;
}

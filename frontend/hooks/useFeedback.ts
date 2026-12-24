import { useEffect, useState } from "react";
import type { Feedback } from "../components/shared/feedback-message";
import { ApiClientError } from "../services/api";

const SUCCESS_VISIBLE_MS = 4000;

/** Runs an action and keeps its result to show. A success goes away by itself, an error stays. */
export function useFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (feedback?.type !== "success") return;
    const timer = setTimeout(() => setFeedback(null), SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function run(action: () => Promise<{ message: string }>, failureMessage: string): Promise<boolean> {
    setFeedback(null);
    try {
      setFeedback({ type: "success", message: (await action()).message });
      return true;
    } catch (error) {
      setFeedback({ type: "error", message: error instanceof ApiClientError ? error.message : failureMessage });
      return false;
    }
  }

  return { feedback, run };
}

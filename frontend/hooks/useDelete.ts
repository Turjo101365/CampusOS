import { useState } from "react";
import { ApiClientError } from "../services/api";

/** The steps every list goes through to delete something: ask, delete, then refresh or show why it failed. */
export function useDelete<T extends { id: string }>(remove: (id: string) => Promise<unknown>, failureMessage: string, onDeleted?: () => void) {
  const [pending, setPending] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function cancel(): void {
    setPending(null);
    setError(null);
  }

  async function confirm(): Promise<void> {
    if (!pending) return;
    setIsDeleting(true);
    setError(null);
    try {
      await remove(pending.id);
      setPending(null);
      onDeleted?.();
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : failureMessage);
    } finally {
      setIsDeleting(false);
    }
  }

  return { pending, isDeleting, error, ask: setPending, cancel, confirm };
}

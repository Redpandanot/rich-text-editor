import { useCallback, useState } from "react";
import { createDraftSession } from "../api/editorApi";

type DraftSessionState = "idle" | "creating" | "ready" | "failed";

export function useDraftSession() {
  const [draftId, setDraftId] = useState<string | null>(null);
  const [state, setState] = useState<DraftSessionState>("idle");
  const [error, setError] = useState<string | null>(null);

  const ensureDraftSession = useCallback(async () => {
    if (draftId) {
      return draftId;
    }

    setState("creating");
    setError(null);

    try {
      const draft = await createDraftSession();
      setDraftId(draft.draftId);
      setState("ready");
      return draft.draftId;
    } catch (requestError) {
      setState("failed");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create draft session.",
      );
      return null;
    }
  }, [draftId]);

  return {
    draftId,
    state,
    error,
    ensureDraftSession,
  };
}

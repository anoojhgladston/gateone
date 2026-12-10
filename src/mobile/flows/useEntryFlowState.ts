"use client";

import { useCallback, useEffect, useState } from "react";
import { createEmptyDraft, type MobileEntryDraft } from "./types";

/** Rough per-step completion time (seconds), used for the "~Xs remaining" label. */
const STEP_ETAS = [12, 25, 30, 15, 8];

export function etaRemainingForStep(step: number): number {
  return STEP_ETAS.slice(Math.max(0, step - 1)).reduce((a, b) => a + b, 0);
}

/**
 * Drives a 5-step entry wizard (Direct Entry and Self-Registration both use
 * this): current draft, step navigation, auto-persisted drafts for offline
 * draft recovery, and "resume previous registration?" detection.
 */
export function useEntryFlowState(draftKey: string) {
  const [draft, setDraftState] = useState<MobileEntryDraft>(createEmptyDraft);
  const [resumeCandidate, setResumeCandidate] = useState<MobileEntryDraft | null>(null);
  const [resumeDismissed, setResumeDismissed] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as MobileEntryDraft;
        if (parsed && parsed.draftId) setResumeCandidate(parsed);
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  const persist = useCallback(
    (d: MobileEntryDraft) => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(d));
      } catch {
        /* ignore quota errors */
      }
    },
    [draftKey]
  );

  const patch = useCallback(
    (p: Partial<MobileEntryDraft>) => {
      setDraftState((prev) => {
        const next = { ...prev, ...p, updatedAt: new Date().toISOString() };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const goNext = useCallback(() => {
    setDraftState((prev) => {
      const next = { ...prev, step: Math.min(prev.step + 1, 5), updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    });
  }, [persist]);

  const goBack = useCallback(() => {
    setDraftState((prev) => {
      const next = { ...prev, step: Math.max(prev.step - 1, 1), updatedAt: new Date().toISOString() };
      persist(next);
      return next;
    });
  }, [persist]);

  /** Called on final submit — clears the recovery draft, keeping localStorage tidy. */
  const complete = useCallback(() => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
  }, [draftKey]);

  const resumeDraft = useCallback(() => {
    if (resumeCandidate) {
      setDraftState(resumeCandidate);
      persist(resumeCandidate);
    }
    setResumeCandidate(null);
    setResumeDismissed(true);
  }, [resumeCandidate, persist]);

  const discardDraft = useCallback(() => {
    setResumeCandidate(null);
    setResumeDismissed(true);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
  }, [draftKey]);

  return {
    draft,
    patch,
    goNext,
    goBack,
    complete,
    resumeCandidate: resumeDismissed ? null : resumeCandidate,
    resumeDraft,
    discardDraft,
    etaRemaining: etaRemainingForStep(draft.step),
  };
}

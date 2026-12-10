"use client";

import { initials, nowStr } from "@/shared/utils/format";
import type { MobileEntryDraft } from "@/mobile/flows/types";

/** Ported to the .review-card / .rrow pattern from the mobile prototype. */
export function ReviewStep({
  draft,
  onEditStep,
  onSubmit,
  submitLabel,
  submitting,
}: {
  draft: MobileEntryDraft;
  onEditStep: (step: number) => void;
  onSubmit: () => void;
  submitLabel: string;
  submitting: boolean;
}) {
  const now = nowStr();
  const [date, time] = now.split(",").map((s) => s.trim());
  const visitorCount = 1 + draft.additionalVisitors.length;

  return (
    <div className="mobile-fade-up">
      <div className="entry-section">
        <h3>Review &amp; submit</h3>
        <p>Confirm everything below before issuing entry.</p>
      </div>

      <div className="review-card">
        <div className="review-banner">
          <div className="review-banner-av">{initials(draft.name)}</div>
          <div>
            <h3>{draft.name || "Unnamed Visitor"}</h3>
            <p>{draft.identityVerified ? "Identity verified" : "Identity not verified"}</p>
            <span className="review-badge">Ready to Issue</span>
          </div>
        </div>
        <div className="review-rows">
          <div className="rrow">
            <label>Department</label>
            <span>{draft.department || "—"}</span>
          </div>
          <div className="rrow">
            <label>Host</label>
            <span>{draft.host || "—"}</span>
          </div>
          <div className="rrow">
            <label>Purpose</label>
            <span>{draft.purpose || "—"}</span>
          </div>
          <div className="rrow">
            <label>Visitors</label>
            <span>
              {visitorCount} visitor{visitorCount > 1 ? "s" : ""} total
            </span>
          </div>
          <div className="rrow">
            <label>Vehicle{draft.vehicles.length > 1 ? "s" : ""}</label>
            <span>{draft.hasVehicle ? `${draft.vehicles.length} vehicle(s)` : "No vehicle"}</span>
          </div>
          <div className="rrow">
            <label>Date</label>
            <span>{date || now}</span>
          </div>
          <div className="rrow">
            <label>Time</label>
            <span>{time || ""}</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEditStep(2)}>
          Edit Identity
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEditStep(3)}>
          Edit Visit
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEditStep(4)}>
          Edit Vehicle
        </button>
      </div>

      <button type="button" className="btn btn-primary" disabled={submitting} onClick={onSubmit}>
        {submitting ? "Submitting…" : submitLabel}
      </button>
    </div>
  );
}

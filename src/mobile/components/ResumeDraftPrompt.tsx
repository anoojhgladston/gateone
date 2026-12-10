"use client";

import { Icon } from "@/lib/icons";
import type { MobileEntryDraft } from "@/mobile/flows/types";

function elapsed(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins < 1) return "just now";
  if (mins === 1) return "1 minute ago";
  if (mins < 60) return `${mins} minutes ago`;
  const hrs = Math.round(mins / 60);
  return hrs === 1 ? "1 hour ago" : `${hrs} hours ago`;
}

/** Ported to the .overlay-bg / .drawer pattern from the mobile prototype. */
export function ResumeDraftPrompt({
  candidate,
  onResume,
  onDiscard,
}: {
  candidate: MobileEntryDraft;
  onResume: () => void;
  onDiscard: () => void;
}) {
  return (
    <>
      <div className="overlay-bg" />
      <div className="drawer">
        <div className="drawer-handle" />
        <div className="drawer-body">
          <div className="drawer-hdr">
            <h3>Resume previous registration?</h3>
          </div>
          <div className="id-card-mini">
            <div className="av av-sm">
              <Icon name="history" />
            </div>
            <div>
              <h4>{candidate.name || "Unnamed visitor"}</h4>
              <p>Last updated {elapsed(candidate.updatedAt)}</p>
            </div>
          </div>
          <div className="modal-acts">
            <button type="button" onClick={onDiscard} className="btn btn-secondary">
              Discard
            </button>
            <button type="button" onClick={onResume} className="btn btn-primary">
              Resume
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

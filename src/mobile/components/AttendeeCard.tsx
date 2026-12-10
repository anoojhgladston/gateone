"use client";

import { Icon } from "@/lib/icons";
import type { AdditionalVisitorDraft } from "@/mobile/flows/types";

export function AttendeeCard({
  visitor,
  onEdit,
  onDelete,
}: {
  visitor: AdditionalVisitorDraft;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mobile-card flex items-center gap-3 rounded-2xl p-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--m-brand-soft)] text-[var(--m-brand)]">
        <Icon name="user" className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-[var(--m-ink)]">{visitor.name || "Unnamed visitor"}</div>
        <div
          className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold ${
            visitor.verified ? "text-[var(--m-green)]" : "text-[var(--m-amber)]"
          }`}
        >
          <Icon name={visitor.verified ? "check" : "warn"} className="h-3 w-3" />
          {visitor.verified ? "Identity verified" : "Verification pending"}
        </div>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit visitor"
        className="mobile-tap-target flex items-center justify-center rounded-full border border-[var(--m-line)]"
      >
        <Icon name="edit" className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete visitor"
        className="mobile-tap-target flex items-center justify-center rounded-full border border-[var(--m-line)] text-[var(--m-red)]"
      >
        <Icon name="close" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

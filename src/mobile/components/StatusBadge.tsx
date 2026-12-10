"use client";

import type { MobilePassStatus } from "@/shared/services/mobileMeta";

const STYLE: Record<MobilePassStatus, { cls: string; style?: React.CSSProperties; label: string }> = {
  Approved: { cls: "badge badge-green", label: "Approved" },
  CheckedIn: { cls: "badge", style: { background: "#EAF1FE", color: "#2563EB" }, label: "Checked In" },
  Pending: { cls: "badge badge-amber", label: "Pending" },
  Rejected: { cls: "badge badge-red", label: "Rejected" },
  Expired: { cls: "badge", style: { background: "#FDEEE4", color: "#EA580C" }, label: "Expired" },
};

/** Ported to the .badge-* pattern from the mobile prototype. */
export function StatusBadge({ status }: { status: MobilePassStatus }) {
  const s = STYLE[status];
  return (
    <span className={s.cls} style={s.style}>
      <span className="dot" style={{ background: "currentColor" }} />
      {s.label}
    </span>
  );
}

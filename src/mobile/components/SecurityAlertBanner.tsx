"use client";

import { Icon } from "@/lib/icons";

/** Ported to the .lookup-result-card lr-blocked / lr-watch pattern. */
export function SecurityAlertBanner({ alerts, blocking }: { alerts: string[]; blocking?: boolean }) {
  if (!alerts.length) return null;
  return (
    <div className={`lookup-result-card mobile-fade-up ${blocking ? "lr-blocked" : "lr-watch"}`}>
      <div style={{ padding: "12px 16px", display: "flex", gap: 10, alignItems: "flex-start" }}>
        <span style={{ color: blocking ? "var(--red)" : "var(--amber)", flexShrink: 0, marginTop: 2 }}>
          <Icon name="warn" />
        </span>
        <div>
          <strong style={{ display: "block", fontSize: 13, fontWeight: 700, color: blocking ? "var(--red)" : "var(--amber)" }}>
            {blocking ? "Security alert" : "Security notice"}
          </strong>
          <ul style={{ margin: "4px 0 0", paddingLeft: 16, fontSize: 12, color: "var(--ink)" }}>
            {alerts.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

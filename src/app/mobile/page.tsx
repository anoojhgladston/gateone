"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { MobileShell } from "@/mobile/layouts/MobileShell";
import { Icon } from "@/lib/icons";
import { MobileIcon } from "@/shared/components/MobileIcon";
import { useMobileTheme } from "@/mobile/services/theme";
import { parseEntry, timeInside, initials, isOverstay } from "@/shared/utils/format";
import { PRE_APPROVED_TODAY } from "@/mobile/services/preApprovedMock";

export default function MobileHomePage() {
  const router = useRouter();
  const user = useStore((s) => s.user);
  const gate = useStore((s) => s.gate);
  const shift = useStore((s) => s.shift);
  const visitors = useStore((s) => s.visitors);
  const openExit = useStore((s) => s.openExit);
  const { theme, toggleTheme } = useMobileTheme();

  const [phone, setPhone] = useState("");

  const insideList = visitors.filter((v) => v.status === "Inside");
  const inside = insideList.length;
  const vehiclesInside = insideList.filter((v) => v.vehicle === "Yes").length;
  const todayStr = new Date().toDateString();
  const today = visitors.filter((v) => {
    const d = parseEntry(v.entryTime);
    return d && d.toDateString() === todayStr;
  }).length;
  const exitedToday = visitors.filter((v) => {
    const d = v.exitTime ? parseEntry(v.exitTime) : null;
    return d && d.toDateString() === todayStr;
  }).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <MobileShell showHeader={false}>
      <div className="home-header">
        <div className="home-top">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="home-meta">
              {gate} · {shift}
            </div>
            <div className="home-name">
              {greeting},
              <br />
              <span>{user?.name || "Officer"}</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <button type="button" className="home-theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
              <MobileIcon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <div className="home-av">
              <Icon name="shield" />
            </div>
          </div>
        </div>
        <div className="stats-row">
          <div className="stat-item">
            <div className="stat-val">{today}</div>
            <div className="stat-lbl">Today</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{inside}</div>
            <div className="stat-lbl">Inside</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{vehiclesInside}</div>
            <div className="stat-lbl">Vehicles</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{exitedToday}</div>
            <div className="stat-lbl">Exited</div>
          </div>
        </div>
      </div>

      <div className="home-body">
        {/* Quick Visitor Entry */}
        <div className="home-phone-entry">
          <span className="hpe-fast">Fast</span>
          <div className="hpe-title">Quick Visitor Entry</div>
          <div className="hpe-sub">Enter mobile number to begin registration</div>
          <div className="hpe-row">
            <button type="button" className="cc-btn">
              <span className="cc-flag">🇦🇪</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>+971</span>
            </button>
            <input
              className="field-input hpe-input"
              type="tel"
              inputMode="numeric"
              placeholder="50 000 0000"
              autoComplete="off"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ""))}
            />
          </div>
          <button type="button" className="hpe-continue-btn" onClick={() => router.push("/mobile/direct-entry")}>
            Continue <Icon name="arrowRight" />
          </button>
        </div>

        {/* Other Operations */}
        <div className="section-hdr" style={{ marginBottom: 12 }}>
          <h3>Other Operations</h3>
        </div>
        <div className="action-grid">
          <button type="button" className="action-card" onClick={() => router.push("/mobile/pre-approved")}>
            <div className="ac-ico">
              <MobileIcon name="qrCode" />
            </div>
            <div className="ac-title">Pre-Approved</div>
            <div className="ac-sub">Scan &amp; verify QR</div>
            <div className="ac-tag">
              <Icon name="scan" /> Scan
            </div>
          </button>
          <button type="button" className="action-card" onClick={() => router.push("/mobile/display-qr")}>
            <div className="ac-ico">
              <Icon name="smartphone" />
            </div>
            <div className="ac-title">Visitor QR</div>
            <div className="ac-sub">Self check-in</div>
            <div className="ac-tag">
              <Icon name="arrowRight" /> Generate
            </div>
          </button>
          <button type="button" className="action-card ac-exit" disabled title="Coming in a later phase">
            <div className="ac-ico">
              <Icon name="exitIcon" />
            </div>
            <div className="ac-title">Exit</div>
            <div className="ac-sub">Mark visitor exit</div>
            <div className="ac-tag">
              <Icon name="arrowRight" /> Manage
            </div>
          </button>
        </div>

        {/* Inside Now */}
        {inside > 0 && (
          <>
            <div className="inside-now-section">
              <div className="inside-now-header">
                <h3>Inside Now</h3>
                <span className="ins-badge">
                  <i /> {inside} visitor{inside !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <div className="inside-quick-list">
              {insideList.slice(0, 3).map((v) => (
                <div className="inside-quick-item" key={v.id}>
                  <div className="iq-av">{initials(v.name)}</div>
                  <div className="iq-info">
                    <div className="iq-name">{v.name}</div>
                    <div className="iq-sub">
                      {v.department || ""} · {v.employee || ""}
                    </div>
                  </div>
                  <div className="iq-right-stack">
                    <span className="iq-dur" style={isOverstay(v) ? { color: "var(--amber)" } : undefined}>
                      {timeInside(v)}
                    </span>
                    <button type="button" className="iq-exit-pill" onClick={() => openExit(v.id)}>
                      Exit
                    </button>
                  </div>
                </div>
              ))}
              {inside >= 3 && (
                <div className="inside-view-all">
                  View all {inside} <Icon name="arrowRight" />
                </div>
              )}
            </div>
          </>
        )}

        {/* Pre-Approved Today */}
        <div className="section-hdr">
          <h3>Pre-Approved Today</h3>
          <button
            type="button"
            className="see-all"
            onClick={() => router.push("/mobile/pre-approved")}
          >
            {PRE_APPROVED_TODAY.length} expected →
          </button>
        </div>
        <div className="pa-today-queue">
          {PRE_APPROVED_TODAY.map((p) => (
            <div className="pa-today-item" key={p.id}>
              <div className="pa-today-av">{initials(p.name)}</div>
              <div className="pa-today-info">
                <div className="pa-today-name">{p.name}</div>
                <div className="pa-today-sub">
                  {p.department} · {p.employee}
                </div>
              </div>
              <span className="pa-today-slot">{p.timeSlot}</span>
              <button
                type="button"
                className="pa-today-btn"
                onClick={() => router.push("/mobile/pre-approved")}
                aria-label={`Verify ${p.name}`}
              >
                Verify
              </button>
            </div>
          ))}
        </div>
      </div>
    </MobileShell>
  );
}

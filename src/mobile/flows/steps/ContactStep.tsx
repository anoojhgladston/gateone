"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/store/useStore";
import { sharedApi } from "@/shared/api";
import { COUNTRIES } from "@/shared/utils/constants";
import { validUaeMobile, initials } from "@/shared/utils/format";
import { getPreviousVisitorSummary, getSecurityFlag } from "@/shared/services/security";
import { Icon } from "@/lib/icons";
import type { MobileEntryDraft } from "@/mobile/flows/types";

export function ContactStep({
  draft,
  patch,
  onAdvance,
  onBack,
  mode = "staff",
}: {
  draft: MobileEntryDraft;
  patch: (p: Partial<MobileEntryDraft>) => void;
  onAdvance: () => void;
  onBack: () => void;
  mode?: "staff" | "public";
}) {
  const visitors = useStore((s) => s.visitors);
  const [countryOpen, setCountryOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [previous, setPrevious] = useState<{ visitor: { name: string }; visitCount: number; lastHost: string } | null>(
    null
  );
  const [blocked, setBlocked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rawDigits = draft.phone.replace(/\D/g, "");
  const isComplete = draft.countryDial === "+971" ? validUaeMobile(rawDigits) : rawDigits.length >= 7;

  // Debounced lookup — surfaces a returning-visitor match or a blacklist warning.
  // Does not advance the wizard on its own; the visitor always confirms via Continue.
  useEffect(() => {
    setPrevious(null);
    setBlocked(false);
    if (timer.current) clearTimeout(timer.current);
    if (!isComplete) return;

    timer.current = setTimeout(async () => {
      setChecking(true);
      const combined = draft.countryDial.replace("+", "") + rawDigits;
      const flag = getSecurityFlag(combined);
      if (flag === "blacklist") {
        setChecking(false);
        setBlocked(true);
        return;
      }
      const summary = getPreviousVisitorSummary(combined, visitors);
      await sharedApi.lookupMobile(combined, visitors); // simulated latency, matches iPad behaviour
      setChecking(false);
      if (summary) setPrevious(summary);
    }, 250);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.phone, draft.countryDial]);

  function updateVisitor() {
    if (!previous) return;
    patch({
      reusedPrevious: true,
      previousVisitCount: previous.visitCount,
      previousLastHost: previous.lastHost,
      name: previous.visitor.name,
    });
  }

  return (
    <>
      <div className="entry-section">
        <div className="es-title">Visitor Contact</div>
        <p className="es-sub">
          {mode === "public"
            ? "Enter your mobile number to begin."
            : "Enter the visitor's mobile number to check for returning visitors."}
        </p>

        <div className="field">
          <label className="field-label">Mobile Number *</label>
          <div className="phone-row" style={{ position: "relative" }}>
            <button type="button" className="cc-btn" onClick={() => setCountryOpen((o) => !o)}>
              <span className="cc-flag">{draft.countryFlag}</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{draft.countryDial}</span>
            </button>
            <input
              className="field-input"
              style={{ flex: 1 }}
              type="tel"
              inputMode="numeric"
              autoFocus
              value={draft.phone}
              onChange={(e) => patch({ phone: e.target.value.replace(/[^\d\s]/g, "") })}
              placeholder="50 000 0000"
              autoComplete="off"
            />
            {countryOpen && (
              <div className="host-suggestions" style={{ top: "calc(100% + 4px)", maxHeight: 220 }}>
                {COUNTRIES.map((c) => (
                  <div
                    key={c.dial}
                    className="host-sug-item"
                    onClick={() => {
                      patch({ countryDial: c.dial, countryFlag: c.flag });
                      setCountryOpen(false);
                    }}
                  >
                    <span className="cc-flag">{c.flag}</span> {c.dial} — {c.name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {checking && (
          <div className="auto-adv-banner">
            <div className="auto-adv-spinner" />
            <div className="auto-adv-text">Checking database…</div>
          </div>
        )}

        {blocked && (
          <div className="lookup-result-card lr-blocked">
            <div className="lrc-block-text">
              <Icon name="warn" /> This mobile number is on the blacklist — entry cannot proceed automatically.
            </div>
          </div>
        )}

        {previous && (
          <div className="hpe-visitor-card">
            <div className="hpe-av">{initials(previous.visitor.name)}</div>
            <div className="hpe-info">
              <div className="hpe-name">{previous.visitor.name}</div>
              <div className="hpe-meta">
                {previous.visitCount} previous visit{previous.visitCount !== 1 ? "s" : ""} · Returning visitor
              </div>
            </div>
            <div className="hpe-visitor-actions">
              <button type="button" className="hpe-qp" disabled title="Coming in a later phase">
                Quick Pass
              </button>
              <button type="button" className="hpe-cont" onClick={updateVisitor}>
                Update Visitor
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bottom-action">
        <button type="button" className="ba-btn-secondary" onClick={onBack}>
          <Icon name="arrowLeft" /> Back
        </button>
        <button type="button" className="ba-btn-primary" disabled={!isComplete || blocked} onClick={onAdvance}>
          Continue <Icon name="arrowRight" />
        </button>
      </div>
    </>
  );
}

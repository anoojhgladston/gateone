"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { OFFICERS, GATES, SHIFTS } from "@/shared/utils/constants";

/**
 * Mobile-native sign-in — ported to the .login-page / .login-hero /
 * .login-form pattern from the mobile prototype.
 *
 * NOT a copy of src/app/login/page.tsx (protected, read-only). That page's
 * own submit handlers hardcode `router.push("/dashboard")`, so reusing it
 * for the mobile flow would always bounce the officer back to the iPad app
 * regardless of which experience they meant to open. This calls the exact
 * same shared session action (useStore.getState().login) so both apps
 * still share one officer session — it just stays on /mobile afterward.
 */
export function MobileLogin() {
  const login = useStore((s) => s.login);
  const gate0 = useStore((s) => s.gate);
  const shift0 = useStore((s) => s.shift);

  const [officer, setOfficer] = useState(OFFICERS[0]);
  const [gate, setGate] = useState(gate0);
  const [shift, setShift] = useState(shift0);
  const [pin, setPin] = useState("");

  function submit() {
    if (pin.length < 4) return;
    login(officer, gate, shift);
  }

  return (
    <div className="mobile-app">
      <div className="login-page">
        <div className="login-hero">
          <div className="login-logo">
            <Icon name="shield" />
          </div>
          <div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,.5)", fontWeight: 600, marginBottom: 6 }}>
              Security Access Console
            </div>
            <h1>GateOne Mobile</h1>
            <p>Fast, Secure, Verified Access</p>
          </div>
          <div className="login-stats">
            <span className="login-stat">
              <i /> Main Gate Online
            </span>
            <span className="login-stat">
              <i /> System Active
            </span>
          </div>
        </div>
        <div className="login-form">
          <h2>Officer Sign In</h2>
          <div className="field">
            <label>Officer</label>
            <select className="field-input" value={officer} onChange={(e) => setOfficer(e.target.value)}>
              {OFFICERS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Gate</label>
              <select className="field-input" value={gate} onChange={(e) => setGate(e.target.value)}>
                {GATES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Shift</label>
              <select className="field-input" value={shift} onChange={(e) => setShift(e.target.value)}>
                {SHIFTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Security PIN</label>
            <input
              className="field-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••"
              autoComplete="off"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={submit}>
            <Icon name="arrowRight" /> Start Secure Shift
          </button>
          <div className="login-divider">or</div>
          <div className="bio-row">
            <button type="button" className="bio-btn" onClick={submit}>
              <Icon name="scan" /> Face ID
            </button>
            <button type="button" className="bio-btn" onClick={submit}>
              <Icon name="fingerprint" /> Fingerprint
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

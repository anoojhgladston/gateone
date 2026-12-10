"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Icon, BrandLogo } from "@/lib/icons";
import { OFFICERS, GATES, SHIFTS } from "@/lib/constants";

function LxnNet() {
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
      <g>
        <line className="ln" x1="300" y1="170" x2="700" y2="300" />
        <line className="ln" x1="220" y1="330" x2="470" y2="430" />
        <line className="ln" x1="910" y1="250" x2="650" y2="500" />
        <line className="ln" x1="120" y1="90" x2="780" y2="110" />
        <line className="ln" x1="700" y1="300" x2="470" y2="430" />
      </g>
      <g className="g1">
        <line className="ln" x1="120" y1="90" x2="300" y2="170" />
        <line className="ln" x1="300" y1="170" x2="220" y2="330" />
        <line className="ln" x1="120" y1="90" x2="220" y2="330" />
        <circle className="nd pz" cx="120" cy="90" r="3.5" />
        <circle className="nd" cx="300" cy="170" r="2.5" />
        <circle className="nd pz b" cx="220" cy="330" r="3" />
      </g>
      <g className="g2">
        <line className="ln" x1="780" y1="110" x2="910" y2="250" />
        <line className="ln" x1="910" y1="250" x2="700" y2="300" />
        <line className="ln" x1="780" y1="110" x2="700" y2="300" />
        <circle className="nd pz c" cx="780" cy="110" r="3.5" />
        <circle className="nd" cx="910" cy="250" r="2.5" />
        <circle className="nd pz" cx="700" cy="300" r="3" />
      </g>
      <g className="g3">
        <line className="ln" x1="470" y1="430" x2="650" y2="500" />
        <line className="ln" x1="470" y1="430" x2="340" y2="520" />
        <line className="ln" x1="650" y1="500" x2="340" y2="520" />
        <circle className="nd pz b" cx="470" cy="430" r="3.5" />
        <circle className="nd" cx="650" cy="500" r="2.5" />
        <circle className="nd pz c" cx="340" cy="520" r="3" />
      </g>
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const login = useStore((s) => s.login);
  const toast = useStore((s) => s.toast);
  const gate0 = useStore((s) => s.gate);
  const shift0 = useStore((s) => s.shift);

  const [officer, setOfficer] = useState(OFFICERS[0]);
  const [pin, setPin] = useState("");
  const [gate, setGate] = useState(gate0);
  const [shift, setShift] = useState(shift0);

  const doLogin = () => {
    if (pin.length < 4) {
      toast("Enter your 4-digit security PIN", "warn", "PIN required");
      document.getElementById("loginPinInput")?.focus();
      return;
    }
    login(officer, gate, shift);
    router.push("/dashboard");
  };

  const bioAuth = () => {
    login(officer, gate, shift);
    toast("Biometric verified · " + gate, "success", "Welcome, " + officer);
    router.push("/dashboard");
  };

  return (
    <div className="login">
      <div className="lxn-net" aria-hidden="true">
        <LxnNet />
      </div>
      <div className="login-stage">
        <div className="login-strip">
          <span className="lxn-stat s1">
            <i /> Main Gate Online
          </span>
          <span className="lxn-stat s2">
            <i /> Visitor Engine Active
          </span>
          <span className="lxn-stat s3">
            <i /> Vehicle Recognition Ready
          </span>
          <span className="lxn-stat s4">
            <i /> Database Connected
          </span>
        </div>

        <section className="lxn-side">
          <div className="lxn-brandbig">
            <div className="login-logo">
              <BrandLogo />
            </div>
            <div>
              <span className="lxn-kicker">GateOne</span>
              <div className="lxn-h">Fast, Secure, Verified Access</div>
            </div>
          </div>
          <div className="lxn-capabilities" aria-label="GateOne capabilities">
            <div className="lxn-cap k1">
              <div className="ic">
                <Icon name="plusUser" />
              </div>
              <div className="v">Visitor</div>
              <div className="l">Registration</div>
              <div className="cap-note">Fast guided entry workflow</div>
            </div>
            <div className="lxn-cap k2">
              <div className="ic">
                <Icon name="shield" />
              </div>
              <div className="v">Identity</div>
              <div className="l">Verification</div>
              <div className="cap-note">EID and passport capture</div>
            </div>
            <div className="lxn-cap k3">
              <div className="ic">
                <Icon name="building" />
              </div>
              <div className="v">Gate</div>
              <div className="l">Operations</div>
              <div className="cap-note">Entry, pass and exit control</div>
            </div>
          </div>
        </section>

        <div className="lxn-cardwrap">
          <div className="login-card">
            <div className="login-brand">
              <div className="login-logo">
                <BrandLogo />
              </div>
              <div>
                <h1>GateOne</h1>
                <p>Fast, Secure, Verified Access</p>
              </div>
            </div>
            <div className="login-lbl">Secure officer access</div>
            <div className="login-form">
              <div className="lf-field">
                <label>Security Officer</label>
                <div className="lf-control">
                  <Icon name="user" />
                  <select
                    className="lf-input"
                    id="loginOfficer"
                    value={officer}
                    onChange={(e) => setOfficer(e.target.value)}
                  >
                    {OFFICERS.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="lf-field">
                <label>Security PIN</label>
                <div className="lf-control">
                  <Icon name="shield" />
                  <input
                    className="lf-input lf-pin"
                    id="loginPinInput"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••"
                    autoComplete="off"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") doLogin();
                    }}
                  />
                </div>
              </div>
              <div className="lf-two">
                <div className="lf-field">
                  <label>Gate</label>
                  <div className="lf-control">
                    <Icon name="building" />
                    <select
                      className="lf-input"
                      id="loginGate"
                      value={gate}
                      onChange={(e) => setGate(e.target.value)}
                    >
                      {GATES.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="lf-field">
                  <label>Shift</label>
                  <div className="lf-control">
                    <Icon name="clock" />
                    <select
                      className="lf-input"
                      id="loginShift"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                    >
                      {SHIFTS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <button className="login-submit" id="loginBtn" onClick={doLogin}>
                <Icon name="arrowRight" /> Start Secure Shift
              </button>
              <div className="login-or">or</div>
              <div className="bio-strip">
                <button className="bio-btn" id="bioFace" onClick={bioAuth}>
                  <Icon name="scan" /> Face ID
                </button>
                <button className="bio-btn" id="bioFp" onClick={bioAuth}>
                  <Icon name="fingerprint" /> Fingerprint
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

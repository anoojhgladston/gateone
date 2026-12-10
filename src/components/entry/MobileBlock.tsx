"use client";

import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { initials, formatExpiry } from "@/lib/format";
import type { Visitor } from "@/lib/types";

function FoundCard({ v }: { v: Visitor }) {
  const quickPass = useStore((s) => s.quickPass);
  const updateInformation = useStore((s) => s.updateInformation);
  return (
    <div className="found">
      <div className="found-top">
        <div className="found-av">{initials(v.name)}</div>
        <div>
          <div className="ft-nm">{v.name || "Visitor"}</div>
          <div className="ft-sub">
            {v.entryType || "Visitor"} · Last visit {v.entryTime || "—"}
          </div>
        </div>
        <span className="found-ok">
          <Icon name="check" /> Found
        </span>
      </div>
      <div className="found-grid">
        <div className="fg-item">
          <label>Mobile</label>
          <div>{v.phone || "—"}</div>
        </div>
        <div className="fg-item">
          <label>Emirates ID</label>
          <div>{v.eid || "—"}</div>
        </div>
        <div className="fg-item">
          <label>Employer</label>
          <div>{v.employer || "—"}</div>
        </div>
        <div className="fg-item">
          <label>ID Expiry</label>
          <div>{formatExpiry(v.eidExpiry || v.passportExpiry) || "—"}</div>
        </div>
      </div>
      <div className="found-acts">
        <button className="btn" onClick={quickPass}>
          <Icon name="bolt" /> Quick Pass
        </button>
        <button className="btn secondary" onClick={updateInformation}>
          <Icon name="refresh" /> Update
        </button>
      </div>
    </div>
  );
}

export function MobileBlock({
  phone,
  blocked,
  alreadyIn,
}: {
  phone: string;
  blocked: boolean;
  alreadyIn: Visitor | undefined;
}) {
  const cc = useStore((s) => s.entryCC);
  const openCountry = useStore((s) => s.openCountry);
  const onMobileInput = useStore((s) => s.onMobileInput);
  const checking = useStore((s) => s.mobileChecking);
  const entryRepeat = useStore((s) => s.entryRepeat);
  const entryFlow = useStore((s) => s.entryFlow);

  const done = phone.length >= 9;

  let result: React.ReactNode = null;
  if (done) {
    if (checking) {
      result = (
        <div className="checking">
          <div className="spinner" />
          Checking database…
        </div>
      );
    } else if (blocked) {
      result = (
        <div className="res-banner rb block">
          <div className="rb-ico">
            <Icon name="warn" />
          </div>
          <div>
            <strong>Blacklisted — Entry Denied</strong>
            <p>This number is flagged. Do not issue a pass. Contact the security manager.</p>
          </div>
        </div>
      );
    } else if (alreadyIn) {
      result = (
        <div className="res-banner rb inside">
          <div className="rb-ico">
            <Icon name="clock" />
          </div>
          <div>
            <strong>{alreadyIn.name} is already inside</strong>
            <p>Process exit before re-entry.</p>
          </div>
        </div>
      );
    } else if (entryRepeat) {
      result = <FoundCard v={entryRepeat} />;
    } else if (entryFlow === "quick") {
      result = (
        <div className="res-banner rb new">
          <div className="rb-ico">
            <Icon name="bolt" />
          </div>
          <div>
            <strong>Quick Pass ready</strong>
            <p>Returning visitor details loaded below. Review &amp; issue.</p>
          </div>
        </div>
      );
    } else {
      result = (
        <div className="res-banner rb new">
          <div className="rb-ico">
            <Icon name="user" />
          </div>
          <div>
            <strong>New visitor</strong>
            <p>No prior record — continue to verify identity below.</p>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="block" id="mobBlock">
      <div className="block-hd">
        <div className={`block-step ${done ? "done" : ""}`}>
          <Icon name={done ? "check" : "smartphone"} />
        </div>
        <div className="ht">
          <h3>Mobile Number</h3>
          <p>Database check runs automatically</p>
        </div>
      </div>
      <div className="block-body">
        <div className="mobile-row">
          <button type="button" className="cc-btn" onClick={openCountry}>
            <span className="cc-flag">{cc.flag}</span>
            <span>{cc.dial}</span>
            <span className="cc-chev">
              <Icon name="chevron" />
            </span>
          </button>
          <input
            id="phoneInput"
            type="tel"
            inputMode="numeric"
            placeholder="50 123 4567"
            value={phone}
            onChange={(e) => onMobileInput(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div id="mobResult">{result}</div>
      </div>
    </div>
  );
}

"use client";

import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { initials, formatExpiry } from "@/lib/format";
import { DEPARTMENTS } from "@/lib/constants";
import type { EntryData } from "@/lib/types";
import { GroupBlock } from "./GroupBlock";
import { VehicleBlock } from "./VehicleBlock";

function QuickVerified({ d }: { d: EntryData }) {
  return (
    <div className="block reveal">
      <div className="block-body" style={{ paddingTop: 18 }}>
        <div className="quick-verified">
          <div className="qv-av">{initials(d.name)}</div>
          <div className="qv-t">
            <div className="qv-n">{d.name || "Visitor"}</div>
            <div className="qv-s">
              {d.idType === "passport" ? "Passport" : "Emirates ID"} · {d.eid || d.passportNumber || "—"} ·
              Expiry {formatExpiry(d.idType === "passport" ? d.passportExpiry : d.eidExpiry) || "—"}
            </div>
          </div>
          <span className="qv-ok">
            <Icon name="check" /> Quick Verified
          </span>
        </div>
      </div>
    </div>
  );
}

function PrimaryVisitBlock({ d }: { d: EntryData }) {
  const updateEntryField = useStore((s) => s.updateEntryField);
  return (
    <div className="av-sub primary-visit">
      <div className="av-sub-hd">
        <div className="av-sub-ico">
          <Icon name="briefcase" />
        </div>
        <div>
          <h4>
            Visit Details <span className="optional-pill">Optional</span>
          </h4>
          <p>Capture host and department only when required by the gate policy</p>
        </div>
      </div>
      <div className="visit-grid">
        <label className="visit-field">
          <span>Department Name</span>
          <select
            className="select"
            value={d.department}
            onChange={(e) => updateEntryField("department", e.target.value)}
          >
            <option value="">Not required</option>
            {DEPARTMENTS.map((dep) => (
              <option key={dep} value={dep}>
                {dep}
              </option>
            ))}
          </select>
        </label>
        <label className="visit-field">
          <span>Whom to Meet</span>
          <input
            value={d.employee || ""}
            placeholder="Optional host name"
            onChange={(e) => updateEntryField("employee", e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

export function DetailsBlock({ d, flow }: { d: EntryData; flow: string | null }) {
  return (
    <>
      {flow === "quick" && <QuickVerified d={d} />}
      <div className="block av-card reveal">
        <div className="block-hd">
          <div className="block-step done">
            <Icon name="users" />
          </div>
          <div className="ht">
            <h3>Additional Visitors &amp; Vehicles</h3>
            <p>Optional · add group members or a vehicle, then issue</p>
          </div>
        </div>
        <div className="block-body">
          <PrimaryVisitBlock d={d} />
          <div className="av-divider" />
          <GroupBlock d={d} />
          <div className="av-divider" />
          <VehicleBlock d={d} />
        </div>
      </div>
    </>
  );
}

export function IssueCTA({ d }: { d: EntryData }) {
  const issuePass = useStore((s) => s.issuePass);
  const vc = d.vehicleMode === "no" ? 0 : d.vehicles.filter((v) => v.plate).length;
  const gc = d.groupCount;
  const bits = [
    d.name || "Visitor",
    gc > 0 ? "+" + gc + " group" : "Solo",
    vc > 0 ? vc + " vehicle" + (vc > 1 ? "s" : "") : "No vehicle",
  ];
  return (
    <>
      <div className="cta-context">
        <Icon name="check" /> {bits.join(" · ")}
      </div>
      <button type="button" className="btn lg cta-issue" onClick={() => issuePass()}>
        <Icon name="shield" /> Issue WhatsApp Pass
      </button>
    </>
  );
}

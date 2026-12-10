"use client";

import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { formatExpiry } from "@/lib/format";
import { DUMMY_EID } from "@/lib/constants";
import type { EntryData } from "@/lib/types";

function IdCell({
  label,
  field,
  value,
  cls = "",
}: {
  label: string;
  field: keyof EntryData;
  value: string;
  cls?: string;
}) {
  const editing = useStore((s) => s.idEditing);
  const editIdentity = useStore((s) => s.editIdentity);
  return (
    <div className={`id-cell ${cls}`.trim()}>
      <label>{label}</label>
      {editing ? (
        <input value={value} onChange={(e) => editIdentity(field, e.target.value)} />
      ) : (
        <div>{value}</div>
      )}
    </div>
  );
}

function EidCard({ d }: { d: EntryData }) {
  const editing = useStore((s) => s.idEditing);
  const editIdentity = useStore((s) => s.editIdentity);
  const toggleIdEdit = useStore((s) => s.toggleIdEdit);
  const rescanIdentity = useStore((s) => s.rescanIdentity);

  const nm = d.name || DUMMY_EID.name;
  const ei = d.eid || DUMMY_EID.eid;
  const nt = d.nationality || DUMMY_EID.nationality;
  const ex = formatExpiry(d.eidExpiry || DUMMY_EID.eidExpiry);
  const ge = d.gender || DUMMY_EID.gender;
  const em = d.employer || DUMMY_EID.employer;
  const oc = d.occupation || DUMMY_EID.occupation;
  const backDone = d.eidBackScanned;

  return (
    <div className={`idcard ${editing ? "editable" : ""}`.trim()}>
      <div className="idcard-hd">
        <span className="id-type">
          <Icon name="id" /> Emirates ID
        </span>
        <span className="id-ok">
          <Icon name="check" /> {backDone ? "Identity Verified" : "Front Verified"}
        </span>
      </div>
      <div className="id-name">
        {editing ? (
          <input value={nm} onChange={(e) => editIdentity("name", e.target.value)} />
        ) : (
          nm
        )}
      </div>
      <div className="id-grid">
        <IdCell label="Emirates ID" field="eid" value={ei} />
        <IdCell label="Nationality" field="nationality" value={nt} />
        <IdCell label="Expiry Date" field="eidExpiry" value={ex} />
        <IdCell label="Gender" field="gender" value={ge} />
        {backDone && (
          <>
            <IdCell label="Employer" field="employer" value={em} />
            <IdCell label="Occupation" field="occupation" value={oc} />
          </>
        )}
      </div>
      <div className="idcard-acts">
        <button className={`id-editbtn ${editing ? "on" : ""}`.trim()} onClick={toggleIdEdit}>
          <Icon name={editing ? "check" : "edit"} /> {editing ? "Done" : "Review Details"}
        </button>
        <button className="id-rescan" onClick={rescanIdentity}>
          <Icon name="scan" /> Capture Again
        </button>
      </div>
    </div>
  );
}

function PassportCard({ d }: { d: EntryData }) {
  const editing = useStore((s) => s.idEditing);
  const editIdentity = useStore((s) => s.editIdentity);
  const toggleIdEdit = useStore((s) => s.toggleIdEdit);
  const rescanIdentity = useStore((s) => s.rescanIdentity);

  const nm = d.name || DUMMY_EID.name;
  const pn = d.passportNumber || "P1234567A";
  const nt = d.nationality || DUMMY_EID.nationality;
  const ex = formatExpiry(d.passportExpiry || "2028-06-30");

  return (
    <div className={`idcard ${editing ? "editable" : ""}`.trim()}>
      <div className="idcard-hd">
        <span className="id-type">
          <Icon name="id" /> Passport
        </span>
        <span className="id-ok">
          <Icon name="check" /> Verified
        </span>
      </div>
      <div className="id-name">
        {editing ? (
          <input value={nm} onChange={(e) => editIdentity("name", e.target.value)} />
        ) : (
          nm
        )}
      </div>
      <div className="id-grid">
        <IdCell label="Passport No." field="passportNumber" value={pn} />
        <IdCell label="Nationality" field="nationality" value={nt} />
        <IdCell label="Expiry Date" field="passportExpiry" value={ex} cls="full" />
      </div>
      <div className="idcard-acts">
        <button className={`id-editbtn ${editing ? "on" : ""}`.trim()} onClick={toggleIdEdit}>
          <Icon name={editing ? "check" : "edit"} /> {editing ? "Done" : "Review Details"}
        </button>
        <button className="id-rescan" onClick={rescanIdentity}>
          <Icon name="scan" /> Capture Again
        </button>
      </div>
    </div>
  );
}

export function IdentityBlock({ d }: { d: EntryData }) {
  const setIdType = useStore((s) => s.setIdType);
  const openScan = useStore((s) => s.openScan);

  const isEid = d.idType !== "passport";
  const scanned = isEid
    ? d.eidFrontScanned && d.eidBackScanned
    : d.passportFrontScanned || d.passportVisaScanned;

  let chip: React.ReactNode = null;
  if (isEid) {
    if (d.eidFrontScanned && d.eidBackScanned)
      chip = (
        <div className="id-status done">
          <Icon name="check" /> Identity Fully Verified
        </div>
      );
    else if (d.eidFrontScanned) chip = <div className="id-status front">✓ Front Side Captured</div>;
  } else if (d.passportFrontScanned || d.passportVisaScanned) {
    chip = (
      <div className="id-status done">
        <Icon name="check" /> Identity Verified
      </div>
    );
  }

  // EID scan zones
  let eidZones: React.ReactNode = null;
  if (isEid) {
    const frontDone = !!d.eidFrontScanned;
    const backDone = !!d.eidBackScanned;
    if (frontDone && !backDone) {
      eidZones = (
        <div className="scan-grid">
          <div className="id-status done" style={{ justifyContent: "center", width: "100%", margin: "0 0 14px" }}>
            ✓ Front Side Captured
          </div>
          <button
            type="button"
            className="scan capture-btn next"
            id="eidBackZone"
            onClick={() => openScan("eid", "Back")}
          >
            <div className="scan-row">
              <div className="scan-ico">
                <Icon name="scan" />
              </div>
              <div className="scan-main">
                <strong>Back Scan</strong>
                <span>Tap to scan back side and complete verification</span>
              </div>
            </div>
          </button>
        </div>
      );
    } else if (backDone) {
      eidZones = (
        <div className="scan-grid">
          <button
            type="button"
            className="scan capture-btn done"
            id="eidBackZone"
            onClick={() => openScan("eid", "Back")}
          >
            <div className="scan-row">
              <div className="scan-ico">
                <Icon name="check" />
              </div>
              <div className="scan-main">
                <strong>✓ Emirates ID Verified</strong>
                <span>Front and back captured</span>
              </div>
            </div>
          </button>
        </div>
      );
    } else {
      eidZones = (
        <div className="scan-grid">
          <button
            type="button"
            className="scan capture-btn"
            id="eidFrontZone"
            onClick={() => openScan("eid", "Front")}
          >
            <div className="scan-row">
              <div className="scan-ico">
                <Icon name="scan" />
              </div>
              <div className="scan-main">
                <strong>Front Scan</strong>
                <span>Tap to scan Emirates ID front side</span>
              </div>
            </div>
          </button>
        </div>
      );
    }
  }

  const passportZones = (
    <div className="scan-grid">
      <button
        type="button"
        className={`scan capture-btn ${d.passportFrontScanned ? "done" : ""}`.trim()}
        id="passportFrontZone"
        onClick={() => openScan("passport", "Front")}
      >
        <div className="scan-row">
          <div className="scan-ico">
            <Icon name={d.passportFrontScanned ? "check" : "scan"} />
          </div>
          <div className="scan-main">
            <strong>{d.passportFrontScanned ? "✓ Passport Captured" : "Capture Passport"}</strong>
            <span>{d.passportFrontScanned ? "Passport verified" : "Tap to capture passport data page"}</span>
          </div>
        </div>
      </button>
    </div>
  );

  return (
    <div className="block reveal">
      <div className="block-hd">
        <div className={`block-step ${scanned ? "done" : ""}`}>
          {scanned ? <Icon name="check" /> : "2"}
        </div>
        <div className="ht">
          <h3>Identity Verification</h3>
          <p>Scan ID to auto-verify — no manual form</p>
        </div>
      </div>
      <div className="block-body">
        <div className="seg">
          <button className={`seg-tab ${isEid ? "sel" : ""}`.trim()} onClick={() => setIdType("eid")}>
            Emirates ID
          </button>
          <button
            className={`seg-tab ${!isEid ? "sel" : ""}`.trim()}
            onClick={() => setIdType("passport")}
          >
            Passport
          </button>
        </div>
        {isEid ? eidZones : passportZones}
        {chip}
        {isEid && d.eidFrontScanned && !d.eidBackScanned && (
          <div className="front-only-note">
            <Icon name="info" /> Only Back Scan is required now. Visitor details will unlock after back
            side capture.
          </div>
        )}
        {scanned && (
          <div id="idVerified">{isEid ? <EidCard d={d} /> : <PassportCard d={d} />}</div>
        )}
      </div>
    </div>
  );
}

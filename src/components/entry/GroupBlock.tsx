"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { initials, formatExpiry } from "@/lib/format";
import type { EntryData, GroupMember } from "@/lib/types";

function ScannedMemberRow({ i, m }: { i: number; m: GroupMember }) {
  const rescanMember = useStore((s) => s.rescanMember);
  const [open, setOpen] = useState(false);
  const mt = m.idType || "eid";
  const idLine = `${mt === "passport" ? "Passport" : "ID"}: ${m.eid || "—"}`;
  return (
    <div className={`gm-row ${open ? "open" : ""}`.trim()} id={`gm-${i}`}>
      <div className="gm-rowtop">
        <div className="gm-av">{initials(m.name || "M" + (i + 1))}</div>
        <div className="gm-id">
          <div className="gm-n">✓ {m.name || "Member " + (i + 1)}</div>
          <div className="gm-s">{idLine}</div>
        </div>
        <span className="gm-verified">
          <Icon name="check" /> {mt === "passport" ? "Passport Verified" : "Verified"}
        </span>
        <button type="button" className="gm-chev" onClick={() => setOpen((o) => !o)}>
          <Icon name="chevron" />
        </button>
      </div>
      <div className="gm-detail">
        <div className="gm-detail-in">
          <div className="gm-cell">
            <label>Full Name</label>
            <div>{m.name || "—"}</div>
          </div>
          <div className="gm-cell">
            <label>{mt === "passport" ? "Passport No." : "ID Number"}</label>
            <div>{m.eid || "—"}</div>
          </div>
          <div className="gm-cell">
            <label>Expiry</label>
            <div>{formatExpiry(m.expiry) || "—"}</div>
          </div>
        </div>
        <button type="button" className="gm-rescan" onClick={() => rescanMember(i)}>
          <Icon name="scan" /> Capture Again
        </button>
      </div>
    </div>
  );
}

function PendingMemberRow({ i, m }: { i: number; m: GroupMember }) {
  const setMemberIdType = useStore((s) => s.setMemberIdType);
  const openScan = useStore((s) => s.openScan);
  const mt = m.idType || "eid";

  let status: React.ReactNode;
  let scanUI: React.ReactNode;
  if (mt === "passport") {
    status = m.frontScanned ? <b>✓ Passport Captured</b> : "Passport not scanned";
    scanUI = (
      <label
        className={`grp-scan grp-scan-pass premium-card ${m.frontScanned ? "done" : ""}`.trim()}
        onClick={() => openScan("groupPass", String(i))}
      >
        <span>
          <Icon name={m.frontScanned ? "check" : "scan"} />{" "}
          {m.frontScanned ? "Passport Captured" : "Capture Passport"}
        </span>
      </label>
    );
  } else if (m.frontScanned && !m.backScanned) {
    status = <b>✓ Front Side Captured</b>;
    scanUI = (
      <div className="grp-scan-pair premium" style={{ gridTemplateColumns: "1fr" }}>
        <label className="grp-scan premium-card next" onClick={() => openScan("groupBack", String(i))}>
          <span>
            <Icon name="scan" /> Back Scan
          </span>
        </label>
      </div>
    );
  } else {
    status = "EID not scanned";
    scanUI = (
      <div className="grp-scan-pair premium" style={{ gridTemplateColumns: "1fr" }}>
        <label className="grp-scan premium-card" onClick={() => openScan("groupFront", String(i))}>
          <span>
            <Icon name="scan" /> Front Scan
          </span>
        </label>
      </div>
    );
  }

  return (
    <div className="grp-row" id={`grp-${i}`}>
      <div className="grp-num">{i + 1}</div>
      <div className="grp-info">
        <div
          className="gi-name"
          style={{ fontWeight: 800, background: "var(--paper)", padding: "10px 12px", borderRadius: 12 }}
        >
          Member {i + 1}
        </div>
        <div className="gi-id" style={{ background: "var(--paper)", padding: "8px 12px", borderRadius: 12 }}>
          {mt === "passport" ? "Passport" : "Emirates ID"} verification pending
        </div>
        <div className="gm-status">{status}</div>
      </div>
      <div className="gm-controls">
        <div className="gm-idtype">
          <button
            type="button"
            className={`gm-tt ${mt === "eid" ? "sel" : ""}`.trim()}
            onClick={() => setMemberIdType(i, "eid")}
          >
            EID
          </button>
          <button
            type="button"
            className={`gm-tt ${mt === "passport" ? "sel" : ""}`.trim()}
            onClick={() => setMemberIdType(i, "passport")}
          >
            Passport
          </button>
        </div>
        {scanUI}
      </div>
    </div>
  );
}

export function GroupBlock({ d }: { d: EntryData }) {
  const setGroupCount = useStore((s) => s.setGroupCount);
  const groupCount = useStore((s) => s.entryData.groupCount);

  let allScanned = d.groupCount > 0;
  const rows: React.ReactNode[] = [];
  for (let i = 0; i < d.groupCount; i++) {
    const m = d.groupMembers[i] || { name: "", eid: "", idType: "eid", scanned: false };
    if (!m.scanned) allScanned = false;
    rows.push(
      m.scanned ? (
        <ScannedMemberRow key={i} i={i} m={m} />
      ) : (
        <PendingMemberRow key={i} i={i} m={m} />
      )
    );
  }

  const pill = allScanned ? (
    <span className="gs-r ok">
      <Icon name="check" /> All IDs verified
    </span>
  ) : (
    <span className="gs-r req">All group IDs required</span>
  );

  const counts = [
    { n: 0, label: "Solo", sel: d.groupCount === 0 },
    { n: 1, label: "+1", sel: d.groupCount === 1 },
    { n: 2, label: "+2", sel: d.groupCount === 2 },
    { n: 3, label: "+3", sel: d.groupCount === 3 },
    { n: 4, label: "+4", sel: d.groupCount === 4 },
    { n: 5, label: "5+", sel: d.groupCount >= 5 },
  ];

  return (
    <div className="av-sub">
      <div className="av-sub-hd">
        <div className="av-sub-ico">
          <Icon name="users" />
        </div>
        <div>
          <h4>Group Members</h4>
          <p>Additional visitors in this group</p>
        </div>
      </div>
      <div className="gc-opts">
        {counts.map((c) => (
          <div
            key={c.label}
            className={`gc ${c.sel ? "sel" : ""}`.trim()}
            onClick={() => setGroupCount(c.n)}
          >
            {c.label}
          </div>
        ))}
      </div>
      {d.groupCount > 0 && (
        <div className="grp-summary">
          <span className="gs-l">
            Primary + {d.groupCount} member{d.groupCount > 1 ? "s" : ""}
          </span>
          {pill}
        </div>
      )}
      <div className="grp-row primary">
        <div className="grp-num">P</div>
        <div className="grp-info">
          <div className="gi-name" style={{ fontWeight: 800 }}>
            {d.name || "Primary Visitor"}
          </div>
          <div className="gi-id">Primary · Documents collected</div>
        </div>
        <span className="grp-tag">Primary</span>
      </div>
      {rows}
      {d.groupCount >= 5 && (
        <button
          type="button"
          className="btn secondary small gm-add"
          onClick={() => setGroupCount(groupCount + 1)}
          style={{ width: "100%" }}
        >
          + Add member
        </button>
      )}
    </div>
  );
}

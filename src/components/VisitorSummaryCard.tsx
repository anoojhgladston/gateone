"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { formatExpiry } from "@/lib/format";
import type { EntryData } from "@/lib/types";

function Row({
  label,
  value,
  cls = "",
}: {
  label: string;
  value: React.ReactNode;
  cls?: string;
}) {
  return (
    <div className={`vs-row demo-row ${cls}`.trim()}>
      <label>{label}</label>
      <div className="v">{value || "—"}</div>
    </div>
  );
}

export function VisitorSummaryCard({ d }: { d: EntryData }) {
  const gate = useStore((s) => s.gate);
  const cc = useStore((s) => s.entryCC);
  const [open, setOpen] = useState(false);

  const scanned =
    d.idType === "passport"
      ? d.passportFrontScanned || d.passportVisaScanned
      : d.eidFrontScanned && d.eidBackScanned;
  const verified = scanned || (d.idType === "passport" && !!d.name && !!d.eid);
  const hasPhone = (d.phone || "").length >= 9;
  const vc = d.vehicleMode === "no" ? 0 : (d.vehicles || []).filter((v) => v.plate).length;
  const gc = Number(d.groupCount) || 0;
  const visitType = "Visitor";
  const status = verified ? "Ready for Entry" : "Verification Pending";
  const plates = (d.vehicles || []).filter((v) => v.plate).map((v) => v.plate).join(", ");

  return (
    <div className={`vsummary ${open ? "details-open" : ""}`} id="liveSummary">
      <div className="vs-pass">
        <div className="vs-pass-top">
          <span className="vs-pass-brand">
            <Icon name="shield" /> Gate Pass
          </span>
          <span className="vs-pass-gate">{gate}</span>
        </div>
        <div className="vs-pass-name">{verified ? d.name || "Visitor" : "New Verification"}</div>
      </div>
      <div className="vs-body demo-simple">
        <Row label="Primary Visitor" value={verified ? d.name || "Visitor" : "Awaiting identity"} />
        <Row label="Group Count" value={gc > 0 ? `${gc} member${gc > 1 ? "s" : ""}` : "Solo visit"} />
        <Row label="Vehicle Count" value={vc > 0 ? `${vc} vehicle${vc > 1 ? "s" : ""}` : "No vehicle"} />
        <Row label="Visit Type" value={visitType} />
        <Row label="Status" value={status} cls={verified ? "ready" : ""} />
        <button
          type="button"
          className="vs-details-toggle"
          onClick={() => setOpen((o) => !o)}
        >
          View Details <Icon name="chevron" />
        </button>
        <div className="vs-detail-block">
          <Row label="Document Type" value={d.idType === "passport" ? "Passport" : "Emirates ID"} />
          <Row label="ID / Passport" value={d.eid || d.passportNumber || "—"} />
          <Row label="Mobile" value={hasPhone ? `${cc.dial} ${d.phone}` : "—"} />
          <Row label="Nationality" value={d.nationality || "—"} />
          <Row
            label="Expiry"
            value={formatExpiry(d.idType === "passport" ? d.passportExpiry : d.eidExpiry) || "—"}
          />
          <Row label="Vehicle Plate" value={vc > 0 ? plates : "No vehicle"} />
        </div>
      </div>
      <div className="vs-readonly">
        <Icon name="shield" /> Clean demo summary · details available on tap
      </div>
    </div>
  );
}

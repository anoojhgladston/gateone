"use client";

import { useState } from "react";
import { Icon } from "@/lib/icons";
import { initials } from "@/shared/utils/format";
import type { Visitor } from "@/shared/models/visitor";
import type { MobileMeta } from "@/shared/services/mobileMeta";
import { SecurityAlertBanner } from "@/mobile/components/SecurityAlertBanner";

/** Ported to the .pa-found-card pattern from the mobile prototype's Pre-Approved screen. */
export function VerificationScreen({
  visitor,
  meta,
  alerts,
  blocking,
  onAllow,
  onDeny,
}: {
  visitor: Visitor;
  meta?: MobileMeta;
  alerts: string[];
  blocking: boolean;
  onAllow: () => void;
  onDeny: () => void;
}) {
  const [confirmDeny, setConfirmDeny] = useState(false);
  const vehicleSummary = meta?.vehicles?.length
    ? meta.vehicles.map((v) => v.plate).join(", ")
    : visitor.plateNumber || "";

  return (
    <div className="mobile-fade-up">
      <div className="pa-found-card">
        <div className="pa-found-top">
          <div className="pa-av">
            {visitor.visitorPhotoData || meta?.photoData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={visitor.visitorPhotoData || meta?.photoData}
                alt={visitor.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }}
              />
            ) : (
              initials(visitor.name)
            )}
          </div>
          <div>
            <div className="pa-vname">{visitor.name}</div>
            <div className="pa-ref">{visitor.passId}</div>
            <div className="pa-vsub">{visitor.employer || "Visitor"}</div>
          </div>
        </div>

        <div className="pa-checks">
          <span className="pa-chk">
            <Icon name="check" /> ID Verified
          </span>
          {!blocking && (
            <span className="pa-chk">
              <Icon name="check" /> Clear
            </span>
          )}
          {vehicleSummary && (
            <span className="pa-chk">
              <Icon name="check" /> {vehicleSummary}
            </span>
          )}
        </div>

        <div className="pa-meta">
          <div className="pa-meta-item">
            <label>Host</label>
            <div>{visitor.employee || "—"}</div>
          </div>
          <div className="pa-meta-item">
            <label>Department</label>
            <div>{visitor.department || "—"}</div>
          </div>
          <div className="pa-meta-item">
            <label>Additional visitors</label>
            <div>{visitor.groupCount || 0}</div>
          </div>
          <div className="pa-meta-item">
            <label>Valid</label>
            <div>{meta?.validUntil ? `Until ${meta.validUntil}` : "Today"}</div>
          </div>
          <div className="pa-meta-item full">
            <label>Purpose</label>
            <div>{visitor.purpose || "—"}</div>
          </div>
        </div>
      </div>

      {alerts.length > 0 && <SecurityAlertBanner alerts={alerts} blocking={blocking} />}

      {(visitor.groupMembers?.length || 0) > 0 && (
        <div className="settings-group" style={{ marginTop: 12 }}>
          <div className="settings-hdr">Additional visitors</div>
          {visitor.groupMembers!.map((m, i) => (
            <div className="settings-row" style={{ cursor: "default" }} key={i}>
              <div className="sr-ico">
                <Icon name="user" />
              </div>
              <div className="sr-info">
                <div className="sr-title">{m.name || `Visitor ${i + 2}`}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="modal-acts" style={{ marginTop: 20 }}>
        <button
          type="button"
          onClick={() => (confirmDeny ? onDeny() : setConfirmDeny(true))}
          className="btn btn-danger"
        >
          {confirmDeny ? "Tap again to confirm" : "Deny Entry"}
        </button>
        <button type="button" onClick={onAllow} className="btn btn-primary">
          Allow Entry
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@/lib/icons";
import { initials } from "@/shared/utils/format";
import { CameraCapture } from "@/mobile/components/CameraCapture";
import { scanIdentityDocument } from "@/mobile/services/ocr";
import type { IdType } from "@/shared/models/visitor";
import type { MobileEntryDraft } from "@/mobile/flows/types";

type Phase = "select" | "capture" | "verifying" | "confirm";

export function IdentityStep({
  draft,
  patch,
  onAdvance,
}: {
  draft: MobileEntryDraft;
  patch: (p: Partial<MobileEntryDraft>) => void;
  onAdvance: () => void;
}) {
  const [phase, setPhase] = useState<Phase>(draft.identityVerified ? "confirm" : "select");

  function selectType(t: IdType) {
    patch({ idType: t });
    setPhase("capture");
  }

  async function handleCapture(dataUrl: string) {
    setPhase("verifying");
    const result = await scanIdentityDocument(draft.idType, dataUrl);
    patch({
      name: result.name,
      nationality: result.nationality,
      gender: result.gender,
      dob: result.dob,
      idNumber: result.idNumber,
      idExpiry: result.idExpiry,
      photoData: draft.idType === "eid" ? draft.photoData : draft.photoData,
    });
    setPhase("confirm");
  }

  function confirm() {
    patch({ identityVerified: true });
    onAdvance();
  }

  return (
    <div className="mobile-fade-up">
      <div className="entry-section">
        <h3>Identity verification</h3>
        <p>Camera capture only — one document is required.</p>
      </div>

      <div className="vtabs" style={{ marginBottom: 16 }}>
        <div
          className={`vtab${draft.idType === "passport" ? " active" : ""}`}
          onClick={() => phase === "select" && selectType("passport")}
        >
          Passport
        </div>
        <div
          className={`vtab${draft.idType === "eid" ? " active" : ""}`}
          onClick={() => phase === "select" && selectType("eid")}
        >
          Emirates ID
        </div>
      </div>

      {phase === "select" && (
        <div className="capture-grid">
          <label className="capture-card" onClick={() => selectType("passport")}>
            <div className="cap-ico">
              <Icon name="id" />
            </div>
            <div className="cap-info">
              <strong>Passport</strong>
              <span>Camera capture — data page</span>
            </div>
          </label>
          <label className="capture-card" onClick={() => selectType("eid")}>
            <div className="cap-ico">
              <Icon name="id" />
            </div>
            <div className="cap-info">
              <strong>Emirates ID</strong>
              <span>Camera capture — front side</span>
            </div>
          </label>
        </div>
      )}

      {phase === "capture" && (
        <CameraCapture
          instructions={`Position the ${draft.idType === "eid" ? "Emirates ID" : "passport data page"} inside the frame`}
          frameLabel="Auto-capture on tap"
          onCapture={handleCapture}
          onCancel={() => setPhase("select")}
        />
      )}

      {phase === "verifying" && (
        <div className="auto-adv-banner">
          <div className="auto-adv-spinner" />
          <div className="auto-adv-text">Reading document — extracting identity fields via OCR</div>
        </div>
      )}

      {phase === "confirm" && (
        <div className="mobile-fade-up">
          <div className="id-card-mini">
            <div className="av av-sm">{initials(draft.name)}</div>
            <div>
              <h4>{draft.name}</h4>
              <p>{draft.nationality}</p>
              <span className="id-chip">
                <Icon name="check" /> Captured — confirm details
              </span>
            </div>
          </div>
          <div className="field-row">
            <Field label="Full name" value={draft.name} onChange={(v) => patch({ name: v })} full />
            <Field label="Nationality" value={draft.nationality} onChange={(v) => patch({ nationality: v })} />
            <Field label="Gender" value={draft.gender} onChange={(v) => patch({ gender: v })} />
            <Field label="Date of birth" value={draft.dob} onChange={(v) => patch({ dob: v })} />
            <Field
              label={draft.idType === "eid" ? "Emirates ID No." : "Passport No."}
              value={draft.idNumber}
              onChange={(v) => patch({ idNumber: v })}
            />
            <Field label="Expiry date" value={draft.idExpiry} onChange={(v) => patch({ idExpiry: v })} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button
              type="button"
              onClick={() => setPhase("capture")}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Rescan
            </button>
            <button type="button" onClick={confirm} className="btn btn-primary" style={{ flex: 2 }}>
              Confirm &amp; Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  full,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  full?: boolean;
}) {
  return (
    <div className="field" style={full ? { gridColumn: "1 / -1" } : undefined}>
      <label>{label}</label>
      <input className="field-input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

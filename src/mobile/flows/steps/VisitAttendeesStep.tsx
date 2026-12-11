"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { SearchableAutocomplete } from "@/mobile/components/SearchableAutocomplete";
import { CameraCapture } from "@/mobile/components/CameraCapture";
import { scanIdentityDocument } from "@/mobile/services/ocr";
import { getAllDepartments, getHostsForDepartment } from "@/shared/services/directory";
import { DURATION_OPTIONS, type AdditionalVisitorDraft, type MobileEntryDraft } from "@/mobile/flows/types";
import type { IdType } from "@/shared/models/visitor";

export function VisitAttendeesStep({
  draft,
  patch,
  onAdvance,
}: {
  draft: MobileEntryDraft;
  patch: (p: Partial<MobileEntryDraft>) => void;
  onAdvance: () => void;
}) {
  const [addingVisitor, setAddingVisitor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const advancedRef = useRef(false);
  const departments = getAllDepartments();
  const hosts = getHostsForDepartment(draft.department).map((h) => h.name);

  useEffect(() => {
    if (advancedRef.current || addingVisitor) return;
    if (draft.department && draft.host && draft.purpose.trim()) {
      const t = setTimeout(() => {
        advancedRef.current = true;
        onAdvance();
      }, 900);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.department, draft.host, draft.purpose, addingVisitor]);

  function upsertVisitor(v: AdditionalVisitorDraft) {
    const exists = draft.additionalVisitors.some((x) => x.id === v.id);
    patch({
      additionalVisitors: exists
        ? draft.additionalVisitors.map((x) => (x.id === v.id ? v : x))
        : [...draft.additionalVisitors, v],
    });
    setAddingVisitor(false);
    setEditingId(null);
  }

  function deleteVisitor(id: string) {
    patch({ additionalVisitors: draft.additionalVisitors.filter((x) => x.id !== id) });
  }

  const editingVisitor = editingId ? draft.additionalVisitors.find((x) => x.id === editingId) : null;

  return (
    <div className="mobile-fade-up">
      <div className="entry-section">
        <h3>Visit details</h3>
        <p>Select a department first to see its hosts.</p>
      </div>

      <SearchableAutocomplete
        label="Department"
        value={draft.department}
        onChange={(v) => patch({ department: v, host: v === draft.department ? draft.host : "" })}
        options={departments}
        placeholder="Search department…"
      />
      <SearchableAutocomplete
        label="Host"
        value={draft.host}
        onChange={(v) => patch({ host: v })}
        options={hosts}
        placeholder="Search host…"
        disabled={!draft.department}
        disabledHint="Select a department first"
      />
      <div className="field">
        <label>Purpose</label>
        <input
          className="field-input"
          value={draft.purpose}
          onChange={(e) => patch({ purpose: e.target.value })}
          placeholder="e.g. Meeting, Delivery, Interview"
        />
      </div>
      <div className="field">
        <label>Expected duration</label>
        <div className="filter-row">
          {DURATION_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => patch({ duration: d })}
              className={`filter-chip${draft.duration === d ? " active" : ""}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="step3-divider">
        <span>Attendees</span>
      </div>

      <div className="settings-group">
        <div className="settings-row" style={{ cursor: "default" }}>
          <div className="sr-ico">
            <Icon name="user" />
          </div>
          <div className="sr-info">
            <div className="sr-title">{draft.name || "Primary Visitor"}</div>
            <div className="sr-sub">Primary visitor</div>
          </div>
        </div>
        {draft.additionalVisitors.map((v) => (
          <div className="settings-row" key={v.id} style={{ cursor: "default" }}>
            <div className="sr-ico">
              <Icon name="user" />
            </div>
            <div className="sr-info">
              <div className="sr-title">{v.name || "Unnamed visitor"}</div>
              <div className="sr-sub" style={{ color: v.verified ? "var(--moss)" : "var(--amber)" }}>
                <Icon name={v.verified ? "check" : "warn"} /> {v.verified ? "Identity verified" : "Pending"}
              </div>
            </div>
            <button
              type="button"
              className="close-btn"
              onClick={() => {
                setEditingId(v.id);
                setAddingVisitor(true);
              }}
              aria-label="Edit"
            >
              <Icon name="edit" />
            </button>
            <button type="button" className="close-btn" onClick={() => deleteVisitor(v.id)} aria-label="Delete">
              <Icon name="close" />
            </button>
          </div>
        ))}
      </div>
      {draft.additionalVisitors.length === 0 && !addingVisitor && (
        <p style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, margin: "8px 0 16px" }}>
          No additional visitors
        </p>
      )}

      {!addingVisitor ? (
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setAddingVisitor(true);
          }}
          className="veh-add-link"
        >
          <Icon name="plusUser" /> Add Visitor
        </button>
      ) : (
        <AddVisitorForm
          key={editingId || "new"}
          initial={editingVisitor || undefined}
          onCancel={() => {
            setAddingVisitor(false);
            setEditingId(null);
          }}
          onSave={upsertVisitor}
        />
      )}
    </div>
  );
}

function AddVisitorForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: AdditionalVisitorDraft;
  onSave: (v: AdditionalVisitorDraft) => void;
  onCancel: () => void;
}) {
  const [idType, setIdType] = useState<IdType>(initial?.idType || "eid");
  const [capturing, setCapturing] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [name, setName] = useState(initial?.name || "");
  const [idNumber, setIdNumber] = useState(initial?.idNumber || "");
  const [nationality, setNationality] = useState(initial?.nationality || "");
  const [verified, setVerified] = useState(initial?.verified || false);

  async function handleCapture(dataUrl: string) {
    setCapturing(false);
    setVerifying(true);
    const result = await scanIdentityDocument(idType, dataUrl);
    setName(result.name);
    setIdNumber(result.idNumber);
    setNationality(result.nationality);
    setVerified(true);
    setVerifying(false);
  }

  return (
    <div className="veh-block mobile-fade-up" style={{ marginTop: 12 }}>
      <div className="vtabs" style={{ marginBottom: 12 }}>
        <div className={`vtab${idType === "passport" ? " active" : ""}`} onClick={() => setIdType("passport")}>
          Passport
        </div>
        <div className={`vtab${idType === "eid" ? " active" : ""}`} onClick={() => setIdType("eid")}>
          Emirates ID
        </div>
      </div>

      {capturing ? (
        <CameraCapture
          instructions="Capture the visitor's ID"
          frameLabel="Auto-capture on tap"
          onCapture={handleCapture}
          onCancel={() => setCapturing(false)}
        />
      ) : verifying ? (
        <div className="auto-adv-banner">
          <div className="auto-adv-spinner" />
          <div className="auto-adv-text">Reading document…</div>
        </div>
      ) : !verified ? (
        <label className="capture-card" onClick={() => setCapturing(true)}>
          <div className="cap-ico">
            <Icon name="camera" />
          </div>
          <div className="cap-info">
            <strong>Capture ID</strong>
            <span>Camera only</span>
          </div>
        </label>
      ) : (
        <>
          <div className="id-chip" style={{ marginBottom: 10 }}>
            <Icon name="check" /> Identity verified
          </div>
          <div className="field">
            <label>Name</label>
            <input className="field-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field-row">
            <div className="field">
              <label>ID number</label>
              <input className="field-input" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
            </div>
            <div className="field">
              <label>Nationality</label>
              <input className="field-input" value={nationality} onChange={(e) => setNationality(e.target.value)} />
            </div>
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ flex: 1 }}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!verified || !name.trim()}
          onClick={() =>
            onSave({
              id: initial?.id || Math.random().toString(36).slice(2, 9),
              name,
              idType,
              idNumber,
              nationality,
              verified,
            })
          }
          className="btn btn-primary"
          style={{ flex: 2 }}
        >
          Save Visitor
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@/lib/icons";
import { CameraCapture } from "@/mobile/components/CameraCapture";
import { scanVehiclePlate } from "@/mobile/services/ocr";
import { COUNTRIES } from "@/shared/utils/constants";
import type { MobileEntryDraft, MobileVehicleDraft } from "@/mobile/flows/types";

export function VehicleStep({
  draft,
  patch,
  onAdvance,
}: {
  draft: MobileEntryDraft;
  patch: (p: Partial<MobileEntryDraft>) => void;
  onAdvance: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  function chooseVehicle(yes: boolean) {
    patch({ hasVehicle: yes });
    if (!yes) {
      patch({ vehicles: [] });
      onAdvance();
    }
  }

  function upsert(v: MobileVehicleDraft) {
    const exists = draft.vehicles.some((x) => x.id === v.id);
    patch({
      vehicles: exists ? draft.vehicles.map((x) => (x.id === v.id ? v : x)) : [...draft.vehicles, v],
    });
    setAdding(false);
    setEditingId(null);
  }

  function remove(id: string) {
    patch({ vehicles: draft.vehicles.filter((x) => x.id !== id) });
  }

  const editingVehicle = editingId ? draft.vehicles.find((x) => x.id === editingId) : null;

  return (
    <div className="mobile-fade-up">
      <div className="entry-section">
        <h3>Vehicle</h3>
        <p>Is a vehicle entering?</p>
      </div>

      <div className={`vehicle-toggle${draft.hasVehicle ? " on" : ""}`} onClick={() => chooseVehicle(!draft.hasVehicle)}>
        <div className="vt-left">
          <div className="vt-ico">
            <Icon name="car" />
          </div>
          <div>
            <div className="vt-label">Visitor arrived with a vehicle</div>
            <div className="vt-sub">{draft.hasVehicle ? "Enter plate number or scan" : "Optional — tap to add"}</div>
          </div>
        </div>
        <div className={`toggle-switch${draft.hasVehicle ? " on" : ""}`} />
      </div>

      {draft.hasVehicle && (
        <div className="veh-multi-wrap">
          {draft.vehicles.map((v, i) =>
            editingId === v.id && adding ? null : (
              <div className="veh-block" key={v.id}>
                <div className="veh-block-hdr">
                  <span className="veh-block-lbl">Vehicle {i + 1}</span>
                  <button
                    type="button"
                    className="veh-remove"
                    onClick={() => {
                      setEditingId(v.id);
                      setAdding(true);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="veh-remove" onClick={() => remove(v.id)}>
                    Remove
                  </button>
                </div>
                <div className="plate-row">
                  <div style={{ flex: 1, fontWeight: 800, fontSize: 18, letterSpacing: ".08em" }}>{v.plate}</div>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
                  {[v.country, v.makeModel, v.color].filter(Boolean).join(" · ") || "No further detail"}
                </div>
              </div>
            )
          )}

          {!adding ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setAdding(true);
                }}
                className="veh-add-link"
              >
                <Icon name="plusUser" /> {draft.vehicles.length ? "Add another vehicle" : "Add vehicle"}
              </button>
              {draft.vehicles.length > 0 && (
                <button type="button" onClick={onAdvance} className="btn btn-primary" style={{ marginTop: 10 }}>
                  Continue
                </button>
              )}
            </>
          ) : (
            <VehicleForm
              key={editingId || "new"}
              initial={editingVehicle || undefined}
              onCancel={() => {
                setAdding(false);
                setEditingId(null);
              }}
              onSave={upsert}
            />
          )}
        </div>
      )}
    </div>
  );
}

function VehicleForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: MobileVehicleDraft;
  onSave: (v: MobileVehicleDraft) => void;
  onCancel: () => void;
}) {
  const [capturing, setCapturing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [plate, setPlate] = useState(initial?.plate || "");
  const [country, setCountry] = useState(initial?.country || "UAE");
  const [makeModel, setMakeModel] = useState(initial?.makeModel || "");
  const [color, setColor] = useState(initial?.color || "");
  const [scanned, setScanned] = useState(initial?.scanned || false);

  async function handleCapture(dataUrl: string) {
    setCapturing(false);
    setScanning(true);
    const result = await scanVehiclePlate(dataUrl);
    setPlate(result.plate);
    setScanned(true);
    setScanning(false);
  }

  return (
    <div className="veh-block mobile-fade-up">
      {capturing ? (
        <CameraCapture
          instructions="Position the vehicle plate inside the frame"
          frameLabel="Auto-capture on tap"
          onCapture={handleCapture}
          onCancel={() => setCapturing(false)}
        />
      ) : scanning ? (
        <div className="auto-adv-banner">
          <div className="auto-adv-spinner" />
          <div className="auto-adv-text">Reading plate…</div>
        </div>
      ) : (
        <>
          <div className="plate-row">
            <label className="plate-scan-btn" title="Scan plate" onClick={() => setCapturing(true)}>
              <Icon name="scan" />
            </label>
            <input
              className={`plate-input${scanned ? " plate-scanned" : ""}`}
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="Plate number"
            />
          </div>
          {scanned && (
            <div className="id-chip" style={{ marginTop: 8 }}>
              <Icon name="check" /> Auto-populated from scan
            </div>
          )}
          <div className="field-row" style={{ marginTop: 12 }}>
            <div className="field">
              <label>Country</label>
              <select className="field-input" value={country} onChange={(e) => setCountry(e.target.value)}>
                {COUNTRIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Color</label>
              <input className="field-input" value={color} onChange={(e) => setColor(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Make / model</label>
            <input className="field-input" value={makeModel} onChange={(e) => setMakeModel(e.target.value)} />
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ flex: 1 }}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!plate.trim()}
          onClick={() =>
            onSave({
              id: initial?.id || Math.random().toString(36).slice(2, 9),
              plate,
              country,
              makeModel,
              color,
              scanned,
            })
          }
          className="btn btn-primary"
          style={{ flex: 2 }}
        >
          Save Vehicle
        </button>
      </div>
    </div>
  );
}

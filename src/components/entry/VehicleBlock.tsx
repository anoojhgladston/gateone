"use client";

import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import type { EntryData } from "@/lib/types";

function VehicleRow({ idx, multi, plate, scanned }: { idx: number; multi: boolean; plate: string; scanned: boolean }) {
  const openScan = useStore((s) => s.openScan);
  const updateVehicle = useStore((s) => s.updateVehicle);
  const removeVehicle = useStore((s) => s.removeVehicle);

  return (
    <div className={`veh-row ${multi ? "multi" : ""}`.trim()} id={`veh-row-${idx}`}>
      <div className="veh-hd">
        <div className="vh-l">
          <Icon name="car" /> Vehicle {idx + 1}
        </div>
        {idx > 0 && (
          <button type="button" className="veh-del" onClick={() => removeVehicle(idx)}>
            <Icon name="close" />
          </button>
        )}
      </div>
      {scanned ? (
        <div className="vehcard">
          <div className="vehcard-top">
            <div className="vehcard-ico">
              <Icon name="car" />
            </div>
            <span className="vehcard-badge">Vehicle {idx + 1}</span>
            <span className="veh-ok">
              <Icon name="check" /> Verified
            </span>
          </div>
          <div className="vehcard-plate-lbl">Plate Number</div>
          <input
            className="vehcard-plate"
            id={`plate-input-${idx}`}
            placeholder="Dubai A 12345"
            value={plate}
            onChange={(e) => updateVehicle(idx, "plate", e.target.value)}
          />
          <div className="vehcard-btns">
            <button
              type="button"
              className="veh-btn"
              onClick={() => document.getElementById(`plate-input-${idx}`)?.focus()}
            >
              <Icon name="edit" /> Edit
            </button>
            <button
              type="button"
              className="veh-btn capture-btn"
              onClick={() => openScan("plate", String(idx))}
            >
              <Icon name="scan" /> Capture Plate Again
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="scan capture-btn"
          id={`plate-zone-${idx}`}
          onClick={() => openScan("plate", String(idx))}
        >
          <div className="scan-row">
            <div className="scan-ico">
              <Icon name="scan" />
            </div>
            <div className="scan-main">
              <strong>Capture Vehicle Plate</strong>
              <span>Tap to capture plate number</span>
            </div>
          </div>
        </button>
      )}
    </div>
  );
}

export function VehicleBlock({ d }: { d: EntryData }) {
  const setVehicleTab = useStore((s) => s.setVehicleTab);
  const addVehicle = useStore((s) => s.addVehicle);
  const isVeh = d.vehicleMode !== "no";

  return (
    <div className="av-sub">
      <div className="av-sub-hd">
        <div className="av-sub-ico veh">
          <Icon name="car" />
        </div>
        <div>
          <h4>Vehicle Plate Number</h4>
          <p>Capture or enter plate number for this visit</p>
        </div>
      </div>
      <div className="seg">
        <button className={`seg-tab ${isVeh ? "sel" : ""}`.trim()} onClick={() => setVehicleTab("yes")}>
          Vehicle(s)
        </button>
        <button className={`seg-tab ${!isVeh ? "sel" : ""}`.trim()} onClick={() => setVehicleTab("no")}>
          No Vehicle
        </button>
      </div>
      {isVeh ? (
        <>
          {d.vehicles.map((v, i) => (
            <VehicleRow key={i} idx={i} multi={d.vehicles.length > 1} plate={v.plate} scanned={v.scanned} />
          ))}
          <button type="button" className="btn secondary small add-veh" onClick={addVehicle} style={{ width: "100%" }}>
            + Add another vehicle
          </button>
        </>
      ) : (
        <div className="veh-empty">
          <Icon name="car" /> No vehicle registered for this visit.
        </div>
      )}
    </div>
  );
}

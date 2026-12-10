"use client";

import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { safeType, timeInside } from "@/lib/format";

export function VisitorDrawer() {
  const id = useStore((s) => s.drawerVisitorId);
  const visitors = useStore((s) => s.visitors);
  const close = useStore((s) => s.closeDrawer);
  const openExit = useStore((s) => s.openExit);

  const v = visitors.find((x) => x.id === id);
  if (!v) return null;

  const photos = [
    ["Visitor", v.visitorPhotoData],
    ["ID Front", v.eidFrontData],
    ["ID Back", v.eidBackData],
  ].filter(([, s]) => s) as [string, string][];

  const grp = Number(v.groupCount) || 0;

  return (
    <>
      <div className="backdrop" onClick={close} />
      <motion.aside
        className="drawer"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.3, ease: [0.22, 0.8, 0.28, 1] }}
      >
        <div className="drawer-handle" />
        <div className="drawer-pad">
          <div className="drawer-title">
            <div>
              <h2>{v.name || "Visitor Details"}</h2>
              <p>
                {v.entryType || "Visitor"} · {v.status}
              </p>
            </div>
            <button className="close-btn" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <div className="chip-row">
            <span className={`badge ${v.status === "Inside" ? "inside" : "exited"}`}>{v.status}</span>
            <span className={`badge ${safeType(v)}`}>{v.entryType || "Visitor"}</span>
            {v.plateNumber && <span className="info-chip veh">{v.plateNumber}</span>}
          </div>
          {photos.length > 0 && (
            <div className="photo-strip">
              {photos.map(([l, s]) => (
                <div className="photo" key={l}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s} alt={l} />
                  <span>{l}</span>
                </div>
              ))}
            </div>
          )}
          <div className="detail-grid">
            <div className="detail-item">
              <label>Emirates ID</label>
              <div>{v.eid || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Phone</label>
              <div>{v.phone || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Department</label>
              <div>{v.department || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Whom to Meet</label>
              <div>{v.employee || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Gate</label>
              <div>{v.gate || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Time Inside</label>
              <div>
                <span>{timeInside(v)}</span>
              </div>
            </div>
            <div className="detail-item">
              <label>Occupation</label>
              <div>{v.occupation || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Employer</label>
              <div>{v.employer || "—"}</div>
            </div>
            <div className="detail-item">
              <label>Group Size</label>
              <div>{grp > 0 ? v.name + " + " + grp : "Solo visit"}</div>
            </div>
            <div className="detail-item">
              <label>Vehicle</label>
              <div>{v.plateNumber || "No vehicle"}</div>
            </div>
            <div className="detail-item full">
              <label>Purpose</label>
              <div>{v.purpose || "—"}</div>
            </div>
            <div className="detail-item full">
              <label>Entry Time</label>
              <div>{v.entryTime || "—"}</div>
            </div>
          </div>
          {v.status === "Inside" && (
            <button className="btn danger" style={{ marginTop: 16 }} onClick={() => openExit(v.id)}>
              <Icon name="exitIcon" /> Mark Exit
            </button>
          )}
        </div>
      </motion.aside>
    </>
  );
}

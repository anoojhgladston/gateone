"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { initials, timeInside, isOverstay } from "@/lib/format";
import { SEC_FLAGS } from "@/lib/constants";
import type { Visitor } from "@/lib/types";
import { VisitorDrawer } from "@/components/VisitorDrawer";
import { ExitModal } from "@/components/ExitModal";

function ActiveCard({ v }: { v: Visitor }) {
  const expandedId = useStore((s) => s.expandedId);
  const setExpanded = useStore((s) => s.setExpanded);
  const openExit = useStore((s) => s.openExit);
  const grp = Number(v.groupCount) || 0;
  const open = expandedId === v.id;

  return (
    <div
      className={`orow ${open ? "open" : ""}`.trim()}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button,a")) return;
        setExpanded(v.id);
      }}
    >
      <div className="orow-main">
        <div className="orow-who">
          <div className="orow-av">{initials(v.name)}</div>
          <div className="orow-id">
            <div className="orow-n">{v.name || "Visitor"}</div>
            <div className="orow-sub">
              <span className="chip time">
                <Icon name="clock" />
                <span>{timeInside(v)}</span>
              </span>
              {grp > 0 ? (
                <span className="chip grp">+{grp} group</span>
              ) : (
                <span className="chip grp">Solo</span>
              )}
              {v.plateNumber ? (
                <span className="chip veh">
                  <Icon name="car" />
                  {v.plateNumber}
                </span>
              ) : (
                <span className="chip">No vehicle</span>
              )}
            </div>
          </div>
        </div>
        <div className="orow-phone">
          <Icon name="smartphone" />
          <span>{v.phone || "—"}</span>
        </div>
        <div className="orow-acts">
          {v.phone && (
            <a
              href={`tel:${v.phone}`}
              className="orow-call"
              onClick={(e) => e.stopPropagation()}
              title="Call"
            >
              <Icon name="phone" />
            </a>
          )}
          <button
            className="exit-btn"
            onClick={(e) => {
              e.stopPropagation();
              openExit(v.id);
            }}
          >
            <Icon name="exitIcon" /> Mark Exit
          </button>
        </div>
      </div>
      <div className="orow-exp">
        <div className="orow-exp-in">
          <div className="vce-item">
            <label>Emirates ID</label>
            <div>{v.eid || v.passportNumber || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Nationality</label>
            <div>{v.nationality || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Gender</label>
            <div>{v.gender || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Department</label>
            <div>{v.department || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Whom to meet</label>
            <div>{v.employee || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Gate</label>
            <div>{v.gate || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Entry time</label>
            <div>{(v.entryTime || "—").split(", ")[1] || v.entryTime || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Mobile</label>
            <div>{v.phone || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Vehicle</label>
            <div>{v.plateNumber || "No vehicle"}</div>
          </div>
          <div className="vce-item">
            <label>Employer</label>
            <div>{v.employer || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Occupation</label>
            <div>{v.occupation || "—"}</div>
          </div>
          <div className="vce-item">
            <label>Group</label>
            <div>{grp > 0 ? "Primary + " + grp : "Solo visit"}</div>
          </div>
          <div className="vce-item full">
            <label>Purpose</label>
            <div>{v.purpose || "—"}</div>
          </div>
          {v.groupMembers && v.groupMembers.length > 0 && (
            <div className="vce-item full">
              <label>Group Visitors</label>
              <div>
                {v.groupMembers.map((m, i) => (
                  <span key={i}>
                    {(m.name || "Member") + " · " + (m.eid || "ID pending")}
                    <br />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ActivePage() {
  const visitors = useStore((s) => s.visitors);
  const [q, setQ] = useState("");

  const list = visitors.filter((v) => v.status === "Inside");
  const vehicleCount = list.filter((v) => v.vehicle === "Yes").length;
  const overstayed = list.filter(isOverstay);

  const query = q.toLowerCase().trim();
  const filtered = list.filter((v) => {
    if (!query) return true;
    const hay = [v.name, v.eid, v.phone, v.plateNumber, v.passId, v.entryType, v.department, v.employee]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(query);
  });

  const alerts: React.ReactNode[] = [];
  if (overstayed.length) {
    alerts.push(
      <div className="sec-alert warn" key="overstay">
        <div className="sec-al-ico">
          <Icon name="clock" />
        </div>
        <div>
          <strong>
            Overstay Alert — {overstayed.length} visitor{overstayed.length > 1 ? "s" : ""}
          </strong>
          <p>{overstayed.map((v) => v.name).join(", ")} — inside for over 4 hours.</p>
        </div>
      </div>
    );
  }
  list.forEach((v) => {
    const f = SEC_FLAGS[v.phone || ""];
    if (f === "blacklist") {
      alerts.push(
        <div className="sec-alert danger" key={"bl" + v.id}>
          <div className="sec-al-ico">
            <Icon name="warn" />
          </div>
          <div>
            <strong>Blacklisted visitor inside</strong>
            <p>
              {v.name} ({v.gate || "Gate"}) — contact security manager immediately.
            </p>
          </div>
        </div>
      );
    } else if (f === "watchlist") {
      alerts.push(
        <div className="sec-alert warn" key={"wl" + v.id}>
          <div className="sec-al-ico">
            <Icon name="warn" />
          </div>
          <div>
            <strong>Watchlist visitor inside</strong>
            <p>
              {v.name} ({v.gate || "Gate"}) — verify purpose of visit.
            </p>
          </div>
        </div>
      );
    }
    if (v.eidExpiry) {
      const exp = new Date(v.eidExpiry);
      if (!isNaN(exp.getTime()) && exp < new Date()) {
        alerts.push(
          <div className="sec-alert warn" key={"exp" + v.id}>
            <div className="sec-al-ico">
              <Icon name="id" />
            </div>
            <div>
              <strong>Expired Emirates ID</strong>
              <p>
                {v.name}&apos;s Emirates ID expired {v.eidExpiry}.
              </p>
            </div>
          </div>
        );
      }
    }
  });

  return (
    <section className="screen active" id="scr-active">
      <div className="page-head">
        <h2>Mark Exit</h2>
        <p>Visitors currently inside · tap to call, view details, or mark exit</p>
      </div>
      {alerts.length > 0 && <div className="sec-alerts">{alerts}</div>}
      <div className="mini-stats">
        <div className="mini">
          <strong className="num">{list.length}</strong>
          <span>Inside now</span>
        </div>
        <div className="mini">
          <strong className="num">{vehicleCount}</strong>
          <span>Vehicles inside</span>
        </div>
      </div>
      <div className="search-wrap">
        <span className="s-ico">
          <Icon name="search" />
        </span>
        <input
          id="activeSearch"
          placeholder="Search name, phone, ID or plate"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {list.length ? (
        <div className="vlist" id="vlist">
          {filtered.map((v) => (
            <ActiveCard key={v.id} v={v} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <div className="b-ico">
            <Icon name="users" />
          </div>
          <strong>No visitors inside</strong>
          <span>Issue a new gate pass to see active visitors here.</span>
        </div>
      )}
      <VisitorDrawer />
      <ExitModal />
    </section>
  );
}

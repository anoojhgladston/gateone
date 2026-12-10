"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { initials, fmtPhone, timeInside, dt2Parts, parseEntry, formatExpiry } from "@/lib/format";
import type { Visitor } from "@/lib/types";
import { VisitorDrawer } from "@/components/VisitorDrawer";

function DtCell({ d }: { d: Date | null }) {
  const parts = dt2Parts(d);
  if (!parts)
    return (
      <>
        <span className="dt-dash">—</span>
        <span className="dt-dash">—</span>
      </>
    );
  return (
    <>
      <div className="dt-d">{parts.date}</div>
      <div className="dt-t num">{parts.time}</div>
    </>
  );
}

function HistoryRow({ v }: { v: Visitor }) {
  const [open, setOpen] = useState(false);
  const en = parseEntry(v.entryTime);
  const ex = v.exitTime ? parseEntry(v.exitTime) : null;
  const grp = Number(v.groupCount) || 0;
  const veh = v.vehicle === "Yes" || v.plateNumber ? 1 : 0;

  return (
    <>
      <tr
        className={`vlog-row ${open ? "open" : ""}`.trim()}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a.vlog-call")) return;
          setOpen((o) => !o);
        }}
      >
        <td className="td-visitor">
          <div className="tv">
            <div className="tv-av">{initials(v.name)}</div>
            <div className="tv-meta">
              <div className="tv-n">{v.name || "Unnamed"}</div>
              <div className="tv-sub">{v.eid || v.passportNumber || "No ID"}</div>
            </div>
          </div>
        </td>
        <td className="num td-mob">{fmtPhone(v.phone)}</td>
        <td className="td-dt">
          <DtCell d={en} />
        </td>
        <td className="td-dt">
          <DtCell d={ex} />
        </td>
        <td className="num td-dur">{timeInside(v)}</td>
        <td className="td-c">{grp}</td>
        <td className="td-c">{veh}</td>
        <td className="td-c">
          <span className={`badge ${v.status === "Inside" ? "inside" : "exited"}`}>
            {v.status || "—"}
          </span>
        </td>
        <td className="td-c">
          {v.phone ? (
            <a
              className="vlog-call"
              href={`tel:${v.phone}`}
              onClick={(e) => e.stopPropagation()}
              title={`Call ${v.name}`}
            >
              <Icon name="phone" />
            </a>
          ) : (
            "—"
          )}
        </td>
      </tr>
      <tr className={`vlog-detail ${open ? "show" : ""}`.trim()}>
        <td colSpan={9}>
          <div className="vld">
            <div className="vld-item">
              <label>{v.idType === "passport" ? "Passport No." : "Emirates ID"}</label>
              <div>{v.eid || v.passportNumber || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Nationality</label>
              <div>{v.nationality || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Gender</label>
              <div>{v.gender || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Expiry</label>
              <div>{formatExpiry(v.eidExpiry || v.passportExpiry) || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Employer</label>
              <div>{v.employer || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Occupation</label>
              <div>{v.occupation || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Department</label>
              <div>{v.department || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Whom to meet</label>
              <div>{v.employee || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Gate</label>
              <div>{v.gate || "—"}</div>
            </div>
            <div className="vld-item">
              <label>Vehicle</label>
              <div>{v.plateNumber || "No vehicle"}</div>
            </div>
            <div className="vld-item full">
              <label>Purpose</label>
              <div>{v.purpose || "—"}</div>
            </div>
            {grp > 0 && (
              <div className="vld-item full">
                <label>Group Visitors ({grp})</label>
                <div>
                  {v.groupMembers && v.groupMembers.length
                    ? v.groupMembers.map((m, i) => (
                        <span key={i}>
                          {(m.name || "Member") + " · " + (m.eid || "ID pending")}
                          <br />
                        </span>
                      ))
                    : "No group visitors"}
                </div>
              </div>
            )}
          </div>
        </td>
      </tr>
    </>
  );
}

export default function VisitLogPage() {
  const visitors = useStore((s) => s.visitors);
  const filter = useStore((s) => s.vlFilter);
  const vlShown = useStore((s) => s.vlShown);
  const setVlFilter = useStore((s) => s.setVlFilter);
  const resetVlFilter = useStore((s) => s.resetVlFilter);
  const showMoreVl = useStore((s) => s.showMoreVl);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const all = useMemo(() => {
    const q = (filter.q || "").toLowerCase();
    return visitors.filter((v) => {
      const hay = [v.name, v.phone, v.eid, v.plateNumber, v.passportNumber]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const okStatus = !filter.status || (v.status || "").toLowerCase() === filter.status;
      return okStatus && (!q || hay.includes(q));
    });
  }, [visitors, filter.q, filter.status]);

  const slice = all.slice(0, vlShown);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && vlShown < all.length) showMoreVl();
        });
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [all.length, vlShown, showMoreVl]);

  return (
    <section className="screen active" id="scr-history">
      <div className="page-head">
        <h2>Visit Log</h2>
        <p>Gate activity log · {visitors.length} records</p>
      </div>
      <div className="vlog-filter">
        <div className="vlf-search">
          <span className="s-ico">
            <Icon name="search" />
          </span>
          <input
            id="historySearch"
            placeholder="Search Mobile / ID / Plate"
            value={filter.q}
            onChange={(e) => setVlFilter({ q: e.target.value.toLowerCase().trim() })}
          />
        </div>
        <div className="vlf-control">
          <select
            id="historyStatus"
            className="select"
            value={filter.status}
            onChange={(e) => setVlFilter({ status: e.target.value.toLowerCase() })}
          >
            <option value="">All</option>
            <option value="inside">Inside</option>
            <option value="exited">Exited</option>
          </select>
        </div>
        <button className="vlf-reset" type="button" onClick={resetVlFilter}>
          Reset
        </button>
      </div>

      <div id="historyList">
        {slice.length === 0 ? (
          <div className="empty">
            <div className="b-ico">
              <Icon name="history" />
            </div>
            <strong>No records match</strong>
            <span>Try a different search or status.</span>
          </div>
        ) : (
          <div className="vlog-wrap">
            <table className="vlog">
              <thead>
                <tr>
                  <th className="th-visitor">Visitor</th>
                  <th>Mobile</th>
                  <th>Entry Time</th>
                  <th>Exit Time</th>
                  <th>Duration</th>
                  <th className="th-c">Group</th>
                  <th className="th-c">Vehicle</th>
                  <th className="th-c">Status</th>
                  <th className="th-c">Call</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((v) => (
                  <HistoryRow key={v.id} v={v} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div
        className="vl-sentinel"
        id="vlSentinel"
        ref={sentinelRef}
        style={{ display: all.length ? "grid" : "none" }}
      >
        {all.length > vlShown ? (
          <>
            <span className="vl-spin" /> Loading more… ({vlShown} of {all.length})
          </>
        ) : all.length ? (
          `All ${all.length} records shown`
        ) : null}
      </div>

      <VisitorDrawer />
    </section>
  );
}

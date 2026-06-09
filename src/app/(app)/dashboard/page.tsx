"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { KpiCard } from "@/components/KpiCard";
import { ActionCard } from "@/components/ActionCard";
import { parseEntry } from "@/lib/format";

export default function DashboardPage() {
  const router = useRouter();
  const visitors = useStore((s) => s.visitors);
  const user = useStore((s) => s.user);
  const gate = useStore((s) => s.gate);
  const shift = useStore((s) => s.shift);
  const cc = useStore((s) => s.entryCC);
  const openCountry = useStore((s) => s.openCountry);
  const startQuickGate = useStore((s) => s.startQuickGate);
  const resetEntry = useStore((s) => s.resetEntry);
  const setVlFilter = useStore((s) => s.setVlFilter);

  const [qgp, setQgp] = useState("");
  const [qgpMsg, setQgpMsg] = useState<"" | "loading">("");
  const qgpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const insideList = visitors.filter((v) => v.status === "Inside");
  const inside = insideList.length;
  const vehicles = insideList.filter((v) => v.vehicle === "Yes").length;
  const todayStr = new Date().toDateString();
  const entriesToday = visitors.filter((v) => {
    const d = parseEntry(v.entryTime);
    return d && d.toDateString() === todayStr;
  }).length;
  const exitsToday = visitors.filter((v) => {
    const d = v.exitTime ? parseEntry(v.exitTime) : null;
    return d && d.toDateString() === todayStr;
  }).length;

  const startGate = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 9) return;
    startQuickGate(raw);
    router.push("/entry");
  };

  const onQgpInput = (val: string) => {
    setQgp(val);
    if (qgpTimer.current) clearTimeout(qgpTimer.current);
    const digits = val.replace(/\D/g, "");
    if (digits.length < 9) {
      setQgpMsg("");
      return;
    }
    setQgpMsg("loading");
    qgpTimer.current = setTimeout(() => startGate(val), 650);
  };

  const kpiClick = (k: "entries" | "inside" | "vehicles" | "exits") => {
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate()
    ).padStart(2, "0")}`;
    const f = { q: "", date: "", gate: "", dept: "", type: "", status: "" };
    if (k === "inside" || k === "vehicles") f.status = "inside";
    else if (k === "entries") f.date = iso;
    else if (k === "exits") {
      f.date = iso;
      f.status = "exited";
    }
    setVlFilter(f);
    router.push("/visit-log");
  };

  const recent = visitors.slice(0, 5);

  return (
    <section className="screen active" id="scr-dashboard">
      <div className="page-head">
        <h2>Welcome, {user?.name}</h2>
        <p>
          {gate} · {shift} ·{" "}
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      <div className="qgp">
        <div className="qgp-hd">
          <div className="qgp-ico">
            <Icon name="bolt" />
          </div>
          <div>
            <h3>Quick Gate Pass</h3>
            <p>Type a mobile number — verification starts automatically</p>
          </div>
        </div>
        <div className="qgp-row">
          <button type="button" className="cc-btn" onClick={openCountry}>
            <span className="cc-flag">{cc.flag}</span>
            <span>{cc.dial}</span>
            <span className="cc-chev">
              <Icon name="chevron" />
            </span>
          </button>
          <input
            id="qgpPhone"
            type="tel"
            inputMode="numeric"
            placeholder="50 123 4567"
            autoComplete="off"
            className={qgpMsg === "loading" ? "loading" : ""}
            value={qgp}
            onChange={(e) => onQgpInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") startGate(qgp);
            }}
          />
        </div>
        <div className={`qgp-msg ${qgpMsg === "loading" ? "load" : ""}`.trim()} id="qgpErr">
          {qgpMsg === "loading" && (
            <>
              <span className="spinner" /> Checking database…
            </>
          )}
        </div>
      </div>

      <div className="kpi-row">
        <KpiCard icon="plusUser" value={entriesToday} label="Entries Today" tone="enter" onClick={() => kpiClick("entries")} />
        <KpiCard icon="shield" value={inside} label="Inside Now" tone="in" onClick={() => kpiClick("inside")} />
        <KpiCard icon="car" value={vehicles} label="Vehicles" tone="veh" onClick={() => kpiClick("vehicles")} />
        <KpiCard icon="exitIcon" value={exitsToday} label="Exits Today" tone="out" onClick={() => kpiClick("exits")} />
      </div>

      <div className="actions">
        <ActionCard
          variant="primary"
          icon="plusUser"
          title="New Entry"
          subtitle="Issue a gate pass"
          onClick={() => {
            resetEntry();
            router.push("/entry");
          }}
        />
        <ActionCard
          variant="secondary"
          icon="activity"
          title="Mark Exit"
          subtitle="Find visitor and process exit"
          onClick={() => router.push("/active")}
        />
      </div>

      <div className="panel recent">
        <div className="recent-hdr">
          <h3>Recent Activity</h3>
          <button className="seeall" onClick={() => router.push("/visit-log")}>
            View all
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="blank">
            <div className="b-ico">
              <Icon name="inbox" />
            </div>
            <strong>No activity yet</strong>
            <span>Issued passes and exits will appear here.</span>
          </div>
        ) : (
          recent.map((v) => {
            const det = v.status === "Inside" ? "Entered" : "Exited";
            const t =
              (v.entryTime || "").split(", ")[1] || (v.entryTime || "").split(" ").pop() || "";
            return (
              <div className="ra-row" key={v.id}>
                <div className={`ra-dot ${v.status === "Inside" ? "ra-in" : "ra-out"}`} />
                <div className="ra-text">
                  <span className="ra-name">
                    {v.name || "Visitor"} · {det}
                  </span>
                  <span className="ra-sub">
                    {v.entryType || "Visitor"}
                    {v.plateNumber ? " · " + v.plateNumber : ""}
                  </span>
                </div>
                <span className="ra-time num">{t}</span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

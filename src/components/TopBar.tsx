"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Icon, BrandLogo } from "@/lib/icons";
import { initials } from "@/lib/format";

export function TopBar() {
  const user = useStore((s) => s.user);
  const gate = useStore((s) => s.gate);
  const shift = useStore((s) => s.shift);
  const logout = useStore((s) => s.logout);
  const router = useRouter();

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const date = now
    ? now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" })
    : "";
  const time = now ? now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "";

  if (!user) return null;

  return (
    <header className="topbar">
      <div className="tb-brand">
        <div className="tb-logo">
          <BrandLogo />
        </div>
        <div className="tb-titles">
          <h1>GateOne</h1>
          <div className="sub">
            Fast, Secure, Verified Access · {gate}
            {shift ? " · " + shift : ""}
          </div>
        </div>
      </div>
      <div className="tb-right">
        <div className="tb-meta">
          <div className="m">
            <label>Shift</label>
            <span>{shift.replace(" Shift", "")}</span>
          </div>
          <div className="m">
            <label>Date</label>
            <span>{date}</span>
          </div>
          <div className="m">
            <label>Time</label>
            <span className="num" id="hdrClock">
              {time}
            </span>
          </div>
        </div>
        <div className="tb-officer">
          <div className="tb-av">{initials(user.name)}</div>
          <div>
            <div className="nm">{user.name}</div>
            <div className="rl">On duty</div>
          </div>
        </div>
        <button
          className="tb-logout"
          id="logout"
          title="Logout"
          onClick={() => {
            logout();
            router.push("/login");
          }}
        >
          <Icon name="logout" />
        </button>
      </div>
    </header>
  );
}

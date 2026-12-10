"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/lib/icons";

export interface KpiCardProps {
  icon: IconName;
  value: number;
  label: string;
  tone: "enter" | "in" | "veh" | "out";
  onClick?: () => void;
}

/** Animated count-up KPI tile (eased, runs once on mount). */
export function KpiCard({ icon, value, label, tone, onClick }: KpiCardProps) {
  const [display, setDisplay] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (value <= 0) {
      setDisplay(0);
      return;
    }
    const dur = 620;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value]);

  return (
    <button className={`kcard t-${tone}`} onClick={onClick}>
      <div className="k-ico">
        <Icon name={icon} />
      </div>
      <div className="k-body">
        <div className="k-val num">{display}</div>
        <div className="k-lbl">{label}</div>
      </div>
    </button>
  );
}

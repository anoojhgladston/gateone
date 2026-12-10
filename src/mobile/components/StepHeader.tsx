"use client";

import { Icon } from "@/lib/icons";
import { MobileIcon } from "@/shared/components/MobileIcon";
import { useMobileTheme } from "@/mobile/services/theme";

/** Matches the approved spec's entry-hdr pattern: step counter + label/sub, theme toggle, progress bar. */
export function StepHeader({
  step,
  totalSteps,
  label,
  sub,
  onBack,
}: {
  step: number;
  totalSteps: number;
  label: string;
  sub: string;
  onBack: () => void;
}) {
  const { theme, toggleTheme } = useMobileTheme();
  const pct = (step / totalSteps) * 100;
  return (
    <div className="entry-hdr">
      <div className="entry-hdr-top">
        <button type="button" className="entry-hdr-back" onClick={onBack} aria-label="Back">
          <Icon name="arrowLeft" />
        </button>
        <div className="entry-hdr-center">
          <div className="entry-hdr-sub">
            Step {step} of {totalSteps}
          </div>
          <div className="entry-hdr-title">
            {label} <span className="eht-sub">· {sub}</span>
          </div>
        </div>
        <button type="button" className="home-theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
          <MobileIcon name={theme === "dark" ? "sun" : "moon"} />
        </button>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

"use client";

import { Icon, type IconName } from "@/lib/icons";

export interface ActionCardProps {
  variant: "primary" | "secondary";
  icon: IconName;
  title: string;
  subtitle: string;
  onClick?: () => void;
}

export function ActionCard({ variant, icon, title, subtitle, onClick }: ActionCardProps) {
  return (
    <button className={`action ${variant}`} onClick={onClick}>
      <div className="a-glow" />
      <div className="a-ico">
        <Icon name={icon} />
      </div>
      <div className="a-txt">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <div className="a-arrow">
        <Icon name="arrowRight" />
      </div>
    </button>
  );
}

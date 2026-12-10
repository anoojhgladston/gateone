"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/lib/icons";

/**
 * One of the three co-equal home-screen entry methods — ported to the
 * .em-card pattern from the approved mobile prototype (GateOne_v2.html),
 * whose own CSS comment specifically calls this out as "3 equal-hierarchy
 * action cards ... reduces cognitive load for security officers under
 * pressure." All three render through this same component with identical
 * size/weight/elevation so none is visually prioritized over the others.
 */
export function EntryMethodCard({
  icon,
  title,
  subtitle,
  actionLabel,
  href,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  actionLabel: string;
  href: string;
}) {
  return (
    <Link href={href} className="em-card">
      <div className="em-ico">
        <Icon name={icon} />
      </div>
      <div className="em-body">
        <div className="em-title">{title}</div>
        <div className="em-sub">{subtitle}</div>
      </div>
      <div className="em-cta">{actionLabel}</div>
    </Link>
  );
}

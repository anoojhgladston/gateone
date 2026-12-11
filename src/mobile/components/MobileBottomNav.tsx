"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/lib/icons";

/**
 * Mobile bottom navigation.
 *
 * The .bottom-nav / .nav-btn / .nav-entry-btn styles were ported from the
 * approved mobile prototype but no component ever rendered them, so the app
 * shipped with no bottom navigation at all. This renders that existing
 * design — no new styling is introduced here.
 *
 * It is deliberately omitted from the entry wizard and the public
 * registration page, which own the bottom of the screen with their own
 * sticky action bar.
 */
const ITEMS = [
  { href: "/mobile", icon: "dashboard" as const, label: "Home" },
  { href: "/mobile/pre-approved", icon: "check" as const, label: "Approved" },
  { href: "/mobile/self-checkin/verify", icon: "fingerprint" as const, label: "Verify" },
  { href: "/mobile/display-qr", icon: "scan" as const, label: "Pass QR" },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {ITEMS.slice(0, 2).map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className={`nav-btn${pathname === it.href ? " active" : ""}`}
          aria-current={pathname === it.href ? "page" : undefined}
        >
          <Icon name={it.icon} />
          {it.label}
        </Link>
      ))}

      <Link href="/mobile/direct-entry" className="nav-entry-btn" aria-label="New visitor entry">
        <Icon name="plusUser" />
      </Link>

      {ITEMS.slice(2).map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className={`nav-btn${pathname === it.href ? " active" : ""}`}
          aria-current={pathname === it.href ? "page" : undefined}
        >
          <Icon name={it.icon} />
          {it.label}
        </Link>
      ))}
    </nav>
  );
}

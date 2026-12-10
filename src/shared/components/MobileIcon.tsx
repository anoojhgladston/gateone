import { Icon, type IconName } from "@/lib/icons";

/**
 * A handful of icon names the mobile spec (GateOne_Gate_v10_12.html) uses that
 * src/lib/icons.tsx (protected) doesn't define yet — added here rather than
 * touching the protected file. Paths match the spec's lucide-style icon set.
 */
export type MobileIconName = IconName | "moon" | "sun" | "qrCode" | "chevronDown" | "lock" | "creditCard" | "more" | "x";

const EXTRA_PATHS: Record<Exclude<MobileIconName, IconName>, React.ReactNode> = {
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  qrCode: (
    <>
      <rect x="3" y="3" width="5" height="5" rx="1" />
      <rect x="16" y="3" width="5" height="5" rx="1" />
      <rect x="3" y="16" width="5" height="5" rx="1" />
      <path d="M21 16h-3v3" />
      <path d="M18 21h3" />
      <path d="M21 21v-3" />
      <path d="M13 3v5h5" />
      <path d="M13 13h5v5" />
      <path d="M3 13h5" />
      <path d="M8 8v5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  lock: (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  creditCard: (
    <>
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <path d="M2 10h20" />
    </>
  ),
  more: (
    <>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </>
  ),
  x: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
};

export function MobileIcon({ name, className }: { name: MobileIconName; className?: string }) {
  if (name in EXTRA_PATHS) {
    return (
      <svg className={`svg-icon ${className || ""}`.trim()} viewBox="0 0 24 24" aria-hidden="true">
        {EXTRA_PATHS[name as Exclude<MobileIconName, IconName>]}
      </svg>
    );
  }
  return <Icon name={name as IconName} className={className} />;
}

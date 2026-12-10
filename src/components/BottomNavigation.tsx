"use client";

import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Icon, type IconName } from "@/lib/icons";

const ITEMS: { route: string; href: string; icon: IconName; label: string }[] = [
  { route: "dashboard", href: "/dashboard", icon: "dashboard", label: "Home" },
  { route: "entry", href: "/entry", icon: "plusUser", label: "Entry" },
  { route: "active", href: "/active", icon: "activity", label: "Active" },
  { route: "visit-log", href: "/visit-log", icon: "history", label: "Visit Log" },
];

export function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const resetEntry = useStore((s) => s.resetEntry);
  const resetVlFilter = useStore((s) => s.resetVlFilter);
  const setExpanded = useStore((s) => s.setExpanded);
  const closeDrawer = useStore((s) => s.closeDrawer);

  const go = (item: (typeof ITEMS)[number]) => {
    if (item.route === "entry") resetEntry();
    if (item.route === "visit-log") resetVlFilter();
    setExpanded(null);
    closeDrawer();
    router.push(item.href);
  };

  return (
    <nav className="bottom-nav">
      {ITEMS.map((item) => {
        const active = pathname?.startsWith(item.href);
        return (
          <button
            key={item.route}
            className={`navbtn ${active ? "active" : ""}`}
            onClick={() => go(item)}
          >
            <Icon name={item.icon} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

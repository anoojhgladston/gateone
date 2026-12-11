"use client";

// Imported here, not in the /mobile layout, so every route that renders the
// shell is styled — /register lives outside /mobile and previously loaded no
// mobile CSS at all.
import "@/mobile/assets/tokens.css";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { MobileIcon } from "@/shared/components/MobileIcon";
import { warmDirectoryCache } from "@/mobile/services/offlineCache";
import { useMobileTheme } from "@/mobile/services/theme";
import { MobileBottomNav } from "@/mobile/components/MobileBottomNav";

function OfflineBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  if (online) return null;
  return (
    <div
      style={{ background: "var(--amber)" }}
      className="flex items-center justify-center gap-1.5 px-4 py-1.5 text-[11px] font-bold text-white"
    >
      Offline — host directory, drafts and recent history still available
    </div>
  );
}

/**
 * Mobile app chrome — ported to the .mhdr pattern from the approved mobile
 * prototype (GateOne_v2.html). Deliberately does NOT reuse the iPad's TopBar
 * / BottomNavigation (src/components/TopBar.tsx, BottomNavigation.tsx) —
 * this is a separate, mobile-first shell. It reads officer/gate session
 * state from the shared Zustand store (src/store/useStore.ts) so both apps
 * show the same signed-in officer, but renders its own chrome.
 */
export function MobileShell({
  children,
  title,
  subtitle,
  showHeader = true,
  fullBleed = false,
  publicMode = false,
  showNav,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  fullBleed?: boolean;
  /** True for unauthenticated, visitor-facing screens (e.g. /register) — hides the officer/gate chip. */
  publicMode?: boolean;
  /** Bottom navigation. Defaults off for full-bleed wizards and public screens,
   *  which own the bottom of the screen with their own sticky action bar. */
  showNav?: boolean;
}) {
  const user = useStore((s) => s.user);
  const gate = useStore((s) => s.gate);
  const { theme, toggleTheme } = useMobileTheme();

  useEffect(() => {
    warmDirectoryCache();
  }, []);

  // The iPad app's `.app` wrapper (globals.css) centres and pads every route.
  // CSS `:has()` neutralises it on first paint; this class is the fallback for
  // engines without `:has()`. Removed on unmount so the iPad app is unaffected.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("go-mobile-route");
    return () => root.classList.remove("go-mobile-route");
  }, []);

  const nav = showNav ?? (!fullBleed && !publicMode);

  return (
    <div className="mobile-app" data-theme={theme} data-nav={nav ? "on" : "off"}>
      <OfflineBanner />
      {showHeader && (
        <div className="mhdr">
          {publicMode ? (
            <div className="mhdr-title">
              <h2>{title || "GateOne"}</h2>
              <p>Visitor Registration</p>
            </div>
          ) : (
            <>
              <Link href="/mobile" className="mhdr-back" aria-label="Home">
                <Icon name="shield" />
              </Link>
              <div className="mhdr-title">
                <h2>{title || "GateOne Mobile"}</h2>
                <p>{subtitle || `${user?.name || "Officer"} · ${gate}`}</p>
              </div>
            </>
          )}
          {!publicMode && (
            <button
              type="button"
              className="mhdr-action"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              <MobileIcon name={theme === "dark" ? "sun" : "moon"} />
            </button>
          )}
        </div>
      )}
      <main
        className={`mobile-scroll${fullBleed ? "" : " mobile-safe-bottom"}`}
        style={fullBleed ? undefined : { padding: "20px" }}
      >
        {children}
      </main>
      {nav && <MobileBottomNav />}
    </div>
  );
}

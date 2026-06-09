"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

export function AppBootstrap() {
  const init = useStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  // Register the service worker for the installable PWA.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;
    const onLoad = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  // Premium tactile press feedback on tappable surfaces (visual only, from prototype).
  useEffect(() => {
    document.body.classList.add("premium-ui-ready");
    const handler = (e: Event) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest(
        "button,.btn,.navbtn,.action,.kcard,.scan,.grp-scan,.veh-btn"
      ) as HTMLElement | null;
      if (!btn) return;
      btn.classList.remove("premium-press");
      void btn.offsetWidth;
      btn.classList.add("premium-press");
      setTimeout(() => btn.classList.remove("premium-press"), 320);
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, []);

  return null;
}

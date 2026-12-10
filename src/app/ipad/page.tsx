"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";

/**
 * /ipad — entry point for the iPad (Gate Officer) application.
 *
 * The production iPad app keeps its real routes (/login, /dashboard, /entry,
 * /active, /visit-log) exactly where they are: they are live, installed as a
 * PWA, and the service worker is scoped to them. Relocating them under
 * /ipad/* would break installed shortcuts and saved sessions, so /ipad is an
 * addressable entry point that hands off to them instead.
 *
 * This carries the same auth guard the root route used before the landing
 * screen took over "/".
 */
export default function IpadEntry() {
  const router = useRouter();
  const user = useStore((s) => s.user);
  const ready = useStore((s) => s.ready);

  useEffect(() => {
    if (!ready) return;
    router.replace(user ? "/dashboard" : "/login");
  }, [user, ready, router]);

  return null;
}

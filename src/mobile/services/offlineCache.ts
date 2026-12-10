"use client";

import { HOST_DIRECTORY, getAllDepartments } from "@/shared/services/directory";
import type { Visitor } from "@/shared/models/visitor";

/**
 * Offline support.
 *
 * This app has no real network dependency to begin with — the "backend"
 * (src/lib/api.ts, untouched) is already localStorage-backed, and the host /
 * department directory (src/shared/services/directory.ts) is static,
 * bundled JS with no fetch involved. So host directory, department
 * directory, and recent visitor history are already available with the
 * device offline, by construction.
 *
 * What this module adds on top: an explicit, inspectable cache snapshot
 * (useful if the directory or visitor list ever *does* move to a real fetch
 * later) and a short-lived cache of recent QR verification outcomes, so a
 * pass that was already verified once can be re-displayed instantly even if
 * connectivity drops mid-shift.
 */

const DIRECTORY_CACHE_KEY = "gateone_mobile_directory_cache";
const QR_CACHE_KEY = "gateone_mobile_qr_cache";

export function isOnline(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function warmDirectoryCache() {
  try {
    localStorage.setItem(
      DIRECTORY_CACHE_KEY,
      JSON.stringify({ departments: getAllDepartments(), hosts: HOST_DIRECTORY, cachedAt: Date.now() })
    );
  } catch {
    /* ignore quota errors */
  }
}

export function readDirectoryCache(): { departments: string[]; hosts: typeof HOST_DIRECTORY } | null {
  try {
    const raw = localStorage.getItem(DIRECTORY_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export interface QrCacheEntry {
  passId: string;
  visitor: Visitor;
  cachedAt: number;
}

export function cacheQrValidation(passId: string, visitor: Visitor) {
  try {
    const map: Record<string, QrCacheEntry> = JSON.parse(localStorage.getItem(QR_CACHE_KEY) || "{}");
    map[passId] = { passId, visitor, cachedAt: Date.now() };
    localStorage.setItem(QR_CACHE_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota errors */
  }
}

export function getCachedQrValidation(passId: string): QrCacheEntry | null {
  try {
    const map: Record<string, QrCacheEntry> = JSON.parse(localStorage.getItem(QR_CACHE_KEY) || "{}");
    return map[passId] || null;
  } catch {
    return null;
  }
}

/** Recent visitor history — already persisted locally by src/lib/api.ts; exposed here for mobile UI. */
export function getRecentVisitors(visitors: Visitor[], limit = 10): Visitor[] {
  return visitors.slice(0, limit);
}

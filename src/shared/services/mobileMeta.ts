"use client";

/**
 * Mobile-only pass metadata store.
 *
 * The canonical Visitor record (src/lib/types.ts, protected) is shared with
 * the iPad app's Active/Visit Log and only models a single vehicle plate and
 * a two-state status (Inside/Exited). The mobile app needs richer, mobile-
 * only state — multi-vehicle detail, a five-state pass status, expected
 * duration, additional-visitor verification flags, a captured photo — none
 * of which belong in the protected schema. That extra state lives here,
 * keyed by passId, alongside (not inside) the shared Visitor record.
 */

const LS_KEY = "gateone_mobile_meta";

export type MobilePassStatus = "Approved" | "CheckedIn" | "Pending" | "Rejected" | "Expired";

export interface MobileVehicleDetail {
  plate: string;
  country?: string;
  makeModel?: string;
  color?: string;
  scanned: boolean;
}

export interface AdditionalVisitorMeta {
  name: string;
  idNumber?: string;
  nationality?: string;
  verified: boolean;
}

export interface MobileMeta {
  passId: string;
  visitorId?: string;
  status: MobilePassStatus;
  createdVia: "direct-entry" | "self-registration" | "pre-approved" | "self-checkin-verify";
  expectedDuration?: string;
  vehicles: MobileVehicleDetail[];
  additionalVisitors: AdditionalVisitorMeta[];
  photoData?: string;
  validFrom?: string;
  validUntil?: string;
  createdAt: string;
  updatedAt: string;
}

function read(): Record<string, MobileMeta> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "{}");
  } catch {
    return {};
  }
}

function write(map: Record<string, MobileMeta>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota errors */
  }
}

export const mobileMeta = {
  save(meta: MobileMeta) {
    const map = read();
    map[meta.passId] = meta;
    write(map);
    return meta;
  },
  get(passId: string): MobileMeta | undefined {
    return read()[passId];
  },
  setStatus(passId: string, status: MobilePassStatus) {
    const map = read();
    if (map[passId]) {
      map[passId] = { ...map[passId], status, updatedAt: new Date().toISOString() };
      write(map);
      return map[passId];
    }
    return undefined;
  },
  all(): MobileMeta[] {
    return Object.values(read()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },
  remove(passId: string) {
    const map = read();
    delete map[passId];
    write(map);
  },
};

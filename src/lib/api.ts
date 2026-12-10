import type { Visitor } from "./types";
import { LS_KEY, SEC_FLAGS } from "./constants";
import { normPhone, formatExpiry, nowStr } from "./format";
import { buildInitialVisitors } from "./seed";

/**
 * Mock API layer.
 *
 * Stands in for a backend: it persists to localStorage, seeds from local JSON
 * on first run, and simulates network latency so the UI's "Checking database…"
 * states behave exactly like the prototype. Swap these functions for real fetch
 * calls to go live without touching the components.
 */

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function sanitize(list: unknown): Visitor[] {
  if (!Array.isArray(list)) return [];
  return list.map((v: Visitor) => {
    const x: Record<string, unknown> = { ...v };
    delete x.vehicleType;
    delete x.vehicleColor;
    delete x.vehicleMake;
    if (x.eidExpiry) x.eidExpiry = formatExpiry(x.eidExpiry as string);
    if (x.passportExpiry) x.passportExpiry = formatExpiry(x.passportExpiry as string);
    return x as unknown as Visitor;
  });
}

function read(): Visitor[] {
  if (typeof window === "undefined") return [];
  try {
    return sanitize(JSON.parse(localStorage.getItem(LS_KEY) || "[]"));
  } catch {
    return [];
  }
}

function write(list: Visitor[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota errors in demo */
  }
}

export const api = {
  /** Load all visitors; seed the local JSON dataset on first run. */
  load(): Visitor[] {
    let list = read();
    if (!list.length) {
      list = buildInitialVisitors();
      write(list);
    }
    return list;
  },

  persist(list: Visitor[]) {
    write(list);
  },

  /** Simulated database lookup by phone (returns flag + prior/active matches). */
  async lookupMobile(
    phone: string,
    list: Visitor[]
  ): Promise<{
    flag?: "blacklist" | "watchlist";
    alreadyInside?: Visitor;
    previous?: Visitor;
  }> {
    await delay(550);
    const flag = SEC_FLAGS[normPhone(phone)] || SEC_FLAGS[phone];
    const alreadyInside = list
      .filter((v) => v.status === "Inside")
      .find((v) => normPhone(v.phone) === normPhone(phone));
    const previous = list.find((v) => normPhone(v.phone) === normPhone(phone));
    return { flag, alreadyInside, previous };
  },

  /** Issue a new pass (prepend to the dataset). */
  issuePass(list: Visitor[], record: Visitor): Visitor[] {
    const next = [record, ...list];
    write(next);
    return next;
  },

  /** Mark a visitor as exited. */
  markExit(list: Visitor[], id: string): { list: Visitor[]; visitor?: Visitor } {
    let visitor: Visitor | undefined;
    const next = list.map((v) => {
      if (v.id === id) {
        visitor = { ...v, status: "Exited", exitTime: nowStr() };
        return visitor;
      }
      return v;
    });
    write(next);
    return { list: next, visitor };
  },
};

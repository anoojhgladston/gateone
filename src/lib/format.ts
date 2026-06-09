import type { Visitor } from "./types";

export function initials(n?: string): string {
  return (n || "SV")
    .split(" ")
    .filter(Boolean)
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function safeType(v: Visitor): string {
  return (v.entryType || "Visitor").toLowerCase().replace(/\s+/g, "-");
}

export function normPhone(p?: string): string {
  let s = (p || "").replace(/[\s\-()+]/g, "");
  if (s.startsWith("00971")) s = "0" + s.slice(5);
  else if (s.startsWith("971") && s.length >= 11) s = "0" + s.slice(3);
  return s;
}

export function uaeLocalDigits(p?: string): string {
  let s = (p || "").replace(/\D/g, "");
  if (s.startsWith("00971")) s = s.slice(5);
  else if (s.startsWith("971")) s = s.slice(3);
  if (s.startsWith("0")) s = s.slice(1);
  return s;
}

export function validUaeMobile(p?: string): boolean {
  const s = uaeLocalDigits(p);
  return s.length === 9 && s[0] === "5";
}

export function formatExpiry(v?: string): string {
  if (!v) return "";
  const raw = String(v).trim();
  if (/^\d{1,2} [A-Za-z]{3} \d{4}$/.test(raw)) return raw;
  const d = new Date(raw);
  if (!isNaN(d.getTime()))
    return d
      .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      .replace(",", "");
  return raw;
}

export function parseEntry(s?: string): Date | null {
  if (!s) return null;
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d;
  const m = String(s).match(/(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{2}):(\d{2})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
  return null;
}

export function timeInside(v: Visitor): string {
  const st = parseEntry(v.entryTime);
  if (!st) return "Active visit";
  const en = v.exitTime ? parseEntry(v.exitTime) || new Date() : new Date();
  const mins = Math.max(0, Math.floor((en.getTime() - st.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function fmtPhone(p?: string): string {
  if (!p) return "—";
  const s = String(p).replace(/\D/g, "").replace(/^0/, "");
  if (s.length >= 9) {
    return "+971 " + s.slice(0, 2) + " " + s.slice(2, 5) + " " + s.slice(5, 9);
  }
  return "+971 " + s;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Returns the date / time pair as JSX-friendly parts (the prototype emitted HTML). */
export function dt2Parts(d: Date | null): { date: string; time: string } | null {
  if (!d) return null;
  return {
    date: `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    time: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  };
}

export function isOverstay(v: Visitor): boolean {
  if (v.status !== "Inside") return false;
  const st = parseEntry(v.entryTime);
  return !!st && (Date.now() - st.getTime()) / 3600000 > 4;
}

export const nowStr = (): string => new Date().toLocaleString("en-GB");
export const uid = (): string => Math.random().toString(36).slice(2, 10).toUpperCase();
export const genPass = (): string =>
  "PASS-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();

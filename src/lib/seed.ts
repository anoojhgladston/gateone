import type { Visitor } from "./types";
import { DEPARTMENTS, GATES, OFFICERS, DUMMY_PLATES } from "./constants";
import seedData from "./mock/visitors.seed.json";

interface DemoSeed extends Partial<Visitor> {
  entryAgo?: { h: number; m: number };
}

function fmtPast(h: number, m: number): string {
  const d = new Date(Date.now() - (h * 60 + m) * 60000);
  return d.toLocaleString("en-GB");
}

/** Materialize the JSON demo records (relative "Inside" times become absolute). */
export function buildDemoVisitors(): Visitor[] {
  return (seedData.demo as DemoSeed[]).map((r) => {
    const { entryAgo, ...rest } = r;
    const entryTime = entryAgo ? fmtPast(entryAgo.h, entryAgo.m) : (rest.entryTime as string);
    return { ...rest, entryTime } as Visitor;
  });
}

/** Generate a deep Visit Log history (exited records) for a high-volume demo. */
export function seedHistory(n: number): Visitor[] {
  const fn = [
    "Ahmed", "Fatima", "Mohammed", "Aisha", "Ravi", "Sarah", "Omar", "Neha", "Abdulla",
    "Grace", "Khalid", "Layla", "James", "Priya", "Yusuf", "Mariam", "Daniel", "Hina",
    "Saeed", "Lina",
  ];
  const ln = [
    "Al Mansoori", "Al Nuaimi", "Khan", "Rahman", "Menon", "Johnson", "Hassan", "Pillai",
    "Saeed", "Fernandes", "Al Zaabi", "Cruz", "Evans", "Sharma", "Noor",
  ];
  const nat = ["UAE", "India", "Oman", "Philippines", "United Kingdom", "Pakistan", "Egypt", "Jordan"];
  const types = ["Visitor", "Contractor", "Delivery", "VIP"];
  const out: Visitor[] = [];
  for (let i = 0; i < n; i++) {
    const h = Math.floor(Math.random() * 22) + 3;
    const dur = Math.floor(Math.random() * 180) + 20;
    const st = new Date(Date.now() - (i * 7 + h) * 3600000);
    const en = new Date(st.getTime() + dur * 60000);
    const hasV = Math.random() > 0.5;
    const grp = Math.random() > 0.7 ? Math.floor(Math.random() * 3) + 1 : 0;
    const nm = fn[i % fn.length] + " " + ln[(i * 3) % ln.length];
    out.push({
      id: "H" + (1000 + i),
      passId: "PASS-2025-H" + (1000 + i),
      name: nm,
      eid: "784-" + (1980 + (i % 30)) + "-" + ((1000000 + i * 131) % 9999999) + "-" + ((i % 9) + 1),
      phone: "05" + Math.floor(Math.random() * 9) + ((1000000 + i * 271) % 9000000),
      nationality: nat[i % nat.length],
      eidExpiry: "2028-0" + ((i % 9) + 1) + "-15",
      employer: ["ADNOC", "Emirates NBD", "Etihad", "Deloitte UAE", "Dubai Municipality", "Accenture"][i % 6],
      occupation: ["Engineer", "Consultant", "Technician", "Manager", "Auditor", "Coordinator"][i % 6],
      idType: i % 4 === 0 ? "passport" : "eid",
      passportNumber: i % 4 === 0 ? "P" + ((1000000 + i * 97) % 9999999) : "",
      entryType: types[i % types.length],
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      employee: fn[(i + 4) % fn.length] + " " + ln[i % ln.length],
      gate: GATES[i % GATES.length],
      purpose: ["Business meeting", "Site inspection", "Audit review", "Maintenance work", "Vendor meeting", "Delivery"][i % 6],
      vehicle: hasV ? "Yes" : "No",
      plateNumber: hasV ? DUMMY_PLATES[i % DUMMY_PLATES.length].replace(/-/g, " ") : "",
      groupCount: grp,
      groupMembers: [],
      consent: "Confirmed",
      entryTime: st.toLocaleString("en-GB"),
      exitTime: en.toLocaleString("en-GB"),
      status: "Exited",
      createdBy: OFFICERS[i % OFFICERS.length],
    });
  }
  return out;
}

export function buildInitialVisitors(): Visitor[] {
  return [...buildDemoVisitors(), ...seedHistory(60)];
}

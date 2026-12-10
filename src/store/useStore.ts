"use client";

import { create } from "zustand";
import type {
  Visitor,
  EntryData,
  EntryFlow,
  Officer,
  CountryCode,
  Toast,
  ToastType,
  VisitLogFilter,
  ScanState,
  IdType,
  GroupMember,
} from "@/lib/types";
import { api } from "@/lib/api";
import {
  DUMMY_EID,
  DUMMY_PLATES,
  GROUP_NAMES,
  SEC_FLAGS,
} from "@/lib/constants";
import { normPhone, nowStr, uid, genPass } from "@/lib/format";

export function newEntryData(): EntryData {
  return {
    phone: "",
    idType: "eid",
    eidFrontScanned: false,
    eidBackScanned: false,
    passportFrontScanned: false,
    passportVisaScanned: false,
    name: "",
    eid: "",
    nationality: "",
    eidExpiry: "",
    employer: "",
    occupation: "",
    passportNumber: "",
    passportExpiry: "",
    department: "",
    employee: "",
    groupCount: 0,
    groupMembers: [],
    vehicleMode: "single",
    vehicles: [{ plate: "", scanned: false }],
  };
}

export interface PassPreview {
  data: EntryData;
  pid: string;
  final: boolean;
}
export interface ExitSuccess {
  visitor: Visitor;
}

interface StoreState {
  ready: boolean;
  user: Officer | null;
  gate: string;
  shift: string;
  visitors: Visitor[];

  entryData: EntryData;
  entryFlow: EntryFlow;
  entryRepeat: Visitor | null;
  entryCC: CountryCode;
  idEditing: boolean;
  mobileChecking: boolean;

  expandedId: string | null;
  drawerVisitorId: string | null;
  exitVisitorId: string | null;

  vlFilter: VisitLogFilter;
  vlShown: number;

  scan: ScanState | null;
  countryPickerOpen: boolean;
  passPreview: PassPreview | null;
  exitSuccess: ExitSuccess | null;

  toasts: Toast[];

  // lifecycle
  init: () => void;
  login: (officer: string, gate: string, shift: string) => void;
  logout: () => void;
  toast: (message: string, type?: ToastType, title?: string) => void;
  dismissToast: (id: string) => void;

  // entry
  resetEntry: () => void;
  setEntryData: (patch: Partial<EntryData>) => void;
  updateEntryField: (key: keyof EntryData, val: string) => void;
  onMobileInput: (val: string) => void;
  resolveMobile: (phone: string) => Promise<void>;
  startQuickGate: (rawPhone: string) => "blocked" | "ready";
  setIdType: (t: IdType) => void;
  setGroupCount: (n: number) => void;
  setMemberIdType: (i: number, t: IdType) => void;
  rescanMember: (i: number) => void;
  setVehicleTab: (t: "yes" | "no") => void;
  addVehicle: () => void;
  removeVehicle: (i: number) => void;
  updateVehicle: (i: number, field: keyof import("@/lib/types").Vehicle, val: string | boolean) => void;
  editIdentity: (key: keyof EntryData, val: string) => void;
  toggleIdEdit: () => void;
  rescanIdentity: () => void;
  quickPass: () => void;
  updateInformation: () => void;
  issuePass: () => boolean;
  confirmSendPass: (pid: string) => void;
  closePassPreview: () => void;
  clearExitSuccess: () => void;

  // scanning
  openScan: (type: ScanState["type"], arg: string) => void;
  scanCapture: () => void;
  closeScan: () => void;

  // country picker
  openCountry: () => void;
  closeCountry: () => void;
  pickCountry: (c: CountryCode) => void;

  // active / exit / drawer
  setExpanded: (id: string | null) => void;
  openExit: (id: string) => void;
  cancelExit: () => void;
  confirmExit: (id: string) => void;
  openDrawer: (id: string) => void;
  closeDrawer: () => void;

  // visit log
  setVlFilter: (patch: Partial<VisitLogFilter>) => void;
  resetVlFilter: () => void;
  showMoreVl: () => void;
}

let mobileTimer: ReturnType<typeof setTimeout> | null = null;

export const useStore = create<StoreState>((set, get) => ({
  ready: false,
  user: null,
  gate: "Main Gate",
  shift: "Morning Shift",
  visitors: [],

  entryData: newEntryData(),
  entryFlow: null,
  entryRepeat: null,
  entryCC: { flag: "🇦🇪", dial: "+971", name: "UAE" },
  idEditing: false,
  mobileChecking: false,

  expandedId: null,
  drawerVisitorId: null,
  exitVisitorId: null,

  vlFilter: { q: "", date: "", gate: "", dept: "", type: "", status: "" },
  vlShown: 20,

  scan: null,
  countryPickerOpen: false,
  passPreview: null,
  exitSuccess: null,

  toasts: [],

  init: () => {
    if (get().ready) return;
    const visitors = api.load();
    let restoredUser: Officer | null = null;
    let restoredGate = get().gate;
    let restoredShift = get().shift;
    try {
      const raw = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("gateone_session") : null;
      if (raw) {
        const s = JSON.parse(raw);
        restoredUser = s.user ?? null;
        restoredGate = s.gate ?? restoredGate;
        restoredShift = s.shift ?? restoredShift;
      }
    } catch {}
    set({ visitors, ready: true, user: restoredUser, gate: restoredGate, shift: restoredShift });
  },

  login: (officer, gate, shift) => {
    const user: Officer = { name: officer, role: "Security Officer" };
    try {
      sessionStorage.setItem("gateone_session", JSON.stringify({ user, gate, shift }));
    } catch {}
    set({ user, gate, shift });
    get().toast("Shift started · " + gate, "success", "Welcome, " + officer);
  },

  logout: () => {
    try { sessionStorage.removeItem("gateone_session"); } catch {}
    set({ user: null, drawerVisitorId: null, exitVisitorId: null });
  },

  toast: (message, type = "info", title = "GateOne") => {
    const id = uid();
    set((s) => ({ toasts: [...s.toasts, { id, type, title, message }] }));
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  // ── ENTRY ────────────────────────────────────────────────
  resetEntry: () =>
    set({
      entryData: newEntryData(),
      entryFlow: null,
      entryRepeat: null,
      idEditing: false,
      mobileChecking: false,
      entryCC: { flag: "🇦🇪", dial: "+971", name: "UAE" },
    }),

  setEntryData: (patch) => set((s) => ({ entryData: { ...s.entryData, ...patch } })),

  updateEntryField: (key, val) =>
    set((s) => ({ entryData: { ...s.entryData, [key]: val } })),

  onMobileInput: (val) => {
    const phone = val.replace(/[\s-]/g, "");
    set((s) => ({
      entryData: { ...s.entryData, phone },
      entryRepeat: null,
      entryFlow: null,
      mobileChecking: phone.length >= 9,
    }));
    if (mobileTimer) clearTimeout(mobileTimer);
    if (phone.length < 9) {
      set({ mobileChecking: false });
      return;
    }
    mobileTimer = setTimeout(() => get().resolveMobile(phone), 550);
  },

  resolveMobile: async (phone) => {
    const { visitors } = get();
    const flag = SEC_FLAGS[normPhone(phone)] || SEC_FLAGS[phone];
    const alreadyIn = visitors
      .filter((v) => v.status === "Inside")
      .find((v) => normPhone(v.phone) === normPhone(phone));
    const prev = visitors.find((v) => normPhone(v.phone) === normPhone(phone));
    if (flag === "blacklist") {
      set({ mobileChecking: false, entryRepeat: null, entryFlow: null });
      return;
    }
    if (alreadyIn) {
      set({ mobileChecking: false, entryRepeat: null, entryFlow: null });
      return;
    }
    if (prev) {
      set({ mobileChecking: false, entryRepeat: prev, entryFlow: null });
      return;
    }
    set({ mobileChecking: false, entryRepeat: null, entryFlow: "new" });
  },

  startQuickGate: (rawPhone) => {
    const phone = (rawPhone || "").replace(/[\s-]/g, "");
    const { visitors } = get();
    const fresh = newEntryData();
    fresh.phone = phone;
    const flag = SEC_FLAGS[normPhone(phone)] || SEC_FLAGS[phone];
    const alreadyIn = visitors
      .filter((v) => v.status === "Inside")
      .find((v) => normPhone(v.phone) === normPhone(phone));
    const prev = visitors.find((v) => normPhone(v.phone) === normPhone(phone));
    let entryRepeat: Visitor | null = null;
    let entryFlow: EntryFlow = null;
    if (flag !== "blacklist" && !alreadyIn && prev) entryRepeat = prev;
    else if (flag !== "blacklist" && !alreadyIn && !prev) entryFlow = "new";
    set({
      entryData: fresh,
      entryRepeat,
      entryFlow,
      idEditing: false,
      expandedId: null,
      mobileChecking: false,
    });
    return flag === "blacklist" ? "blocked" : "ready";
  },

  setIdType: (t) => set((s) => ({ entryData: { ...s.entryData, idType: t } })),

  setGroupCount: (n) => {
    n = Math.max(0, n || 0);
    set((s) => {
      const members = [...s.entryData.groupMembers];
      while (members.length < n) members.push({ name: "", eid: "", scanned: false, idType: "eid" });
      members.length = n;
      return { entryData: { ...s.entryData, groupCount: n, groupMembers: members } };
    });
  },

  setMemberIdType: (i, t) =>
    set((s) => {
      const members = [...s.entryData.groupMembers];
      if (!members[i]) members[i] = { name: "", eid: "", idType: "eid", scanned: false };
      const m = { ...members[i] };
      if (m.idType !== t) {
        m.idType = t;
        m.frontScanned = false;
        m.backScanned = false;
        m.scanned = false;
        m.eid = "";
        m.expiry = "";
      }
      members[i] = m;
      return { entryData: { ...s.entryData, groupMembers: members } };
    }),

  rescanMember: (i) =>
    set((s) => {
      const members = [...s.entryData.groupMembers];
      if (members[i]) members[i] = { ...members[i], scanned: false, frontScanned: false, backScanned: false };
      return { entryData: { ...s.entryData, groupMembers: members } };
    }),

  setVehicleTab: (t) =>
    set((s) => {
      const mode = t === "yes" ? "single" : "no";
      let vehicles = s.entryData.vehicles;
      if (t === "yes" && !vehicles.length) vehicles = [{ plate: "", scanned: false }];
      return { entryData: { ...s.entryData, vehicleMode: mode, vehicles } };
    }),

  addVehicle: () =>
    set((s) => ({
      entryData: {
        ...s.entryData,
        vehicles: [...s.entryData.vehicles, { plate: "", scanned: false }],
        vehicleMode: "multiple",
      },
    })),

  removeVehicle: (i) =>
    set((s) => {
      const vehicles = s.entryData.vehicles.filter((_, idx) => idx !== i);
      return {
        entryData: {
          ...s.entryData,
          vehicles,
          vehicleMode: vehicles.length ? s.entryData.vehicleMode : "no",
        },
      };
    }),

  updateVehicle: (i, field, val) =>
    set((s) => {
      const vehicles = [...s.entryData.vehicles];
      if (!vehicles[i]) vehicles[i] = { plate: "", scanned: false };
      vehicles[i] = { ...vehicles[i], [field]: val };
      return { entryData: { ...s.entryData, vehicles } };
    }),

  editIdentity: (key, val) => set((s) => ({ entryData: { ...s.entryData, [key]: val } })),
  toggleIdEdit: () => set((s) => ({ idEditing: !s.idEditing })),

  rescanIdentity: () =>
    set((s) => ({
      idEditing: false,
      entryData: {
        ...s.entryData,
        eidFrontScanned: false,
        eidBackScanned: false,
        passportFrontScanned: false,
        passportVisaScanned: false,
        name: "",
        eid: "",
        nationality: "",
        eidExpiry: "",
        employer: "",
        occupation: "",
        passportNumber: "",
        passportExpiry: "",
      },
    })),

  quickPass: () => {
    const v = get().entryRepeat;
    if (!v) return;
    set((s) => ({
      entryData: {
        ...s.entryData,
        name: v.name || "",
        eid: v.eid || "",
        phone: v.phone || s.entryData.phone,
        nationality: v.nationality || "",
        eidExpiry: v.eidExpiry || "",
        employer: v.employer || "",
        occupation: v.occupation || "",
        passportNumber: v.passportNumber || "",
        passportExpiry: v.passportExpiry || "",
        department: v.department || "",
        employee: v.employee || "",
        idType: v.idType || "eid",
        eidFrontScanned: true,
        eidBackScanned: true,
        vehicleMode: v.vehicle === "Yes" && v.plateNumber ? "single" : "no",
        vehicles: v.plateNumber ? [{ plate: v.plateNumber, scanned: true }] : [],
      },
      entryFlow: "quick",
    }));
  },

  updateInformation: () => {
    const v = get().entryRepeat;
    if (!v) return;
    set((s) => ({
      entryData: {
        ...s.entryData,
        name: v.name || "",
        eid: v.eid || "",
        phone: v.phone || s.entryData.phone,
        nationality: v.nationality || "",
        eidExpiry: v.eidExpiry || "",
        employer: v.employer || "",
        occupation: v.occupation || "",
        idType: v.idType || "eid",
        eidFrontScanned: false,
        eidBackScanned: false,
        passportFrontScanned: false,
        passportVisaScanned: false,
      },
      entryRepeat: null,
      entryFlow: "update",
      idEditing: false,
    }));
  },

  issuePass: () => {
    const d = get().entryData;
    if (!d.name || !d.eid) {
      get().toast("Scan an ID first — identity required", "warn", "Required");
      return false;
    }
    if (!d.phone) {
      get().toast("Mobile number required", "warn", "Required");
      return false;
    }
    set({ passPreview: { data: d, pid: genPass(), final: false } });
    return true;
  },

  confirmSendPass: (pid) => {
    const { entryData: d, gate, user, visitors } = get();
    const veh = d.vehicleMode === "no" ? { plate: "" } : d.vehicles[0] || { plate: "" };
    const record: Visitor = {
      id: uid(),
      passId: pid,
      name: d.name,
      eid: d.eid,
      phone: d.phone,
      nationality: d.nationality,
      eidExpiry: d.eidExpiry,
      employer: d.employer,
      occupation: d.occupation,
      idType: d.idType || "eid",
      passportNumber: d.passportNumber || "",
      entryType: "Visitor",
      department: d.department || "",
      employee: d.employee || "",
      gate: gate || "Main Gate",
      purpose: "Gate Pass",
      vehicle: d.vehicleMode === "no" ? "No" : "Yes",
      plateNumber: veh.plate || "",
      groupCount: d.groupCount,
      groupMembers: d.groupMembers || [],
      consent: "Confirmed",
      entryTime: nowStr(),
      exitTime: "",
      status: "Inside",
      createdBy: user?.name || "Officer",
    };
    const next = api.issuePass(visitors, record);
    set({
      visitors: next,
      passPreview: { data: d, pid, final: true },
      entryData: newEntryData(),
      entryRepeat: null,
      entryFlow: null,
    });
  },

  closePassPreview: () => set({ passPreview: null }),
  clearExitSuccess: () => set({ exitSuccess: null }),

  // ── SCANNING ─────────────────────────────────────────────
  openScan: (type, arg) => set({ scan: { type, arg: String(arg), phase: "ready" } }),

  scanCapture: () => {
    const s = get().scan;
    if (!s || s.phase !== "ready") return;
    set({ scan: { ...s, phase: "scanning" } });
    setTimeout(() => {
      const cur = get().scan;
      if (!cur) return;
      set({ scan: { ...cur, phase: "done" } });
      setTimeout(() => scanComplete(set, get), 780);
    }, 1400);
  },

  closeScan: () => set({ scan: null }),

  // ── COUNTRY PICKER ───────────────────────────────────────
  openCountry: () => set({ countryPickerOpen: true }),
  closeCountry: () => set({ countryPickerOpen: false }),
  pickCountry: (c) => set({ entryCC: c, countryPickerOpen: false }),

  // ── ACTIVE / EXIT / DRAWER ───────────────────────────────
  setExpanded: (id) => set((s) => ({ expandedId: s.expandedId === id ? null : id })),
  openExit: (id) => set({ exitVisitorId: id }),
  cancelExit: () => set({ exitVisitorId: null }),
  confirmExit: (id) => {
    const { visitors } = get();
    const { list, visitor } = api.markExit(visitors, id);
    set({ visitors: list, exitVisitorId: null, drawerVisitorId: null });
    if (visitor) {
      set({ exitSuccess: { visitor } });
      get().toast(visitor.name + " marked as exited", "success", "Exit recorded");
    }
  },
  openDrawer: (id) => set({ drawerVisitorId: id }),
  closeDrawer: () => set({ drawerVisitorId: null }),

  // ── VISIT LOG ────────────────────────────────────────────
  setVlFilter: (patch) => set((s) => ({ vlFilter: { ...s.vlFilter, ...patch }, vlShown: 20 })),
  resetVlFilter: () =>
    set({ vlFilter: { q: "", date: "", gate: "", dept: "", type: "", status: "" }, vlShown: 20 }),
  showMoreVl: () => set((s) => ({ vlShown: s.vlShown + 20 })),
}));

/* ── SCAN COMPLETE (ported from prototype scanComplete) ───── */
type SetFn = (partial: Partial<StoreState> | ((s: StoreState) => Partial<StoreState>)) => void;
type GetFn = () => StoreState;

function scanComplete(set: SetFn, get: GetFn) {
  const s = get().scan;
  if (!s) return;
  const { type: t, arg: a } = s;
  set({ scan: null });
  const d = { ...get().entryData };

  if (t === "eid") {
    if (a === "Front") {
      d.eidFrontScanned = true;
      d.eidBackScanned = false;
      set({ entryData: d });
      get().toast("✓ Front captured — please capture back side", "success", "Identity");
    } else {
      d.eidBackScanned = true;
      if (!d.eidFrontScanned) d.eidFrontScanned = true;
      Object.assign(d, {
        name: DUMMY_EID.name,
        eid: DUMMY_EID.eid,
        nationality: DUMMY_EID.nationality,
        eidExpiry: DUMMY_EID.eidExpiry,
        gender: DUMMY_EID.gender,
        employer: DUMMY_EID.employer,
        occupation: DUMMY_EID.occupation,
      });
      set({ entryData: d });
      get().toast("✓ Emirates ID Captured Successfully", "success", "Identity");
    }
  } else if (t === "passport") {
    d.passportFrontScanned = true;
    d.passportVisaScanned = false;
    if (!d.name)
      Object.assign(d, {
        name: DUMMY_EID.name,
        nationality: DUMMY_EID.nationality,
        passportNumber: "P1234567A",
        passportExpiry: "2028-06-30",
        eid: "P1234567A",
      });
    set({ entryData: d });
    get().toast("✓ Passport Captured Successfully", "success", "Identity");
  } else if (t === "group" || t === "groupFront" || t === "groupBack" || t === "groupPass") {
    const i = parseInt(a, 10);
    const members = [...d.groupMembers];
    if (!members[i]) members[i] = { name: "", eid: "", idType: "eid", scanned: false };
    const m: GroupMember = { ...members[i] };
    if (t === "groupPass") {
      m.frontScanned = true;
      m.backScanned = true;
      m.name = m.name || GROUP_NAMES[i % GROUP_NAMES.length];
      m.eid = m.eid || "P" + (1200000 + i * 131) + "A";
      m.nationality = m.nationality || "United Kingdom";
      m.expiry = m.expiry || "2030-04-15";
    } else if (t === "groupBack") {
      if (!m.frontScanned) {
        get().toast("Capture front side first", "warn", "Group");
        return;
      }
      m.backScanned = true;
      m.name = m.name || GROUP_NAMES[i % GROUP_NAMES.length];
      m.eid = m.eid || "784-1992-" + ((2000000 + i * 137) % 9999999) + "-" + ((i % 9) + 1);
      m.nationality = m.nationality || "UAE";
      m.expiry = m.expiry || "2029-06-30";
    } else {
      m.frontScanned = true;
      m.backScanned = false;
    }
    m.scanned = !!(m.frontScanned && m.backScanned);
    members[i] = m;
    d.groupMembers = members;
    set({ entryData: d });
    const msg =
      t === "groupPass"
        ? "Passport verified"
        : m.scanned
        ? "Member fully verified"
        : "✓ Front Side Captured — scan the back";
    get().toast(msg, "success", "Group");
  } else if (t === "plate") {
    const i = parseInt(a, 10);
    const vehicles = [...d.vehicles];
    if (!vehicles[i]) vehicles[i] = { plate: "", scanned: false };
    vehicles[i] = {
      ...vehicles[i],
      scanned: true,
      plate: DUMMY_PLATES[i % DUMMY_PLATES.length].replace(/-/g, " "),
    };
    d.vehicles = vehicles;
    set({ entryData: d });
    get().toast("✓ Vehicle Plate Captured Successfully", "success", "Vehicle");
  }
}

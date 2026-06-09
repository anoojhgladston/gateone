export type IdType = "eid" | "passport";
export type VisitorStatus = "Inside" | "Exited";
export type VehicleMode = "single" | "multiple" | "no";
export type EntryFlow = null | "new" | "update" | "quick";

export interface GroupMember {
  name: string;
  eid: string;
  idType?: IdType;
  frontScanned?: boolean;
  backScanned?: boolean;
  scanned?: boolean;
  nationality?: string;
  expiry?: string;
}

export interface Vehicle {
  plate: string;
  scanned: boolean;
}

/** A stored visitor record (the "database"). */
export interface Visitor {
  id: string;
  passId: string;
  name: string;
  eid: string;
  phone: string;
  nationality: string;
  gender?: string;
  dob?: string;
  eidExpiry?: string;
  employer?: string;
  occupation?: string;
  idType?: IdType;
  passportNumber?: string;
  passportExpiry?: string;
  entryType?: string;
  department?: string;
  employee?: string;
  gate?: string;
  purpose?: string;
  vehicle?: "Yes" | "No";
  plateNumber?: string;
  groupCount?: number;
  groupMembers?: GroupMember[];
  consent?: string;
  entryTime: string;
  exitTime?: string;
  status: VisitorStatus;
  createdBy?: string;
  // optional captured photo data urls
  visitorPhotoData?: string;
  eidFrontData?: string;
  eidBackData?: string;
}

/** Live entry-form working state (not persisted until a pass is issued). */
export interface EntryData {
  phone: string;
  idType: IdType;
  eidFrontScanned: boolean;
  eidBackScanned: boolean;
  passportFrontScanned: boolean;
  passportVisaScanned: boolean;
  name: string;
  eid: string;
  nationality: string;
  eidExpiry: string;
  gender?: string;
  employer: string;
  occupation: string;
  passportNumber: string;
  passportExpiry: string;
  department: string;
  employee: string;
  groupCount: number;
  groupMembers: GroupMember[];
  vehicleMode: VehicleMode;
  vehicles: Vehicle[];
}

export interface CountryCode {
  flag: string;
  dial: string;
  name: string;
}

export interface Officer {
  name: string;
  role: string;
}

export type ToastType = "info" | "success" | "warn";
export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

export interface VisitLogFilter {
  q: string;
  date: string;
  gate: string;
  dept: string;
  type: string;
  status: string;
}

export interface ScanState {
  type: "eid" | "passport" | "plate" | "group" | "groupFront" | "groupBack" | "groupPass";
  arg: string;
  phase: "ready" | "scanning" | "done";
}

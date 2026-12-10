import type { IdType } from "@/shared/models/visitor";

export interface MobileVehicleDraft {
  id: string;
  plate: string;
  country: string;
  makeModel: string;
  color: string;
  scanned: boolean;
}

export interface AdditionalVisitorDraft {
  id: string;
  name: string;
  idType: IdType;
  idNumber: string;
  nationality: string;
  verified: boolean;
}

/** Working draft shared by the Direct Entry (staff) and Self-Registration (public) wizards. */
export interface MobileEntryDraft {
  draftId: string;
  startedAt: string;
  updatedAt: string;

  // Step 1 — contact
  countryDial: string;
  countryFlag: string;
  phone: string;
  reusedPrevious: boolean;
  previousVisitCount: number;
  previousLastHost: string;

  // Step 2 — identity
  idType: IdType;
  identityVerified: boolean;
  name: string;
  nationality: string;
  gender: string;
  dob: string;
  idNumber: string;
  idExpiry: string;
  photoData?: string;
  photoPrompted: boolean;

  // Step 3 — visit + attendees
  department: string;
  host: string;
  purpose: string;
  duration: string;
  additionalVisitors: AdditionalVisitorDraft[];

  // Step 4 — vehicle
  hasVehicle: boolean;
  vehicles: MobileVehicleDraft[];

  // flow position
  step: number;
}

export function createEmptyDraft(): MobileEntryDraft {
  const now = new Date().toISOString();
  return {
    draftId: Math.random().toString(36).slice(2, 10),
    startedAt: now,
    updatedAt: now,
    countryDial: "+971",
    countryFlag: "🇦🇪",
    phone: "",
    reusedPrevious: false,
    previousVisitCount: 0,
    previousLastHost: "",
    idType: "eid",
    identityVerified: false,
    name: "",
    nationality: "",
    gender: "",
    dob: "",
    idNumber: "",
    idExpiry: "",
    photoData: undefined,
    photoPrompted: false,
    department: "",
    host: "",
    purpose: "",
    duration: "30 min",
    additionalVisitors: [],
    hasVehicle: false,
    vehicles: [],
    step: 1,
  };
}

export const DURATION_OPTIONS = ["15 min", "30 min", "1 hr", "2 hr+"];

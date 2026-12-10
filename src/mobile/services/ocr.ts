import { DUMMY_EID, DUMMY_PLATES } from "@/shared/utils/constants";

/**
 * Simulated OCR extraction — mirrors the approach already used by the iPad
 * app's scan flow (src/store/useStore.ts `scanComplete`, driven by
 * src/components/entry/IdentityBlock.tsx / ScanModal.tsx): there's no real
 * OCR vendor wired into this project, so a capture is followed by a short
 * "reading" delay and returns the same demo identity the iPad flow uses.
 * Swap the body of these functions for a real OCR call later — callers
 * (IdentityStep, VehicleStep) don't change.
 */

export interface IdentityOcrResult {
  name: string;
  nationality: string;
  gender: string;
  dob: string;
  idNumber: string;
  idExpiry: string;
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function scanIdentityDocument(
  type: "passport" | "eid",
  _imageData: string
): Promise<IdentityOcrResult> {
  await delay(900);
  if (type === "eid") {
    return {
      name: DUMMY_EID.name,
      nationality: DUMMY_EID.nationality,
      gender: DUMMY_EID.gender,
      dob: DUMMY_EID.dob,
      idNumber: DUMMY_EID.eid,
      idExpiry: DUMMY_EID.eidExpiry,
    };
  }
  return {
    name: DUMMY_EID.name,
    nationality: DUMMY_EID.nationality,
    gender: DUMMY_EID.gender,
    dob: DUMMY_EID.dob,
    idNumber: "P1234567A",
    idExpiry: "2028-06-30",
  };
}

let plateCursor = 0;

export async function scanVehiclePlate(_imageData: string): Promise<{ plate: string }> {
  await delay(700);
  const plate = DUMMY_PLATES[plateCursor % DUMMY_PLATES.length].replace(/-/g, " ");
  plateCursor += 1;
  return { plate };
}

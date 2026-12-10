"use client";

import { Toasts } from "./Toasts";
import { ScanModal } from "./ScanModal";
import { CountryPicker } from "./CountryPicker";
import { PassPreview } from "./PassPreview";
import { ExitSuccess } from "./ExitSuccess";

export function GlobalOverlays() {
  return (
    <>
      <ScanModal />
      <CountryPicker />
      <PassPreview />
      <ExitSuccess />
      <Toasts />
    </>
  );
}

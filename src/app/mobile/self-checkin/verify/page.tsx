import { MobileShell } from "@/mobile/layouts/MobileShell";
import { PreApprovedScan } from "@/mobile/flows/preApproved/PreApprovedScan";

/**
 * Self Check-In Verification — an officer scans the QR pass a visitor
 * generated themselves via /register. Functionally identical to Pre-Approved
 * Entry (scan -> verify -> allow/deny), so it reuses the same
 * PreApprovedScan flow rather than duplicating the scan/verify logic.
 */
export default function SelfCheckinVerifyPage() {
  return (
    <MobileShell title="Self Check-In Verification">
      <PreApprovedScan />
    </MobileShell>
  );
}

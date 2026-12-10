import { MobileShell } from "@/mobile/layouts/MobileShell";
import { PreApprovedScan } from "@/mobile/flows/preApproved/PreApprovedScan";

export default function PreApprovedPage() {
  return (
    <MobileShell title="Pre-Approved Entry">
      <PreApprovedScan />
    </MobileShell>
  );
}

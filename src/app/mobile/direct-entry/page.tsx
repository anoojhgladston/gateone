import { MobileShell } from "@/mobile/layouts/MobileShell";
import { DirectEntryFlow } from "@/mobile/flows/directEntry/DirectEntryFlow";

export default function DirectEntryPage() {
  return (
    <MobileShell showHeader={false} fullBleed>
      <DirectEntryFlow />
    </MobileShell>
  );
}

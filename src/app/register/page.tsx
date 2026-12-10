import { MobileShell } from "@/mobile/layouts/MobileShell";
import { SelfRegistrationFlow } from "@/mobile/flows/selfRegistration/SelfRegistrationFlow";

/**
 * Public, unauthenticated visitor self-registration. Reached by scanning the
 * QR code displayed at the entrance (see /mobile/display-qr). Deliberately a
 * top-level route, not under /app/mobile, since it has no officer session.
 */
export default function RegisterPage() {
  return (
    <MobileShell showHeader={false} fullBleed>
      <SelfRegistrationFlow />
    </MobileShell>
  );
}

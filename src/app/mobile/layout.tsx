"use client";

import "@/mobile/assets/tokens.css";
import { useStore } from "@/store/useStore";
import { MobileLogin } from "@/mobile/components/MobileLogin";

/**
 * Root layout for everything under /mobile. Separate from the iPad's
 * src/app/(app)/layout.tsx — no shared chrome — but reuses the SAME auth
 * session (src/store/useStore.ts).
 *
 * Deliberately does NOT redirect to /login (protected): that page always
 * navigates to /dashboard on success, which would silently bounce anyone
 * signing in from /mobile straight into the iPad app. MobileLogin calls the
 * identical store.login() action, so the officer/gate/shift session is still
 * fully shared with the iPad app — it just stays on /mobile afterward.
 */
export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const user = useStore((s) => s.user);
  const ready = useStore((s) => s.ready);

  if (!ready) return null;
  if (!user) return <MobileLogin />;

  return <>{children}</>;
}

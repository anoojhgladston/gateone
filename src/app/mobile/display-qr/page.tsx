"use client";

import { useEffect, useState } from "react";
import { MobileShell } from "@/mobile/layouts/MobileShell";
import { generateQrDataUrl } from "@/mobile/services/qr";
import { Icon } from "@/lib/icons";

export default function DisplayQrPage() {
  const [qr, setQr] = useState<string | null>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const target = `${window.location.origin}/register`;
    setUrl(target);
    generateQrDataUrl(target).then(setQr);
  }, []);

  return (
    <MobileShell title="Entrance QR">
      <div className="mobile-fade-up flex flex-col items-center gap-5 py-6 text-center">
        <div>
          <h1 className="text-lg font-extrabold text-[var(--m-ink)]">Visitor Self-Registration</h1>
          <p className="mt-1 text-sm text-[var(--m-ink-muted)]">
            Display this screen at the entrance. Visitors scan it with their own phone to register.
          </p>
        </div>
        <div className="mobile-card flex h-64 w-64 items-center justify-center rounded-[var(--m-radius-lg)] p-5">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="Visitor registration QR" className="h-full w-full" />
          ) : (
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--m-brand)] border-t-transparent" />
          )}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[var(--m-line)] bg-white px-4 py-2 text-xs text-[var(--m-ink-muted)]">
          <Icon name="smartphone" className="h-3.5 w-3.5" />
          {url || "Loading…"}
        </div>
      </div>
    </MobileShell>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { sharedApi } from "@/shared/api";
import { nowStr } from "@/shared/utils/format";
import { runSecurityChecks } from "@/shared/services/security";
import { mobileMeta } from "@/shared/services/mobileMeta";
import { cacheQrValidation, getCachedQrValidation } from "@/mobile/services/offlineCache";
import { QrScanner } from "@/mobile/components/QrScanner";
import { VerificationScreen } from "@/mobile/flows/verification/VerificationScreen";
import { Icon } from "@/lib/icons";

type Phase = "scan" | "notfound" | "verify" | "allowed" | "denied";

export function PreApprovedScan() {
  const router = useRouter();
  const visitors = useStore((s) => s.visitors);
  const [phase, setPhase] = useState<Phase>("scan");
  const [passId, setPassId] = useState("");
  const [offlineVisitor, setOfflineVisitor] = useState<ReturnType<typeof getCachedQrValidation>>(null);

  const visitor = visitors.find((v) => v.passId === passId) || offlineVisitor?.visitor;
  const meta = mobileMeta.get(passId);
  const security = visitor ? runSecurityChecks(visitor.phone, visitors) : null;

  function handleScan(data: string) {
    setPassId(data);
    const found = visitors.find((v) => v.passId === data);
    if (found) {
      cacheQrValidation(data, found);
      setOfflineVisitor(null);
      setPhase("verify");
      return;
    }
    // Not in the live (in-memory) list — e.g. scanning while offline right
    // after a fresh load. Fall back to the last cached verification.
    const cached = getCachedQrValidation(data);
    if (cached) {
      setOfflineVisitor(cached);
      setPhase("verify");
      return;
    }
    setPhase("notfound");
  }

  function allow() {
    if (!visitor) return;
    const next = visitors.map((v) => (v.id === visitor.id ? { ...v, status: "Inside" as const, entryTime: nowStr() } : v));
    sharedApi.persist(next);
    useStore.setState({ visitors: next });
    mobileMeta.setStatus(passId, "CheckedIn");
    useStore.getState().toast(`${visitor.name} allowed entry`, "success", "Pre-Approved Entry");
    setPhase("allowed");
  }

  function deny() {
    if (!visitor) return;
    mobileMeta.setStatus(passId, "Rejected");
    useStore.getState().toast(`${visitor.name} denied entry`, "warn", "Pre-Approved Entry");
    setPhase("denied");
  }

  if (phase === "scan") {
    return (
      <div className="mobile-fade-up">
        <div className="entry-section">
          <h3>Scan approved visitor pass</h3>
          <p>Point the camera at the visitor&apos;s QR pass.</p>
        </div>
        <QrScanner onScan={handleScan} />
      </div>
    );
  }

  if (phase === "notfound") {
    return (
      <div className="mobile-fade-up" style={{ textAlign: "center", padding: "32px 0" }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 26,
            background: "var(--red-soft)",
            border: "2px solid rgba(220,38,38,.2)",
            color: "var(--red)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 18px",
          }}
        >
          <Icon name="warn" />
        </div>
        <h2>Pass not found</h2>
        <p>&ldquo;{passId}&rdquo; doesn&apos;t match any issued pass. Try scanning again.</p>
        <button type="button" onClick={() => setPhase("scan")} className="btn btn-primary" style={{ marginTop: 16 }}>
          Scan Again
        </button>
      </div>
    );
  }

  if (phase === "verify" && visitor && security) {
    return (
      <VerificationScreen
        visitor={visitor}
        meta={meta}
        alerts={security.alerts}
        blocking={security.flag === "blacklist"}
        onAllow={allow}
        onDeny={deny}
      />
    );
  }

  if (phase === "allowed" || phase === "denied") {
    const allowed = phase === "allowed";
    return (
      <div className="mobile-fade-up" style={{ textAlign: "center", padding: "32px 0" }}>
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 26,
            background: allowed ? "var(--moss-soft)" : "var(--red-soft)",
            border: `2px solid ${allowed ? "rgba(15,122,90,.2)" : "rgba(220,38,38,.2)"}`,
            color: allowed ? "var(--moss)" : "var(--red)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 18px",
          }}
        >
          <Icon name={allowed ? "check" : "close"} />
        </div>
        <h2>{allowed ? "Entry allowed" : "Entry denied"}</h2>
        <p>{visitor?.name}</p>
        <button type="button" onClick={() => router.push("/mobile")} className="btn btn-primary" style={{ marginTop: 16 }}>
          Done
        </button>
      </div>
    );
  }

  return null;
}

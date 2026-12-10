"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/lib/icons";
import { StatusBadge } from "@/mobile/components/StatusBadge";
import { generateQrDataUrl } from "@/mobile/services/qr";
import type { MobilePassStatus } from "@/shared/services/mobileMeta";

/** Ported to the .success-card / .pass-chip / .success-grid pattern. */
export function DigitalPass({
  passId,
  name,
  company,
  host,
  department,
  validity,
  status,
}: {
  passId: string;
  name: string;
  company: string;
  host: string;
  department: string;
  validity: string;
  status: MobilePassStatus;
}) {
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    generateQrDataUrl(passId).then(setQr);
  }, [passId]);

  function download() {
    if (!qr) return;
    const a = document.createElement("a");
    a.href = qr;
    a.download = `gateone-pass-${passId}.png`;
    a.click();
  }

  async function share() {
    const text = `GateOne Visitor Pass\n${name}\nPass: ${passId}\nHost: ${host}\nValid: ${validity}`;
    try {
      if (qr && navigator.canShare) {
        const res = await fetch(qr);
        const blob = await res.blob();
        const file = new File([blob], `gateone-pass-${passId}.png`, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "GateOne Visitor Pass", text });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: "GateOne Visitor Pass", text });
        return;
      }
      await navigator.clipboard.writeText(text);
    } catch {
      /* user cancelled share sheet — no-op */
    }
  }

  function whatsapp() {
    const text = encodeURIComponent(
      `GateOne Visitor Pass\nName: ${name}\nPass No: ${passId}\nHost: ${host}\nValid: ${validity}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  return (
    <div className="success-card mobile-fade-up" style={{ width: "100%" }}>
      <div className="success-ico">
        <Icon name="shield" />
      </div>
      <h2>{name || "Visitor"}</h2>
      <p>{company || "GateOne Visitor Pass"}</p>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
        <StatusBadge status={status} />
      </div>

      <div className="pass-chip">{passId}</div>

      <div style={{ display: "flex", justifyContent: "center", margin: "14px 0" }}>
        <div
          style={{
            width: 176,
            height: 176,
            background: "#fff",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 12,
          }}
        >
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt={`QR pass ${passId}`} style={{ width: "100%", height: "100%" }} />
          ) : (
            <span
              style={{
                width: 24,
                height: 24,
                border: "2px solid var(--g-500)",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin .8s linear infinite",
              }}
            />
          )}
        </div>
      </div>

      <div className="success-grid">
        <div className="success-grid-item">
          <label>Host</label>
          <span>{host || "—"}</span>
        </div>
        <div className="success-grid-item">
          <label>Department</label>
          <span>{department || "—"}</span>
        </div>
        <div className="success-grid-item full" style={{ gridColumn: "1 / -1" }}>
          <label>Validity</label>
          <span>{validity}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={download}>
          Download
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={share}>
          Share
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={whatsapp}>
          WhatsApp
        </button>
      </div>
    </div>
  );
}

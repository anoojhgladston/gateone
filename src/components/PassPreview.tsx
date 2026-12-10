"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import type { EntryData } from "@/lib/types";

function previewMeta(d: EntryData, gate: string) {
  const veh =
    d.vehicleMode === "no"
      ? "No vehicle"
      : (d.vehicles || []).filter((v) => v.plate).map((v) => v.plate).join(", ") || "No vehicle";
  return { veh, gate, expiry: "Today · valid for this visit", name: d.name || "Visitor" };
}

export function PassPreview() {
  const preview = useStore((s) => s.passPreview);
  const gate = useStore((s) => s.gate);
  const close = useStore((s) => s.closePassPreview);
  const confirmSendPass = useStore((s) => s.confirmSendPass);
  const router = useRouter();

  const final = preview?.final;

  useEffect(() => {
    if (!preview || !final) return;
    const t = setTimeout(() => {
      close();
      router.push("/dashboard");
    }, 2200);
    return () => clearTimeout(t);
  }, [preview, final, close, router]);

  if (!preview) return null;
  const { data: d, pid } = preview;
  const m = previewMeta(d, gate);

  const grid = (
    <div className="pass-preview-grid">
      <div>
        <label>Gate</label>
        <span>{m.gate}</span>
      </div>
      <div>
        <label>Validity</label>
        <span>{m.expiry}</span>
      </div>
      <div>
        <label>Vehicle</label>
        <span>{m.veh}</span>
      </div>
      <div>
        <label>Group</label>
        <span>{d.groupCount || 0} member(s)</span>
      </div>
    </div>
  );

  return (
    <div className="success-ov" id="successOv">
      {final ? (
        <motion.div
          className="success-card pass-preview"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="success-ico">
            <Icon name="check" />
          </div>
          <div className="sc-t">Gate Pass Successfully Issued</div>
          <div className="sc-v">Fast, Secure, Verified Access</div>
          <div className="success-pass num">{pid}</div>
          <div className="sc-n">{m.name}</div>
          {grid}
          <div className="success-redir">
            <div className="spinner" /> Returning to dashboard…
          </div>
        </motion.div>
      ) : (
        <motion.div
          className="success-card pass-preview whatsapp-preview"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.26 }}
        >
          <div className="wp-head">
            <div className="wp-head-main">
              <div className="wp-icon">
                <Icon name="shield" />
              </div>
              <div>
                <div className="wp-title">WhatsApp Pass Preview</div>
                <div className="wp-sub">Review before sending to visitor</div>
              </div>
            </div>
            <button className="wp-close" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <div className="wp-body">
            <div className="wp-pass num">{pid}</div>
            <div className="wp-name">{m.name}</div>
            <div className="sc-v">Fast, Secure, Verified Access</div>
            {grid}
          </div>
          <div className="wp-footer">
            <button className="btn secondary" onClick={close}>
              Review Details
            </button>
            <button className="btn" onClick={() => confirmSendPass(pid)}>
              Send WhatsApp Pass
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

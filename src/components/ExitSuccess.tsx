"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import { timeInside } from "@/lib/format";

export function ExitSuccess() {
  const exit = useStore((s) => s.exitSuccess);
  const clear = useStore((s) => s.clearExitSuccess);
  const gate = useStore((s) => s.gate);

  useEffect(() => {
    if (!exit) return;
    const t = setTimeout(clear, 2100);
    return () => clearTimeout(t);
  }, [exit, clear]);

  if (!exit) return null;
  const v = exit.visitor;
  const dur = timeInside(v) || "Completed";

  return (
    <div className="success-ov" id="successOv">
      <motion.div
        className="success-card pass-preview"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="success-ico">
          <Icon name="check" />
        </div>
        <div className="sc-t">Exit Successfully Recorded</div>
        <div className="sc-v">Fast, Secure, Verified Access</div>
        <div className="sc-n">{v.name || "Visitor"}</div>
        <div className="pass-preview-grid">
          <div>
            <label>Gate</label>
            <span>{v.gate || gate || "Main Gate"}</span>
          </div>
          <div>
            <label>Status</label>
            <span>Exited</span>
          </div>
          <div>
            <label>Vehicle</label>
            <span>{v.plateNumber || "No vehicle"}</span>
          </div>
          <div>
            <label>Duration</label>
            <span>{dur}</span>
          </div>
        </div>
        <div className="success-redir">
          <div className="spinner" /> Returning to dashboard…
        </div>
      </motion.div>
    </div>
  );
}

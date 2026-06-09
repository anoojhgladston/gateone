"use client";

import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";

export function ExitModal() {
  const id = useStore((s) => s.exitVisitorId);
  const visitors = useStore((s) => s.visitors);
  const cancel = useStore((s) => s.cancelExit);
  const confirm = useStore((s) => s.confirmExit);

  const v = visitors.find((x) => x.id === id);
  if (!v) return null;

  return (
    <>
      <div className="backdrop" onClick={cancel} />
      <motion.div
        className="modal"
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24 }}
      >
        <div className="modal-ico">
          <Icon name="exitIcon" />
        </div>
        <h2>Confirm Visitor Exit</h2>
        <p>
          Mark <strong>{v.name || "this visitor"}</strong> as exited from {v.gate || "the gate"}? The
          exit timestamp is captured automatically.
        </p>
        <div className="modal-acts">
          <button className="btn secondary" onClick={cancel}>
            Cancel
          </button>
          <button className="btn danger" onClick={() => confirm(v.id)}>
            Confirm Exit
          </button>
        </div>
      </motion.div>
    </>
  );
}

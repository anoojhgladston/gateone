"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon, type IconName } from "@/lib/icons";

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div id="toasts">
      <AnimatePresence>
        {toasts.map((t) => {
          const mark: IconName = t.type === "success" ? "check" : t.type === "warn" ? "warn" : "info";
          return (
            <motion.div
              key={t.id}
              className={`toast ${t.type}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22 }}
            >
              <div className="t-mark">
                <Icon name={mark} />
              </div>
              <div>
                <strong>{t.title}</strong>
                <span>{t.message}</span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

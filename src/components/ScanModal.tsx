"use client";

import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { Icon } from "@/lib/icons";
import type { ScanState } from "@/lib/types";

function scanTitle(t: ScanState["type"]) {
  if (t === "plate") return "Scan Vehicle Plate";
  if (t === "passport" || t === "groupPass") return "Scan Passport";
  if (t === "groupFront" || t === "groupBack") return "Scan Member Emirates ID";
  return "Scan Emirates ID";
}
function scanSub(s: ScanState["type"], a: string) {
  if (s === "plate") return "Position the vehicle plate inside the frame";
  if (s === "groupPass") return "Passport data page";
  if (s === "groupFront") return "Front side / page";
  if (s === "groupBack") return "Back side / page";
  if (s === "eid" && a === "Front") return "Front side / page";
  if (s === "eid" && a === "Back") return "Back side / page";
  if (s === "passport") return "Passport data page";
  return "Position the document inside the frame";
}
function scanButtonLabel(s: ScanState) {
  if (s.type === "plate") return "Capture Vehicle Plate";
  if (s.type === "passport" || s.type === "groupPass") return "Capture Passport";
  if ((s.type === "eid" && s.arg === "Back") || s.type === "groupBack") return "Capture Back Side";
  return "Capture Front Side";
}

export function ScanModal() {
  const scan = useStore((s) => s.scan);
  const capture = useStore((s) => s.scanCapture);
  const close = useStore((s) => s.closeScan);
  if (!scan) return null;

  const docIcon = scan.type === "plate" ? "car" : "id";
  const scanning = scan.phase === "scanning";

  return (
    <div
      className="scan-back"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        className={`scan-modal ${scanning ? "scanning" : ""}`}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
      >
        <div className="sm-head">
          <div>
            <h3>{scanTitle(scan.type)}</h3>
            <p>{scanSub(scan.type, scan.arg)}</p>
          </div>
          <button className="sm-close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>

        {scan.phase === "done" ? (
          <>
            <div className="sm-frame">
              <div className="sm-ok">
                <div className="ok-ring">
                  <Icon name="check" />
                </div>
                <strong>Verification Complete</strong>
              </div>
            </div>
            <div className="sm-status">Details captured securely</div>
          </>
        ) : (
          <>
            <div className="sm-frame">
              <div className="corner c1" />
              <div className="corner c2" />
              <div className="corner c3" />
              <div className="corner c4" />
              <div className="sm-line" />
              <div className="sm-doc">
                <Icon name={docIcon} />
                <span>{scanning ? "Reading data…" : "Camera ready"}</span>
              </div>
            </div>
            <div className="sm-status">
              {scanning ? "Scanning & extracting fields…" : "Tap capture when the document is in frame"}
            </div>
            <div className="sm-actions single">
              <button className="sm-cancel" onClick={close} disabled={scanning}>
                <Icon name="close" /> Cancel
              </button>
              <button className="sm-cap" onClick={capture} disabled={scanning}>
                <Icon name="scan" /> {scanning ? "Capturing…" : scanButtonLabel(scan)}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

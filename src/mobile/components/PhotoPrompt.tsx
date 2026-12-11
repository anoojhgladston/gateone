"use client";

import { useState } from "react";
import { Icon } from "@/lib/icons";
import { CameraCapture } from "@/mobile/components/CameraCapture";

/** "Capture visitor photo?" — shown right after identity verification. */
export function PhotoPrompt({ onDone }: { onDone: (photoData?: string) => void }) {
  const [capturing, setCapturing] = useState(false);

  if (capturing) {
    return (
      <div className="mobile-fade-up">
        <div className="entry-section">
          <h3>Capture visitor photo</h3>
        </div>
        <CameraCapture
          instructions="Center the visitor's face in the frame"
          frameLabel="Auto-capture on tap"
          onCapture={(d) => onDone(d)}
          onCancel={() => setCapturing(false)}
        />
      </div>
    );
  }

  return (
    <div className="mobile-fade-up" style={{ textAlign: "center", padding: "24px 0" }}>
      <div className="success-ico" style={{ width: 64, height: 64 }}>
        <Icon name="camera" />
      </div>
      <h3 style={{ marginTop: 4 }}>Capture visitor photo?</h3>
      <p style={{ fontSize: 13, color: "var(--muted)", fontWeight: 500, margin: "6px 0 20px" }}>
        Stored for security verification, audit history, and visitor records.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" onClick={() => onDone(undefined)} className="btn btn-secondary" style={{ flex: 1 }}>
          Skip
        </button>
        <button type="button" onClick={() => setCapturing(true)} className="btn btn-primary" style={{ flex: 2 }}>
          Capture Photo
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";

/**
 * Real camera capture (getUserMedia) — no file upload input anywhere.
 * Viewfinder styled after the .scan-frame / .scan-corner pattern from the
 * mobile prototype's scan modal. If the camera can't be reached (denied
 * permission, no device — common when previewing on a desktop without a
 * webcam), it falls back to a clearly-labeled "continue" action so the rest
 * of the flow stays testable, but camera capture is always the primary,
 * real path when a camera is available.
 */
export function CameraCapture({
  instructions,
  frameLabel,
  onCapture,
  onCancel,
}: {
  instructions: string;
  frameLabel: string;
  onCapture: (dataUrl: string) => void;
  onCancel?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setReady(true);
      } catch {
        if (!cancelled) setError("Camera unavailable");
      }
    }
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function capture() {
    setCapturing(true);
    setTimeout(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && ready) {
        canvas.width = video.videoWidth || 800;
        canvas.height = video.videoHeight || 600;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        onCapture(dataUrl);
      } else {
        // No camera available — deterministic placeholder so the flow can continue.
        onCapture(
          "data:image/svg+xml;base64," +
            btoa(
              `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='260'><rect width='100%' height='100%' fill='#F0FAF5'/><text x='50%' y='50%' text-anchor='middle' fill='#0E8A66' font-family='sans-serif' font-size='16'>Captured</text></svg>`
            )
        );
      }
      setCapturing(false);
    }, 550);
  }

  return (
    <div className="mobile-fade-up">
      <div className="scan-frame">
        <div className="scan-corner c1" />
        <div className="scan-corner c2" />
        <div className="scan-corner c3" />
        <div className="scan-corner c4" />
        {!error ? (
          <video
            ref={videoRef}
            muted
            playsInline
            style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
          />
        ) : (
          <div className="scan-doc">
            <Icon name="camera" />
            <span>{error}</span>
          </div>
        )}
        {!error && <div className="scan-line" />}
        <canvas ref={canvasRef} style={{ display: "none" }} />
        {capturing && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0,0,0,.4)",
            }}
          >
            <div style={{ background: "#fff", borderRadius: 999, padding: "8px 16px", fontSize: 12, fontWeight: 700 }}>
              Reading document…
            </div>
          </div>
        )}
      </div>
      <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", fontWeight: 500, margin: "10px 0" }}>
        {instructions} · {frameLabel}
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ flex: 1 }}>
            Cancel
          </button>
        )}
        <button type="button" onClick={capture} disabled={capturing} className="btn btn-primary" style={{ flex: 2 }}>
          {capturing ? "Capturing…" : error ? "Continue (camera unavailable)" : "Capture"}
        </button>
      </div>
    </div>
  );
}

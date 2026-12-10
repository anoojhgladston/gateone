"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { decodeQrFromImageData } from "@/mobile/services/qr";

/**
 * Live camera QR scanner (getUserMedia + jsQR polling). Used by Pre-Approved
 * Entry and Self Check-In Verification — both need sub-10-second scan ->
 * verify. Falls back to a manual pass-ID entry field if the camera can't be
 * reached, so verification never gets stuck.
 */
export function QrScanner({ onScan }: { onScan: (data: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const doneRef = useRef(false);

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
        tick();
      } catch {
        if (!cancelled) setError("Camera unavailable — enter the pass ID below");
      }
    }

    function tick() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && !doneRef.current) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const result = decodeQrFromImageData(imageData);
          if (result) {
            doneRef.current = true;
            streamRef.current?.getTracks().forEach((t) => t.stop());
            onScan(result);
            return;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    start();
    return () => {
      cancelled = true;
      doneRef.current = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="scan-frame" style={{ aspectRatio: "1 / 1" }}>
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
            <Icon name="scan" />
            <span>{error}</span>
          </div>
        )}
        {!error && <div className="scan-line" />}
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </div>
      <div className="phone-row" style={{ marginTop: 14 }}>
        <input
          className="field-input"
          style={{ flex: 1 }}
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="Or enter pass ID (PASS-2026-XXXX)"
        />
        <button
          type="button"
          disabled={!manual.trim()}
          onClick={() => manual.trim() && onScan(manual.trim())}
          className="btn btn-primary"
          style={{ width: "auto", padding: "0 20px" }}
        >
          Go
        </button>
      </div>
    </div>
  );
}

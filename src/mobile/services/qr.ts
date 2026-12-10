import QRCode from "qrcode";
import jsQR from "jsqr";

/** Generates a scannable QR code (PNG data URL) for a visitor pass or the public registration link. */
export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 480,
    color: { dark: "#0F211B", light: "#FFFFFFFF" },
  });
}

/** Decodes a QR code from a camera frame's ImageData. Returns null if none found in this frame. */
export function decodeQrFromImageData(imageData: ImageData): string | null {
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "dontInvert",
  });
  return code?.data ?? null;
}

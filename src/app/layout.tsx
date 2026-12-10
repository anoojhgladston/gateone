import type { Metadata, Viewport } from "next";
import "@/shared/design-tokens/tokens.css";
import "./globals.css";
import { GlobalOverlays } from "@/components/GlobalOverlays";
import { AppBootstrap } from "@/components/AppBootstrap";

export const metadata: Metadata = {
  title: "GateOne — Fast, Secure, Verified Access",
  description:
    "Enterprise visitor and gate access management, optimized for iPad landscape. Scan, verify and issue gate passes in seconds.",
  applicationName: "GateOne",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "GateOne",
  },
  icons: {
    icon: [{ url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0E8A66",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppBootstrap />
        <div className="app" id="app">
          {children}
        </div>
        <GlobalOverlays />
      </body>
    </html>
  );
}

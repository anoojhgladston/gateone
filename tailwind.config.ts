import type { Config } from "tailwindcss";

/**
 * Tailwind is used for layout utilities in the reusable component layer.
 * The pixel-perfect visual system lives in globals.css (design tokens +
 * component classes ported verbatim from the approved prototype), so we
 * mirror the brand tokens here for utility access without preflight stomping
 * on the ported styles.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/mobile/**/*.{ts,tsx}",
    "./src/shared/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F6FAF8",
        "cream-2": "#EDF5F1",
        paper: "#FFFFFF",
        ink: "#0F211B",
        "ink-2": "#163A30",
        muted: "#5E726B",
        faint: "#9DB0A8",
        line: "#E3ECE7",
        "line-2": "#C8D8D0",
        brand: "#0E8A66",
        "brand-2": "#34D399",
        "brand-soft": "#EAF7F1",
        "brand-deep": "#0A6B50",
        amber: "#D97706",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: ["Manrope", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        xl2: "28px",
      },
    },
  },
  // Disable preflight so Tailwind's CSS reset doesn't override the ported
  // design-system styles in globals.css.
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Colors from hero image
        friction: {
          dark: "#0F172A",
          DEFAULT: "#1E293B",
          light: "#334155",
          steel: "#64748B",
        },
        accent: {
          orange: "#F97316",
          amber: "#FB923C",
          glow: "#FDBA74",
        },
        // Legacy system colors (warm/danger tones)
        legacy: {
          bg: "rgba(127, 29, 29, 0.2)",
          border: "#DC2626",
          text: "#FCA5A5",
          accent: "#EF4444",
          muted: "#991B1B",
        },
        // Modern system colors (cool/success tones)
        modern: {
          bg: "rgba(20, 83, 45, 0.2)",
          border: "#16A34A",
          text: "#86EFAC",
          accent: "#22C55E",
          muted: "#166534",
        },
        error: {
          light: "#FECACA",
          DEFAULT: "#EF4444",
          dark: "#B91C1C",
        },
        prevented: {
          light: "#BBF7D0",
          DEFAULT: "#22C55E",
          dark: "#15803D",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(249, 115, 22, 0.2)" },
          "100%": { boxShadow: "0 0 40px rgba(249, 115, 22, 0.4)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
export default config;

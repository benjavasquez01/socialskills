import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0f1419",
          soft: "#3a4250",
          faint: "#6b7480",
        },
        brand: {
          DEFAULT: "#3f6cff",
          dark: "#2b4fd6",
          soft: "#eef2ff",
        },
        ok: "#1f9d6b",
        warn: "#d98a00",
        bad: "#d6453d",
        surface: "#ffffff",
        canvas: "#f5f6f8",
        line: "#e6e8ec",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        pulsering: {
          "0%": { transform: "scale(1)", opacity: "0.7" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
        slideup: {
          from: { transform: "translateY(12px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        pulsering: "pulsering 1.4s ease-out infinite",
        slideup: "slideup 0.3s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;

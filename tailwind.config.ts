import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Aciliyet renk paleti — WCAG AA kontrastı sağlanacak şekilde seçildi.
        urgency: {
          red: "#DC2626",
          yellow: "#D97706",
          green: "#059669",
          gray: "#4B5563",
        },
        brand: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          800: "#3730A3",
          900: "#312E81",
        },
        accent: {
          emerald: "#10B981",
          rose: "#F43F5E",
          amber: "#F59E0B",
          indigo: "#818CF8",
        },
      },
      fontFamily: {
        // Inter okunabilirliği yüksek bir sans-serif — Türkçe karakterler de net.
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      screens: {
        // Brief'teki kırılım noktaları.
        xs: "320px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.08)",
        "glass-sm": "0 4px 16px 0 rgba(31, 38, 135, 0.05)",
        glow: "0 0 15px 2px rgba(99, 102, 241, 0.25)",
        "glow-red": "0 0 15px 2px rgba(220, 38, 38, 0.25)",
        "glow-green": "0 0 15px 2px rgba(5, 150, 105, 0.25)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 5px rgba(99, 102, 241, 0.2)" },
          "50%": { boxShadow: "0 0 20px rgba(99, 102, 241, 0.6)" },
        },
        "pulse-glow-red": {
          "0%, 100%": { boxShadow: "0 0 4px rgba(220, 38, 38, 0.2)", transform: "scale(1)" },
          "50%": { boxShadow: "0 0 16px rgba(220, 38, 38, 0.6)", transform: "scale(1.03)" },
        },
        "pulse-glow-green": {
          "0%, 100%": { boxShadow: "0 0 4px rgba(5, 150, 105, 0.2)", transform: "scale(1)" },
          "50%": { boxShadow: "0 0 16px rgba(5, 150, 105, 0.6)", transform: "scale(1.03)" },
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in-up": "fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "glow-pulse": "glow-pulse 2s infinite ease-in-out",
        "pulse-glow-red": "pulse-glow-red 2s infinite ease-in-out",
        "pulse-glow-green": "pulse-glow-green 2s infinite ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;

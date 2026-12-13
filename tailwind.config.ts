import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#171b24",
          900: "#202532",
          700: "#3b4352",
          500: "#6b7280",
          300: "#b7bdc8",
        },
        paper: "#f3f4f6",
        signal: {
          DEFAULT: "#d7a84a",
          50: "#fbf5e8",
          100: "#f5e7c5",
          500: "#c49232",
          600: "#a97a23",
        },
        midnight: {
          DEFAULT: "#1c2738",
          50: "#eef2f7",
          100: "#dce4ee",
          700: "#25344b",
        },
      },
      maxWidth: {
        feed: "680px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(23, 27, 36, 0.04), 0 8px 24px -18px rgba(23, 27, 36, 0.22)",
        float: "0 12px 30px -8px rgba(28, 39, 56, 0.45)",
        sheet: "0 -18px 60px -20px rgba(23, 27, 36, 0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "sheet-in": {
          "0%": { opacity: "0", transform: "translateY(24px) scale(0.985)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translate(-50%, 12px)" },
          "100%": { opacity: "1", transform: "translate(-50%, 0)" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
      animation: {
        "fade-up": "fade-up 420ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 180ms ease-out both",
        "sheet-in": "sheet-in 260ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "toast-in": "toast-in 220ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "soft-pulse": "soft-pulse 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

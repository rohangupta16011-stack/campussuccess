import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1200px",
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B1A2B",
          900: "#0B1A2B",
          800: "#13243A",
          700: "#1F3450",
          500: "#475569",
          400: "#64748B",
          200: "#CBD5E1",
          100: "#E2E8F0",
          50: "#F4F6FA",
        },
        mustard: {
          DEFAULT: "#E5B83A",
          50: "#FBF4DC",
          100: "#F6E7A6",
          400: "#EBC758",
          500: "#E5B83A",
          600: "#C99E26",
          700: "#A07C16",
        },
        maroon: {
          DEFAULT: "#8B2E1F",
          500: "#8B2E1F",
          600: "#73241A",
        },
        cream: "#FFFBF0",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,26,43,0.04), 0 8px 24px rgba(11,26,43,0.06)",
        cardHover: "0 4px 12px rgba(11,26,43,0.06), 0 16px 40px rgba(11,26,43,0.10)",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(ellipse at top, rgba(229,184,58,0.18), transparent 60%), radial-gradient(ellipse at bottom right, rgba(139,46,31,0.10), transparent 55%)",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "Georgia", "serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        cream: {
          50: "#fdfaf5",
          100: "#faf3e6",
          200: "#f4e4c8",
          300: "#ebd0a0",
        },
        terracotta: {
          400: "#d4845a",
          500: "#c26d42",
          600: "#a85830",
        },
        sage: {
          300: "#a8bfaa",
          400: "#8aaa8c",
          500: "#6b8f6e",
          600: "#4f6e52",
        },
        warm: {
          900: "#2c1f14",
          800: "#3d2c1e",
          700: "#5a3e2b",
        },
      },
      boxShadow: {
        warm: "0 4px 24px rgba(44,31,20,0.10)",
        card: "0 2px 12px rgba(44,31,20,0.08)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
export default config;

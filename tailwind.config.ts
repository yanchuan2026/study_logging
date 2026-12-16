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
        canvas: "#d8e8e9",
        paper: "#e4d8c2",
        ink: "#11212f",
        abyss: "#1b3a4d",
        forest: "#1b3a4d",
        sky: "#23649c",
        moss: "#376b8b",
        tide: "#4f827f",
        stone: "#a2a192",
        gold: "#9e8b54",
        lime: "#9e8b54",
        sun: "#a67361",
        coral: "#a67361",
        success: "#61854d",
        rose: "#765878",
        mist: "#a2a192",
        line: "#6f94a5",
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Noto Sans SC",
          "Source Han Sans SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
        display: [
          "var(--font-display)",
          "Noto Serif SC",
          "Source Han Serif SC",
          "Songti SC",
          "STSong",
          "serif",
        ],
      },
      boxShadow: {
        card: "0 18px 46px rgba(17, 33, 47, 0.12)",
        lift: "0 24px 60px rgba(17, 33, 47, 0.22)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.04)" },
        },
      },
      animation: {
        rise: "rise .5s ease-out both",
        breathe: "breathe 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

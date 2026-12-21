import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      opacity: { 12: "0.12" },
      colors: {
        ink: "#231710",
        pine: { 950: "#0f2b20", 900: "#163a2b", 800: "#1c4a36", 700: "#235a42", 600: "#2c6b4f", 500: "#3a8361" },
        berry: { 900: "#5c1320", 800: "#7d1a29", 700: "#9e2131", 600: "#b8283a", 500: "#cf3a4b" },
        cream: {
          50: "rgb(var(--ink-50) / <alpha-value>)",
          100: "rgb(var(--ink-100) / <alpha-value>)",
          200: "rgb(var(--ink-200) / <alpha-value>)",
          300: "rgb(var(--ink-300) / <alpha-value>)",
        },
        paper: { 50: "#fffcf5", 100: "#faf4e8", 200: "#f2e8d5", 300: "#e6d8bd" },
        gold: { 100: "#f7ecd4", 200: "#eed9a8", 300: "#9a6a17", 400: "#b5862f", 500: "#9a6f22", 600: "#7c5718" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
      },
      boxShadow: {
        glow: "0 0 0 2px rgba(184,40,58,.25), 0 14px 26px -16px rgba(120,40,30,.45)",
        card: "0 1px 0 rgba(35,23,16,.06), 0 18px 30px -22px rgba(90,45,20,.5)",
        stamp: "0 3px 0 rgba(35,23,16,.9)",
      },
      keyframes: {
        twinkle: { "0%,100%": { opacity: ".35" }, "50%": { opacity: "1" } },
        fall: { "0%": { transform: "translate3d(0,-10vh,0)" }, "100%": { transform: "translate3d(var(--drift),110vh,0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        swing: { "0%,100%": { transform: "rotate(-5deg)" }, "50%": { transform: "rotate(5deg)" } },
        foil: { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
        drift: { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(30px,-24px,0)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
      animation: {
        twinkle: "twinkle 2.4s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
        swing: "swing 4s ease-in-out infinite",
        foil: "foil 6s linear infinite",
        drift: "drift 18s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;

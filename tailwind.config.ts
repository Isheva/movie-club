import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      opacity: { 12: "0.12" },
      colors: {
        ink: "#08140f",
        pine: { 950: "#0a1a14", 900: "#0e241b", 800: "#133024", 700: "#1a4232", 600: "#245a44", 500: "#2f7356" },
        berry: { 900: "#3d0d16", 800: "#561321", 700: "#6e1a2b", 600: "#8a2337", 500: "#a93448" },
        cream: { 50: "#fdfaf3", 100: "#f7efdf", 200: "#ecdfc4", 300: "#d9c7a3" },
        gold: { 100: "#fff4d6", 200: "#f6e3b0", 300: "#f0d79c", 400: "#e2c07a", 500: "#c9a35c", 600: "#a88340" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(226,192,122,.25), 0 20px 60px -20px rgba(226,192,122,.35)",
        card: "0 24px 48px -24px rgba(0,0,0,.7)",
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

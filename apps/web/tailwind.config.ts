/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette — sourced from the approved Bandhan Events logo
        forest: {
          DEFAULT: "#17251D", // deep forest green (primary)
          dark: "#0F1A14",
          mid: "#24362B", // dark green
          soft: "#33493B",
        },
        ivory: {
          DEFAULT: "#F7F3EA", // warm ivory (page background)
          soft: "#FBF9F3",
        },
        cream: {
          DEFAULT: "#EFE8DA", // soft cream (alternating sections)
          deep: "#E5DBC8",
        },
        gold: {
          DEFAULT: "#B08A45", // antique gold — use sparingly
          soft: "#D6C19A", // muted champagne
          deep: "#8F6E33",
        },
        charcoal: {
          DEFAULT: "#20211F", // body text
          muted: "#4A4B47",
        },
        // Deep wine, used only for ceremonial moments (curtain, hero veil).
        // Keeps the palette from reading like a generic luxury template.
        wine: {
          DEFAULT: "#3C1A22",
          dark: "#251015",
          soft: "#5A2C36",
        },
      },
      fontFamily: {
        serif: [
          '"Cormorant Garamond"',
          '"Playfair Display"',
          "Georgia",
          "serif",
        ],
        sans: [
          '"Manrope"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      letterSpacing: {
        widest2: "0.22em",
        label: "0.3em",
      },
      maxWidth: {
        site: "76rem",
      },
      boxShadow: {
        header: "0 1px 0 0 rgba(23, 37, 29, 0.08), 0 8px 24px -12px rgba(23, 37, 29, 0.18)",
        card: "0 1px 2px 0 rgba(23, 37, 29, 0.06), 0 16px 40px -24px rgba(23, 37, 29, 0.35)",
      },
      backgroundImage: {
        // Faint woven-paper texture used behind editorial sections (pure CSS, zero requests)
        "paper-grain":
          "radial-gradient(rgba(23,37,29,0.035) 1px, transparent 1px)",
        "gold-sheen":
          "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.38) 50%, transparent 75%)",
      },
      keyframes: {
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "float-y": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-9px)" },
        },
        "cue-drop": {
          "0%": { transform: "translateY(-120%)" },
          "60%": { transform: "translateY(120%)" },
          "100%": { transform: "translateY(120%)" },
        },
      },
      animation: {
        "spin-slow": "spin-slow 32s linear infinite",
        "float-y": "float-y 7s ease-in-out infinite",
        "cue-drop": "cue-drop 2.6s cubic-bezier(0.65,0,0.35,1) infinite",
      },
    },
  },
  plugins: [],
};

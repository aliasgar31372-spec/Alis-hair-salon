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
        obsidian: "#101010",
        charcoal: "#202020",
        "charcoal-light": "#2A2A2A",
        gold: {
          DEFAULT: "#C8A76B",
          light: "#DBC08E",
          dark: "#A9884F",
          muted: "rgba(200, 167, 107, 0.16)",
        },
        ivory: "#F5F1E8",
        "soft-white": "#FFFFFF",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        editorial: "0.22em",
        widecaps: "0.16em",
      },
      boxShadow: {
        luxury: "0 24px 60px -15px rgba(0, 0, 0, 0.6)",
        "gold-glow": "0 0 0 1px rgba(200, 167, 107, 0.25), 0 16px 40px -12px rgba(200, 167, 107, 0.18)",
      },
      backgroundImage: {
        "editorial-vignette":
          "radial-gradient(ellipse at center, rgba(16,16,16,0.18) 0%, rgba(16,16,16,0.72) 68%, rgba(16,16,16,0.96) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

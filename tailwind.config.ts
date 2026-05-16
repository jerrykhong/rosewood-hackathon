import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#121111",
        charcoal: "#201f1d",
        graphite: "#2b2926",
        ivory: "#f4efe5",
        linen: "#d8cbb8",
        brass: "#b08a3e",
        moss: "#5d725f",
        wine: "#7e3f4a",
        rosewood: "#8b4c52"
      },
      boxShadow: {
        console: "0 24px 80px rgba(0, 0, 0, 0.28)"
      }
    }
  },
  plugins: []
};

export default config;

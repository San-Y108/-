import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1f2937",
        slate: "#5b6472",
        mist: "#f3f6f8",
        line: "#d8e0e6",
        brand: "#0f766e",
        accent: "#0b5cab",
        warm: "#b45309",
        danger: "#b42318"
      },
      boxShadow: {
        panel: "0 10px 40px rgba(15, 23, 42, 0.08)"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
};

export default config;

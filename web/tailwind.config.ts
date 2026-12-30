import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#082F36",
        teal: {
          DEFAULT: "#0D6A78",
          dark: "#06343C",
          deeper: "#042B32",
          soft: "#E4F0EC",
        },
        orange: {
          DEFAULT: "#F58220",
          soft: "#FBEDDD",
        },
        paper: "#F8F4EC",
        cream: "#F7F3EB",
      },
      boxShadow: {
        card: "0 14px 36px rgba(8, 47, 54, 0.07)",
      },
      fontFamily: {
        sans: ["Segoe UI", "Arial", "sans-serif"],
        display: ["Georgia", "Times New Roman", "serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;

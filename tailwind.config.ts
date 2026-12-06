import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f4f7f4",
          100: "#e7eee7",
          200: "#cfdcd0",
          300: "#aec4b0",
          400: "#86a689",
          500: "#64876a",
          600: "#4d6c53",
          700: "#3f5744",
          800: "#344738",
          900: "#2c3b2f",
        },
        ink: {
          50: "#f8f8f7",
          100: "#f0efed",
          200: "#e2e0dc",
          300: "#cbc8c2",
          400: "#a29e97",
          500: "#7c7871",
          600: "#5f5c56",
          700: "#4a4843",
          800: "#33322f",
          900: "#22211f",
        },
      },
      fontFamily: {
        sans: ['"Assistant Variable"', "system-ui", "sans-serif"],
        sheet: ['"Rubik Variable"', '"Assistant Variable"', "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(34,33,31,0.04), 0 4px 16px rgba(34,33,31,0.05)",
        lift: "0 2px 4px rgba(34,33,31,0.05), 0 12px 32px rgba(34,33,31,0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;

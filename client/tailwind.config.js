/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0e0e10",
        surface: "#161618",
        "surface-hover": "#1c1c1f",
        "surface-active": "#232328",
        ink: "#f4f4f5",
        muted: "#8d8d97",
        subtle: "#62626b",
        accent: "#5e6ad2",
        "accent-hover": "#6b76e0",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 16px 48px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

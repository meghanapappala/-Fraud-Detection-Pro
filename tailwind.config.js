/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { bg: "#0A0B0F", card: "#0F1218", ink: "#E7EAF2", mint: "#7CF2C6", amber: "#FBBF24", danger:"#EF4444" },
      boxShadow: { glow: "0 0 0 1px rgba(124,242,198,.15), 0 10px 30px rgba(0,0,0,.35)" }
    }
  },
  plugins: []
};

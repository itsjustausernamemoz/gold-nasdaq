/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#D4AF37", // Premium Apple metallic gold
          light: "#F3E5AB",
          dark: "#AA7C11",
        },
        signal: {
          long: "#10B981",
          short: "#EF4444",
          wait: "#6B7280",
          lockout: "#EF4444",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
}

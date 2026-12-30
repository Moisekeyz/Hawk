/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FFB020",
          light: "#FFC95C",
          dark: "#D98E04",
          soft: "#FFE3B3",
        },
        surface: {
          DEFAULT: "#101216",
          light: "#1C1F27",
          dark: "#0A0B0E",
          card: "#171A21",
        },
        foreground: "#F4F5F7",
        "muted-foreground": "#9AA0AB",
        "subtle-foreground": "#666B75",
      },
    },
  },
  plugins: [],
};

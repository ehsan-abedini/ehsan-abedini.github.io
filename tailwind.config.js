/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: "#faf7ee",
          card: "#f3ebd7",
          line: "rgba(226, 215, 190, 0.85)",
        },
        ink: {
          DEFAULT: "#161f1d",
          muted: "#3d4f4b",
          light: "#5a6b66",
        },
        emerald: {
          DEFAULT: "#0e4c3e",
          dark: "#09332a",
          darker: "#07251e",
        },
        gold: {
          DEFAULT: "#c4a875",
          dark: "#a88d58",
        },
        terminal: {
          bg: "#111c18",
          text: "#e5f0ed",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "sans-serif"],
        vazir: ["Vazirmatn", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      borderRadius: {
        24: "24px",
        16: "16px",
        10: "10px",
      },
      maxWidth: {
        container: "1180px",
      },
    },
  },
  plugins: [],
};

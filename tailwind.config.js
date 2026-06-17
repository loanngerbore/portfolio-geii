/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050608",
        graphite: "#111318",
        platinum: "#f4f7fb",
        champagne: "#d8c59d",
        electric: "#53d7ff",
        signal: "#9df5c8",
      },
      fontFamily: {
        sans: [
          "Inter",
          "SF Pro Display",
          "SF Pro Text",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        premium: "0 24px 80px rgba(0, 0, 0, 0.38)",
        glow: "0 0 40px rgba(83, 215, 255, 0.18)",
      },
      backgroundImage: {
        "radial-soft":
          "radial-gradient(circle at 20% 10%, rgba(83,215,255,0.16), transparent 28%), radial-gradient(circle at 82% 22%, rgba(216,197,157,0.11), transparent 28%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        sweep: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        sweep: "sweep 4.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

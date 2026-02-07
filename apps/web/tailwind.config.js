/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx}", "./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        body: ["IBM Plex Sans", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#0b0f1a",
        moss: "#0b3b3a",
        jade: "#1dc9a0",
        gold: "#f3c86a",
        fog: "#eef2f3"
      },
      boxShadow: {
        glow: "0 20px 60px rgba(29, 201, 160, 0.18)"
      }
    }
  },
  plugins: []
};

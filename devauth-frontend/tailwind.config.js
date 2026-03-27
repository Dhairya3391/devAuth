/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        black: "hsl(210 11% 4%)",
        "rose-quartz": "hsl(283 4% 65%)",
        seasalt: "hsl(140 16% 96%)",
        "davys-gray": "hsl(214 4% 35%)",
        "eerie-black": "hsl(130 8% 15%)",
      },
    },
  },
  plugins: [],
}
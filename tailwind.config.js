/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    {
      pattern: /bg-(blue|green|amber|red|purple|cyan)-(50|100|500|600)/,
    },
    {
      pattern: /text-(blue|green|amber|red|purple|cyan)-(500|600|700|800|900)/,
    },
    {
      pattern: /border-(blue|green|amber|red|purple|cyan)-500/,
    },
    {
      pattern: /from-(blue|green|amber|red|purple|cyan)-50/,
    },
    {
      pattern: /shadow-(blue|green|amber|red|purple|cyan)-200/,
    },
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

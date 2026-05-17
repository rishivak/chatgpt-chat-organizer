/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'chatgpt-dark': '#343541',
        'chatgpt-darker': '#202123',
        'chatgpt-light': '#444654',
      },
    },
  },
  plugins: [],
}

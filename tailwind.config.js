/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./accounts.html",
    "./dashboard.html",
    "./dashboard-new.html",
    "./login.html",
    "./signup.html",
    "./transfer.html",
    "./verify-email.html",
    "./js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
    },
  },
  plugins: [],
}

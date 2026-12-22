/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          950: '#431407',
          amber: '#f59e0b',
        },
        surface: {
          950: '#09090b',
          900: '#121215',
          800: '#1c1c21',
          700: '#27272e',
        },
      },
    },
  },
  plugins: [],
};

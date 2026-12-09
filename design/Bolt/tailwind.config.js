/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#172b3b', 950: '#102536' },
        teal: { 50: '#eef8f6', 100: '#d9efeb', 600: '#39877e', 700: '#2f7770', 800: '#27655f' },
        orange: { 50: '#fff5ed', 100: '#ffe8d2', 500: '#c87941', 600: '#b76631', 700: '#965025' },
      },
      boxShadow: { card: '0 10px 30px rgba(22, 40, 56, 0.045), 0 1px 2px rgba(22, 40, 56, 0.04)', lift: '0 18px 40px rgba(22, 40, 56, 0.1), 0 4px 8px rgba(22, 40, 56, 0.05)' },
    },
  },
  plugins: [],
};

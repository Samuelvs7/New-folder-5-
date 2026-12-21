/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cbt: {
          navy: '#0b3a82',
          blue: '#1453b5',
          sky: '#e8f1fc',
          border: '#cfd8e3',
          surface: '#f4f7fb',
        },
        status: {
          notVisited: '#e2e8f0',
          notAnswered: '#dc2626',
          answered: '#16a34a',
          marked: '#7c3aed',
          answeredMarked: '#2563eb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

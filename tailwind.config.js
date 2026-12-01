/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6C3CE9',
          secondary: '#FFB547',
          bg: '#FAF9FC',
          text: '#222222',
        },
      },
    },
  },
  plugins: [],
};

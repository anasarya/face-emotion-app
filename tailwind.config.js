/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        reseda: {
          DEFAULT: '#6B7C5C',
          light: '#8A9E78',
          dark: '#4E5C42',
        },
        nyanza: {
          DEFAULT: '#E8F5E2',
          light: '#F2FAF0',
          dark: '#C8E8BC',
        },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        ink: '#1a1a2e',
        'ink-soft': '#2d2d44',
        cream: '#f5f0e8',
        'cream-dark': '#ede8df',
        amber: '#d4870a',
        'amber-light': '#f0a830',
      },
    },
  },
  plugins: [],
}

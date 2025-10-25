/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        primary: {
          light: '#7c3aed',
          DEFAULT: '#6d28d9',
          dark: '#4c1d95'
        }
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #4c1d95, #1e40af, #312e81)'
      }
    }
  },
  plugins: []
};

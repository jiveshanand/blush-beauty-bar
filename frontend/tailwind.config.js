/** @type {import('tailwindcss').Config} */
export default {
  // Tell Tailwind which files to scan for class names
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Blush Beauty Bar brand colors
      colors: {
        blush: {
          50:  '#FFF5F7',  // soft cream background
          100: '#FFE4EC',
          200: '#FFBCD0',
          300: '#F4A7B9',  // blush pink (primary)
          400: '#EC8FAA',
          500: '#E07090',
          600: '#C94E72',
          700: '#B76E79',  // rose gold (accent)
          800: '#8B3A50',
          900: '#5C1F30',
        },
        cream: '#FFF5F7',
        roseGold: '#B76E79',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#070B12',
        charcoal: '#0F1624',
        gold: {
          DEFAULT: '#D4AF37',
          light: '#F3D578',
        },
        ivory: '#F7F3EA',
        cabinTeal: '#14B8A6',
      },
      fontFamily: {
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'dgb-highlight': '#FFF3B0',
        'dgb-ink': '#111111',
        'dgb-rule': '#D9D9D9',
        'dgb-source': '#666666',
      },
      fontSize: {
        'body': ['11px', '15px'],
        'source': ['9px', '12px'],
        'h4': ['12px', '16px'],
        'h3': ['14px', '18px'],
        'h2': ['18px', '22px'],
      },
      fontFamily: {
        sans: ['"Source Sans Pro"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        serif: ['Georgia', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};

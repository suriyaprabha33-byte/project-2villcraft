/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        terracotta: {
          DEFAULT: '#C85A32',
          50: '#FDF3EF',
          100: '#FAE3DA',
          200: '#F4C3B0',
          500: '#C85A32',
          600: '#AD4824',
          700: '#8C381A',
        },
        forest: {
          DEFAULT: '#1F4D36',
          50: '#EEF5F1',
          100: '#D4E6DC',
          500: '#2A6B4A',
          600: '#1F4D36',
          700: '#163827',
        },
        cream: '#FAF6EE',
        beige: '#EDE3D2',
        gold: {
          DEFAULT: '#C99738',
          100: '#F8EED8',
          400: '#D9AC4F',
          500: '#C99738',
          600: '#A67A24',
        },
        adminNavy: {
          DEFAULT: '#0F2744',
          50: '#EFF3F8',
          100: '#D6E0EC',
          700: '#153459',
          800: '#0F2744',
          900: '#091A30',
        },
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

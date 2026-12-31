/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#08121F',
          900: '#0C1A2B',
          800: '#12253C',
          700: '#1B3554',
          600: '#27486E',
        },
        gold: {
          300: '#E4CEA2',
          400: '#D4B478',
          500: '#C39B54',
          600: '#A87F3C',
          700: '#85632B',
        },
        ivory: {
          50: '#FCFBF8',
          100: '#F7F4EE',
          200: '#EFE9DE',
          300: '#E3D9C8',
        },
        ink: {
          900: '#101C2B',
          700: '#374554',
          500: '#5F6D7C',
          400: '#8592A0',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 18px 50px -24px rgba(12, 26, 43, 0.22)',
        lift: '0 28px 70px -28px rgba(12, 26, 43, 0.34)',
        gold: '0 10px 30px -10px rgba(195, 155, 84, 0.55)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #D4B478 0%, #C39B54 52%, #A87F3C 100%)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
        fadeIn: 'fadeIn 0.35s ease both',
      },
    },
  },
  plugins: [],
};

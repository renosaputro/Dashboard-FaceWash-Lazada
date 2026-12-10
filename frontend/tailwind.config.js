/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#040814',
          900: '#070D1F',
          800: '#0D162F',
          700: '#142042',
        },
        lazada: {
          blue: '#38BDF8',
          indigo: '#6366F1',
          orange: '#F97316',
          pink: '#EC4899',
          dark: '#070D1F',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      animation: {
        blob: 'blob 12s infinite alternate ease-in-out',
        'blob-delayed': 'blob 15s 3s infinite alternate ease-in-out',
        shimmer: 'shimmer 2.5s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(35px, -25px) scale(1.08)' },
          '66%': { transform: 'translate(-25px, 25px) scale(0.95)' },
          '100%': { transform: 'translate(15px, -15px) scale(1.04)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};

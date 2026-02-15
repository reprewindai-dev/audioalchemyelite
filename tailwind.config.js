/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'elite-gold': '#D4AF37',
        'elite-dark': '#0A0A0A',
        'elite-surface': '#121212',
        'elite-elevated': '#1A1A1A',
        'elite-border': '#252525',
      },
      animation: {
        'slow-fade': 'fadeIn 0.8s ease-in-out',
        'deliberate-slide': 'slideIn 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

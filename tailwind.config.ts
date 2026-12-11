import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#171225', soft: '#231a35', line: '#382a52' },
        brand: {
          50: '#f6eefb', 100: '#ecd9f6', 200: '#d9b3ec', 300: '#c185de',
          400: '#a55cc9', 500: '#8a3aae', 600: '#71298f', 700: '#5b1f74',
          800: '#491a5c', 900: '#3b1749',
        },
        mint: { 400: '#c3f53c', 500: '#a8e01f', 600: '#8cbf12' },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: { card: '0 1px 2px rgba(11,18,32,.06), 0 8px 24px -12px rgba(11,18,32,.25)' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { 'fade-up': 'fade-up .25s ease-out both' },
    },
  },
  plugins: [],
};
export default config;

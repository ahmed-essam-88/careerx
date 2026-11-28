import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0b1220', soft: '#121c2e', line: '#1e2b42' },
        brand: {
          50: '#eef4ff', 100: '#dbe6ff', 200: '#bcd0ff', 300: '#8faeff',
          400: '#5c82ff', 500: '#365df5', 600: '#2442d8', 700: '#1e35ae',
          800: '#1d2f89', 900: '#1d2b6d',
        },
        mint: { 400: '#34d399', 500: '#10b981', 600: '#059669' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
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

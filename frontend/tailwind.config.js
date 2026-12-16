/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: '#f8fafc',
        base: '#ffffff',
        surface: {
          DEFAULT: '#f1f5f9',
          hover: '#e2e8f0',
          active: '#cbd5e1',
        },
        border: {
          subtle: 'rgba(15, 23, 42, 0.08)',
          medium: 'rgba(15, 23, 42, 0.14)',
          active: 'rgba(15, 23, 42, 0.22)',
        },
        subtle: {
          emerald: '#059669',
          amber: '#d97706',
          rose: '#e11d48',
          indigo: '#4f46e5',
          slate: '#475569',
        },
      },
      letterSpacing: {
        tighter: '-0.035em',
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
        widest: '0.07em',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Soft light-black smoked charcoal + Light Sky Blue + White palette
        ink: {
          DEFAULT: '#1E293B',
          soft: '#334155',
          muted: '#475569',
          subtle: '#64748B',
        },
        skybrand: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(10, 10, 10, 0.06), 0 0 0 1px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 14px 30px -10px rgba(10, 10, 10, 0.14), 0 0 0 1px rgba(56, 189, 248, 0.4)',
        nav: '0 6px 24px -10px rgba(10, 10, 10, 0.16)',
      },
    },
  },
  plugins: [],
};

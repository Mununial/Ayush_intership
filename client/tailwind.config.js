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
        // Strictly White + Light Sky Blue palette (deep sky ink for high readability, zero black)
        ink: {
          DEFAULT: '#0C4A6E',
          soft: '#075985',
          muted: '#33658A',
          subtle: '#5A82A1',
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
          800: '#075985',
          900: '#0C4A6E',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(12, 74, 110, 0.06), 0 0 0 1px rgba(186, 230, 253, 0.65)',
        'card-hover': '0 14px 30px -10px rgba(14, 165, 233, 0.2), 0 0 0 1px rgba(56, 189, 248, 0.55)',
        nav: '0 6px 24px -10px rgba(14, 165, 233, 0.16)',
      },
    },
  },
  plugins: [],
};

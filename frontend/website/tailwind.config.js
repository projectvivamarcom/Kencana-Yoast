/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './components/**/*.{js,vue,ts}',
    './composables/**/*.{js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue'
  ],
  theme: {
    extend: {
      colors: {
        kencana: {
          red: '#E3000F',
          redDark: '#B3000B',
          redLight: '#FFF1F2',
          navy: '#0f2744',
          blue: '#1a56db',
          lightBlue: '#3b82f6',
          cyan: '#0284c7',
          gold: '#f59e0b',
          grayBg: '#f8fafc',
          darkBg: '#0b132b'
        }
      },
      fontFamily: {
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        figtree: ['Figtree', 'sans-serif'],
        raleway: ['Figtree', 'sans-serif'],
        geist: ['Figtree', 'sans-serif'],
        jakarta: ['Figtree', 'sans-serif'],
        'plus-jakarta': ['Figtree', 'sans-serif'],
        'plus-jakarta-sans': ['Figtree', 'sans-serif'],
        numbers: ['Figtree', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      fontWeight: {
        normal: '400',
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800'
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kencana: {
          red: '#E30613',
          darkred: '#C90510',
          lightred: '#FEF2F2',
          charcoal: '#17212B',
          navy: '#0E1726',
        },
        wp: {
          dark: '#1d2327',
          sidebar: '#1d2327',
          sidebarHover: '#131619',
          sidebarActive: '#2271b1',
          bg: '#f0f0f1',
          card: '#ffffff',
          border: '#dcdcde',
          borderLight: '#f0f0f1',
          text: '#2c3338',
          textMuted: '#646970',
          blue: '#2271b1',
          blueHover: '#135e96',
          good: '#00a32a',
          goodBg: '#edfaef',
          warning: '#dba617',
          warningBg: '#fcf9e8',
          poor: '#d63638',
          poorBg: '#fcf0f1'
        }
      },
      fontFamily: {
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        figtree: ['Figtree', 'sans-serif'],
        raleway: ['Figtree', 'sans-serif'],
        geist: ['Figtree', 'sans-serif'],
        jakarta: ['Figtree', 'sans-serif'],
        'plus-jakarta': ['Figtree', 'sans-serif'],
        numbers: ['Figtree', 'sans-serif']
      },
      fontWeight: {
        normal: '400',
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800'
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgb(0 0 0 / 0.03)',
        'xs': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      }
    },
  },
  plugins: [],
}

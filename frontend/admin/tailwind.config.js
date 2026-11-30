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
        slate: {
          750: '#253349',
          850: '#162032',
        },
        gray: {
          750: '#2d3748',
          850: '#18202c',
        },
        kencana: {
          red: '#E30613',
          darkred: '#C90510',
          lightred: '#FEF2F2',
          charcoal: '#17212B',
          navy: '#203B5B',
          orange: '#E05A1E',
        },
        corp: {
          navy: '#203B5B',
          navyHover: '#182E48',
          orange: '#E05A1E',
          orangeHover: '#C44D17',
          bg: '#F3F5F7',
          surface: '#FFFFFF',
          border: '#E0E5EB',
          text: '#263445',
          secondary: '#64748B',
        },
        // Design tokens: brand vs status colors
        // Brand CTA: use kencana.red — only for primary action buttons
        // Status colors: use these for data-driven status only
        status: {
          danger:  '#dc2626', // red-600  — overdue, error, critical
          warning: '#d97706', // amber-600 — needs attention
          success: '#059669', // emerald-600 — done, achieved
          neutral: '#64748b', // slate-500 — inactive, default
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
      },
      backdropBlur: {
        'xs': '2px',
      },
      borderRadius: {
        'xs': '0.125rem',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      }
    },
  },
  plugins: [],
}

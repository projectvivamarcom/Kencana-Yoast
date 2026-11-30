import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import { definePreset } from '@primevue/themes'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'
import 'primeicons/primeicons.css'
import 'leaflet/dist/leaflet.css'
import './style.css'

import App from './App.vue'
import router from './router'
import { initScrollPreservation } from './composables/useScrollPreservation'

const KencanaPreset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: '0',
      xs: '2px',
      sm: '4px',
      md: '6px',
      lg: '8px',
      xl: '8px'
    }
  },
  semantic: {
    primary: {
      50: '#fef2f3',
      100: '#fde6e8',
      200: '#fbd0d5',
      300: '#f7aab3',
      400: '#f17989',
      500: '#c8102e',
      600: '#ad0d27',
      700: '#900b21',
      800: '#780c1f',
      900: '#660e1e',
      950: '#38040d'
    },
    colorScheme: {
      light: {
        surface: {
          0: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617'
        }
      },
      dark: {
        primary: {
          color: '#C8102E',
          inverseColor: '#ffffff',
          hoverColor: '#A80D26',
          activeColor: '#8B0B20'
        },
        highlight: {
          background: 'rgba(200, 16, 46, 0.16)',
          focusBackground: 'rgba(200, 16, 46, 0.24)',
          color: '#fda4af',
          focusColor: '#ffffff'
        },
        surface: {
          0: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617'
        }
      }
    }
  },
  components: {
    card: {
      root: {
        borderRadius: '8px',
        shadow: '0 1px 2px 0 rgb(15 23 42 / 0.04)'
      }
    },
    dialog: {
      root: {
        borderRadius: '8px'
      }
    },
    tag: {
      root: {
        fontWeight: '500',
        borderRadius: '4px',
        fontSize: '0.75rem',
        padding: '0.1875rem 0.5rem'
      }
    },
    progressbar: {
      value: {
        background: '#334155'
      }
    }
  }
})

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)

initScrollPreservation(router)

app.use(PrimeVue, {
  theme: {
    preset: KencanaPreset,
    options: {
      darkModeSelector: '.dark-mode',
      cssLayer: {
        name: 'primevue',
        order: 'tailwind-base, primevue, tailwind-utilities'
      }
    }
  }
})
app.use(ToastService)
app.use(ConfirmationService)
app.directive('tooltip', Tooltip)

app.mount('#app')

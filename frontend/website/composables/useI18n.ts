import { computed } from 'vue'
import idMessages from '~/locales/id.json'
import enMessages from '~/locales/en.json'

export type Locale = 'id' | 'en'

export interface LocaleOption {
  code: Locale
  name: string
  label: string
}

export const LOCALES: LocaleOption[] = [
  { code: 'id', name: 'ID', label: 'Bahasa Indonesia' },
  { code: 'en', name: 'EN', label: 'English' }
]

const messages: Record<Locale, Record<string, any>> = {
  id: idMessages,
  en: enMessages
}

function getNestedValue(obj: any, path: string): any {
  if (!obj || typeof obj !== 'object') return undefined
  const segments = path.split('.')
  let current = obj
  for (const seg of segments) {
    if (current && typeof current === 'object' && seg in current) {
      current = current[seg]
    } else {
      return undefined
    }
  }
  return current
}

let clientSyncDone = false

export const useI18n = () => {
  const cookie = useCookie<Locale>('kencana_locale', {
    default: () => 'id',
    maxAge: 60 * 60 * 24 * 365,
    path: '/'
  })

  const locale = useState<Locale>('kencana_locale_state', () => {
    const val = cookie.value
    return val === 'en' ? 'en' : 'id'
  })

  // Synchronize with localStorage once on client
  if (import.meta.client && !clientSyncDone) {
    clientSyncDone = true
    try {
      const stored = localStorage.getItem('kencana_locale') as Locale | null
      if (stored && (stored === 'id' || stored === 'en')) {
        if (locale.value !== stored) {
          locale.value = stored
          cookie.value = stored
        }
      } else {
        localStorage.setItem('kencana_locale', locale.value)
      }
    } catch {
      // localStorage may fail in private mode
    }
  }

  const setLocale = (newLocale: Locale) => {
    if (newLocale !== 'id' && newLocale !== 'en') return
    locale.value = newLocale
    cookie.value = newLocale
    if (import.meta.client) {
      try {
        localStorage.setItem('kencana_locale', newLocale)
      } catch {
        // ignore
      }
    }
  }

  const currentLocale = computed(() => locale.value)

  /**
   * Translate key with optional parameter replacement and fallback
   * e.g. t('nav.products') or t('nav.search_no_results', { query: 'baja' })
   */
  const t = (key: string, paramsOrFallback?: Record<string, any> | string, fallbackString?: string): string => {
    let params: Record<string, any> | undefined = undefined
    let fallback = fallbackString

    if (typeof paramsOrFallback === 'string') {
      fallback = paramsOrFallback
    } else if (paramsOrFallback && typeof paramsOrFallback === 'object') {
      params = paramsOrFallback
    }

    const currentMsg = getNestedValue(messages[locale.value], key)
    let text = currentMsg !== undefined ? currentMsg : getNestedValue(messages['id'], key)

    if (text === undefined || text === null) {
      return fallback !== undefined ? fallback : key
    }

    if (typeof text !== 'string') {
      return String(text)
    }

    if (params) {
      return text.replace(/\{(\w+)\}/g, (_, k) => {
        return params?.[k] !== undefined ? String(params[k]) : `{${k}}`
      })
    }

    return text
  }

  return {
    locale,
    currentLocale,
    setLocale,
    locales: LOCALES,
    t
  }
}

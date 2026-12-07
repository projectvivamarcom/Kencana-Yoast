import { computed } from 'vue'

export type CookieConsentStatus = 'pending' | 'accepted' | 'custom' | 'declined'

export interface CookiePreferences {
  essential: true
  analytics: boolean
  marketing: boolean
}

const CONSENT_STORAGE_KEY = 'kencana_cookie_consent'
const CONSENT_PREFS_KEY = 'kencana_cookie_prefs'
const VISITOR_ID_KEY = 'kencana_vid'
const MEMBER_TOKEN_KEY = 'kencana_member_token'
const ANALYTICS_COOKIE_NAMES = ['_ga', '_gid', '_gat']
const MARKETING_COOKIE_NAMES = ['_fbp', '_fbc', '_gcl_au']

export const getOrCreateVisitorId = (): string => {
  if (!import.meta.client) return ''
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY)
    if (!id || id.length < 16) {
      id = 'kv_' + 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      })
      localStorage.setItem(VISITOR_ID_KEY, id)
    }
    return id
  } catch {
    return 'kv_guest_' + Math.random().toString(36).substring(2, 12)
  }
}

declare global {
  interface Window {
    __kencanaCookieDeclined?: boolean
    __kencanaCookiePrefs?: CookiePreferences
    gtag?: (...args: any[]) => void
    dataLayer?: Array<Record<string, any>>
  }
}

/**
 * Checks whether analytics cookies/tracking are currently allowed.
 * Remains allowed while banner is pending/temporarily closed until the user disables it in Manage Cookies.
 */
export const isAnalyticsTrackingAllowed = (): boolean => {
  if (!import.meta.client || typeof window === 'undefined') return true
  if (window.__kencanaCookiePrefs) {
    return window.__kencanaCookiePrefs.analytics !== false
  }
  return window.__kencanaCookieDeclined !== true
}

/**
 * Checks whether marketing cookies/pixels are currently allowed.
 * Remains allowed while banner is pending/temporarily closed until the user disables it in Manage Cookies.
 */
export const isMarketingTrackingAllowed = (): boolean => {
  if (!import.meta.client || typeof window === 'undefined') return true
  if (window.__kencanaCookiePrefs) {
    return window.__kencanaCookiePrefs.marketing !== false
  }
  return window.__kencanaCookieDeclined !== true
}

/**
 * Checks whether optional analytics/marketing tracking is currently allowed.
 */
export const isCookieTrackingAllowed = (): boolean => {
  return isAnalyticsTrackingAllowed() || isMarketingTrackingAllowed()
}

const clearCookieNames = (names: string[]) => {
  if (!import.meta.client || typeof document === 'undefined' || names.length === 0) return

  const hostname = window.location.hostname
  const domainParts = hostname.split('.')
  const domains = ['', hostname]
  if (domainParts.length >= 2) {
    domains.push(`.${domainParts.slice(-2).join('.')}`)
  }

  for (const name of names) {
    for (const domain of domains) {
      const domainAttr = domain ? `; domain=${domain}` : ''
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`
    }
  }
}

const clearDisabledCategoryCookies = (prefs: CookiePreferences) => {
  const toClear: string[] = []
  if (!prefs.analytics) toClear.push(...ANALYTICS_COOKIE_NAMES)
  if (!prefs.marketing) toClear.push(...MARKETING_COOKIE_NAMES)
  clearCookieNames(toClear)
}

const syncThirdPartyConsent = (prefs: CookiePreferences) => {
  if (!import.meta.client || typeof window === 'undefined') return

  const analyticsState = prefs.analytics ? 'granted' : 'denied'
  const marketingState = prefs.marketing ? 'granted' : 'denied'
  const overallStatus = prefs.analytics && prefs.marketing
    ? 'accepted'
    : !prefs.analytics && !prefs.marketing
      ? 'declined'
      : 'custom'

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: analyticsState,
        ad_storage: marketingState,
        ad_user_data: marketingState,
        ad_personalization: marketingState
      })
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'cookie_consent_update',
        consent_status: overallStatus,
        consent_analytics: prefs.analytics,
        consent_marketing: prefs.marketing
      })
    }
  } catch {
    // Ignore gtag consent update failures
  }

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('consent', prefs.marketing ? 'grant' : 'revoke')
    }
  } catch {
    // Ignore fbq consent update failures
  }
}

const parseStoredPreferences = (raw: unknown, fallbackStatus: CookieConsentStatus): CookiePreferences => {
  const defaultValue = fallbackStatus === 'accepted'
  if (!raw) {
    return { essential: true, analytics: defaultValue, marketing: defaultValue }
  }

  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (parsed && typeof parsed === 'object') {
      return {
        essential: true,
        analytics: typeof (parsed as any).analytics === 'boolean' ? (parsed as any).analytics : defaultValue,
        marketing: typeof (parsed as any).marketing === 'boolean' ? (parsed as any).marketing : defaultValue
      }
    }
  } catch {
    // Ignore malformed stored preferences
  }

  return { essential: true, analytics: defaultValue, marketing: defaultValue }
}

/**
 * Manages cookie consent state:
 * - Banner shows Accept All, Manage Cookies, and a Close (X) button (no Decline button).
 * - Clicking Close (X) hides the banner only on the current view; navigating to another page
 *   or reloading will show the banner again until the user accepts or saves preferences.
 * - Accepting All or saving preferences in Manage Cookies persists permanently across visits.
 */
export const useCookieConsent = () => {
  const config = useRuntimeConfig()
  const apiBase = ((config.public?.apiBase as string) || '').replace(/\/$/, '')

  const consentCookie = useCookie<string | null>(CONSENT_STORAGE_KEY, {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    sameSite: 'lax'
  })

  const prefsCookie = useCookie<string | null>(CONSENT_PREFS_KEY, {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    sameSite: 'lax'
  })

  const consentStatus = useState<CookieConsentStatus>('kencana_cookie_consent_status', () => {
    const val = consentCookie.value
    if (val === 'accepted' || val === 'custom' || val === 'declined') {
      return val
    }
    return 'pending'
  })

  const preferences = useState<CookiePreferences>('kencana_cookie_preferences', () => {
    if (consentCookie.value === 'accepted') {
      return { essential: true, analytics: true, marketing: true }
    }
    if (consentCookie.value === 'custom' || consentCookie.value === 'declined') {
      return parseStoredPreferences(prefsCookie.value, consentCookie.value)
    }
    return { essential: true, analytics: false, marketing: false }
  })

  const isBannerVisible = useState<boolean>('kencana_cookie_banner_visible', () => false)
  const isPreferencesModalOpen = useState<boolean>('kencana_cookie_modal_open', () => false)

  const recordConsentChoice = (choice: 'accepted' | 'custom' | 'declined', prefs: CookiePreferences) => {
    if (!import.meta.client || typeof window === 'undefined') return
    try {
      const deviceId = getOrCreateVisitorId()
      let locale = 'id'
      let memberToken: string | null = null
      try {
        const storedLocale = localStorage.getItem('kencana_locale')
        if (storedLocale === 'en' || storedLocale === 'id') locale = storedLocale
        memberToken = localStorage.getItem(MEMBER_TOKEN_KEY)
      } catch {
        // Ignore storage access errors
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
      if (memberToken) {
        headers.Authorization = `Bearer ${memberToken}`
      }

      fetch(`${apiBase}/api/v1/public/cookie-consent`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          status: choice,
          preferences: prefs,
          device_id: deviceId,
          path: window.location.pathname || '/',
          locale
        }),
        keepalive: true
      }).catch(() => {})
    } catch {
      // Never block UI if consent logging fails
    }
  }

  const readPersistedConsent = (): { status: CookieConsentStatus; prefs: CookiePreferences } | null => {
    let rawStatus = consentCookie.value
    if (!rawStatus) {
      try {
        rawStatus = localStorage.getItem(CONSENT_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    }

    if (rawStatus !== 'accepted' && rawStatus !== 'custom' && rawStatus !== 'declined') {
      return null
    }

    let rawPrefs: unknown = prefsCookie.value
    if (!rawPrefs) {
      try {
        rawPrefs = localStorage.getItem(CONSENT_PREFS_KEY)
      } catch {
        // Ignore
      }
    }

    return {
      status: rawStatus,
      prefs: parseStoredPreferences(rawPrefs, rawStatus)
    }
  }

  const initConsent = () => {
    if (!import.meta.client) return

    const persisted = readPersistedConsent()
    if (persisted) {
      consentCookie.value = persisted.status
      const serializedPrefs = JSON.stringify(persisted.prefs)
      prefsCookie.value = serializedPrefs
      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, persisted.status)
        localStorage.setItem(CONSENT_PREFS_KEY, serializedPrefs)
      } catch {
        // Ignore storage errors in private browsing
      }

      consentStatus.value = persisted.status
      preferences.value = persisted.prefs
      window.__kencanaCookiePrefs = persisted.prefs
      window.__kencanaCookieDeclined = !persisted.prefs.analytics && !persisted.prefs.marketing
      syncThirdPartyConsent(persisted.prefs)
      clearDisabledCategoryCookies(persisted.prefs)
      isBannerVisible.value = false
      return
    }

    consentStatus.value = 'pending'
    preferences.value = { essential: true, analytics: false, marketing: false }
    window.__kencanaCookiePrefs = undefined
    window.__kencanaCookieDeclined = false
    isBannerVisible.value = true
  }

  const applyAndPersistPreferences = (next: { analytics: boolean; marketing: boolean }) => {
    const prefs: CookiePreferences = {
      essential: true,
      analytics: Boolean(next.analytics),
      marketing: Boolean(next.marketing)
    }

    const nextStatus: 'accepted' | 'custom' | 'declined' =
      prefs.analytics && prefs.marketing
        ? 'accepted'
        : !prefs.analytics && !prefs.marketing
          ? 'declined'
          : 'custom'

    consentStatus.value = nextStatus
    preferences.value = prefs
    isBannerVisible.value = false
    isPreferencesModalOpen.value = false

    if (import.meta.client) {
      const serializedPrefs = JSON.stringify(prefs)
      consentCookie.value = nextStatus
      prefsCookie.value = serializedPrefs
      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, nextStatus)
        localStorage.setItem(CONSENT_PREFS_KEY, serializedPrefs)
      } catch {
        // Ignore storage errors
      }

      window.__kencanaCookiePrefs = prefs
      window.__kencanaCookieDeclined = nextStatus === 'declined'
      syncThirdPartyConsent(prefs)
      clearDisabledCategoryCookies(prefs)
      recordConsentChoice(nextStatus, prefs)
    }
  }

  const acceptAll = () => {
    applyAndPersistPreferences({ analytics: true, marketing: true })
  }

  const savePreferences = (draft: { analytics: boolean; marketing: boolean }) => {
    applyAndPersistPreferences(draft)
  }

  const dismissBannerTemporarily = () => {
    isBannerVisible.value = false
  }

  const onRouteNavigate = () => {
    if (!import.meta.client) return
    if (consentStatus.value === 'pending' && !isPreferencesModalOpen.value) {
      isBannerVisible.value = true
    }
  }

  const openPreferencesModal = () => {
    isPreferencesModalOpen.value = true
  }

  const closePreferencesModal = () => {
    isPreferencesModalOpen.value = false
  }

  const openConsentBanner = () => {
    isPreferencesModalOpen.value = true
  }

  const isAccepted = computed(() => consentStatus.value === 'accepted')
  const isDeclined = computed(() => consentStatus.value === 'declined')
  const hasSavedConsent = computed(() => consentStatus.value !== 'pending')

  return {
    consentStatus,
    preferences,
    isBannerVisible,
    isPreferencesModalOpen,
    isAccepted,
    isDeclined,
    hasSavedConsent,
    initConsent,
    acceptAll,
    savePreferences,
    dismissBannerTemporarily,
    onRouteNavigate,
    openPreferencesModal,
    closePreferencesModal,
    openConsentBanner
  }
}

import { computed } from 'vue'

export type CookieConsentStatus = 'pending' | 'accepted' | 'declined'

const CONSENT_STORAGE_KEY = 'kencana_cookie_consent'
const CONSENT_ACCEPTED_VALUE = 'accepted'
const VISITOR_ID_KEY = 'kencana_vid'
const MEMBER_TOKEN_KEY = 'kencana_member_token'
const TRACKING_COOKIE_NAMES = ['_fbp', '_fbc', '_ga', '_gid', '_gat', '_gcl_au']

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
    gtag?: (...args: any[]) => void
    dataLayer?: Array<Record<string, any>>
  }
}

/**
 * Checks whether optional analytics/marketing tracking is currently allowed.
 * Uses a window flag so plain helpers outside Vue setup() can safely read it.
 */
export const isCookieTrackingAllowed = (): boolean => {
  if (!import.meta.client || typeof window === 'undefined') return true
  return window.__kencanaCookieDeclined !== true
}

const clearNonEssentialTrackingCookies = () => {
  if (!import.meta.client || typeof document === 'undefined') return

  const hostname = window.location.hostname
  const domainParts = hostname.split('.')
  const domains = ['', hostname]
  if (domainParts.length >= 2) {
    domains.push(`.${domainParts.slice(-2).join('.')}`)
  }

  for (const name of TRACKING_COOKIE_NAMES) {
    for (const domain of domains) {
      const domainAttr = domain ? `; domain=${domain}` : ''
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`
    }
  }
}

const syncThirdPartyConsent = (granted: boolean) => {
  if (!import.meta.client || typeof window === 'undefined') return

  const state = granted ? 'granted' : 'denied'
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: state,
        analytics_storage: state,
        ad_user_data: state,
        ad_personalization: state
      })
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'cookie_consent_update',
        consent_status: granted ? 'accepted' : 'declined'
      })
    }
  } catch {
    // Ignore gtag consent update failures
  }

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('consent', granted ? 'grant' : 'revoke')
    }
  } catch {
    // Ignore fbq consent update failures
  }
}

/**
 * Manages cookie consent state:
 * - Accepting persists across reloads/visits so the banner never reappears.
 * - Declining revokes non-essential tracking in memory for the current view without persisting,
 *   so the banner reappears on subsequent page reloads or visits.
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

  const consentStatus = useState<CookieConsentStatus>('kencana_cookie_consent_status', () => {
    return consentCookie.value === CONSENT_ACCEPTED_VALUE ? 'accepted' : 'pending'
  })

  const isBannerVisible = useState<boolean>('kencana_cookie_banner_visible', () => false)

  const recordConsentChoice = (choice: 'accepted' | 'declined') => {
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

  const initConsent = () => {
    if (!import.meta.client) return

    let persistedAccepted = consentCookie.value === CONSENT_ACCEPTED_VALUE
    if (!persistedAccepted) {
      try {
        persistedAccepted = localStorage.getItem(CONSENT_STORAGE_KEY) === CONSENT_ACCEPTED_VALUE
      } catch {
        // Ignore storage errors in private browsing
      }
    }

    if (persistedAccepted) {
      consentCookie.value = CONSENT_ACCEPTED_VALUE
      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, CONSENT_ACCEPTED_VALUE)
      } catch {
        // Ignore
      }
      consentStatus.value = 'accepted'
      window.__kencanaCookieDeclined = false
      isBannerVisible.value = false
      return
    }

    // Only keep declined state within the active SPA view; fresh loads start pending & show banner
    if (consentStatus.value === 'declined') {
      window.__kencanaCookieDeclined = true
      return
    }

    consentStatus.value = 'pending'
    window.__kencanaCookieDeclined = false
    isBannerVisible.value = true
  }

  const acceptAll = () => {
    consentStatus.value = 'accepted'
    isBannerVisible.value = false

    if (import.meta.client) {
      window.__kencanaCookieDeclined = false
      consentCookie.value = CONSENT_ACCEPTED_VALUE
      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, CONSENT_ACCEPTED_VALUE)
      } catch {
        // Ignore
      }
      syncThirdPartyConsent(true)
      recordConsentChoice('accepted')
    }
  }

  const declineAll = () => {
    consentStatus.value = 'declined'
    isBannerVisible.value = false

    if (import.meta.client) {
      window.__kencanaCookieDeclined = true
      consentCookie.value = null
      try {
        localStorage.removeItem(CONSENT_STORAGE_KEY)
      } catch {
        // Ignore
      }
      syncThirdPartyConsent(false)
      clearNonEssentialTrackingCookies()
      recordConsentChoice('declined')
    }
  }

  const openConsentBanner = () => {
    isBannerVisible.value = true
  }

  const isAccepted = computed(() => consentStatus.value === 'accepted')
  const isDeclined = computed(() => consentStatus.value === 'declined')

  return {
    consentStatus,
    isBannerVisible,
    isAccepted,
    isDeclined,
    initConsent,
    acceptAll,
    declineAll,
    openConsentBanner
  }
}

import { getOrCreateVisitorId, isMarketingTrackingAllowed } from '~/composables/useCookieConsent'

export const META_PIXEL_ID = '623854014991132'

const UTM_SESSION_KEY = 'kencana_utm_ctx'

const readUtmContext = (): {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  query_string?: string
} => {
  if (!import.meta.client || typeof window === 'undefined') return {}
  try {
    const search = window.location.search || ''
    const params = new URLSearchParams(search)
    const utmSource = params.get('utm_source')?.trim() || ''
    const utmMedium = params.get('utm_medium')?.trim() || ''
    const utmCampaign = params.get('utm_campaign')?.trim() || ''

    if (utmSource || utmMedium || utmCampaign || params.has('fbclid') || params.has('gclid')) {
      const ctx = {
        utm_source: utmSource || undefined,
        utm_medium: utmMedium || undefined,
        utm_campaign: utmCampaign || undefined,
        query_string: search.slice(0, 500)
      }
      try {
        sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(ctx))
      } catch {
        // Ignore storage errors
      }
      return ctx
    }

    try {
      const saved = sessionStorage.getItem(UTM_SESSION_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      // Ignore
    }
    return { query_string: search.slice(0, 500) }
  } catch {
    return {}
  }
}

const mirrorPixelEventToBackend = (eventName: string, params?: Record<string, any>) => {
  if (!import.meta.client || typeof window === 'undefined') return
  if (!['PageView', 'ViewContent', 'Lead', 'Contact', 'Search', 'InitiateCheckout'].includes(eventName)) return

  try {
    const deviceId = getOrCreateVisitorId()
    const utm = readUtmContext()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    }
    try {
      const memberToken = localStorage.getItem('kencana_member_token')
      if (memberToken) {
        headers.Authorization = `Bearer ${memberToken}`
      }
    } catch {
      // Ignore storage errors
    }

    fetch('/api/v1/public/pixel-event', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        event_name: eventName,
        content_name: params?.content_name || undefined,
        content_category: params?.content_category || undefined,
        content_id: Array.isArray(params?.content_ids) ? params.content_ids[0] : params?.content_id,
        path: window.location.pathname || '/',
        referrer: document.referrer || '',
        device_id: deviceId,
        ...utm
      }),
      keepalive: true
    }).catch(() => {})
  } catch {
    // Never fail UI on tracking mirror error
  }
}

declare global {
  interface Window {
    fbq?: (...args: any[]) => void
    _fbq?: any
    __kencanaMetaPixelInitialized?: boolean
    __kencanaMetaPixelInitialPath?: string
    __kencanaMetaPixelLastPageViewPath?: string
    __kencanaMetaPixelLastViewContentPath?: string
    __kencanaMetaPixelLastEventAt?: Record<string, number>
  }
}

const PRODUCT_TITLE_PREFIX_REGEX = /^(?:Detail\s+Produk(?:\s+Dekoratif)?|Product\s+Detail(?:s)?(?:\s+Decorative)?)\s*(?:\/\s*)?/i
const SITE_SUFFIX_REGEX = /\s*[-|]\s*(?:Kencana\s+(?:Ahlinya\s+Baja\s+Ringan|Lightweight\s+Steel\s+Expert)|PT\s+Kencana\s+Maju\s+Bersama).*$/i

/**
 * Normalizes a route path by removing any URL hash fragment.
 */
export const normalizePixelPath = (fullPath: string): string => {
  const withoutHash = (fullPath || '/').split('#')[0] || '/'
  if (withoutHash.length > 1 && withoutHash.endsWith('/')) {
    return withoutHash.slice(0, -1)
  }
  return withoutHash
}

const shouldSkipDuplicateBurst = (key: string, cooldownMs: number): boolean => {
  if (!import.meta.client || typeof window === 'undefined') return true
  const store = (window.__kencanaMetaPixelLastEventAt ??= {})
  const now = Date.now()
  const prev = store[key] || 0
  if (now - prev < cooldownMs) {
    return true
  }
  store[key] = now
  return false
}

/**
 * Safely invokes `fbq('track', ...)` on the browser client.
 */
export const trackPixelEvent = (eventName: string, params?: Record<string, any>) => {
  if (!import.meta.client || typeof window === 'undefined' || !isMarketingTrackingAllowed()) return
  const fbq = window.fbq
  if (typeof fbq === 'function') {
    if (params && Object.keys(params).length > 0) {
      fbq('track', eventName, params)
    } else {
      fbq('track', eventName)
    }
  }
  mirrorPixelEventToBackend(eventName, params)
}

/**
 * Tracks a `PageView` event once per distinct path (preventing duplicate initial load and hash-only triggers).
 */
export const trackPixelPageView = (fullPath: string) => {
  if (!import.meta.client || typeof window === 'undefined') return
  const normalized = normalizePixelPath(fullPath)
  if (window.__kencanaMetaPixelLastPageViewPath === normalized) {
    return
  }
  window.__kencanaMetaPixelLastPageViewPath = normalized
  trackPixelEvent('PageView')
}

/**
 * Determines whether the current route represents a product detail page.
 */
export const isProductDetailRoute = (fullPath: string, isProductOgType: boolean): boolean => {
  const path = normalizePixelPath(fullPath)

  // Exclude catalog index, preview, and sub-category chooser pages
  if (
    path === '/produk' ||
    path === '/products' ||
    path === '/produk/preview' ||
    path === '/produk-sub-dekoratif-pintu-classic'
  ) {
    return false
  }

  if (
    path.startsWith('/detail-produk-') ||
    path.startsWith('/produk/') ||
    path.startsWith('/products/') ||
    /^\/produk-sub-page-dekoratif-(?:ceilling|ceiling|louvre|para-para|pintu-km|pintu)$/.test(path) ||
    path === '/produk-sub-dekoratif-pintu'
  ) {
    return true
  }

  return isProductOgType
}

const inferProductCategory = (path: string): string => {
  if (path.includes('roofing')) return 'Roofing & Walling'
  if (path.includes('struktural')) return 'Struktural'
  if (path.includes('dekoratif') || path.includes('pintu') || path.includes('louvre') || path.includes('ceiling') || path.includes('ceilling') || path.includes('para-para')) {
    return 'Dekoratif'
  }
  if (path.includes('pendukung') || path.includes('insulasi') || path.includes('bubble-insulation') || path.includes('talang')) {
    return 'Produk Pendukung'
  }
  return 'Produk Kencana'
}

/**
 * Extracts clean product metadata from the rendered DOM/head for `ViewContent`.
 */
export const extractProductMetadata = (fullPath: string) => {
  const path = normalizePixelPath(fullPath)
  const slug = path.split('/').filter(Boolean).pop() || 'product'

  const h1Text = document.querySelector('main h1, h1')?.textContent?.trim() || ''
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim() || ''
  const rawTitle = h1Text || ogTitle || document.title || slug

  const cleanName = rawTitle
    .replace(SITE_SUFFIX_REGEX, '')
    .replace(PRODUCT_TITLE_PREFIX_REGEX, '')
    .trim() || slug

  return {
    content_name: cleanName,
    content_ids: [slug],
    content_type: 'product',
    content_category: inferProductCategory(path)
  }
}

/**
 * Fires `ViewContent` once per product detail page visit.
 */
export const trackPixelViewContent = (fullPath: string) => {
  if (!import.meta.client || typeof window === 'undefined') return
  const normalized = normalizePixelPath(fullPath)
  if (window.__kencanaMetaPixelLastViewContentPath === normalized) {
    return
  }

  const ogType = document.querySelector('meta[property="og:type"]')?.getAttribute('content')?.trim() || ''
  if (!isProductDetailRoute(normalized, ogType === 'product')) {
    return
  }

  window.__kencanaMetaPixelLastViewContentPath = normalized
  const metadata = extractProductMetadata(normalized)
  trackPixelEvent('ViewContent', metadata)
}

/**
 * Tracks a `Lead` event when a visitor submits a prospect/quotation form.
 */
export const trackPixelLead = (params: Record<string, any> = {}) => {
  if (shouldSkipDuplicateBurst('Lead', 800)) return
  trackPixelEvent('Lead', {
    content_category: 'Prospect Form',
    ...params
  })
}

/**
 * Tracks a `Contact` event when a visitor initiates contact with sales (WhatsApp / Phone).
 */
export const trackPixelContact = (params: Record<string, any> = {}) => {
  if (shouldSkipDuplicateBurst('Contact', 500)) return
  trackPixelEvent('Contact', {
    content_category: 'Sales Contact',
    ...params
  })
}

export const useMetaPixel = () => {
  return {
    pixelId: META_PIXEL_ID,
    trackPixelEvent,
    trackPixelPageView,
    trackPixelViewContent,
    trackPixelLead,
    trackPixelContact
  }
}

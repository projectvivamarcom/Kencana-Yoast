import {
  normalizePixelPath,
  trackPixelContact,
  trackPixelPageView,
  trackPixelViewContent
} from '~/composables/useMetaPixel'

const isSalesWhatsAppHref = (href: string): boolean => {
  const lower = href.toLowerCase()
  // Match direct WhatsApp sales chats (with target phone number), excluding share-only links (?text=...)
  if (/https?:\/\/wa\.me\/\d{6,}/.test(lower)) {
    return true
  }
  if (/https?:\/\/api\.whatsapp\.com\/send\/?\?[^#]*\bphone=\d{6,}/.test(lower)) {
    return true
  }
  return false
}

export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client) return

  // Sync initial PageView path fired by the <head> base script so app:mounted / afterEach won't duplicate it
  if (window.__kencanaMetaPixelInitialPath && !window.__kencanaMetaPixelLastPageViewPath) {
    window.__kencanaMetaPixelLastPageViewPath = normalizePixelPath(window.__kencanaMetaPixelInitialPath)
  }

  let viewContentTimer: ReturnType<typeof setTimeout> | null = null

  const scheduleViewContentCheck = (fullPath: string) => {
    if (viewContentTimer) {
      clearTimeout(viewContentTimer)
    }
    // Wait briefly so Nuxt useHead() and async product titles settle in the DOM
    viewContentTimer = setTimeout(() => {
      trackPixelViewContent(fullPath)
    }, 350)
  }

  // Initial load: ensure PageView fallback + check ViewContent if landing directly on a product page
  nuxtApp.hook('app:mounted', () => {
    const initialFullPath = window.location.pathname + window.location.search
    trackPixelPageView(initialFullPath)
    scheduleViewContentCheck(initialFullPath)
  })

  // Subsequent SPA route navigations
  const router = useRouter()
  router.afterEach((to) => {
    const nextPath = normalizePixelPath(to.fullPath)
    if (nextPath !== window.__kencanaMetaPixelLastViewContentPath) {
      window.__kencanaMetaPixelLastViewContentPath = undefined
    }
    trackPixelPageView(to.fullPath)
    scheduleViewContentCheck(to.fullPath)
  })

  // Delegated click listener for all sales Contact actions (WhatsApp & Phone links across all pages/components)
  document.addEventListener(
    'click',
    (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return

      const rawHref = (anchor.getAttribute('href') || '').trim()
      if (!rawHref) return

      if (isSalesWhatsAppHref(rawHref)) {
        const label = anchor.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80) || 'WhatsApp Sales'
        trackPixelContact({
          content_name: label,
          content_category: 'WhatsApp Sales',
          page_path: normalizePixelPath(window.location.pathname)
        })
        return
      }

      if (rawHref.toLowerCase().startsWith('tel:')) {
        const label = anchor.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80) || 'Telepon Sales'
        trackPixelContact({
          content_name: label,
          content_category: 'Phone Sales',
          page_path: normalizePixelPath(window.location.pathname)
        })
      }
    },
    { capture: true }
  )
})

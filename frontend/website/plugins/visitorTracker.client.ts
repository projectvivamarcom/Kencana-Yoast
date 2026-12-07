import { getOrCreateVisitorId, isAnalyticsTrackingAllowed } from '~/composables/useCookieConsent'

export default defineNuxtPlugin((nuxtApp) => {
  // Only execute on browser client
  if (!import.meta.client) return

  const visitorId = getOrCreateVisitorId()
  let lastTrackedPath = ''
  let throttleTimer: any = null

  const trackCurrentPage = (path: string) => {
    if (!isAnalyticsTrackingAllowed()) return
    if (path === lastTrackedPath) return
    lastTrackedPath = path

    // Small delay to allow Nuxt useHead / document.title to update
    clearTimeout(throttleTimer)
    throttleTimer = setTimeout(() => {
      try {
        // Detect if browser auto-translation (e.g. Chrome/Edge/Google Translate) altered the title
        const isTranslated = document.documentElement.classList.contains('translated-ltr') ||
                             document.documentElement.classList.contains('translated-rtl') ||
                             !!document.querySelector('.goog-te-banner-frame')
        const hasForeignScript = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f\uac00-\ud7af\u0600-\u06ff]/.test(document.title || '')

        let pageTitle = document.title || 'Kencana Ahlinya Baja Ringan'
        if (isTranslated || hasForeignScript) {
          // Leave blank so backend uses canonical Indonesian/English title
          pageTitle = ''
        }

        const payload = JSON.stringify({
          path: path || window.location.pathname,
          title: pageTitle,
          referrer: document.referrer || '',
          device_id: visitorId
        })

        // Use sendBeacon for zero impact on navigation performance
        const endpoint = '/api/v1/public/track-visit'
        const blob = new Blob([payload], { type: 'application/json' })

        if (navigator.sendBeacon) {
          navigator.sendBeacon(endpoint, blob)
        } else {
          fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true
          }).catch(() => {})
        }

        // Push page_view to dataLayer for GTM & Google Ads SPA tracking
        if (Array.isArray((window as any).dataLayer)) {
          (window as any).dataLayer.push({
            event: 'page_view',
            page_path: path || window.location.pathname,
            page_title: pageTitle || 'Kencana Ahlinya Baja Ringan'
          })
        }
      } catch {
        // Silently ignore any tracking error
      }
    }, 300)
  }

  // 2. Track initial page view on ready
  nuxtApp.hook('app:mounted', () => {
    trackCurrentPage(window.location.pathname)
  })

  // 3. Track subsequent route navigations
  const router = useRouter()
  router.afterEach((to) => {
    trackCurrentPage(to.fullPath)
  })
})


import { isAnalyticsTrackingAllowed, isMarketingTrackingAllowed } from '~/composables/useCookieConsent'

/**
 * Composable untuk mengirim event konversi dan analitik ke Google Tag Manager / Google Ads / dataLayer
 */
export const useGtmEvent = () => {
  const trackEvent = (eventName: string, params: Record<string, any> = {}, category: 'analytics' | 'marketing' = 'analytics') => {
    const allowed = category === 'marketing' ? isMarketingTrackingAllowed() : isAnalyticsTrackingAllowed()
    if (!import.meta.client || !allowed) return
    try {
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', eventName, params)
      }
      if (Array.isArray((window as any).dataLayer)) {
        (window as any).dataLayer.push({
          event: eventName,
          ...params
        })
      }
    } catch (e) {
      console.warn('[GTM Event Error]', e)
    }
  }

  const trackConversion = (conversionName: string, details: Record<string, any> = {}) => {
    trackEvent('conversion', {
      send_to: 'GTM-T2WBP736',
      conversion_name: conversionName,
      ...details
    }, 'marketing')
  }

  const trackWhatsAppClick = (source: string = 'floating_button') => {
    trackEvent('whatsapp_click', {
      event_category: 'engagement',
      event_label: source
    })
  }

  const trackCareerApply = (jobTitle: string) => {
    trackEvent('career_apply', {
      event_category: 'lead',
      event_label: jobTitle
    })
  }

  return {
    trackEvent,
    trackConversion,
    trackWhatsAppClick,
    trackCareerApply
  }
}

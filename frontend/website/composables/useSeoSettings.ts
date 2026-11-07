export interface GlobalSeoSettings {
  site_name?: string
  title_separator?: string
  default_og_image?: string
  robots_global?: string
  google_site_verification?: string
  google_analytics_id?: string
  google_tag_manager_id?: string
  google_ads_id?: string
  twitter_card_default?: string
  og_locale?: string
  schema_org_type?: string
  schema_org_name?: string
  schema_org_url?: string
  schema_org_logo?: string
  schema_org_description?: string
  max_image_preview?: string
  [key: string]: string | undefined
}

export const useSeoSettings = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || ''

  const { data: seoSettings } = useAsyncData<GlobalSeoSettings>('global-seo-settings', async () => {
    try {
      const res = await $fetch<{ status: string; data: GlobalSeoSettings }>(`${apiBase}/api/v1/public/seo-settings`, {
        timeout: 3000
      })
      return res.data || {}
    } catch {
      // Fallback defaults jika backend sedang offline saat dev
      return {
        site_name: 'Kencana Ahlinya Baja Ringan',
        title_separator: ' | ',
        default_og_image: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp',
        robots_global: 'index, follow',
        google_site_verification: '',
        google_analytics_id: 'G-7BMXTL20L6',
        google_tag_manager_id: 'GTM-T2WBP736',
        google_ads_id: 'AW-574466501',
        twitter_card_default: 'summary_large_image',
        schema_org_name: 'PT Kencana Maju Bersama',
        schema_org_url: '/',
        max_image_preview: 'large',
      }
    }
  }, {
    default: () => ({
      site_name: 'Kencana Ahlinya Baja Ringan',
      title_separator: ' | ',
      default_og_image: '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp',
      robots_global: 'index, follow',
      google_site_verification: '',
      google_analytics_id: 'G-7BMXTL20L6',
      google_tag_manager_id: 'GTM-T2WBP736',
      google_ads_id: 'AW-574466501',
      twitter_card_default: 'summary_large_image',
      schema_org_name: 'PT Kencana Maju Bersama',
      schema_org_url: '/',
      max_image_preview: 'large',
    })
  })

  return {
    seoSettings
  }
}

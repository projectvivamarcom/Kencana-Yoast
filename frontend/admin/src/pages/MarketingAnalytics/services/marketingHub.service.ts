import laravelClient from '../../../services/http/laravelClient'

export interface MarketingHubOverviewResponse {
  period: '7d' | '14d' | '30d'
  integration_status: {
    cookie_consent_live: boolean
    pixel_mirror_live: boolean
    ga4_configured: boolean
    ga4_property_id: string | null
    ga4_measurement_id: string
    gtm_id: string
    google_ads_id: string
    gsc_configured: boolean
    gsc_site_url: string | null
    google_service_account: string | null
    meta_pixel_id: string
    meta_graph_configured: boolean
    meta_ad_account_id: string | null
  }
  consent_audience: {
    summary: {
      total_events: number
      accepted_count: number
      declined_count: number
      unique_visitors: number
      unique_accepted: number
      unique_declined: number
      accept_rate: number
      decline_rate: number
      by_locale: {
        id: { accepted: number; declined: number }
        en: { accepted: number; declined: number }
      }
      daily_trend: Array<{ date: string; label: string; accepted: number; declined: number }>
      recent_logs: Array<any>
    }
    profile: {
      accepted_devices: number
      channels: Array<{ channel: string; users: number; visits: number }>
      top_pages: Array<{ path: string; title: string; views: number; users: number }>
      top_products: Array<{ product: string; category: string; views: number; users: number }>
      devices: Array<{ label: string; count: number }>
      browsers: Array<{ label: string; count: number }>
      utm_campaigns: Array<{
        utm_source: string
        utm_medium: string | null
        utm_campaign: string | null
        events: number
        conversions: number
      }>
    }
  }
  ga4: any
  gsc: {
    configured: boolean
    is_live: boolean
    site_url: string | null
    service_account: string | null
    message: string
    summary: { clicks: number; impressions: number; ctr: number; position: number }
    daily_trend: Array<{ date: string; label: string; clicks: number; impressions: number; ctr: number; position: number }>
    top_queries: Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>
    top_pages: Array<{ page: string; clicks: number; impressions: number; ctr: number; position: number }>
    devices: Array<{ device: string; clicks: number; impressions: number; ctr: number; position: number }>
  }
  meta: {
    pixel_id: string
    ad_account_id: string | null
    graph_configured: boolean
    internal_mirror: {
      is_live: boolean
      funnel: { PageView: number; ViewContent: number; Lead: number; Contact: number }
      total_events: number
      daily_trend: Array<{ date: string; label: string; pageviews: number; view_contents: number; conversions: number }>
      top_products: Array<{ content_name: string; content_category: string; views: number; leads: number }>
      recent_events: Array<any>
    }
    graph_api: {
      is_live: boolean
      message: string
      summary: {
        impressions: number
        reach: number
        clicks: number
        spend: number
        ctr: number
        cpc: number
        leads: number
      } | null
      campaigns: Array<any>
      demographics: {
        ages_genders: Array<{ age: string; gender: string; impressions: number; reach: number; clicks: number; spend: number }>
        regions: Array<{ region: string; impressions: number; reach: number; clicks: number; spend: number }>
      }
    }
  }
}

export interface MarketingHubSettingsPayload {
  google_analytics_id?: string
  ga_property_id?: string
  google_tag_manager_id?: string
  google_ads_id?: string
  google_site_verification?: string
  gsc_site_url?: string
  ga_service_account_json?: string
  meta_pixel_id?: string
  meta_ad_account_id?: string
  meta_access_token?: string
}

export const marketingHubService = {
  async getOverview(period: '7d' | '14d' | '30d' = '30d'): Promise<MarketingHubOverviewResponse> {
    const res = await laravelClient.get('/marketing-hub/overview', { params: { period } })
    return res.data.data
  },

  async getSettings(): Promise<any> {
    const res = await laravelClient.get('/marketing-hub/settings')
    return res.data.data
  },

  async saveSettings(payload: MarketingHubSettingsPayload): Promise<any> {
    const res = await laravelClient.put('/marketing-hub/settings', payload)
    return res.data
  }
}

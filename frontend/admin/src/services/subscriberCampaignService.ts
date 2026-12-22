import laravelClient from './http/laravelClient'

export interface CampaignLog {
  id: number
  campaign_id: number
  subscriber_id?: number
  email: string
  status: 'sent' | 'failed'
  error_message?: string
  sent_at?: string
  created_at: string
}

export interface PromoCardItem {
  image: string
  title: string
  url: string
}

export interface EmailImageBlock {
  image?: string
  url?: string | null
  alt?: string | null
  detected_text?: string | null
  columns?: {
    image: string
    url?: string | null
    alt?: string | null
    detected_text?: string | null
    width_pct?: number | null
    bg_color?: string | null
  }[]
}

export interface FigmaImportResult {
  frame_name: string
  blocks: EmailImageBlock[]
  exported_count: number
  notice?: string | null
}

export interface SubscriberCampaign {
  id: number
  title: string
  category: 'promo' | 'event' | 'product' | 'announcement' | (string & {})
  design_mode?: 'visual' | 'image_blocks' | 'custom_html'
  header_color?: string
  preview_text?: string
  hero_image?: string
  body: string
  custom_html?: string
  cta_text?: string
  cta_url?: string
  promo_section_title?: string
  promo_cards?: PromoCardItem[]
  image_blocks?: EmailImageBlock[]
  sender_name: string
  sender_email: string
  target_type: 'all_active' | 'selected'
  target_ids?: number[]
  total_recipients: number
  total_sent: number
  total_failed: number
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed' | 'cancelled'
  scheduled_at?: string
  started_at?: string
  completed_at?: string
  created_by_user_id?: number
  creator?: {
    id: number
    name: string
    email: string
  }
  logs?: CampaignLog[]
  error_log?: string
  created_at: string
  updated_at: string
}

export interface CampaignStats {
  total_campaigns: number
  scheduled: number
  sent: number
  total_emails_sent: number
  total_active_subscribers: number
}

export interface CampaignsResponse {
  status: string
  data: SubscriberCampaign[]
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  stats: CampaignStats
}

export interface CreateCampaignPayload {
  title: string
  category?: 'promo' | 'event' | 'product' | 'announcement' | (string & {})
  design_mode?: 'visual' | 'image_blocks' | 'custom_html'
  header_color?: string
  preview_text?: string
  hero_image?: string
  body?: string
  custom_html?: string
  cta_text?: string
  cta_url?: string
  promo_section_title?: string
  promo_cards?: PromoCardItem[]
  image_blocks?: EmailImageBlock[]
  sender_name?: string
  sender_email?: string
  target_type?: 'all_active' | 'selected'
  target_ids?: number[]
  send_immediately?: boolean
  scheduled_at?: string
}

export interface TestEmailPayload {
  test_email: string
  title: string
  body?: string
  custom_html?: string
  design_mode?: 'visual' | 'image_blocks' | 'custom_html'
  header_color?: string
  category?: string
  preview_text?: string
  hero_image?: string
  cta_text?: string
  cta_url?: string
  promo_section_title?: string
  promo_cards?: PromoCardItem[]
  image_blocks?: EmailImageBlock[]
  sender_name?: string
  sender_email?: string
}

export const subscriberCampaignService = {
  async getCampaigns(params: {
    page?: number
    per_page?: number
    status?: string
    category?: string
    search?: string
  } = {}): Promise<CampaignsResponse> {
    const res = await laravelClient.get<CampaignsResponse>('/admin/subscribers/campaigns', { params })
    return res.data
  },

  async getCampaign(id: number): Promise<SubscriberCampaign> {
    const res = await laravelClient.get<{ status: string; data: SubscriberCampaign }>(`/admin/subscribers/campaigns/${id}`)
    return res.data.data
  },

  async createCampaign(payload: CreateCampaignPayload): Promise<{ status: string; message: string; data: SubscriberCampaign }> {
    const res = await laravelClient.post('/admin/subscribers/campaigns', payload, {
      timeout: 60000 // Give time if sending immediately
    })
    return res.data
  },

  async sendNow(id: number): Promise<{ status: string; message: string; data: SubscriberCampaign }> {
    const res = await laravelClient.post(`/admin/subscribers/campaigns/${id}/send-now`, {}, {
      timeout: 60000
    })
    return res.data
  },

  async cancelCampaign(id: number): Promise<{ status: string; message: string; data: SubscriberCampaign }> {
    const res = await laravelClient.post(`/admin/subscribers/campaigns/${id}/cancel`)
    return res.data
  },

  async deleteCampaign(id: number): Promise<void> {
    await laravelClient.delete(`/admin/subscribers/campaigns/${id}`)
  },

  async sendTestEmail(payload: TestEmailPayload): Promise<{ status: string; message: string }> {
    const res = await laravelClient.post('/admin/subscribers/campaigns/test-send', payload)
    return res.data
  },

  async uploadImage(file: File): Promise<{ status: string; url: string; relative_url: string; message: string }> {
    const formData = new FormData()
    formData.append('image', file)
    const res = await laravelClient.post('/admin/subscribers/campaigns/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000
    })
    return res.data
  },

  async importFigma(figmaUrl: string, singleImage = false): Promise<{ status: string; data: FigmaImportResult; message: string }> {
    const res = await laravelClient.post(
      '/admin/subscribers/campaigns/import-figma',
      { figma_url: figmaUrl, single_image: singleImage },
      { timeout: 120000 }
    )
    return res.data
  }
}

export default subscriberCampaignService


import laravelClient from './http/laravelClient'

export interface SubscriberItem {
  id: number
  email: string
  status: 'subscribed' | 'unsubscribed'
  source_url?: string
  ip_address?: string
  city?: string | null
  region?: string | null
  country?: string | null
  country_code?: string | null
  user_agent?: string
  unsubscribed_at?: string
  created_at: string
  updated_at: string
}

export interface SubscriberStats {
  total: number
  subscribed: number
  unsubscribed: number
  this_month: number
}

export interface FetchSubscribersParams {
  search?: string
  status?: 'all' | 'subscribed' | 'unsubscribed'
  sort_by?: string
  sort_dir?: 'asc' | 'desc'
  page?: number
  per_page?: number
}

export interface SubscribersResponse {
  status: string
  data: SubscriberItem[]
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  stats: SubscriberStats
}

export const subscriberService = {
  async getSubscribers(params: FetchSubscribersParams = {}): Promise<SubscribersResponse> {
    const res = await laravelClient.get<SubscribersResponse>('/admin/subscribers', { params })
    return res.data
  },

  async deleteSubscriber(id: number): Promise<void> {
    await laravelClient.delete(`/admin/subscribers/${id}`)
  },

  async bulkDeleteSubscribers(ids: number[]): Promise<void> {
    await laravelClient.post('/admin/subscribers/bulk-delete', { ids })
  },

  async toggleStatus(id: number): Promise<SubscriberItem> {
    const res = await laravelClient.patch(`/admin/subscribers/${id}/toggle-status`)
    return res.data.data
  },

  async exportCsv(params: { search?: string; status?: string } = {}): Promise<Blob> {
    const res = await laravelClient.get('/admin/subscribers/export', {
      params,
      responseType: 'blob'
    })
    return res.data
  }
}


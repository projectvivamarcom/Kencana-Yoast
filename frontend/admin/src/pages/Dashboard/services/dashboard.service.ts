import laravelClient from '../../../services/http/laravelClient'

export const dashboardService = {
  async fetchStats(): Promise<any> {
    const response = await laravelClient.get('/dashboard/stats')
    return response.data
  },

  async saveQuickDraft(title: string, content: string): Promise<any> {
    const response = await laravelClient.post('/dashboard/quick-draft', { title, content })
    return response.data
  },

  async fetchAnalytics(period: string = '30d'): Promise<any> {
    const response = await laravelClient.get(`/dashboard/analytics?period=${period}`)
    return response.data
  },

  async fetchCookieConsents(params?: {
    period?: string
    status?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<any> {
    const response = await laravelClient.get('/dashboard/cookie-consents', { params })
    return response.data
  }
}

export default dashboardService

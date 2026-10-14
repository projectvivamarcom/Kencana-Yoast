import laravelClient from '../../../services/http/laravelClient'

export const dashboardService = {
  async fetchStats(): Promise<any> {
    const response = await laravelClient.get('/dashboard/stats')
    return response.data
  },

  async saveQuickDraft(title: string, content: string): Promise<any> {
    const response = await laravelClient.post('/dashboard/quick-draft', { title, content })
    return response.data
  }
}

export default dashboardService

import laravelClient from '../../../services/http/laravelClient'

export const dashboardService = {
  async fetchStats(): Promise<any> {
    const response = await laravelClient.get('/dashboard/stats')
    return response.data
  }
}

export default dashboardService

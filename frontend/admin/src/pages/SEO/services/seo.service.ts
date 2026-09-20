import seoClient from '../../../services/http/seoClient'
import type { AnalyzeRequest, AnalyzeResponse } from '../types/seo.types'

export const seoService = {
  async analyze(payload: AnalyzeRequest): Promise<AnalyzeResponse> {
    const response = await seoClient.post<AnalyzeResponse>('/analyze', payload)
    return response.data
  },

  async checkHealth(): Promise<{ status: string; service: string; version: string }> {
    const response = await seoClient.get('/')
    return response.data
  }
}

export default seoService

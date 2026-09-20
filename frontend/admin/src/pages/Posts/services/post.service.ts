import { seoService } from '../../SEO/services/seo.service'
import type { AnalyzeRequest, AnalyzeResponse } from '../../SEO/types/seo.types'
import { formatAdminDate } from '../../../utils/date'

export interface PostAnalysisResult {
  response: AnalyzeResponse
  computedSeoScore: number
  computedReadabilityScore: number
}

export const postService = {
  /**
   * Run SEO and readability analysis on post payload
   */
  async analyze(payload: AnalyzeRequest): Promise<PostAnalysisResult> {
    const response = await seoService.analyze(payload)
    const items = response.seo.results
    const goodCount = items.filter((r) => r.status === 'good').length
    const improvementCount = items.filter((r) => r.status === 'improvement').length
    const total = items.length || 1

    const computedSeoScore = Math.min(
      100,
      Math.max(10, Math.round(((goodCount * 1.0 + improvementCount * 0.5) / total) * 100))
    )

    const readabilityNames = [
      'Sentence length',
      'Paragraph length',
      'Subheading distribution',
      'Consecutive sentences'
    ]
    const readabilityItems = items.filter((r) => readabilityNames.includes(r.name))
    let computedReadabilityScore = 75
    if (readabilityItems.length > 0) {
      const rGood = readabilityItems.filter((r) => r.status === 'good').length
      const rImprove = readabilityItems.filter((r) => r.status === 'improvement').length
      computedReadabilityScore = Math.min(
        100,
        Math.max(15, Math.round(((rGood * 1.0 + rImprove * 0.5) / readabilityItems.length) * 100))
      )
    }

    return {
      response,
      computedSeoScore,
      computedReadabilityScore
    }
  },

  /**
   * Format post date
   */
  formatDate(date: string | Date = new Date()): string {
    return formatAdminDate(date)
  }
}

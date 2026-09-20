// SEO Engine specific types

export type ScoreStatus = 'good' | 'improvement' | 'problem'

export interface AnalysisResultItem {
  name: string
  status: ScoreStatus
  message: string
  details?: Record<string, any>
}

export interface SEOResults {
  results: AnalysisResultItem[]
}

export interface ContentResult {
  word_count: number
}

export interface AnalyzeRequest {
  title: string
  slug: string
  meta_description: string
  focus_keyphrase: string
  content: string
}

export interface AnalyzeResponse {
  seo: SEOResults
  content: ContentResult
}

export interface TechnicalSEOItem {
  name: string
  status: ScoreStatus
  message: string
  details?: Record<string, any>
}

import { laravelClient } from '../../../services/http/laravelClient'

export interface ArticleSurveyBreakdownItem {
  option: string
  count: number
  percentage: number
}

export interface ArticleSurveyResponseItem {
  id: number
  article_id: number | null
  article_slug: string
  article_title: string
  reading_purpose: string | null
  article_relevance: string | null
  selected_option: string
  suggestion: string | null
  submitted_at: string
}

export interface ArticleSurveyTopArticle {
  article_id: number | null
  article_slug: string
  article_title: string
  total_responses: number
  top_option: string | null
}

export interface ArticleSurveyQuestionsMeta {
  q1: string
  q2: string
  q3: string
  q4: string
}

export interface ArticleSurveyStatsResponse {
  question: string
  options: string[]
  questions?: ArticleSurveyQuestionsMeta
  q1_options?: string[]
  q2_options?: string[]
  total_responses: number
  purpose_breakdown: ArticleSurveyBreakdownItem[]
  relevance_breakdown: ArticleSurveyBreakdownItem[]
  breakdown: ArticleSurveyBreakdownItem[]
  top_articles: ArticleSurveyTopArticle[]
  responses: ArticleSurveyResponseItem[]
  pagination: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface SingleArticleSurveyResponse {
  question: string
  options: string[]
  questions?: ArticleSurveyQuestionsMeta
  article: {
    id: number
    title: string
    slug: string
  }
  total_responses: number
  purpose_breakdown: ArticleSurveyBreakdownItem[]
  relevance_breakdown: ArticleSurveyBreakdownItem[]
  breakdown: ArticleSurveyBreakdownItem[]
  responses: ArticleSurveyResponseItem[]
}

export const articleSurveyService = {
  async getSurveyStats(params?: {
    article_id?: number
    article_slug?: string
    option?: string
    reading_purpose?: string
    article_relevance?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<ArticleSurveyStatsResponse> {
    const response = await laravelClient.get('/articles-survey-stats', { params })
    return response.data.data
  },

  async getArticleSurveys(articleId: number): Promise<SingleArticleSurveyResponse> {
    const response = await laravelClient.get(`/articles/${articleId}/surveys`)
    return response.data.data
  }
}

import { laravelClient } from '../../../services/http/laravelClient'

export interface ArticleReviewReply {
  id: number
  parent_id: number
  user_id: number | null
  author_name: string
  body: string
  created_at: string
}

export interface ArticleReviewThread {
  id: number
  article_id: number
  parent_id: number | null
  user_id: number | null
  author_name: string
  locale: 'id' | 'en'
  quote_text: string | null
  marker_id: string | null
  body: string
  status: 'open' | 'resolved'
  resolved_by_name?: string | null
  resolved_at?: string | null
  created_at: string
  updated_at?: string
  replies: ArticleReviewReply[]
}

export interface ArticleReviewCommentsResponse {
  threads: ArticleReviewThread[]
  open_count: number
  resolved_count: number
  total_count: number
}

export const articleReviewCommentService = {
  async list(articleId: number): Promise<ArticleReviewCommentsResponse> {
    const res = await laravelClient.get(`/articles/${articleId}/review-comments`)
    return res.data.data
  },

  async create(
    articleId: number,
    payload: {
      body: string
      parent_id?: number | null
      locale?: 'id' | 'en'
      quote_text?: string | null
      marker_id?: string | null
    }
  ): Promise<ArticleReviewThread> {
    const res = await laravelClient.post(`/articles/${articleId}/review-comments`, payload)
    return res.data.data
  },

  async update(
    articleId: number,
    commentId: number,
    payload: { body?: string; status?: 'open' | 'resolved' }
  ): Promise<ArticleReviewThread> {
    const res = await laravelClient.put(`/articles/${articleId}/review-comments/${commentId}`, payload)
    return res.data.data
  },

  async remove(
    articleId: number,
    commentId: number
  ): Promise<{ deleted_id: number; marker_id: string | null }> {
    const res = await laravelClient.delete(`/articles/${articleId}/review-comments/${commentId}`)
    return res.data.data
  }
}

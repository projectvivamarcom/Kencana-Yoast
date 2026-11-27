export interface Post {
  id: number
  title: string
  titleEn?: string
  slug: string
  author: string
  categories: string[]
  tags: string[]
  seoScore: number | null
  readabilityScore: number | null
  seoTitle: string
  seoTitleEn?: string
  metaDescription: string
  metaDescriptionEn?: string
  focusKeyword: string
  focusKeywordEn?: string
  canonicalUrl: string
  robotsMeta: 'index, follow' | 'noindex, follow' | 'noindex, nofollow' | 'index, nofollow'
  indexStatus: 'Indexed' | 'Noindex' | 'Excluded'
  date: string
  publishedAt?: string | null
  status: 'Published' | 'Draft' | 'Pending Review' | 'Archived' | 'Scheduled'
  content: string
  contentEn?: string
  excerptEn?: string
  featuredImage?: string
  isCornerstone?: boolean
  robotsIndex?: 'index' | 'noindex'
  robotsFollow?: 'follow' | 'nofollow'
  schemaPageType?: string
  schemaArticleType?: string
  ogTitle?: string
  ogTitleEn?: string
  ogDescription?: string
  ogDescriptionEn?: string
  ogImage?: string
  twitterTitle?: string
  twitterTitleEn?: string
  twitterDescription?: string
  twitterDescriptionEn?: string
  twitterImage?: string
  twitterImageEn?: string
  translatedAt?: string | null
  views?: number
  surveyResponsesCount?: number
}

export interface QuickEditData {
  id: number
  title: string
  slug: string
  seoTitle: string
  metaDescription: string
  focusKeyword: string
  canonicalUrl: string
  robotsMeta: Post['robotsMeta']
  status: Post['status']
  categories?: string[]
  tags?: string[]
}

export interface PostFilterState {
  search: string
  category: string
  statusFilter: 'all' | 'Published' | 'Draft' | 'Pending Review' | 'Archived' | 'Scheduled'
  seoScoreFilter: 'all' | 'good' | 'improvement' | 'poor'
  readabilityFilter: 'all' | 'good' | 'improvement' | 'poor'
  indexStatusFilter: 'all' | 'Indexed' | 'Noindex'
  page: number
  perPage: number
}

export type CreatePostDto = Omit<Post, 'id' | 'date'>
export type UpdatePostDto = Partial<Post>

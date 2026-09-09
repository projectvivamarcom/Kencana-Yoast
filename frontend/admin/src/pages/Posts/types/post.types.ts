export interface Post {
  id: number
  title: string
  slug: string
  author: string
  categories: string[]
  tags: string[]
  seoScore: number
  readabilityScore: number
  seoTitle: string
  metaDescription: string
  focusKeyword: string
  canonicalUrl: string
  robotsMeta: 'index, follow' | 'noindex, follow' | 'noindex, nofollow' | 'index, nofollow'
  indexStatus: 'Indexed' | 'Noindex' | 'Excluded'
  date: string
  status: 'Published' | 'Draft' | 'Pending Review'
  content: string
  featuredImage?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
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
  statusFilter: 'all' | 'Published' | 'Draft' | 'Pending Review'
  seoScoreFilter: 'all' | 'good' | 'improvement' | 'poor'
  readabilityFilter: 'all' | 'good' | 'improvement' | 'poor'
  indexStatusFilter: 'all' | 'Indexed' | 'Noindex'
  page: number
  perPage: number
}

export type CreatePostDto = Omit<Post, 'id' | 'date'>
export type UpdatePostDto = Partial<Post>

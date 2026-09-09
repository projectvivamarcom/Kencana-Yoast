export interface Article {
  id: number
  title: string
  category: string
  author: string
  views: number
  seoScore: number
  status: 'Published' | 'Draft'
  date: string
}


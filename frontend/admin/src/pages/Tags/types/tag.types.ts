export interface Tag {
  id: number
  name: string
  slug: string
  count: number
  description?: string
  seoScore?: 'good' | 'ok' | 'poor' | 'na'
  readabilityScore?: 'good' | 'ok' | 'poor' | 'na'
  cornerstone?: boolean
}

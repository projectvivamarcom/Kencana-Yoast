export interface MediaItem {
  id: number
  title: string
  filename: string
  url: string
  date: string
  size: string
  dimensions?: string
  altText?: string
  caption?: string
  description?: string
  fileType?: 'image' | 'audio' | 'video' | 'document'
}

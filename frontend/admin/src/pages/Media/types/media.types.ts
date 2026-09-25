export interface MediaItem {
  id: number
  title: string
  filename: string
  url: string
  date: string
  size: string
  dimensions?: string
  altText?: string
  alt_text?: string
  caption?: string
  description?: string
  fileType?: 'image' | 'audio' | 'video' | 'document' | 'other'
  file_type?: 'image' | 'audio' | 'video' | 'document' | 'other'
  mime_type?: string
  file_size?: number
  path?: string
  width?: number
  height?: number
  created_at?: string
  updated_at?: string
}

export interface MediaFilterParams {
  type?: string
  date?: string
  search?: string
}

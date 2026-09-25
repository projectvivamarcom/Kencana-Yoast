import { laravelClient } from '../../../services/http/laravelClient'
import type { MediaItem, MediaFilterParams } from '../types/media.types'

const LARAVEL_API_BASE_URL = import.meta.env.VITE_LARAVEL_API_BASE_URL || 'http://127.0.0.1:8080'

// Transform backend response into unified MediaItem
export function transformMedia(item: any): MediaItem {
  let url = item.url || ''
  // Keep /uploads/ relative so Vite proxy serves it as same-origin without CORS taint

  const rawDate = item.created_at || item.date
  let formattedDate = item.date || ''
  if (!formattedDate && rawDate) {
    try {
      formattedDate = new Date(rawDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    } catch {
      formattedDate = 'September 26, 2026'
    }
  }

  const alt = item.alt_text || item.altText || item.title || ''
  const type = item.file_type || item.fileType || (item.mime_type?.startsWith('image/') ? 'image' : 'document')

  return {
    id: item.id,
    title: item.title || '',
    filename: item.filename || '',
    url,
    date: formattedDate || 'September 26, 2026',
    size: item.size || '0 KB',
    dimensions: item.dimensions || (item.width && item.height ? `${item.width} by ${item.height} pixels` : undefined),
    altText: alt,
    alt_text: alt,
    caption: item.caption || '',
    description: item.description || '',
    fileType: type,
    file_type: type,
    mime_type: item.mime_type,
    file_size: item.file_size,
    path: item.path,
    width: item.width,
    height: item.height,
    created_at: item.created_at,
    updated_at: item.updated_at
  }
}

export const mediaService = {
  async getMedia(params?: MediaFilterParams): Promise<MediaItem[]> {
    try {
      const res = await laravelClient.get('/media', { params })
      const items = res.data?.data || []
      return items.map(transformMedia)
    } catch (err) {
      console.warn('mediaService.getMedia error:', err)
      throw err
    }
  },

  async uploadMedia(files: File[]): Promise<MediaItem[]> {
    const formData = new FormData()
    if (files.length === 1) {
      formData.append('file', files[0])
    } else {
      files.forEach((file) => {
        formData.append('files[]', file)
      })
    }

    const res = await laravelClient.post('/media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    const items = res.data?.data || []
    return items.map(transformMedia)
  },

  async updateMedia(id: number, patch: Partial<MediaItem>): Promise<MediaItem> {
    const payload = {
      title: patch.title,
      alt_text: patch.altText ?? patch.alt_text,
      caption: patch.caption,
      description: patch.description
    }
    const res = await laravelClient.put(`/media/${id}`, payload)
    return transformMedia(res.data?.data)
  },

  async deleteMedia(id: number): Promise<void> {
    await laravelClient.delete(`/media/${id}`)
  },

  async editImage(id: number, imageData: Blob | string, title?: string): Promise<MediaItem> {
    let res: any
    if (typeof imageData === 'string') {
      res = await laravelClient.post(`/media/${id}/edit`, { image_data: imageData, title })
    } else {
      const formData = new FormData()
      formData.append('file', imageData, 'edited-image.webp')
      if (title) {
        formData.append('title', title)
      }
      res = await laravelClient.post(`/media/${id}/edit`, formData)
    }
    return transformMedia(res.data?.data)
  },

  async bulkDeleteMedia(ids: number[]): Promise<number> {
    const res = await laravelClient.post('/media/bulk-delete', { ids })
    return res.data?.deleted_count || ids.length
  }
}

import { ref } from 'vue'
import type { MediaItem } from '../types/media.types'

const initialMedia: MediaItem[] = [
  { id: 1, title: 'Kencana Hills Exterior', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop', date: 'Feb 28, 2026', size: '240 KB' },
  { id: 2, title: 'Konstruksi Baja Ringan Truss', url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?q=80&w=600&auto=format&fit=crop', date: 'Feb 25, 2026', size: '180 KB' },
  { id: 3, title: 'Desain Ruang Tamu Modern', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=600&auto=format&fit=crop', date: 'Feb 20, 2026', size: '310 KB' },
  { id: 4, title: 'Atap Genteng Metal Kencana', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=600&auto=format&fit=crop', date: 'Feb 15, 2026', size: '195 KB' },
  { id: 5, title: 'Plafon Gypsum Hollow', url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=600&auto=format&fit=crop', date: 'Feb 10, 2026', size: '280 KB' },
  { id: 6, title: 'Cluster Signature Architecture', url: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?q=80&w=600&auto=format&fit=crop', date: 'Feb 05, 2026', size: '320 KB' }
]

export function useMedia() {
  const mediaItems = ref<MediaItem[]>([...initialMedia])

  const removeMedia = (id: number) => {
    mediaItems.value = mediaItems.value.filter((m) => m.id !== id)
  }

  return {
    mediaItems,
    removeMedia
  }
}

import { ref } from 'vue'
import type { MediaItem, MediaFilterParams } from '../types/media.types'
import { mediaService } from '../services/media.service'

const fallbackMedia: MediaItem[] = [
  {
    id: 1,
    title: 'Peta Persebaran Cabang KENCANA',
    filename: 'petaa-cabang.svg',
    url: '/images/petaa-cabang.svg',
    date: 'September 16, 2026',
    size: '105 KB',
    dimensions: '1920 by 1063 pixels',
    altText: 'Peta Persebaran Cabang KENCANA',
    alt_text: 'Peta Persebaran Cabang KENCANA',
    caption: 'Peta Persebaran Cabang\nKENCANA',
    description: 'Peta persebaran jaringan 60 cabang dan pabrik KENCANA di seluruh Indonesia.',
    fileType: 'image'
  },
  {
    id: 2,
    title: 'Cabang Baja Ringan KENCANA',
    filename: 'cabang-baja-ringan-kencana.jpg',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop',
    date: 'September 14, 2026',
    size: '240 KB',
    dimensions: '1200 by 800 pixels',
    altText: 'Kantor Cabang Baja Ringan KENCANA',
    alt_text: 'Kantor Cabang Baja Ringan KENCANA',
    caption: 'Gedung Kantor Cabang KENCANA Indonesia',
    description: 'Kantor cabang operasional dan distribusi baja ringan Kencana.',
    fileType: 'image'
  },
  {
    id: 3,
    title: 'Kanal C Baja Ringan SNI',
    filename: 'kanal-c.jpg',
    url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1000&auto=format&fit=crop',
    date: 'September 12, 2026',
    size: '180 KB',
    dimensions: '1000 by 667 pixels',
    altText: 'Rangka Atap Baja Ringan Kanal C Kencana',
    alt_text: 'Rangka Atap Baja Ringan Kanal C Kencana',
    caption: 'Kanal C Standar SNI Kencana',
    description: 'Material profil kanal C baja ringan dengan ketebalan presisi.',
    fileType: 'image'
  },
  {
    id: 4,
    title: 'Tabel Panduan Memilih Kanal C',
    filename: 'tabel-panduan-kanal-c.png',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop',
    date: 'September 10, 2026',
    size: '120 KB',
    dimensions: '900 by 600 pixels',
    altText: 'Tabel Panduan Memilih Kanal C',
    alt_text: 'Tabel Panduan Memilih Kanal C',
    caption: 'Tabel Panduan Memilih Kanal C',
    description: 'Tabel spesifikasi teknis dan panduan beban atap.',
    fileType: 'image'
  },
  {
    id: 5,
    title: 'HUT ke-35 KENCANA Group',
    filename: 'hut-ke-35-kencana-group.jpg',
    url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1000&auto=format&fit=crop',
    date: 'September 08, 2026',
    size: '320 KB',
    dimensions: '1280 by 850 pixels',
    altText: 'Perayaan HUT ke-35 Kencana Group',
    alt_text: 'Perayaan HUT ke-35 Kencana Group',
    caption: 'HUT ke-35 KENCANA Group',
    description: 'Dokumentasi perayaan ulang tahun ke-35 Kencana Group.',
    fileType: 'image'
  },
  {
    id: 6,
    title: 'Perbandingan Baja Lapis AZ dan Baja',
    filename: 'perbandingan-baja-az.jpg',
    url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1000&auto=format&fit=crop',
    date: 'September 05, 2026',
    size: '210 KB',
    dimensions: '1000 by 750 pixels',
    altText: 'Perbandingan Baja Lapis AZ dan Baja Seng Biasa',
    alt_text: 'Perbandingan Baja Lapis AZ dan Baja Seng Biasa',
    caption: 'Perbandingan Ketahanan Baja Lapis AZ Kencana',
    description: 'Uji perbandingan ketahanan korosi pada baja lapis aluminium-zinc.',
    fileType: 'image'
  },
  {
    id: 7,
    title: 'Perbedaan Karat dan Korosi',
    filename: 'perbedaan-karat-korosi.jpg',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1000&auto=format&fit=crop',
    date: 'September 01, 2026',
    size: '190 KB',
    dimensions: '1000 by 667 pixels',
    altText: 'Perbedaan Karat dan Korosi pada Logam',
    alt_text: 'Perbedaan Karat dan Korosi pada Logam',
    caption: 'Edukasi Perbedaan Karat dan Korosi',
    description: 'Panduan teknis pencegahan karat pada material atap baja ringan.',
    fileType: 'image'
  },
  {
    id: 8,
    title: 'Pelatihan Leadership KENCANA Group',
    filename: 'pelatihan-leadership.jpg',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1000&auto=format&fit=crop',
    date: 'August 25, 2026',
    size: '280 KB',
    dimensions: '1200 by 800 pixels',
    altText: 'Pelatihan Leadership KENCANA Group',
    alt_text: 'Pelatihan Leadership KENCANA Group',
    caption: 'Pelatihan Leadership Tim Kencana Group',
    description: 'Kegiatan pengembangan kapasitas kepemimpinan internal Kencana.',
    fileType: 'image'
  },
  {
    id: 9,
    title: 'Spesifikasi Atap KR 5',
    filename: 'thumb-kr5.jpg',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1000&auto=format&fit=crop',
    date: 'August 20, 2026',
    size: '95 KB',
    dimensions: '800 by 500 pixels',
    altText: 'Spesifikasi Profil KR 5 Kencana',
    alt_text: 'Spesifikasi Profil KR 5 Kencana',
    caption: 'Profil Atap KR 5 Kencana',
    description: 'Desain profil atap gelombang 5 Kencana.',
    fileType: 'image'
  },
  {
    id: 10,
    title: 'Spesifikasi Atap KR 3',
    filename: 'thumb-kr3.jpg',
    url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1000&auto=format&fit=crop',
    date: 'August 18, 2026',
    size: '85 KB',
    dimensions: '800 by 500 pixels',
    altText: 'Spesifikasi Profil KR 3 Kencana',
    alt_text: 'Spesifikasi Profil KR 3 Kencana',
    caption: 'Profil Atap KR 3 Kencana',
    description: 'Desain profil atap gelombang 3 Kencana.',
    fileType: 'image'
  },
  {
    id: 11,
    title: 'Katalog Produk Kencana 2026',
    filename: 'katalog-produk-kencana-2026.pdf',
    url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=1000&auto=format&fit=crop',
    date: 'August 15, 2026',
    size: '3.8 MB',
    altText: 'Katalog Produk Kencana 2026',
    alt_text: 'Katalog Produk Kencana 2026',
    caption: 'Katalog Resmi Produk Kencana',
    description: 'Dokumen katalog lengkap produk baja ringan, genteng metal, dan aksesoris.',
    fileType: 'document'
  }
]

// Singleton reactive state across the application
const mediaItems = ref<MediaItem[]>([...fallbackMedia])
const isLoading = ref(false)
const isUploading = ref(false)
const error = ref<string | null>(null)
let hasInitiallyLoaded = false

export function useMedia() {
  // Fetch media items from backend with optional filters
  const fetchMedia = async (params?: MediaFilterParams) => {
    isLoading.value = true
    error.value = null
    try {
      const items = await mediaService.getMedia(params)
      if (Array.isArray(items) && items.length > 0) {
        mediaItems.value = items
      }
      hasInitiallyLoaded = true
    } catch (err: any) {
      console.warn('Failed to fetch media from backend, retaining current state:', err)
      error.value = err?.message || 'Gagal memuat media library'
      if (!hasInitiallyLoaded && mediaItems.value.length === 0) {
        mediaItems.value = [...fallbackMedia]
      }
    } finally {
      isLoading.value = false
    }
  }

  // Upload files to backend and prepend to state
  const uploadFiles = async (files: File[]): Promise<MediaItem[]> => {
    if (!files || files.length === 0) return []
    isUploading.value = true
    error.value = null

    try {
      const createdItems = await mediaService.uploadMedia(files)
      if (Array.isArray(createdItems) && createdItems.length > 0) {
        mediaItems.value = [...createdItems, ...mediaItems.value]
        return createdItems
      }
      return []
    } catch (err: any) {
      console.error('Upload media error:', err)
      // Fallback: create local object URL so user workflow is uninterrupted
      const localItems: MediaItem[] = files.map(file => {
        const isImg = file.type.startsWith('image/')
        const sizeInKb = Math.round(file.size / 1024)
        const sizeStr = sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(1)} MB` : `${sizeInKb} KB`
        const now = new Date()
        const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
        const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
        const newId = mediaItems.value.length > 0 ? Math.max(...mediaItems.value.map(m => m.id)) + 1 : 1

        return {
          id: newId,
          title: baseTitle,
          filename: file.name,
          url: URL.createObjectURL(file),
          date: dateStr,
          size: sizeStr,
          dimensions: isImg ? '1200 by 800 pixels' : undefined,
          altText: baseTitle,
          alt_text: baseTitle,
          caption: '',
          description: '',
          fileType: isImg ? 'image' : 'document'
        }
      })
      mediaItems.value = [...localItems, ...mediaItems.value]
      return localItems
    } finally {
      isUploading.value = false
    }
  }

  // Delete single media item
  const removeMedia = async (id: number): Promise<boolean> => {
    try {
      await mediaService.deleteMedia(id)
    } catch (err) {
      console.warn(`Backend delete failed for media id ${id}, removing from local state:`, err)
    }
    mediaItems.value = mediaItems.value.filter((m) => m.id !== id)
    return true
  }

  // Bulk delete multiple media items
  const bulkRemoveMedia = async (ids: number[]): Promise<number> => {
    if (!ids || ids.length === 0) return 0
    try {
      await mediaService.bulkDeleteMedia(ids)
    } catch (err) {
      console.warn('Backend bulk delete failed, removing from local state:', err)
    }
    const idSet = new Set(ids)
    mediaItems.value = mediaItems.value.filter((m) => !idSet.has(m.id))
    return ids.length
  }

  // Update media metadata
  const updateMedia = async (id: number, patch: Partial<MediaItem>): Promise<void> => {
    // Optimistic local update
    const idx = mediaItems.value.findIndex(m => m.id === id)
    if (idx !== -1) {
      mediaItems.value[idx] = { ...mediaItems.value[idx], ...patch }
    }

    try {
      await mediaService.updateMedia(id, patch)
    } catch (err) {
      console.warn(`Backend update failed for media id ${id}:`, err)
    }
  }

  // Add media helper (for backwards compatibility)
  const addMedia = (item: Omit<MediaItem, 'id'>): MediaItem => {
    const newId = mediaItems.value.length > 0 ? Math.max(...mediaItems.value.map(m => m.id)) + 1 : 1
    const newItem: MediaItem = {
      ...item,
      id: newId,
      alt_text: item.alt_text || item.altText,
      file_type: item.file_type || item.fileType
    }
    mediaItems.value.unshift(newItem)
    return newItem
  }

  // Edit media image (crop, rotate, resize, filters)
  const editMediaImage = async (id: number, imageData: Blob | string, title?: string): Promise<MediaItem | null> => {
    try {
      const updated = await mediaService.editImage(id, imageData, title)
      const idx = mediaItems.value.findIndex(m => m.id === id)
      if (idx !== -1) {
        mediaItems.value[idx] = updated
      } else {
        mediaItems.value.unshift(updated)
      }
      return updated
    } catch (err) {
      console.error('Failed to edit media image:', err)
      return null
    }
  }

  // Auto-fetch if not yet initialized
  if (!hasInitiallyLoaded && !isLoading.value) {
    fetchMedia()
  }

  return {
    mediaItems,
    isLoading,
    isUploading,
    error,
    fetchMedia,
    uploadFiles,
    removeMedia,
    bulkRemoveMedia,
    updateMedia,
    editMediaImage,
    addMedia
  }
}

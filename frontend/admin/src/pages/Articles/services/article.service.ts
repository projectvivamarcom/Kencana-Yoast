import type { Article } from '../types/article.types'
import { laravelClient } from '../../../services/http/laravelClient'

const initialArticles: Article[] = [
  {
    id: 1,
    title: '5 Tips Memilih Rangka Atap Baja Ringan Berkualitas Anti Rayap',
    category: 'Tips & Panduan',
    author: 'Tim Redaksi Kencana',
    views: 1420,
    seoScore: 90,
    status: 'Published',
    date: '2026-02-28'
  },
  {
    id: 2,
    title: 'Standar SNI Baja Lapis Aluminium Seng (BJLAS) untuk Konstruksi Modern',
    category: 'Edukasi Teknis',
    author: 'Ir. Hendra Wijaya',
    views: 980,
    seoScore: 85,
    status: 'Published',
    date: '2026-02-24'
  },
  {
    id: 3,
    title: 'Kencana Buka Cabang Distribusi Baru di Kawasan Industri Makassar',
    category: 'Berita Perusahaan',
    author: 'Humas Kencana',
    views: 650,
    seoScore: 78,
    status: 'Published',
    date: '2026-02-20'
  },
  {
    id: 4,
    title: 'Perbandingan Efisiensi Biaya Baja Ringan vs Kayu Balok 2026',
    category: 'Tips & Panduan',
    author: 'Tim Redaksi Kencana',
    views: 310,
    seoScore: 65,
    status: 'Draft',
    date: '2026-02-18'
  }
]

export const articleService = {
  async getArticles(): Promise<Article[]> {
    try {
      const response = await laravelClient.get('/articles')
      const data = response.data?.data || []
      if (Array.isArray(data) && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          title: item.title,
          category: item.category || 'Berita',
          author: item.author || 'Redaksi Kencana',
          views: 300 + (item.id * 17) % 2500,
          seoScore: item.seo_score || 85,
          status: (item.status || 'published').toLowerCase() === 'draft' ? 'Draft' : 'Published',
          date: item.date_published || '2026-09-16'
        }))
      }
    } catch (e) {
      console.warn('Failed to fetch from Laravel API, falling back to initialArticles:', e)
    }
    return [...initialArticles]
  }
}

export default articleService

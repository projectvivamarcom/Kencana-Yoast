import type { Article } from '../types/article.types'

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
    title: 'Kencana Buka Depo Distribusi Baru di Kawasan Industri Makassar',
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
    return [...initialArticles]
  }
}

export default articleService

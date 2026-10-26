import { defineEventHandler, sendRedirect, getRequestPath } from 'h3'
import wpArticles from '../data/wordpress_articles.json'

// Map of slug to target URL slug
const SLUG_ALIASES: Record<string, string> = {
  'sni-bmt-tct': 'cara-mengukur-ketebalan-baja-ringan-yang-benar',
  'cara-mengukur-ketebalan-baja-ringan-yang-benar': 'cara-mengukur-ketebalan-baja-ringan-yang-benar'
}

// Set of all WordPress article slugs for O(1) lookup
const articleSlugMap = new Map<string, string>()
for (const art of (wpArticles as any[])) {
  if (art?.slug) {
    const s = String(art.slug).trim().toLowerCase()
    articleSlugMap.set(s, art.slug)
  }
}

// Prefixes that are part of system / Nuxt routes
const IGNORED_PREFIXES = [
  '/_nuxt',
  '/api',
  '/admin',
  '/assets',
  '/images',
  '/fonts',
  '/models',
  '/docs',
  '/katalog',
  '/uploads',
  '/storage',
  '/karir',
  '/produk',
  '/products',
  '/proyek',
  '/perusahaan',
  '/distributor-kencana',
  '/kalkulator',
  '/kalkulator-kencana',
  '/mican',
  '/password-reset',
  '/riwayat-lamaran',
  '/profil-karir',
  '/detail-produk',
  '/sub-produk',
  '/favicon',
  '/robots',
  '/sitemap'
]

export default defineEventHandler((event) => {
  const fullPath = getRequestPath(event) || '/'
  
  // Clean path (remove trailing slash except for root '/')
  const cleanPath = fullPath.length > 1 && fullPath.endsWith('/')
    ? fullPath.slice(0, -1)
    : fullPath

  // 1. Khusus untuk /berita/sni-bmt-tct -> redirect 301 ke slug baru
  if (cleanPath === '/berita/sni-bmt-tct') {
    return sendRedirect(event, '/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', 301)
  }

  // 2. Jika path diawali /berita, lewati
  if (cleanPath.startsWith('/berita')) {
    return
  }

  // 3. Lewati semua sistem prefix yang ada
  for (const prefix of IGNORED_PREFIXES) {
    if (cleanPath.startsWith(prefix)) {
      return
    }
  }

  // 4. Periksa apakah request adalah single-segment /:slug (URL artikel WordPress lama)
  // Contoh: /sni-bmt-tct atau /ketebalan-baja-ringan-bmt-tct
  const segments = cleanPath.split('/').filter(Boolean)
  if (segments.length === 1) {
    const rawSlug = segments[0].toLowerCase()

    // Cek alias khusus
    if (SLUG_ALIASES[rawSlug]) {
      return sendRedirect(event, `/berita/${SLUG_ALIASES[rawSlug]}`, 301)
    }

    // Cek apakah ada di daftar artikel WordPress
    if (articleSlugMap.has(rawSlug)) {
      const realSlug = articleSlugMap.get(rawSlug)!
      return sendRedirect(event, `/berita/${realSlug}`, 301)
    }
  }
})


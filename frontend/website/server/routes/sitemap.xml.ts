import { defineEventHandler, setHeader, getRequestURL } from 'h3'
import fallbackArticles from '../data/wordpress_articles.json'

const SITE_URL = 'https://kencanaindonesia.co.id'
const CACHE_SECONDS = 1800
const MEMORY_TTL_MS = 5 * 60 * 1000

type ArticleRow = {
  slug?: string | null
  status?: string | null
  robots_index?: string | null
  published_at?: string | null
  updated_at?: string | null
  created_at?: string | null
  date?: string | null
}

const xmlEscape = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const toIsoDate = (value: unknown): string | undefined => {
  if (!value) return undefined
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

const timestamp = (value: unknown): number => {
  const date = value ? new Date(String(value)) : null
  return date && !Number.isNaN(date.getTime()) ? date.getTime() : 0
}

const isIndexable = (article: ArticleRow): boolean => {
  if (!article?.slug) return false
  const status = String(article.status || 'published').toLowerCase()
  if (status !== 'published') return false
  return String(article.robots_index || 'index').toLowerCase() !== 'noindex'
}

// Cache di memori supaya sitemap tidak memanggil API di setiap request crawler.
let memoryCache: { at: number; list: ArticleRow[] } | null = null

async function loadArticles(event: any): Promise<ArticleRow[]> {
  if (memoryCache && Date.now() - memoryCache.at < MEMORY_TTL_MS) {
    return memoryCache.list
  }

  const config = useRuntimeConfig(event)
  const configured = String((config.public as any)?.apiBase || '').replace(/\/+$/, '')
  const base = configured || getRequestURL(event).origin

  try {
    const res = await $fetch<{ data?: ArticleRow[] }>(`${base}/api/v1/public/articles`, {
      timeout: 8000,
      headers: { accept: 'application/json' }
    })
    if (Array.isArray(res?.data) && res.data.length > 0) {
      memoryCache = { at: Date.now(), list: res.data }
      return res.data
    }
  } catch (error) {
    // Jangan gagal total: pakai cache lama atau snapshot statis.
    console.warn('[sitemap] gagal membaca artikel dari API:', (error as any)?.message || error)
  }

  return memoryCache?.list || (fallbackArticles as ArticleRow[])
}

export default defineEventHandler(async (event) => {
  const rows = await loadArticles(event)

  const seen = new Set<string>()
  const articles: { loc: string; lastmod?: string }[] = []

  for (const article of rows) {
    if (!isIndexable(article)) continue
    const slug = String(article.slug).trim()
    if (!slug || seen.has(slug)) continue
    seen.add(slug)
    articles.push({
      loc: `${SITE_URL}/berita/${encodeURIComponent(slug)}`,
      lastmod: toIsoDate(article.updated_at || article.published_at || article.created_at || article.date)
    })
  }

  articles.sort((a, b) => timestamp(b.lastmod) - timestamp(a.lastmod))

  const urls = [
    { loc: `${SITE_URL}/`, lastmod: undefined as string | undefined },
    { loc: `${SITE_URL}/berita`, lastmod: articles[0]?.lastmod },
    ...articles
  ]

  const entries = urls
    .map(({ loc, lastmod }) => `  <url>\n    <loc>${xmlEscape(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}`)
  return xml
})

import { defineEventHandler, setHeader } from 'h3'
import wpArticles from '../data/wordpress_articles.json'

const SITE_URL = 'https://kencanaindonesia.co.id'

const xmlEscape = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const formatDate = (value: unknown): string | undefined => {
  if (!value) return undefined
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

export default defineEventHandler((event) => {
  const articles = (wpArticles as any[])
    .filter(article => article?.slug && article?.status === 'published' && article?.robots_index !== 'noindex')

  const urls = [
    { loc: `${SITE_URL}/`, lastmod: undefined },
    { loc: `${SITE_URL}/berita`, lastmod: undefined },
    ...articles.map(article => ({
      loc: `${SITE_URL}/berita/${encodeURIComponent(String(article.slug).trim())}`,
      lastmod: formatDate(article.updated_at || article.published_at || article.date)
    }))
  ]

  const entries = urls.map(({ loc, lastmod }) => `  <url>\n    <loc>${xmlEscape(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`).join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')
  return xml
})

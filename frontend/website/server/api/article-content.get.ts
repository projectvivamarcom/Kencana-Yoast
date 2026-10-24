import { defineEventHandler, getQuery, createError } from 'h3'
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns'

// Force IPv4 for external translation connectivity on Windows
try {
  dns.setDefaultResultOrder('ipv4first')
} catch {}

function resolvePath(rel: string): string {
  const candidates = [
    path.resolve(process.cwd(), rel),
    path.resolve(process.cwd(), 'frontend/website', rel)
  ]
  for (const c of candidates) {
    if (fs.existsSync(c)) return c
  }
  return path.resolve(process.cwd(), rel)
}

const contentEnPath = resolvePath('locales/articles_content_en.json')
const wpArticlesPath = resolvePath('server/data/wordpress_articles.json')

let articlesContentEnCache: Record<string, string> = {}
let wpArticlesCache: any[] = []

function loadCache() {
  if (Object.keys(articlesContentEnCache).length === 0 && fs.existsSync(contentEnPath)) {
    try {
      articlesContentEnCache = JSON.parse(fs.readFileSync(contentEnPath, 'utf-8'))
    } catch {}
  }
  if (wpArticlesCache.length === 0 && fs.existsSync(wpArticlesPath)) {
    try {
      wpArticlesCache = JSON.parse(fs.readFileSync(wpArticlesPath, 'utf-8'))
    } catch {}
  }
}

async function translateChunk(chunk: string): Promise<string> {
  if (!chunk || !chunk.trim()) return chunk
  if (!/[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF]/.test(chunk)) return chunk

  const url = 'https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=id&tl=en&dt=t&q=' + encodeURIComponent(chunk)
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  })

  if (!res.ok) {
    throw new Error('HTTP ' + res.status)
  }

  const data = await res.json()
  return data[0]?.map((x: any) => x[0]).join('') || chunk
}

async function translateArticleContent(rawHtml: string): Promise<string> {
  if (!rawHtml) return ''

  const parts = rawHtml.split(/(<\/p>|<\/h2>|<\/h3>|<\/h4>|<\/ul>|<\/ol>|<\/div>|<br\s*\/?>)/i)
  const chunks: string[] = []
  let cur = ''

  for (let i = 0; i < parts.length; i += 2) {
    const block = parts[i] + (parts[i + 1] || '')
    if ((cur + block).length > 1500 && cur.length > 0) {
      chunks.push(cur)
      cur = block
    } else {
      cur += block
    }
  }
  if (cur) chunks.push(cur)

  let result = ''
  for (const c of chunks) {
    if (/^\s*<(img|iframe|script|video|audio)[\s\S]*>\s*$/i.test(c.trim())) {
      result += c
      continue
    }

    try {
      const translated = await translateChunk(c)
      result += translated
    } catch {
      try {
        await new Promise((r) => setTimeout(r, 600))
        const translated = await translateChunk(c)
        result += translated
      } catch {
        result += c
      }
    }
    await new Promise((r) => setTimeout(r, 100))
  }

  return result
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const slug = String(query.slug || '')
  const locale = String(query.locale || 'id')

  if (!slug) {
    throw createError({ statusCode: 400, message: 'Slug is required' })
  }

  loadCache()

  if (locale !== 'en') {
    const found = wpArticlesCache.find((a) => a.slug === slug)
    return {
      slug,
      locale: 'id',
      content: found?.content || ''
    }
  }

  // Locale === 'en'
  if (articlesContentEnCache[slug]) {
    return {
      slug,
      locale: 'en',
      content: articlesContentEnCache[slug],
      cached: true
    }
  }

  const found = wpArticlesCache.find((a) => a.slug === slug)
  if (!found || !found.content) {
    return {
      slug,
      locale: 'en',
      content: '',
      cached: false
    }
  }

  try {
    const translated = await translateArticleContent(found.content)
    articlesContentEnCache[slug] = translated

    // Write back to disk cache asynchronously
    try {
      fs.writeFileSync(contentEnPath, JSON.stringify(articlesContentEnCache, null, 2), 'utf-8')
    } catch (e) {
      console.warn('[article-content] Failed to save cache:', e)
    }

    return {
      slug,
      locale: 'en',
      content: translated,
      cached: false
    }
  } catch (err: any) {
    return {
      slug,
      locale: 'en',
      content: found.content,
      error: err?.message
    }
  }
})

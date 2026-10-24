import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns'
import { fileURLToPath } from 'node:url'

try {
  dns.setDefaultResultOrder('ipv4first')
} catch {}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const wpPath = path.resolve(__dirname, '../server/data/wordpress_articles.json')
const outPath = path.resolve(__dirname, '../locales/articles_content_en.json')

if (!fs.existsSync(wpPath)) {
  console.error('WordPress articles file not found:', wpPath)
  process.exit(1)
}

const wpArticles = JSON.parse(fs.readFileSync(wpPath, 'utf8'))
let enContent = {}
if (fs.existsSync(outPath)) {
  try {
    enContent = JSON.parse(fs.readFileSync(outPath, 'utf8'))
  } catch (e) {
    console.error('Failed reading existing enContent:', e)
  }
}

const missingArticles = wpArticles.filter((a) => !enContent[a.slug] && a.content && a.content.trim())
console.log(`Total WP articles: ${wpArticles.length}`)
console.log(`Already translated: ${Object.keys(enContent).length}`)
console.log(`Missing to translate: ${missingArticles.length}`)

async function translateChunk(chunk, retries = 2) {
  if (!chunk || !chunk.trim()) return chunk
  if (!/[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF]/.test(chunk)) return chunk

  if (/^\s*<(img|iframe|figure|video|audio)[\s\S]*>\s*$/i.test(chunk.trim())) {
    return chunk
  }

  const url = 'https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=id&tl=en&dt=t'

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
        },
        body: 'q=' + encodeURIComponent(chunk),
        signal: AbortSignal.timeout(5000)
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const data = await res.json()
      const translated = data[0]?.map((x) => x[0]).join('') || chunk
      return translated
    } catch (err) {
      if (attempt === retries) {
        return chunk
      }
      await new Promise((r) => setTimeout(r, 400))
    }
  }
  return chunk
}

function cleanHtml(rawHtml) {
  if (!rawHtml) return ''
  // Strip heavy Elementor JSON config attributes that cause bloat
  return rawHtml.replace(/\sdata-elementor-settings=["'][^"']*["']/gi, '')
}

async function translateHtmlContent(rawHtml) {
  if (!rawHtml) return ''
  const cleaned = cleanHtml(rawHtml)

  const parts = cleaned.split(/(<\/p>|<\/h[1-6]>|<\/ul>|<\/ol>|<\/li>|<\/div>|<br\s*\/?>|<figure[\s\S]*?<\/figure>|<img[^>]*>)/i)
  const chunks = []
  let cur = ''

  for (let i = 0; i < parts.length; i += 2) {
    const textPart = parts[i] || ''
    const delimiter = parts[i + 1] || ''
    const block = textPart + delimiter

    if (/^<figure|^<img/i.test(delimiter.trim())) {
      if (cur) {
        chunks.push(cur)
        cur = ''
      }
      if (textPart) chunks.push(textPart)
      chunks.push(delimiter)
      continue
    }

    if ((cur + block).length > 800 && cur.length > 0) {
      chunks.push(cur)
      cur = block
    } else {
      cur += block
    }
  }
  if (cur) chunks.push(cur)

  let result = ''
  for (const c of chunks) {
    if (/^\s*<(img|figure|iframe|svg|video|audio)[\s\S]*>\s*$/i.test(c.trim())) {
      result += c
      continue
    }

    // If chunk is still somehow gigantic, break it down further
    if (c.length > 1000) {
      const sub = c.match(/[\s\S]{1,600}/g) || [c]
      for (const s of sub) {
        result += await translateChunk(s)
        await new Promise((r) => setTimeout(r, 30))
      }
    } else {
      const trans = await translateChunk(c)
      result += trans
      await new Promise((r) => setTimeout(r, 30))
    }
  }

  return result
}

function saveNow() {
  try {
    fs.writeFileSync(outPath, JSON.stringify(enContent, null, 2), 'utf8')
  } catch (e) {
    console.warn('Failed saving checkpoint:', e.message)
  }
}

async function run() {
  const CONCURRENCY = 5
  let currentIndex = 0
  let completedCount = 0
  const total = missingArticles.length

  async function worker(workerId) {
    while (currentIndex < total) {
      const idx = currentIndex++
      const article = missingArticles[idx]
      console.log(`[W${workerId}] [${idx + 1}/${total}] Translating "${article.slug}"...`)

      try {
        const translated = await translateHtmlContent(article.content)
        enContent[article.slug] = translated
        completedCount++
        if (completedCount % 4 === 0 || completedCount === total) {
          saveNow()
        }
        console.log(`[W${workerId}] OK (${completedCount}/${total}): "${article.slug}"`)
      } catch (err) {
        console.error(`[W${workerId}] Error on ${article.slug}:`, err.message)
        // Ensure even on unexpected error we store something so it doesn't loop
        enContent[article.slug] = article.content
      }

      await new Promise((r) => setTimeout(r, 50))
    }
  }

  const workers = []
  for (let w = 1; w <= CONCURRENCY; w++) {
    workers.push(worker(w))
  }

  await Promise.all(workers)

  saveNow()
  console.log(`\nCOMPLETED 100%! Total in enContent: ${Object.keys(enContent).length}/${wpArticles.length}`)
}

run()

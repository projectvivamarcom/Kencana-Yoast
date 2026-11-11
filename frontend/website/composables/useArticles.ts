import { watch, computed } from 'vue'
import type { Article } from '~/types'
import wpArticles from '../server/data/wordpress_articles.json'
import articlesEn from '~/locales/articles_en.json'
import articlesContentEn from '~/locales/articles_content_en.json'
import { useI18n } from '~/composables/useI18n'

const SLUG_ALIASES: Record<string, string> = {
  'sni-bmt-tct': 'cara-mengukur-ketebalan-baja-ringan-yang-benar',
  'cara-mengukur-ketebalan-baja-ringan-yang-benar': 'sni-bmt-tct'
}

export const useArticles = async () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || ''
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const stripHtml = (html: string) => {
    if (!html) return ''
    return html.replace(/<[^>]*>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ').trim()
  }

  const getExcerpt = (a: any) => {
    if (a.excerpt && typeof a.excerpt === 'string' && a.excerpt.trim()) {
      return a.excerpt.trim()
    }
    const clean = stripHtml(a.content || '')
    if (clean) {
      return clean.length > 140 ? clean.slice(0, 140) + '...' : clean
    }
    if (a.meta_description && typeof a.meta_description === 'string' && a.meta_description.trim()) {
      return a.meta_description.trim()
    }
    return ''
  }

  const formatArticleDate = (rawDate: string | undefined, dateStr: string | undefined, enMode: boolean) => {
    if (rawDate) {
      const d = new Date(rawDate)
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString(enMode ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      }
    }
    if (!enMode || !dateStr) return dateStr || '20 September 2026'
    const months: Record<string, string> = {
      'Januari': 'January', 'Februari': 'February', 'Maret': 'March',
      'April': 'April', 'Mei': 'May', 'Juni': 'June',
      'Juli': 'July', 'Agustus': 'August', 'September': 'September',
      'Oktober': 'October', 'November': 'November', 'Desember': 'December'
    }
    let res = dateStr
    for (const [idM, enM] of Object.entries(months)) {
      res = res.replace(idM, enM)
    }
    return res
  }

  const formatCategory = (cat: string | undefined, enMode: boolean) => {
    if (!cat) return enMode ? 'News' : 'Berita'
    if (!enMode) return cat.replace(/&amp;/g, '&')
    const map: Record<string, string> = {
      'Berita': 'News',
      'Event & Arsitektur': 'Events & Architecture',
      'Architecture': 'Architecture',
      'Branding': 'Branding',
      'Company': 'Company',
      'Events': 'Events',
      'Industry': 'Industry',
      'News': 'News',
      'Other': 'Other',
      'Product': 'Product',
      'Produk': 'Product',
      'Testimoni': 'Testimonials',
      'Tips': 'Tips',
      'Tips & Tricks': 'Tips & Tricks',
      'Tips &amp; Tricks': 'Tips & Tricks',
      'Uncategorized': 'General',
      'Edukasi': 'Education',
      'CSR': 'CSR'
    }
    if (cat.includes(',')) {
      return cat.split(',').map(s => {
        const trimmed = s.trim().replace(/&amp;/g, '&')
        return map[trimmed] || trimmed
      }).join(', ')
    }
    return map[cat] || cat.replace(/&amp;/g, '&')
  }

  const mapArticle = (a: any, enMode: boolean = false): Article & { seo?: any; rawDate?: string } => {
    const aliasKey = SLUG_ALIASES[a.slug]
    const en = (articlesEn as Record<string, any>)[a.slug] || (aliasKey ? (articlesEn as Record<string, any>)[aliasKey] : null)
    
    // Prioritize database English fields (from Laravel API), then JSON static fallback, then Indonesian original
    const enTitle = a.title_en || en?.title
    const title = enMode && enTitle ? enTitle : (a.title || '').replace(/KENCANA®|Kencana®/gi, 'KENCANA')

    const enExcerpt = a.excerpt_en || en?.excerpt
    const excerpt = enMode && enExcerpt ? enExcerpt : getExcerpt(a).replace(/KENCANA®|Kencana®/gi, 'KENCANA')

    const category = formatCategory(enMode && en?.category ? en.category : a.category, enMode)
    const author = enMode ? 'Kencana Editorial Team' : (a.author || 'Redaksi Kencana')
    const readTime = enMode
      ? (a.read_time || a.readTime || '3 menit').replace(/menit/gi, 'min read')
      : (a.read_time || a.readTime || '3 menit')
    const date = formatArticleDate(a.published_at || a.raw_date || a.date, a.date_published || a.date, enMode)

    const staticEnContent = (articlesContentEn as Record<string, string>)[a.slug] || (aliasKey ? (articlesContentEn as Record<string, string>)[aliasKey] : null)
    const content = enMode && (a.content_en || staticEnContent)
      ? (a.content_en || staticEnContent || '')
      : (a.content || '')

    return {
      id: a.id,
      slug: a.slug,
      title,
      category,
      excerpt,
      content,
      author,
      date,
      rawDate: a.published_at || a.date || a.created_at || '',
      readTime,
      image: a.image || a.og_image || '',
      seo: a.seo || {
        title: enMode ? (a.seo_title_en || `${title} | KENCANA Indonesia`) : (a.seo_title || title),
        description: enMode ? (a.meta_description_en || excerpt) : (a.meta_description || excerpt),
        focus_keyword: enMode ? (a.focus_keyword_en || a.focus_keyword) : a.focus_keyword,
        robots_index: a.robots_index || 'index',
        robots_follow: a.robots_follow || 'follow',
        schema_article_type: a.schema_article_type || 'Article',
        schema_page_type: a.schema_page_type || 'WebPage',
        og_title: enMode ? (a.og_title_en || a.title_en || title) : (a.og_title || title),
        og_description: enMode ? (a.og_description_en || a.meta_description_en || excerpt) : (a.og_description || excerpt),
        og_image: a.og_image || a.image || '',
        twitter_title: enMode ? (a.twitter_title_en || a.title_en || title) : (a.twitter_title || title),
        twitter_description: enMode ? (a.twitter_description_en || a.meta_description_en || excerpt) : (a.twitter_description || excerpt),
        twitter_image: a.twitter_image || a.image || '',
      }
    }
  }

  // Global shared raw state across SSR and client navigation
  const rawArticlesState = useState<any[]>('kencana-raw-articles-state', () => [...(wpArticles as any[])])

  // Fetch dynamically from Laravel public articles API with SSR wait
  const { data: apiData } = await useAsyncData('kencana-public-articles', async () => {
    try {
      const res = await $fetch<{ status: string; data: any[] }>(`${apiBase}/api/v1/public/articles`, {
        timeout: 4000
      })
      if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
        return res.data
      }
    } catch {
      // Backend offline during SSR or dev: fallback safely
    }
    return wpArticles as any[]
  }, {
    default: () => wpArticles as any[]
  })

  // Keep rawArticlesState in sync reactively
  if (apiData.value && apiData.value.length > 0) {
    rawArticlesState.value = [...apiData.value]
  }

  watch(apiData, (newVal) => {
    if (newVal && newVal.length > 0) {
      rawArticlesState.value = [...newVal]
    }
  })

  const localizedArticles = computed<(Article & { seo?: any; rawDate?: string })[]>(() => {
    const list = rawArticlesState.value?.length ? rawArticlesState.value : (wpArticles as any[])
    const enMode = isEn.value
    return list.map(a => mapArticle(a, enMode))
  })

  const getArticleBySlug = (slug: string, enOverride?: boolean) => {
    const list = rawArticlesState.value?.length ? rawArticlesState.value : (wpArticles as any[])
    const aliasKey = SLUG_ALIASES[slug]
    const found = list.find(a => a.slug === slug || (aliasKey && a.slug === aliasKey))
    const enMode = typeof enOverride === 'boolean' ? enOverride : isEn.value
    return found ? mapArticle(found, enMode) : undefined
  }

  return {
    articles: localizedArticles,
    getArticleBySlug
  }
}

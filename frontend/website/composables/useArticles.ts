import { watch } from 'vue'
import type { Article } from '~/types'
import wpArticles from '../server/data/wordpress_articles.json'

export const useArticles = async () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || 'http://127.0.0.1:8080'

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

  const mapArticle = (a: any): Article & { seo?: any; rawDate?: string } => ({
    id: a.id,
    slug: a.slug,
    title: (a.title || '').replace(/KENCANA®|Kencana®/gi, 'KENCANA'),
    category: a.category || 'Berita',
    excerpt: getExcerpt(a).replace(/KENCANA®|Kencana®/gi, 'KENCANA'),
    content: a.content || '',
    author: a.author || 'Redaksi Kencana',
    date: a.date_published || a.date || (a.published_at ? new Date(a.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '20 September 2026'),
    rawDate: a.published_at || a.date || a.created_at || '',
    readTime: a.read_time || a.readTime || '3 menit',
    image: a.image || a.og_image || '',
    seo: a.seo || {
      title: a.seo_title || a.title,
      description: a.meta_description || a.excerpt,
      focus_keyword: a.focus_keyword,
      robots_index: a.robots_index || 'index',
      robots_follow: a.robots_follow || 'follow',
      schema_article_type: a.schema_article_type || 'Article',
      schema_page_type: a.schema_page_type || 'WebPage',
      og_title: a.og_title || a.title,
      og_description: a.og_description || a.excerpt,
      og_image: a.og_image || a.image || '',
      twitter_title: a.twitter_title || a.title,
      twitter_description: a.twitter_description || a.excerpt,
      twitter_image: a.twitter_image || a.image || '',
    }
  })

  // Global shared state across SSR and client navigation
  const fallbackList = (wpArticles as any[]).map(mapArticle)
  const articlesState = useState<(Article & { seo?: any })[]>('kencana-articles-state', () => [...fallbackList])

  // Fetch dynamically from Laravel public articles API with SSR wait
  const { data: apiData } = await useAsyncData('kencana-public-articles', async () => {
    try {
      const res = await $fetch<{ status: string; data: any[] }>(`${apiBase}/api/v1/public/articles`, {
        timeout: 4000
      })
      if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
        return res.data.map(mapArticle)
      }
    } catch {
      // Backend offline during SSR or dev: fallback safely
    }
    return fallbackList
  }, {
    default: () => fallbackList
  })

  // Keep articlesState in sync reactively
  if (apiData.value && apiData.value.length > 0) {
    articlesState.value = [...apiData.value]
  }

  watch(apiData, (newVal) => {
    if (newVal && newVal.length > 0) {
      articlesState.value = [...newVal]
    }
  })

  const getArticleBySlug = (slug: string) => {
    const list = articlesState.value?.length ? articlesState.value : fallbackList
    return list.find(a => a.slug === slug)
  }

  return {
    articles: articlesState,
    getArticleBySlug
  }
}

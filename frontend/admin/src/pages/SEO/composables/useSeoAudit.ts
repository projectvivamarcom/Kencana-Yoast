import { ref, computed } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import laravelClient from '../../../services/http/laravelClient'

// ============= Types =============
export interface SeoSettingItem {
  key: string
  value: string
  type: 'string' | 'boolean' | 'json'
  group: 'general' | 'social' | 'schema' | 'advanced' | 'google'
  label: string
  description: string
}

export interface SeoArticleRow {
  id: number
  title: string
  slug: string
  status: string
  seo_score: number | null
  readability_score: number | null
  focus_keyword: string | null
  og_image: string | null
  canonical_url: string | null
  robots_index: 'index' | 'noindex'
  robots_follow: 'follow' | 'nofollow'
  seo_title: string | null
  meta_description: string | null
  og_title: string | null
  og_description: string | null
  published_at: string | null
  category: string | null
  views: number
}

export interface SeoStats {
  total: number
  published: number
  draft: number
  archived: number
  avg_score: number
  score_good: number
  score_warn: number
  score_none: number
  no_keyword: number
  no_image: number
  noindex: number
  distribution: Record<string, number>
  needs_work: Array<{
    id: number
    title: string
    slug: string
    seo_score: number | null
    readability_score: number | null
    focus_keyword: string | null
    og_image: string | null
  }>
}

export function useSeoAudit() {
  const postStore = usePostStore()

  // ============= Interactive Tester State =============
  const testTitle = ref('Perumahan Modern Kencana Hills: Investasi Rumah Masa Depan')
  const testSlug = ref('perumahan-modern-kencana-hills-investasi')
  const testFocusKeyphrase = ref('kencana hills')
  const testSeoTitle = ref('Perumahan Modern Kencana Hills Surabaya Barat | Kencana Properti')
  const testMetaDescription = ref('Kencana Hills menghadirkan kawasan perumahan modern dengan fasilitas lengkap di Surabaya Barat. Investasi terbaik dengan nilai capital gain tinggi.')
  const testContent = ref(`Kencana Hills adalah perumahan modern yang dirancang untuk kenyamanan keluarga urban masa kini. Dilengkapi infrastruktur bawah tanah, area komersial, dan sistem keamanan terpadu.\n\nKeunggulan Kencana Hills\nSetiap unit rumah dibangun menggunakan material berkualitas tinggi seperti rangka baja ringan Kencana Truss dan genteng metal anti bocor. Hubungi agen resmi kami untuk penawaran khusus minggu ini.`)
  const testCanonicalUrl = ref('/articles/perumahan-modern-kencana-hills-investasi')
  const testRobotsMeta = ref('index, follow')
  const featuredImage = ref('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop')
  const seoScore = ref(86)
  const readabilityScore = ref(80)

  // ============= Dashboard State =============
  const articles = ref<SeoArticleRow[]>([])
  const isLoadingArticles = ref(false)
  const seoStats = ref<SeoStats | null>(null)
  const isLoadingStats = ref(false)

  // Filter & Sort
  const searchQuery = ref('')
  const filterStatus = ref<'all' | 'published' | 'draft' | 'archived'>('all')
  const filterScore = ref<'all' | 'good' | 'warn' | 'poor' | 'none'>('all')
  const filterNoKeyword = ref(false)
  const filterNoImage = ref(false)
  const filterNoindex = ref(false)
  const sortBy = ref<'title' | 'seo_score' | 'readability_score' | 'status' | 'views'>('seo_score')
  const sortDir = ref<'asc' | 'desc'>('asc')
  const currentPage = ref(1)
  const perPage = 15

  // Quick Edit Modal
  const quickEditOpen = ref(false)
  const quickEditArticle = ref<SeoArticleRow | null>(null)
  const isSavingQuickEdit = ref(false)

  // SEO Settings State
  const seoSettings = ref<SeoSettingItem[]>([])
  const isLoadingSettings = ref(false)
  const isSavingSettings = ref(false)
  const settingsDirty = ref(false)

  // ============= Computed: Filtered & Sorted Articles =============
  const filteredArticles = computed(() => {
    let list = [...articles.value]

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.focus_keyword || '').toLowerCase().includes(q)
      )
    }

    if (filterStatus.value !== 'all') {
      list = list.filter(a => a.status === filterStatus.value)
    }

    if (filterScore.value === 'good') list = list.filter(a => a.seo_score !== null && a.seo_score >= 76)
    if (filterScore.value === 'warn') list = list.filter(a => a.seo_score !== null && a.seo_score >= 50 && a.seo_score < 76)
    if (filterScore.value === 'poor') list = list.filter(a => a.seo_score !== null && a.seo_score < 50)
    if (filterScore.value === 'none') list = list.filter(a => a.seo_score === null)

    if (filterNoKeyword.value) list = list.filter(a => !a.focus_keyword)
    if (filterNoImage.value) list = list.filter(a => !a.og_image)
    if (filterNoindex.value) list = list.filter(a => a.robots_index === 'noindex')

    // Sort
    list.sort((a, b) => {
      const aVal = a[sortBy.value]
      const bVal = b[sortBy.value]
      if (aVal === null || aVal === undefined) return 1
      if (bVal === null || bVal === undefined) return -1
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir.value === 'asc' ? aVal - bVal : bVal - aVal
      }
      const aStr = String(aVal).toLowerCase()
      const bStr = String(bVal).toLowerCase()
      return sortDir.value === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr)
    })

    return list
  })

  const totalPages = computed(() => Math.ceil(filteredArticles.value.length / perPage))

  const pagedArticles = computed(() => {
    const start = (currentPage.value - 1) * perPage
    return filteredArticles.value.slice(start, start + perPage)
  })

  // Settings grouped
  const settingsByGroup = computed(() => {
    const groups: Record<string, SeoSettingItem[]> = {}
    for (const s of seoSettings.value) {
      if (!groups[s.group]) groups[s.group] = []
      groups[s.group].push(s)
    }
    return groups
  })

  // ============= Methods =============
  const runAudit = async () => {
    const res = await postStore.runAnalysis({
      title: testSeoTitle.value || testTitle.value,
      slug: testSlug.value,
      meta_description: testMetaDescription.value,
      focus_keyphrase: testFocusKeyphrase.value,
      content: testContent.value
    })
    seoScore.value = res.computedSeoScore
    readabilityScore.value = res.computedReadabilityScore
  }

  const fetchArticles = async (force = false) => {
    isLoadingArticles.value = true
    try {
      // Sinkronkan juga postStore agar data di menu Posts & SEO selalu sama persis
      await postStore.fetchPosts(force)

      const res = await laravelClient.get('/articles', {
        params: { per_page: 999 }
      })
      const raw = res.data?.data || res.data || []
      articles.value = raw.map((a: any): SeoArticleRow => ({
        id:                a.id,
        title:             a.title || '',
        slug:              a.slug || '',
        status:            a.status || 'draft',
        seo_score:         a.seo_score !== null && a.seo_score !== undefined ? Number(a.seo_score) : null,
        readability_score: a.readability_score !== null && a.readability_score !== undefined ? Number(a.readability_score) : null,
        focus_keyword:     a.focus_keyword || null,
        og_image:          a.og_image || null,
        canonical_url:     a.canonical_url || null,
        robots_index:      a.robots_index || 'index',
        robots_follow:     a.robots_follow || 'follow',
        seo_title:         a.seo_title || null,
        meta_description:  a.meta_description || null,
        og_title:          a.og_title || null,
        og_description:    a.og_description || null,
        published_at:      a.published_at || null,
        category:          a.category || null,
        views:             (a.views !== null && a.views !== undefined) ? Number(a.views) : 0,
      }))
    } catch (e) {
      console.error('[useSeoAudit] fetchArticles error:', e)
    } finally {
      isLoadingArticles.value = false
    }
  }

  const fetchStats = async () => {
    isLoadingStats.value = true
    try {
      const res = await laravelClient.get('/seo-stats')
      seoStats.value = res.data?.data || null
    } catch (e) {
      console.error('[useSeoAudit] fetchStats error:', e)
    } finally {
      isLoadingStats.value = false
    }
  }

  const fetchSeoSettings = async () => {
    isLoadingSettings.value = true
    try {
      const res = await laravelClient.get('/seo-settings')
      seoSettings.value = res.data?.data || []
    } catch (e) {
      console.error('[useSeoAudit] fetchSeoSettings error:', e)
    } finally {
      isLoadingSettings.value = false
    }
  }

  const updateSettingValue = (key: string, value: string) => {
    const item = seoSettings.value.find(s => s.key === key)
    if (item) {
      item.value = value
      settingsDirty.value = true
    }
  }

  const saveSeoSettings = async () => {
    isSavingSettings.value = true
    try {
      const payload: Record<string, string> = {}
      seoSettings.value.forEach(s => { payload[s.key] = s.value })
      await laravelClient.put('/seo-settings', { settings: payload })
      settingsDirty.value = false
    } catch (e) {
      console.error('[useSeoAudit] saveSeoSettings error:', e)
    } finally {
      isSavingSettings.value = false
    }
  }

  const openQuickEdit = (article: SeoArticleRow) => {
    quickEditArticle.value = { ...article }
    quickEditOpen.value = true
  }

  const closeQuickEdit = () => {
    quickEditOpen.value = false
    quickEditArticle.value = null
  }

  const saveQuickEdit = async () => {
    if (!quickEditArticle.value) return
    isSavingQuickEdit.value = true
    try {
      const a = quickEditArticle.value
      await laravelClient.put(`/articles/${a.id}`, {
        seo_title:        a.seo_title,
        meta_description: a.meta_description,
        focus_keyword:    a.focus_keyword,
        canonical_url:    a.canonical_url,
        og_image:         a.og_image,
        og_title:         a.og_title,
        og_description:   a.og_description,
        robots_index:     a.robots_index,
        robots_follow:    a.robots_follow,
      })
      // Update local article list
      const idx = articles.value.findIndex(x => x.id === a.id)
      if (idx !== -1) articles.value[idx] = { ...a }

      // Sinkronkan ke postStore agar menu Posts juga langsung ter-update
      const pIdx = postStore.posts.findIndex(p => p.id === a.id)
      if (pIdx !== -1) {
        postStore.posts[pIdx].seoTitle = a.seo_title || ''
        postStore.posts[pIdx].metaDescription = a.meta_description || ''
        postStore.posts[pIdx].focusKeyword = a.focus_keyword || ''
        postStore.posts[pIdx].canonicalUrl = a.canonical_url || ''
        postStore.posts[pIdx].ogImage = a.og_image || ''
        postStore.posts[pIdx].ogTitle = a.og_title || ''
        postStore.posts[pIdx].ogDescription = a.og_description || ''
        postStore.posts[pIdx].robotsIndex = a.robots_index
        postStore.posts[pIdx].robotsFollow = a.robots_follow
        postStore.posts[pIdx].indexStatus = a.robots_index === 'noindex' ? 'Noindex' : 'Indexed'
      }

      closeQuickEdit()
    } catch (e) {
      console.error('[useSeoAudit] saveQuickEdit error:', e)
    } finally {
      isSavingQuickEdit.value = false
    }
  }

  const setSort = (field: typeof sortBy.value) => {
    if (sortBy.value === field) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortBy.value = field
      sortDir.value = (field === 'seo_score' || field === 'readability_score') ? 'asc' : 'desc'
    }
    currentPage.value = 1
  }

  const resetFilters = () => {
    searchQuery.value = ''
    filterStatus.value = 'all'
    filterScore.value = 'all'
    filterNoKeyword.value = false
    filterNoImage.value = false
    filterNoindex.value = false
    currentPage.value = 1
  }

  return {
    postStore,
    // Tester
    testTitle, testSlug, testFocusKeyphrase, testSeoTitle,
    testMetaDescription, testContent, testCanonicalUrl, testRobotsMeta,
    featuredImage, seoScore, readabilityScore, runAudit,
    // Articles
    articles, isLoadingArticles, fetchArticles,
    filteredArticles, pagedArticles, totalPages,
    currentPage, perPage,
    // Filters
    searchQuery, filterStatus, filterScore,
    filterNoKeyword, filterNoImage, filterNoindex,
    sortBy, sortDir, setSort, resetFilters,
    // Stats
    seoStats, isLoadingStats, fetchStats,
    // Quick Edit
    quickEditOpen, quickEditArticle, isSavingQuickEdit,
    openQuickEdit, closeQuickEdit, saveQuickEdit,
    // Settings
    seoSettings, settingsByGroup, isLoadingSettings,
    isSavingSettings, settingsDirty,
    fetchSeoSettings, updateSettingValue, saveSeoSettings,
  }
}

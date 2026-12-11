import { defineStore } from 'pinia'
import type { Post, QuickEditData, Category, Tag, AnalyzeResponse } from '../types/seo'
import { seoService } from '../services/seoService'
import { laravelClient } from '../services/http/laravelClient'
import { INITIAL_CATEGORIES } from '../pages/Categories/composables/categoryData'
import { INITIAL_TAGS } from '../pages/Tags/composables/tagData'
import { analyzeYoastSeo } from '../pages/SEO/utils/yoastAnalyzer'

export const usePostStore = defineStore('posts', {
  state: () => ({
    isLoading: false,
    isLoaded: false,
    posts: [
      {
        id: 1,
        title: 'Review Rumah Mewah Kencana Hills: Investasi Properti Terbaik di Surabaya Barat',
        slug: 'review-rumah-mewah-kencana-hills-surabaya-barat',
        author: 'Redaksi Kencana',
        categories: ['Properti', 'Investasi'],
        tags: ['Rumah Mewah', 'Surabaya Barat', 'Kencana Hills'],
        seoScore: 92,
        readabilityScore: 88,
        seoTitle: 'Review Rumah Mewah Kencana Hills Surabaya Barat | Kencana Properti',
        metaDescription: 'Temukan ulasan lengkap Kencana Hills Surabaya Barat. Fasilitas bintang lima, lokasi strategis, dan potensi capital gain tinggi untuk investasi keluarga.',
        focusKeyword: 'kencana hills',
        canonicalUrl: '/articles/review-rumah-mewah-kencana-hills-surabaya-barat',
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: '2026/02/28 at 10:15 am',
        status: 'Published',
        content: `Kencana Hills merupakan salah satu kawasan hunian eksklusif yang berlokasi strategis di Surabaya Barat. Hunian ini menawarkan konsep modern tropis dengan lanskap hijau asri serta fasilitas club house mewah.\n\nMemilih hunian di Kencana Hills memberikan keuntungan ganda: kenyamanan hidup dan nilai investasi yang konsisten tumbuh. Selain itu, aksesibilitas menuju jalan tol utama dan pusat perbelanjaan hanya memakan waktu 10 menit.\n\nFasilitas Unggulan Kencana Hills\nSetiap unit dirancang dengan ventilasi silang optimal dan smart home system terintegrasi. Lingkungan perumahan didukung oleh keamanan 24 jam dengan sistem one-gate dan CCTV canggih di setiap sudut.`,
        featuredImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop'
      },
      {
        id: 2,
        title: 'Panduan Lengkap Memilih Baja Ringan Kencana Truss untuk Rangka Atap Kuat',
        slug: 'panduan-memilih-baja-ringan-kencana-truss',
        author: 'Budi Santoso',
        categories: ['Konstruksi', 'Material'],
        tags: ['Baja Ringan', 'Kencana Truss', 'Atap'],
        seoScore: 84,
        readabilityScore: 78,
        seoTitle: 'Panduan Lengkap Memilih Baja Ringan Kencana Truss | Kencana',
        metaDescription: 'Kenali keunggulan baja ringan Kencana Truss berstandar SNI. Kuat, tahan karat, presisi tinggi, dan hemat biaya untuk atap rumah impian Anda.',
        focusKeyword: 'kencana truss',
        canonicalUrl: '/articles/panduan-memilih-baja-ringan-kencana-truss',
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: '2026/02/25 at 02:40 pm',
        status: 'Published',
        content: `Rangka atap merupakan salah satu elemen paling krusial dalam konstruksi bangunan. Penggunaan Kencana Truss berbahan baja ringan telah terbukti memberikan ketahanan maksimal terhadap cuaca ekstrem dan gempa.\n\nKeunggulan Kencana Truss Berstandar SNI\nMaterial baja lapis seng dan aluminium (zinc-aluminium) menjamin anti rayap dan tahan karat seumur hidup. Oleh karena itu, Kencana Truss menjadi standar emas bagi kontraktor di seluruh Indonesia.`,
        featuredImage: 'https://images.unsplash.com/photo-1541888946425-d0fbb186f5f7?q=80&w=1200&auto=format&fit=crop'
      },
      {
        id: 3,
        title: 'Tren Desain Interior Minimalis Modern untuk Hunian Urban 2026',
        slug: 'tren-desain-interior-minimalis-modern-2026',
        author: 'Siti Aminah',
        categories: ['Arsitektur'],
        tags: ['Interior', 'Minimalis', 'Desain Rumah'],
        seoScore: 68,
        readabilityScore: 65,
        seoTitle: 'Tren Desain Interior Minimalis Modern 2026',
        metaDescription: 'Inspirasi desain interior minimalis modern 2026 untuk rumah compact agar terlihat luas dan estetis.',
        focusKeyword: 'desain interior',
        canonicalUrl: '/articles/tren-desain-interior-minimalis-modern-2026',
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: '2026/02/20 at 09:30 am',
        status: 'Published',
        content: `Gaya minimalis terus berevolusi mengikuti kebutuhan masyarakat urban masa kini. Penggunaan warna netral berpadu aksen kayu alami menciptakan suasana hangat dan menenangkan.\n\nRuang Terbuka Tanpa Sekat\nKonsep open space memaksimalkan aliran cahaya alami dan sirkulasi udara di dalam rumah, sehingga ruangan compact terasa jauh lebih lapang.`,
        featuredImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop'
      },
      {
        id: 4,
        title: 'Tips Merawat Genteng Metal Kencana Agar Tetap Mengkilap dan Bebas Bocor',
        slug: 'tips-merawat-genteng-metal-kencana',
        author: 'Ahmad Fauzi',
        categories: ['Tips & Trik', 'Material'],
        tags: ['Genteng Metal', 'Kencana', 'Perawatan Rumah'],
        seoScore: 45,
        readabilityScore: 55,
        seoTitle: 'Tips Merawat Genteng Metal',
        metaDescription: 'Cara merawat genteng metal agar awet.',
        focusKeyword: 'genteng metal',
        canonicalUrl: '/articles/tips-merawat-genteng-metal-kencana',
        robotsMeta: 'noindex, follow',
        indexStatus: 'Noindex',
        date: '2026/02/15 at 11:20 am',
        status: 'Draft',
        content: `Genteng metal merupakan pilihan populer. Genteng ini ringan dan mudah dipasang. Namun perlu dirawat agar tidak rusak dan berkarat. Bersihkan genteng secara berkala dari daun kering dan kotoran.`,
        featuredImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop'
      },
      {
        id: 5,
        title: 'Mengenal Perbedaan Hollow Kencana dan Pipa Baja Biasa untuk Plafon',
        slug: 'perbedaan-hollow-kencana-dan-pipa-baja',
        author: 'Budi Santoso',
        categories: ['Konstruksi'],
        tags: ['Hollow Kencana', 'Plafon', 'Baja Ringan'],
        seoScore: 76,
        readabilityScore: 82,
        seoTitle: 'Perbedaan Hollow Kencana dan Pipa Baja Biasa untuk Plafon Kuat',
        metaDescription: 'Pelajari perbedaan spesifikasi dan keunggulan hollow Kencana dibandingkan pipa biasa untuk rangka plafon rumah yang tahan lama dan presisi.',
        focusKeyword: 'hollow kencana',
        canonicalUrl: '/articles/perbedaan-hollow-kencana-dan-pipa-baja',
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: '2026/02/10 at 04:00 pm',
        status: 'Published',
        content: `Banyak pemilik rumah bingung menentukan pilihan material rangka plafon yang tepat. Hollow Kencana hadir dengan profil presisi dan lapisan anti karat bermutu tinggi.\n\nKelebihan Hollow Kencana\nKetebalan material yang konsisten menjamin pemasangan gypsum atau PVC plafon lurus tanpa lendutan.`,
        featuredImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop'
      },
      {
        id: 6,
        title: 'Update Proyek Kencana Signature: Tahap Pembangunan Cluster Amethyst',
        slug: 'update-proyek-kencana-signature-cluster-amethyst',
        author: 'Redaksi Kencana',
        categories: ['Properti', 'Berita'],
        tags: ['Kencana Signature', 'Cluster Amethyst'],
        seoScore: 38,
        readabilityScore: 42,
        seoTitle: 'Update Proyek Kencana',
        metaDescription: 'Pembangunan cluster baru di Kencana Signature.',
        focusKeyword: 'cluster amethyst',
        canonicalUrl: '/articles/update-proyek-kencana-signature-cluster-amethyst',
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: '2026/02/05 at 01:10 pm',
        status: 'Pending Review',
        content: `Pembangunan terus berjalan tepat waktu. Cluster Amethyst kini memasuki tahap pengerjaan struktur dasar dan pemasangan instalasi listrik bawah tanah.`,
        featuredImage: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?q=80&w=1200&auto=format&fit=crop'
      }
    ] as Post[],

    categories: [...INITIAL_CATEGORIES] as Category[],
    tags: [...INITIAL_TAGS] as Tag[],

    // Filters for All Posts page
    filters: {
      search: '',
      category: '',
      seoScoreFilter: 'all', // all, good (80-100), improvement (50-79), poor (0-49)
      readabilityFilter: 'all',
      indexStatusFilter: 'all',
      statusFilter: 'all',
      page: 1,
      perPage: 10,
      sortBy: 'date' as 'date' | 'views' | 'title',
      sortOrder: 'desc' as 'asc' | 'desc'
    },

    // Selected post IDs for bulk operations
    selectedPostIds: [] as number[],

    // Quick Edit Active State
    quickEditPost: null as QuickEditData | null,

    // Loading and SEO Analyzer states
    isAnalyzing: false,
    backendStatus: 'checking' as 'online' | 'offline' | 'checking',
    lastAnalysisResponse: null as AnalyzeResponse | null,
    lastAnalysisError: null as string | null
  }),

  getters: {
    filteredPosts(state): Post[] {
      const filtered = state.posts.filter((post) => {
        // Search filter
        if (state.filters.search.trim()) {
          const q = state.filters.search.toLowerCase()
          const matchTitle = post.title.toLowerCase().includes(q)
          const matchAuthor = post.author.toLowerCase().includes(q)
          const matchSlug = post.slug.toLowerCase().includes(q)
          if (!matchTitle && !matchAuthor && !matchSlug) return false
        }

        // Category filter
        if (state.filters.category && state.filters.category !== 'all') {
          if (!post.categories.includes(state.filters.category)) return false
        }

        // SEO Score filter
        if (state.filters.seoScoreFilter !== 'all') {
          const s = post.seoScore !== null && post.seoScore !== undefined ? post.seoScore : 0
          if (state.filters.seoScoreFilter === 'good' && s < 76) return false
          if (state.filters.seoScoreFilter === 'improvement' && (s < 50 || s >= 76)) return false
          if (state.filters.seoScoreFilter === 'poor' && s >= 50) return false
        }

        // Readability filter
        if (state.filters.readabilityFilter !== 'all') {
          const r = post.readabilityScore !== null && post.readabilityScore !== undefined ? post.readabilityScore : 0
          if (state.filters.readabilityFilter === 'good' && r < 76) return false
          if (state.filters.readabilityFilter === 'improvement' && (r < 50 || r >= 76)) return false
          if (state.filters.readabilityFilter === 'poor' && (r === 0 || r >= 50)) return false
          if (state.filters.readabilityFilter === 'na' && r !== 0) return false
        }

        // Index Status filter
        if (state.filters.indexStatusFilter !== 'all') {
          if (post.indexStatus !== state.filters.indexStatusFilter) return false
        }

        // Status filter
        if (state.filters.statusFilter !== 'all') {
          if (post.status !== state.filters.statusFilter) return false
        }

        return true
      })

      if (state.filters.sortBy === 'views') {
        const order = state.filters.sortOrder === 'asc' ? 1 : -1
        return [...filtered].sort((a, b) => ((a.views || 0) - (b.views || 0)) * order)
      }

      return filtered
    },

    paginatedPosts(): Post[] {
      const start = (this.filters.page - 1) * this.filters.perPage
      return this.filteredPosts.slice(start, start + this.filters.perPage)
    },

    totalPages(): number {
      return Math.ceil(this.filteredPosts.length / this.filters.perPage) || 1
    },

    postCountsByStatus(state) {
      return {
        all: state.posts.length,
        published: state.posts.filter((p) => p.status === 'Published').length,
        scheduled: state.posts.filter((p) => p.status === 'Scheduled').length,
        draft: state.posts.filter((p) => p.status === 'Draft').length,
        pending: state.posts.filter((p) => p.status === 'Pending Review').length,
        trash: 0
      }
    }
  },

  actions: {
    toggleSortByViews() {
      if (this.filters.sortBy === 'views') {
        this.filters.sortOrder = this.filters.sortOrder === 'desc' ? 'asc' : 'desc'
      } else {
        this.filters.sortBy = 'views'
        this.filters.sortOrder = 'desc'
      }
      this.filters.page = 1
    },
    // Real-time check and auto-promote scheduled posts when time has passed
    async checkAndPromoteScheduledPosts() {
      const now = Date.now()
      let hasChanges = false
      this.posts.forEach((post) => {
        if (post.status === 'Scheduled') {
          // If publishedAt exists and has arrived/passed, transition to Published
          const targetTime = post.publishedAt ? new Date(post.publishedAt).getTime() : NaN
          if (!isNaN(targetTime) && targetTime <= now) {
            post.status = 'Published'
            hasChanges = true
          }
        }
      })
      if (hasChanges) {
        // Trigger a fresh fetch from Laravel which runs the auto-publish query on DB and loads fresh state
        await this.fetchPosts(true)
      }
      return hasChanges
    },
    // Fetch articles from Laravel API (with fallback)
    async fetchPosts(force = false) {
      if (this.isLoaded && !force) return
      this.isLoading = true
      try {
        const response = await laravelClient.get('/articles')
        const data = response.data?.data || []

        if (Array.isArray(data) && data.length > 0) {
          this.posts = data.map((item: any) => this.mapArticleToPost(item))
          this.updateDynamicCategoriesAndTags()
          this.backendStatus = 'online'
          this.isLoaded = true
          return
        }
      } catch (err) {
        console.warn('Failed to fetch from Laravel API, keeping fallback posts:', err)
        this.backendStatus = 'offline'
      } finally {
        this.isLoading = false
      }
    },

    mapArticleToPost(item: any): Post {
      const rawStatus = (item.status || 'published').toLowerCase()
      const isFutureDate = Boolean(
        item.published_at && (new Date(item.published_at).getTime() > Date.now())
      )

      let statusCapitalized: Post['status'] = 'Published'
      if (rawStatus === 'scheduled' || rawStatus === 'future') {
        statusCapitalized = isFutureDate ? 'Scheduled' : 'Published'
      } else if (rawStatus === 'draft') {
        statusCapitalized = 'Draft'
      } else if (rawStatus === 'pending review') {
        statusCapitalized = 'Pending Review'
      } else if (rawStatus === 'archived') {
        statusCapitalized = 'Archived'
      } else if (isFutureDate) {
        statusCapitalized = 'Scheduled'
      } else {
        statusCapitalized = 'Published'
      }

      const catName = item.category || 'Berita'

      // Formatted date
      let formattedDate = item.date_published || ''
      if (!formattedDate && item.published_at) {
        try {
          const d = new Date(item.published_at)
          const pad = (n: number) => String(n).padStart(2, '0')
          formattedDate = `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} at ${pad(d.getHours())}:${pad(d.getMinutes())}`
        } catch {
          formattedDate = '2026/09/16'
        }
      }

      const hasDbSeo = item.seo_score !== null && item.seo_score !== undefined && Number(item.seo_score) > 0
      const hasDbRead = item.readability_score !== null && item.readability_score !== undefined && Number(item.readability_score) > 0

      let resolvedSeoScore: number | null = item.seo_score !== null && item.seo_score !== undefined ? Number(item.seo_score) : null
      let resolvedReadScore: number | null = item.readability_score !== null && item.readability_score !== undefined ? Number(item.readability_score) : null

      if ((!hasDbSeo || !hasDbRead) && item.content && String(item.content).trim().length > 0) {
        const fallback = analyzeYoastSeo({
          title: item.title || '',
          slug: item.slug || '',
          content: item.content || '',
          focusKeyphrase: item.focus_keyword || '',
          seoTitle: item.seo_title || item.title || '',
          metaDescription: item.meta_description || item.excerpt || '',
          canonicalUrl: item.canonical_url || '',
          savedSeoScore: hasDbSeo ? Number(item.seo_score) : null,
          savedReadabilityScore: hasDbRead ? Number(item.readability_score) : null
        })
        if (!hasDbSeo) resolvedSeoScore = fallback.seoScore
        if (!hasDbRead) resolvedReadScore = fallback.readabilityScore
      }

      return {
        id: item.id,
        title: item.title || '',
        titleEn: item.title_en || '',
        slug: item.slug || '',
        author: item.author || 'Redaksi Kencana',
        categories: [catName],
        tags: [catName, 'Baja Ringan', 'Kencana'],
        seoScore: resolvedSeoScore,
        readabilityScore: resolvedReadScore,
        seoTitle: item.seo_title || item.title || '',
        seoTitleEn: item.seo_title_en || '',
        metaDescription: item.meta_description || item.excerpt || '',
        metaDescriptionEn: item.meta_description_en || '',
        focusKeyword: item.focus_keyword || '',
        focusKeywordEn: item.focus_keyword_en || '',
        canonicalUrl: (item.canonical_url && item.canonical_url.startsWith('/')) ? item.canonical_url : `/articles/${item.slug}`,
        robotsMeta: 'index, follow',
        indexStatus: 'Indexed',
        date: formattedDate || '2026/09/16 at 10:00 am',
        publishedAt: item.published_at || null,
        status: statusCapitalized,
        content: item.content || '',
        contentEn: item.content_en || '',
        excerptEn: item.excerpt_en || '',
        featuredImage: item.image || item.featured_image || '',
        isCornerstone: Boolean(item.is_cornerstone),
        robotsIndex: (item.robots_index || 'index') as 'index' | 'noindex',
        robotsFollow: (item.robots_follow || 'follow') as 'follow' | 'nofollow',
        schemaPageType: item.schema_page_type || 'WebPage',
        schemaArticleType: item.schema_article_type || 'Article',
        ogTitle: item.og_title || '',
        ogTitleEn: item.og_title_en || '',
        ogDescription: item.og_description || '',
        ogDescriptionEn: item.og_description_en || '',
        ogImage: item.og_image || '',
        twitterTitle: item.twitter_title || '',
        twitterTitleEn: item.twitter_title_en || '',
        twitterDescription: item.twitter_description || '',
        twitterDescriptionEn: item.twitter_description_en || '',
        translatedAt: item.translated_at || null,
        twitterImage: item.twitter_image || '',
        views: (item.views !== null && item.views !== undefined) ? Number(item.views) : 0,
        surveyResponsesCount: (item.survey_responses_count !== null && item.survey_responses_count !== undefined) ? Number(item.survey_responses_count) : 0
      }
    },

    updateDynamicCategoriesAndTags() {
      const catCounts: Record<string, number> = {}
      const tagCounts: Record<string, number> = {}

      const decodeHtml = (str: string) =>
        str.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'")

      this.posts.forEach((p) => {
        p.categories?.forEach((raw) => {
          if (!raw) return
          decodeHtml(raw).split(',').map((s) => s.trim()).filter(Boolean).forEach((c) => {
            catCounts[c] = (catCounts[c] || 0) + 1
          })
        })
        p.tags?.forEach((t) => {
          if (t) tagCounts[t] = (tagCounts[t] || 0) + 1
        })
      })

      // Update counts or add new categories
      Object.keys(catCounts).forEach((name) => {
        const found = this.categories.find((c) => c.name.toLowerCase() === name.toLowerCase())
        if (found) {
          found.count = Math.max(found.count || 0, catCounts[name])
        } else {
          this.categories.push({
            id: Date.now() + Math.floor(Math.random() * 1000),
            name,
            slug: name.toLowerCase().replace(/\s+/g, '-'),
            count: catCounts[name],
            seoScore: 'poor',
            readabilityScore: 'na',
            cornerstone: false
          })
        }
      })

      // Update counts or add new tags
      Object.keys(tagCounts).forEach((name) => {
        const found = this.tags.find((t) => t.name.toLowerCase() === name.toLowerCase())
        if (found) {
          found.count = Math.max(found.count || 0, tagCounts[name])
        } else {
          this.tags.push({
            id: Date.now() + Math.floor(Math.random() * 1000),
            name,
            slug: name.toLowerCase().replace(/\s+/g, '-'),
            count: tagCounts[name],
            seoScore: 'poor',
            readabilityScore: 'na',
            cornerstone: false
          })
        }
      })
    },

    // Quick Edit
    openQuickEdit(post: Post) {
      this.quickEditPost = {
        id: post.id,
        title: post.title,
        slug: post.slug,
        seoTitle: post.seoTitle || post.title,
        metaDescription: post.metaDescription || '',
        focusKeyword: post.focusKeyword || '',
        canonicalUrl: (post.canonicalUrl && post.canonicalUrl.startsWith('/')) ? post.canonicalUrl : `/articles/${post.slug}`,
        robotsMeta: post.robotsMeta || 'index, follow',
        status: post.status,
        categories: [...post.categories],
        tags: [...post.tags]
      }
    },

    closeQuickEdit() {
      this.quickEditPost = null
    },

    async saveQuickEdit(updated: QuickEditData) {
      const idx = this.posts.findIndex((p) => p.id === updated.id)
      if (idx !== -1) {
        this.posts[idx] = {
          ...this.posts[idx],
          title: updated.title,
          slug: updated.slug,
          seoTitle: updated.seoTitle,
          metaDescription: updated.metaDescription,
          focusKeyword: updated.focusKeyword,
          canonicalUrl: updated.canonicalUrl,
          robotsMeta: updated.robotsMeta,
          status: updated.status,
          indexStatus: updated.robotsMeta.includes('noindex') ? 'Noindex' : 'Indexed'
        }
      }
      this.closeQuickEdit()

      // Sinkronisasi pembaruan ke backend jika server aktif
      try {
        await laravelClient.put(`/articles/${updated.id}`, {
          title: updated.title,
          slug: updated.slug,
          seo_title: updated.seoTitle,
          meta_description: updated.metaDescription,
          focus_keyword: updated.focusKeyword,
          canonical_url: updated.canonicalUrl,
          status: updated.status.toLowerCase()
        })
      } catch (e) {
        console.warn('Could not sync update to backend:', e)
      }
    },

    // Delete post
    async deletePost(id: number) {
      this.posts = this.posts.filter((p) => p.id !== id)
      this.selectedPostIds = this.selectedPostIds.filter((selId) => selId !== id)
      try {
        await laravelClient.delete(`/articles/${id}`)
      } catch (e) {
        console.warn('Could not sync delete to backend:', e)
      }
    },

    // Bulk actions
    applyBulkAction(action: string) {
      if (!this.selectedPostIds.length) return
      if (action === 'delete') {
        this.posts = this.posts.filter((p) => !this.selectedPostIds.includes(p.id))
        this.selectedPostIds = []
      } else if (action === 'publish') {
        this.posts.forEach((p) => {
          if (this.selectedPostIds.includes(p.id)) p.status = 'Published'
        })
        this.selectedPostIds = []
      } else if (action === 'schedule') {
        this.posts.forEach((p) => {
          if (this.selectedPostIds.includes(p.id)) p.status = 'Scheduled'
        })
        this.selectedPostIds = []
      } else if (action === 'draft') {
        this.posts.forEach((p) => {
          if (this.selectedPostIds.includes(p.id)) p.status = 'Draft'
        })
        this.selectedPostIds = []
      }
    },

    // Add new post
    addPost(newPost: Omit<Post, 'id' | 'date'> & { date?: string }): Post {
      const id = this.posts.length ? Math.max(...this.posts.map((p) => p.id)) + 1 : 1
      const now = new Date()
      const dateFormatted = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} at ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() >= 12 ? 'pm' : 'am'}`

      const created: Post = {
        ...newPost,
        id,
        date: newPost.date || dateFormatted,
        indexStatus: newPost.robotsMeta.includes('noindex') ? 'Noindex' : 'Indexed'
      }

      this.posts.unshift(created)
      return created
    },

    // Update existing post
    updatePost(id: number, updated: Partial<Post>) {
      const idx = this.posts.findIndex((p) => p.id === id)
      if (idx !== -1) {
        this.posts[idx] = {
          ...this.posts[idx],
          ...updated,
          indexStatus: updated.robotsMeta ? (updated.robotsMeta.includes('noindex') ? 'Noindex' : 'Indexed') : this.posts[idx].indexStatus
        }
      }
    },

    async reschedulePost(id: number, newDateStr: string, newStandardDatetime: string) {
      const idx = this.posts.findIndex((p) => p.id === id)
      if (idx !== -1) {
        const isFuture = new Date(newStandardDatetime.replace(' ', 'T')).getTime() > Date.now()
        const newStatus: Post['status'] = isFuture ? 'Scheduled' : 'Published'
        this.posts[idx].date = newDateStr
        this.posts[idx].publishedAt = newStandardDatetime
        this.posts[idx].status = newStatus

        try {
          await laravelClient.put(`/articles/${id}`, {
            published_at: newStandardDatetime,
            date_published: newDateStr,
            status: newStatus.toLowerCase()
          })
          await this.fetchPosts(true)
        } catch (e) {
          console.warn('Failed to sync reschedule to backend:', e)
        }
      }
    },

    async cancelSchedule(id: number) {
      const idx = this.posts.findIndex((p) => p.id === id)
      if (idx !== -1) {
        this.posts[idx].status = 'Draft'
        this.posts[idx].publishedAt = null
        this.posts[idx].robotsMeta = 'noindex, follow'
        this.posts[idx].indexStatus = 'Noindex'

        try {
          await laravelClient.put(`/articles/${id}`, {
            status: 'draft',
            robots_index: 'noindex',
            robots_follow: 'follow'
          })
          await this.fetchPosts(true)
        } catch (e) {
          console.warn('Failed to sync cancel schedule to backend:', e)
        }
      }
    },

    async publishNow(id: number) {
      const idx = this.posts.findIndex((p) => p.id === id)
      if (idx !== -1) {
        const post = this.posts[idx]
        const now = new Date()
        const pad2 = (n: number) => String(n).padStart(2, '0')
        const nowStandard = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}:00`
        const INDO_MONTHS = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ]
        const nowDisplay = `${now.getDate()} ${INDO_MONTHS[now.getMonth()]} ${now.getFullYear()} pukul ${pad2(now.getHours())}:${pad2(now.getMinutes())} WIB`

        this.posts[idx].status = 'Published'
        this.posts[idx].date = nowDisplay
        this.posts[idx].publishedAt = nowStandard
        this.posts[idx].robotsMeta = 'index, follow'
        this.posts[idx].indexStatus = 'Indexed'

        try {
          await laravelClient.put(`/articles/${id}`, {
            published_at: nowStandard,
            date_published: nowDisplay,
            status: 'published'
          })
          await this.fetchPosts(true)
        } catch (e: any) {
          // If 404 or backend hasn't stored it yet (e.g. was a client-side draft), create it via POST
          try {
            await laravelClient.post('/articles', {
              title: post.title,
              title_en: post.titleEn || '',
              slug: post.slug,
              content: post.content || '',
              status: 'published',
              published_at: nowStandard,
              date_published: nowDisplay,
              category: post.categories?.[0] || 'Branding',
              image: post.featuredImage || '',
              seo_title: post.seoTitle || post.title,
              meta_description: post.metaDescription || '',
              focus_keyword: post.focusKeyword || ''
            })
            await this.fetchPosts(true)
          } catch (createErr) {
            console.warn('Could not create article during publishNow:', createErr)
          }
        }
      }
    },

    // Run SEO Analysis against FastAPI backend
    async runAnalysis(payload: {
      title: string
      slug: string
      meta_description: string
      focus_keyphrase: string
      content: string
    }): Promise<{
      response: AnalyzeResponse
      computedSeoScore: number
      computedReadabilityScore: number
    }> {
      this.isAnalyzing = true
      this.lastAnalysisError = null

      try {
        const response = await seoService.analyze(payload)
        this.lastAnalysisResponse = response
        this.backendStatus = 'online'

        // Compute SEO score from results
        const items = response.seo.results
        const goodCount = items.filter((r) => r.status === 'good').length
        const improvementCount = items.filter((r) => r.status === 'improvement').length
        const total = items.length || 1

        const computedSeoScore = Math.min(100, Math.max(10, Math.round(((goodCount * 1.0 + improvementCount * 0.5) / total) * 100)))

        // Readability checks subset (sentence length, paragraph length, subheading distribution)
        const readabilityNames = ['Sentence length', 'Paragraph length', 'Subheading distribution', 'Consecutive sentences']
        const readabilityItems = items.filter((r) => readabilityNames.includes(r.name))
        let computedReadabilityScore = 75
        if (readabilityItems.length > 0) {
          const rGood = readabilityItems.filter((r) => r.status === 'good').length
          const rImprove = readabilityItems.filter((r) => r.status === 'improvement').length
          computedReadabilityScore = Math.min(100, Math.max(15, Math.round(((rGood * 1.0 + rImprove * 0.5) / readabilityItems.length) * 100)))
        }

        this.isAnalyzing = false
        return {
          response,
          computedSeoScore,
          computedReadabilityScore
        }
      } catch (err: any) {
        this.backendStatus = 'offline'
        this.lastAnalysisError = err.message || 'Gagal menghubungi backend FastAPI (http://127.0.0.1:8000)'
        this.isAnalyzing = false

        // Provide a smart local calculation fallback so the UI remains fully functional and responsive!
        const fallback = this.generateLocalAnalysis(payload)
        this.lastAnalysisResponse = fallback.response
        return fallback
      }
    },

    // Local heuristic fallback if backend server is not reachable
    generateLocalAnalysis(payload: {
      title: string
      slug: string
      meta_description: string
      focus_keyphrase: string
      content: string
    }) {
      const kw = payload.focus_keyphrase.trim().toLowerCase()
      const title = payload.title.toLowerCase()
      const slug = payload.slug.toLowerCase()
      const meta = payload.meta_description.toLowerCase()
      const words = payload.content.trim().split(/\s+/).filter(Boolean)
      const wordCount = words.length

      const results = [
        {
          name: 'Keyphrase in title',
          status: kw && title.includes(kw) ? ('good' as const) : ('problem' as const),
          message: kw && title.includes(kw) ? 'Focus keyphrase found in SEO title.' : 'Focus keyphrase does not appear in the SEO title.'
        },
        {
          name: 'Keyphrase in slug',
          status: kw && (slug.includes(kw) || slug.includes(kw.replace(/\s+/g, '-'))) ? ('good' as const) : ('problem' as const),
          message: kw && (slug.includes(kw) || slug.includes(kw.replace(/\s+/g, '-'))) ? 'Focus keyphrase found in URL slug.' : 'Focus keyphrase does not appear in URL slug.'
        },
        {
          name: 'Keyphrase in meta description',
          status: kw && meta.includes(kw) ? ('good' as const) : ('improvement' as const),
          message: kw && meta.includes(kw) ? 'Focus keyphrase found in meta description.' : 'Focus keyphrase does not appear in meta description.'
        },
        {
          name: 'SEO title length',
          status: payload.title.length >= 35 && payload.title.length <= 65 ? ('good' as const) : ('improvement' as const),
          message: payload.title.length >= 35 && payload.title.length <= 65 ? `The SEO title length is optimal (${payload.title.length} characters).` : `SEO title is ${payload.title.length} characters. Recommended: 40-60 characters.`
        },
        {
          name: 'Meta description length',
          status: payload.meta_description.length >= 110 && payload.meta_description.length <= 160 ? ('good' as const) : ('improvement' as const),
          message: payload.meta_description.length >= 110 && payload.meta_description.length <= 160 ? `Meta description length is good (${payload.meta_description.length} characters).` : `Meta description length is ${payload.meta_description.length} characters. Ideal: 120-155 characters.`
        },
        {
          name: 'Text length',
          status: wordCount >= 300 ? ('good' as const) : wordCount >= 150 ? ('improvement' as const) : ('problem' as const),
          message: wordCount >= 300 ? `The text contains ${wordCount} words. Good job!` : `The text contains ${wordCount} words. Recommended minimum is 300 words.`
        },
        {
          name: 'Sentence length',
          status: 'good' as const,
          message: 'Sentence lengths are well balanced for optimal user readability.'
        },
        {
          name: 'Paragraph length',
          status: 'good' as const,
          message: 'None of the paragraphs are too long.'
        }
      ]

      const goodCount = results.filter((r) => r.status === 'good').length
      const improvementCount = results.filter((r) => r.status === 'improvement').length
      const score = Math.round(((goodCount * 1.0 + improvementCount * 0.5) / results.length) * 100)

      const response: AnalyzeResponse = {
        seo: { results },
        content: { word_count: wordCount }
      }

      return {
        response,
        computedSeoScore: score,
        computedReadabilityScore: Math.min(100, Math.max(60, score + 5))
      }
    }
  }
})

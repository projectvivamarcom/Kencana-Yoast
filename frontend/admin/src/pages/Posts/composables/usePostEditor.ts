import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../../../stores/postStore'
import { laravelClient } from '../../../services/http/laravelClient'
import { generateSlug } from '../../../utils/slug'
import type { Post } from '../types/post.types'
import { analyzeYoastSeo } from '../../SEO/utils/yoastAnalyzer'

export function usePostEditor(initialPostId?: number) {
  const router = useRouter()
  const postStore = usePostStore()

  // Form Fields
  const title = ref('')
  const slug = ref('')
  const content = ref('')
  const focusKeyphrase = ref('')
  const seoTitle = ref('')
  const metaDescription = ref('')
  const canonicalUrl = ref('')
  const robotsMeta = ref<Post['robotsMeta']>('index, follow')
  const status = ref<Post['status']>('Draft')
  const visibility = ref<'Public' | 'Private' | 'Password protected'>('Public')
  const formatCurrentPublishDate = () => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const indoMonths = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ]
    return `${now.getDate()} ${indoMonths[now.getMonth()]} ${now.getFullYear()} pukul ${pad(now.getHours())}:${pad(now.getMinutes())} WIB`
  }

  const publishDate = ref(formatCurrentPublishDate())

  const formatToStandardDatetime = (dateStr: string): string => {
    if (!dateStr) return ''
    const indoMonths: Record<string, string> = {
      'januari': '01', 'februari': '02', 'maret': '03', 'april': '04',
      'mei': '05', 'juni': '06', 'juli': '07', 'agustus': '08',
      'september': '09', 'oktober': '10', 'november': '11', 'desember': '12',
      'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04',
      'agu': '08', 'agt': '08', 'sep': '09', 'okt': '10', 'nov': '11', 'des': '12'
    }
    const m = dateStr.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})(?:.*?(\d{1,2})[:.](\d{2}))?/)
    if (m) {
      const d = m[1].padStart(2, '0')
      const mon = indoMonths[m[2].toLowerCase()] || '01'
      const y = m[3]
      const hh = (m[4] || '00').padStart(2, '0')
      const mm = (m[5] || '00').padStart(2, '0')
      return `${y}-${mon}-${d} ${hh}:${mm}:00`
    }
    const d = new Date(dateStr)
    if (!isNaN(d.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:00`
    }
    return dateStr
  }
  const selectedCategories = ref<string[]>([])
  const selectedTags = ref<string[]>([])
  const featuredImage = ref('')

  // English (Bilingual) Fields
  const activeLocaleTab = ref<'id' | 'en'>('id')
  const isTranslating = ref(false)
  const titleEn = ref('')
  const contentEn = ref('')
  const excerptEn = ref('')
  const focusKeyphraseEn = ref('')
  const seoTitleEn = ref('')
  const metaDescriptionEn = ref('')
  const ogTitleEn = ref('')
  const ogDescriptionEn = ref('')
  const twitterTitleEn = ref('')
  const twitterDescriptionEn = ref('')
  const translatedAt = ref<string | null>(null)

  // Yoast SEO Specific Fields
  const isCornerstone = ref(false)
  const robotsIndex = ref<'index' | 'noindex'>('index')
  const robotsFollow = ref<'follow' | 'nofollow'>('follow')
  const schemaPageType = ref('WebPage')
  const schemaArticleType = ref('Article')
  const ogTitle = ref('')
  const ogDescription = ref('')
  const ogImage = ref('')
  const twitterTitle = ref('')
  const twitterDescription = ref('')
  const twitterImage = ref('')

  // Scores from Database & Live Editor
  const seoScore = ref<number | null>(null)
  const readabilityScore = ref<number | null>(null)
  // Skor asli dari database, dipakai agar skor tersimpan (mis. 100) tidak
  // tiba-tiba turun menjadi merah hanya karena kalkulasi live yang berbeda.
  const dbSeoScore = ref<number | null>(null)
  const dbReadabilityScore = ref<number | null>(null)
  const scoresDirty = ref(false)
  const postLoaded = ref(!initialPostId)
  const isSaving = ref(false)
  const notification = ref<{ type: 'success' | 'error'; message: string } | null>(null)

  const showNotification = (type: 'success' | 'error', message: string, durationMs = 3000) => {
    notification.value = { type, message }
    if (durationMs > 0) {
      setTimeout(() => {
        if (notification.value?.message === message) {
          notification.value = null
        }
      }, durationMs)
    }
  }

  // Auto-generate slug and SEO Title from Title for new posts ONLY
  watch(title, (newTitle) => {
    if (!initialPostId) {
      if (!slug.value || slug.value === 'sample-post' || slug.value.startsWith('sample')) {
        slug.value = generateSlug(newTitle)
      }
      if (!seoTitle.value) {
        seoTitle.value = newTitle ? `${newTitle} | Kencana` : ''
      }
      if (!canonicalUrl.value) {
        canonicalUrl.value = `https://kencanaindonesia.co.id/berita/${slug.value || 'sample-post'}`
      }
    }
  })

  watch(slug, (newSlug) => {
    if (!initialPostId && !canonicalUrl.value) {
      canonicalUrl.value = `https://kencanaindonesia.co.id/berita/${newSlug || 'sample-post'}`
    }
  })

  // Otomatisasi Robots Index sesuai Status Artikel (Published -> Index, Draft/Archived -> Noindex)
  watch(status, (newStatus) => {
    if (newStatus === 'Published') {
      robotsIndex.value = 'index'
      robotsFollow.value = 'follow'
    } else if (newStatus === 'Draft' || newStatus === 'Archived') {
      robotsIndex.value = 'noindex'
      robotsFollow.value = 'nofollow'
    }
  })

  // Handle score updates from KencanaModernSeoPanel
  const handleScoresChanged = (scores: { seoScore: number; readabilityScore: number }) => {
    // Abaikan emit panel saat artikel lama belum selesai dimuat supaya tidak menimpa skor DB
    if (initialPostId && !postLoaded.value) return

    if (initialPostId) {
      const baseSeo = dbSeoScore.value
      const baseRead = dbReadabilityScore.value
      // Tandai "diubah user" HANYA jika skor baru benar-benar berbeda dari skor database
      if (
        (baseSeo !== null && baseSeo !== undefined && scores.seoScore !== baseSeo) ||
        (baseRead !== null && baseRead !== undefined && scores.readabilityScore !== baseRead)
      ) {
        scoresDirty.value = true
      }
    } else {
      scoresDirty.value = true
    }

    seoScore.value = scores.seoScore
    readabilityScore.value = scores.readabilityScore
  }

  // Kalkulasi skor fallback saat save — jika panel belum emit (misal artikel baru langsung langsung di-Publish)
  const getEffectiveScores = () => {
    // Untuk artikel lama yang tidak dimodifikasi skornya: pertahankan skor database.
    if (initialPostId && !scoresDirty.value) {
      const savedSeo = (dbSeoScore.value !== null && dbSeoScore.value !== undefined && dbSeoScore.value > 0)
        ? dbSeoScore.value
        : ((seoScore.value !== null && seoScore.value !== undefined && seoScore.value > 0) ? seoScore.value : null)
      const savedRead = (dbReadabilityScore.value !== null && dbReadabilityScore.value !== undefined && dbReadabilityScore.value > 0)
        ? dbReadabilityScore.value
        : ((readabilityScore.value !== null && readabilityScore.value !== undefined && readabilityScore.value > 0) ? readabilityScore.value : null)

      if (savedSeo !== null && savedRead !== null) {
        return { seo: savedSeo, read: savedRead }
      }
    }

    if (seoScore.value !== null && seoScore.value !== undefined && seoScore.value > 0 &&
        readabilityScore.value !== null && readabilityScore.value !== undefined && readabilityScore.value > 0) {
      return { seo: seoScore.value, read: readabilityScore.value }
    }
    // Hitung langsung kalau belum ada
    const result = analyzeYoastSeo({
      title: title.value,
      slug: slug.value,
      content: content.value,
      focusKeyphrase: focusKeyphrase.value,
      seoTitle: seoTitle.value,
      metaDescription: metaDescription.value,
      canonicalUrl: canonicalUrl.value,
      savedSeoScore: null,
      savedReadabilityScore: null,
    })
    return { seo: result.seoScore, read: result.readabilityScore }
  }

  // Load existing post if editing (always fetch direct from Laravel database first)
  const loadPost = async (id: number) => {
    let post: any = null
    try {
      const res = await laravelClient.get(`/articles/${id}`)
      if (res.data?.data) {
        post = postStore.mapArticleToPost(res.data.data)
      }
    } catch (e) {
      console.warn('Direct fetch from Laravel API failed, checking store:', e)
    }

    if (!post) {
      if (postStore.posts.length <= 6 && !postStore.isLoaded) {
        await postStore.fetchPosts()
      }
      post = postStore.posts.find((p) => p.id === id)
    }

    if (!post) {
      showNotification('error', 'Post tidak ditemukan. Mengarahkan kembali...', 1500)
      setTimeout(() => router.push('/posts'), 1500)
      return false
    }

    title.value = post.title
    slug.value = post.slug
    content.value = post.content || ''
    focusKeyphrase.value = post.focusKeyword || ''
    seoTitle.value = post.seoTitle || post.title
    metaDescription.value = post.metaDescription || ''
    canonicalUrl.value = post.canonicalUrl || `https://kencanaindonesia.co.id/berita/${post.slug}`
    robotsMeta.value = post.robotsMeta || 'index, follow'
    status.value = post.status
    publishDate.value = post.date
    selectedCategories.value = [...(post.categories || [])]
    selectedTags.value = [...(post.tags || [])]
    featuredImage.value = post.featuredImage || ''
    isCornerstone.value = Boolean(post.isCornerstone)
    robotsIndex.value = post.robotsIndex || (post.robotsMeta?.includes('noindex') ? 'noindex' : 'index')
    robotsFollow.value = post.robotsFollow || (post.robotsMeta?.includes('nofollow') ? 'nofollow' : 'follow')
    schemaPageType.value = post.schemaPageType || 'WebPage'
    schemaArticleType.value = post.schemaArticleType || 'Article'
    ogTitle.value = post.ogTitle || ''
    ogDescription.value = post.ogDescription || ''
    ogImage.value = post.ogImage || ''
    twitterTitle.value = post.twitterTitle || ''
    twitterDescription.value = post.twitterDescription || ''
    twitterImage.value = post.twitterImage || ''

    // English fields
    titleEn.value = post.titleEn || ''
    contentEn.value = post.contentEn || ''
    excerptEn.value = post.excerptEn || ''
    focusKeyphraseEn.value = post.focusKeywordEn || ''
    seoTitleEn.value = post.seoTitleEn || ''
    metaDescriptionEn.value = post.metaDescriptionEn || ''
    ogTitleEn.value = post.ogTitleEn || ''
    ogDescriptionEn.value = post.ogDescriptionEn || ''
    twitterTitleEn.value = post.twitterTitleEn || ''
    twitterDescriptionEn.value = post.twitterDescriptionEn || ''
    translatedAt.value = post.translatedAt || null

    // Exact database scores
    seoScore.value = post.seoScore !== null && post.seoScore !== undefined ? post.seoScore : null
    readabilityScore.value = post.readabilityScore !== null && post.readabilityScore !== undefined ? post.readabilityScore : null
    dbSeoScore.value = seoScore.value
    dbReadabilityScore.value = readabilityScore.value
    scoresDirty.value = false
    postLoaded.value = true

    return true
  }

  // Publish / Save New Post
  const handlePublishNew = async () => {
    if (!title.value.trim()) {
      showNotification('error', 'Silakan isi judul postingan terlebih dahulu.')
      return
    }

    isSaving.value = true
    const standardPublishDate = formatToStandardDatetime(publishDate.value)
    const isFuture = Boolean(
      standardPublishDate && new Date(standardPublishDate.replace(' ', 'T')).getTime() > Date.now()
    )
    const targetStatus: Post['status'] = isFuture ? 'Scheduled' : 'Published'
    status.value = targetStatus

    // Pastikan skor ada sebelum save (fallback kalkulasi jika panel belum emit)
    const effectiveScores = getEffectiveScores()
    seoScore.value = effectiveScores.seo
    readabilityScore.value = effectiveScores.read

    const postPayload = {
      title: title.value,
      titleEn: titleEn.value,
      slug: slug.value || generateSlug(title.value),
      author: 'Redaksi Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value || title.value,
      seoTitleEn: seoTitleEn.value,
      metaDescription: metaDescription.value,
      metaDescriptionEn: metaDescriptionEn.value,
      focusKeyword: focusKeyphrase.value,
      focusKeywordEn: focusKeyphraseEn.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: (robotsIndex.value === 'noindex' ? 'noindex, follow' : 'index, follow') as Post['robotsMeta'],
      indexStatus: (robotsIndex.value === 'noindex' ? 'Noindex' : 'Indexed') as Post['indexStatus'],
      status: targetStatus,
      date: publishDate.value,
      content: content.value,
      contentEn: contentEn.value,
      excerptEn: excerptEn.value,
      featuredImage: featuredImage.value,
      isCornerstone: isCornerstone.value,
      robotsIndex: robotsIndex.value,
      robotsFollow: robotsFollow.value,
      schemaPageType: schemaPageType.value,
      schemaArticleType: schemaArticleType.value,
      ogTitle: ogTitle.value,
      ogTitleEn: ogTitleEn.value,
      ogDescription: ogDescription.value,
      ogDescriptionEn: ogDescriptionEn.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterTitleEn: twitterTitleEn.value,
      twitterDescription: twitterDescription.value,
      twitterDescriptionEn: twitterDescriptionEn.value,
      twitterImage: twitterImage.value,
      translatedAt: translatedAt.value
    }

    const created = postStore.addPost(postPayload)

    // Sync to Laravel database
    try {
      await laravelClient.post('/articles', {
        title: title.value,
        title_en: titleEn.value,
        slug: slug.value,
        content: content.value,
        content_en: contentEn.value,
        excerpt_en: excerptEn.value,
        focus_keyword: focusKeyphrase.value,
        focus_keyword_en: focusKeyphraseEn.value,
        seo_title: seoTitle.value,
        seo_title_en: seoTitleEn.value,
        meta_description: metaDescription.value,
        meta_description_en: metaDescriptionEn.value,
        canonical_url: canonicalUrl.value,
        status: targetStatus.toLowerCase(),
        published_at: standardPublishDate,
        date_published: publishDate.value,
        category: selectedCategories.value[0] || 'Branding',
        image: featuredImage.value,
        seo_score: seoScore.value,
        readability_score: readabilityScore.value,
        is_cornerstone: isCornerstone.value,
        robots_index: robotsIndex.value,
        robots_follow: robotsFollow.value,
        schema_page_type: schemaPageType.value,
        schema_article_type: schemaArticleType.value,
        og_title: ogTitle.value,
        og_title_en: ogTitleEn.value,
        og_description: ogDescription.value,
        og_description_en: ogDescriptionEn.value,
        og_image: ogImage.value,
        twitter_title: twitterTitle.value,
        twitter_title_en: twitterTitleEn.value,
        twitter_description: twitterDescription.value,
        twitter_description_en: twitterDescriptionEn.value,
        twitter_image: twitterImage.value,
        translated_at: translatedAt.value
      })
      // Immediately refresh post store with fresh server data & updated statuses
      await postStore.fetchPosts(true)
    } catch (e: any) {
      isSaving.value = false
      const errorMsg = e.response?.data?.message || e.message || 'Gagal menyimpan ke server'
      showNotification('error', `Gagal menyimpan ke server: ${errorMsg}`, 5000)
      console.error('Could not sync new article to backend:', e)
      return
    }

    isSaving.value = false
    const actionLabel = targetStatus === 'Scheduled' ? 'dijadwalkan' : 'dipublikasikan'
    showNotification('success', `Post "${created.title}" berhasil ${actionLabel} & tersinkronisasi!`, 1500)

    setTimeout(() => {
      router.push('/posts')
    }, 1200)
  }

  // Save Draft New Post
  const handleSaveDraftNew = async () => {
    isSaving.value = true
    status.value = 'Draft'
    robotsIndex.value = 'noindex'
    robotsFollow.value = 'nofollow'

    // Pastikan skor ada sebelum save (fallback kalkulasi jika panel belum emit)
    const effectiveScores = getEffectiveScores()
    seoScore.value = effectiveScores.seo
    readabilityScore.value = effectiveScores.read

    const postPayload = {
      title: title.value || 'Draft Post Tanpa Judul',
      titleEn: titleEn.value,
      slug: slug.value || 'draft-post',
      author: 'Redaksi Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value,
      seoTitleEn: seoTitleEn.value,
      metaDescription: metaDescription.value,
      metaDescriptionEn: metaDescriptionEn.value,
      focusKeyword: focusKeyphrase.value,
      focusKeywordEn: focusKeyphraseEn.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: 'noindex, nofollow' as const,
      indexStatus: 'Excluded' as const,
      status: 'Draft' as const,
      date: publishDate.value,
      content: content.value,
      contentEn: contentEn.value,
      excerptEn: excerptEn.value,
      featuredImage: featuredImage.value,
      isCornerstone: isCornerstone.value,
      robotsIndex: 'noindex' as const,
      robotsFollow: 'nofollow' as const,
      schemaPageType: schemaPageType.value,
      schemaArticleType: schemaArticleType.value,
      ogTitle: ogTitle.value,
      ogTitleEn: ogTitleEn.value,
      ogDescription: ogDescription.value,
      ogDescriptionEn: ogDescriptionEn.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterTitleEn: twitterTitleEn.value,
      twitterDescription: twitterDescription.value,
      twitterDescriptionEn: twitterDescriptionEn.value,
      twitterImage: twitterImage.value,
      translatedAt: translatedAt.value
    }

    postStore.addPost(postPayload)

    try {
      await laravelClient.post('/articles', {
        title: title.value || 'Draft Post Tanpa Judul',
        title_en: titleEn.value,
        slug: slug.value || 'draft-post',
        content: content.value,
        content_en: contentEn.value,
        excerpt_en: excerptEn.value,
        focus_keyword: focusKeyphrase.value,
        focus_keyword_en: focusKeyphraseEn.value,
        seo_title: seoTitle.value,
        seo_title_en: seoTitleEn.value,
        meta_description: metaDescription.value,
        meta_description_en: metaDescriptionEn.value,
        canonical_url: canonicalUrl.value,
        status: 'draft',
        published_at: formatToStandardDatetime(publishDate.value),
        date_published: publishDate.value,
        category: selectedCategories.value[0] || 'Branding',
        image: featuredImage.value,
        seo_score: seoScore.value,
        readability_score: readabilityScore.value,
        is_cornerstone: isCornerstone.value,
        robots_index: 'noindex',
        robots_follow: 'nofollow',
        schema_page_type: schemaPageType.value,
        schema_article_type: schemaArticleType.value,
        og_title: ogTitle.value,
        og_title_en: ogTitleEn.value,
        og_description: ogDescription.value,
        og_description_en: ogDescriptionEn.value,
        og_image: ogImage.value,
        twitter_title: twitterTitle.value,
        twitter_title_en: twitterTitleEn.value,
        twitter_description: twitterDescription.value,
        twitter_description_en: twitterDescriptionEn.value,
        twitter_image: twitterImage.value,
        translated_at: translatedAt.value
      })
      // Immediately refresh post store with fresh server data & updated statuses
      await postStore.fetchPosts(true)
    } catch (e: any) {
      isSaving.value = false
      const errorMsg = e.response?.data?.message || e.message || 'Gagal menyimpan draf ke server'
      showNotification('error', `Gagal menyimpan draf ke server: ${errorMsg}`, 5000)
      console.error('Could not sync draft to backend:', e)
      return
    }

    isSaving.value = false
    showNotification('success', 'Draft berhasil disimpan.')
  }

  // Update Existing Post
  const handleUpdateExisting = async (id: number) => {
    if (!title.value.trim()) {
      showNotification('error', 'Judul tidak boleh kosong.')
      return
    }

    isSaving.value = true

    // Pastikan skor ada sebelum save (fallback kalkulasi jika panel belum emit)
    const effectiveScores = getEffectiveScores()
    seoScore.value = effectiveScores.seo
    readabilityScore.value = effectiveScores.read

    // 1. Update Pinia Store state
    postStore.updatePost(id, {
      title: title.value,
      titleEn: titleEn.value,
      slug: slug.value,
      content: content.value,
      contentEn: contentEn.value,
      excerptEn: excerptEn.value,
      focusKeyword: focusKeyphrase.value,
      focusKeywordEn: focusKeyphraseEn.value,
      seoTitle: seoTitle.value,
      seoTitleEn: seoTitleEn.value,
      metaDescription: metaDescription.value,
      metaDescriptionEn: metaDescriptionEn.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: (robotsIndex.value === 'noindex' ? 'noindex, follow' : 'index, follow') as Post['robotsMeta'],
      status: status.value,
      date: publishDate.value,
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      featuredImage: featuredImage.value,
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      isCornerstone: isCornerstone.value,
      robotsIndex: robotsIndex.value,
      robotsFollow: robotsFollow.value,
      schemaPageType: schemaPageType.value,
      schemaArticleType: schemaArticleType.value,
      ogTitle: ogTitle.value,
      ogTitleEn: ogTitleEn.value,
      ogDescription: ogDescription.value,
      ogDescriptionEn: ogDescriptionEn.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterTitleEn: twitterTitleEn.value,
      twitterDescription: twitterDescription.value,
      twitterDescriptionEn: twitterDescriptionEn.value,
      twitterImage: twitterImage.value,
      translatedAt: translatedAt.value
    })

    // 2. Synchronize to Laravel MySQL database
    try {
      await laravelClient.put(`/articles/${id}`, {
        title: title.value,
        title_en: titleEn.value,
        slug: slug.value,
        content: content.value,
        content_en: contentEn.value,
        excerpt_en: excerptEn.value,
        focus_keyword: focusKeyphrase.value,
        focus_keyword_en: focusKeyphraseEn.value,
        seo_title: seoTitle.value,
        seo_title_en: seoTitleEn.value,
        meta_description: metaDescription.value,
        meta_description_en: metaDescriptionEn.value,
        canonical_url: canonicalUrl.value,
        status: status.value.toLowerCase(),
        published_at: formatToStandardDatetime(publishDate.value),
        date_published: publishDate.value,
        category: selectedCategories.value[0] || 'Branding',
        image: featuredImage.value,
        seo_score: seoScore.value,
        readability_score: readabilityScore.value,
        is_cornerstone: isCornerstone.value,
        robots_index: robotsIndex.value,
        robots_follow: robotsFollow.value,
        schema_page_type: schemaPageType.value,
        schema_article_type: schemaArticleType.value,
        og_title: ogTitle.value,
        og_title_en: ogTitleEn.value,
        og_description: ogDescription.value,
        og_description_en: ogDescriptionEn.value,
        og_image: ogImage.value,
        twitter_title: twitterTitle.value,
        twitter_title_en: twitterTitleEn.value,
        twitter_description: twitterDescription.value,
        twitter_description_en: twitterDescriptionEn.value,
        twitter_image: twitterImage.value,
        translated_at: translatedAt.value
      })
      // Immediately refresh post store with fresh server data & updated statuses
      await postStore.fetchPosts(true)
    } catch (e: any) {
      isSaving.value = false
      const errorMsg = e.response?.data?.message || e.message || 'Gagal memperbarui artikel di server'
      showNotification('error', `Gagal memperbarui artikel di server: ${errorMsg}`, 5000)
      console.error('Could not sync update to backend:', e)
      return
    }

    isSaving.value = false
    showNotification('success', 'Postingan dan Yoast SEO berhasil diperbarui & disinkronkan ke database!', 3000)
  }

  // Translate to English with AI
  const handleTranslateToEnglish = async () => {
    if (!title.value.trim()) {
      showNotification('error', 'Silakan isi judul artikel Bahasa Indonesia terlebih dahulu sebelum generate ke Inggris.')
      return
    }

    isTranslating.value = true
    try {
      const res = await laravelClient.post(
        '/articles/translate-en',
        {
          title: title.value,
          content: content.value,
          excerpt: metaDescription.value,
          focus_keyword: focusKeyphrase.value,
          seo_title: seoTitle.value,
          meta_description: metaDescription.value,
          og_title: ogTitle.value,
          og_description: ogDescription.value,
          twitter_title: twitterTitle.value,
          twitter_description: twitterDescription.value
        },
        { timeout: 120000 }
      )

      if (res.data?.data) {
        const d = res.data.data
        titleEn.value = d.title_en || ''
        contentEn.value = d.content_en || ''
        excerptEn.value = d.excerpt_en || ''
        focusKeyphraseEn.value = d.focus_keyword_en || ''
        seoTitleEn.value = d.seo_title_en || ''
        metaDescriptionEn.value = d.meta_description_en || ''
        ogTitleEn.value = d.og_title_en || ''
        ogDescriptionEn.value = d.og_description_en || ''
        twitterTitleEn.value = d.twitter_title_en || ''
        twitterDescriptionEn.value = d.twitter_description_en || ''
        translatedAt.value = d.translated_at || new Date().toISOString()

        activeLocaleTab.value = 'en'
        showNotification('success', '✨ Berhasil men-generate versi Bahasa Inggris! Anda dapat mereview dan mengeditnya di tab English.')
      }
    } catch (err: any) {
      console.error('Translation error:', err)
      showNotification('error', err?.response?.data?.message || 'Gagal men-generate terjemahan. Silakan coba lagi.')
    } finally {
      isTranslating.value = false
    }
  }

  // Delete Post
  const handleDeletePost = async (id: number) => {
    if (confirm(`Yakin ingin memindahkan postingan "${title.value}" ke tong sampah?`)) {
      await postStore.deletePost(id)
      router.push('/posts')
    }
  }

  return {
    postStore,
    title,
    slug,
    content,
    focusKeyphrase,
    seoTitle,
    metaDescription,
    canonicalUrl,
    robotsMeta,
    status,
    visibility,
    publishDate,
    selectedCategories,
    selectedTags,
    featuredImage,
    // English (Bilingual)
    activeLocaleTab,
    isTranslating,
    titleEn,
    contentEn,
    excerptEn,
    focusKeyphraseEn,
    seoTitleEn,
    metaDescriptionEn,
    ogTitleEn,
    ogDescriptionEn,
    twitterTitleEn,
    twitterDescriptionEn,
    translatedAt,
    handleTranslateToEnglish,
    // Yoast fields
    isCornerstone,
    robotsIndex,
    robotsFollow,
    schemaPageType,
    schemaArticleType,
    ogTitle,
    ogDescription,
    ogImage,
    twitterTitle,
    twitterDescription,
    twitterImage,
    // Scores
    seoScore,
    readabilityScore,
    isSaving,
    notification,
    showNotification,
    handleScoresChanged,
    loadPost,
    handlePublishNew,
    handleSaveDraftNew,
    handleUpdateExisting,
    handleDeletePost
  }
}

import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../../../stores/postStore'
import { laravelClient } from '../../../services/http/laravelClient'
import { generateSlug } from '../../../utils/slug'
import type { Post } from '../types/post.types'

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
  const publishDate = ref(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))
  const selectedCategories = ref<string[]>([])
  const selectedTags = ref<string[]>([])
  const featuredImage = ref('')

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
        canonicalUrl.value = `https://kencanaindonesia.co.id/${slug.value || 'sample-post'}/`
      }
    }
  })

  watch(slug, (newSlug) => {
    if (!initialPostId && !canonicalUrl.value) {
      canonicalUrl.value = `https://kencanaindonesia.co.id/${newSlug || 'sample-post'}/`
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

  // Handle score updates from YoastSeoMetaBox
  const handleScoresChanged = (scores: { seoScore: number; readabilityScore: number }) => {
    seoScore.value = scores.seoScore
    readabilityScore.value = scores.readabilityScore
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
    canonicalUrl.value = post.canonicalUrl || `https://kencanaindonesia.co.id/${post.slug}/`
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

    // Exact database scores
    seoScore.value = post.seoScore !== null && post.seoScore !== undefined ? post.seoScore : null
    readabilityScore.value = post.readabilityScore !== null && post.readabilityScore !== undefined ? post.readabilityScore : null

    return true
  }

  // Publish / Save New Post
  const handlePublishNew = async () => {
    if (!title.value.trim()) {
      showNotification('error', 'Silakan isi judul postingan terlebih dahulu.')
      return
    }

    isSaving.value = true
    status.value = 'Published'

    const postPayload = {
      title: title.value,
      slug: slug.value || generateSlug(title.value),
      author: 'Redaksi Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value || title.value,
      metaDescription: metaDescription.value,
      focusKeyword: focusKeyphrase.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: (robotsIndex.value === 'noindex' ? 'noindex, follow' : 'index, follow') as Post['robotsMeta'],
      indexStatus: (robotsIndex.value === 'noindex' ? 'Noindex' : 'Indexed') as Post['indexStatus'],
      status: 'Published' as const,
      content: content.value,
      featuredImage: featuredImage.value,
      isCornerstone: isCornerstone.value,
      robotsIndex: robotsIndex.value,
      robotsFollow: robotsFollow.value,
      schemaPageType: schemaPageType.value,
      schemaArticleType: schemaArticleType.value,
      ogTitle: ogTitle.value,
      ogDescription: ogDescription.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterDescription: twitterDescription.value,
      twitterImage: twitterImage.value
    }

    const created = postStore.addPost(postPayload)

    // Sync to Laravel database
    try {
      await laravelClient.post('/articles', {
        title: title.value,
        slug: slug.value,
        content: content.value,
        focus_keyword: focusKeyphrase.value,
        seo_title: seoTitle.value,
        meta_description: metaDescription.value,
        canonical_url: canonicalUrl.value,
        status: 'published',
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
        og_description: ogDescription.value,
        og_image: ogImage.value,
        twitter_title: twitterTitle.value,
        twitter_description: twitterDescription.value,
        twitter_image: twitterImage.value
      })
    } catch (e) {
      console.warn('Could not sync new article to backend:', e)
    }

    isSaving.value = false
    showNotification('success', `Post "${created.title}" berhasil dipublikasikan & tersinkronisasi!`, 1200)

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

    const postPayload = {
      title: title.value || 'Draft Post Tanpa Judul',
      slug: slug.value || 'draft-post',
      author: 'Redaksi Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value,
      metaDescription: metaDescription.value,
      focusKeyword: focusKeyphrase.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: 'noindex, nofollow' as const,
      indexStatus: 'Excluded' as const,
      status: 'Draft' as const,
      content: content.value,
      featuredImage: featuredImage.value,
      isCornerstone: isCornerstone.value,
      robotsIndex: 'noindex' as const,
      robotsFollow: 'nofollow' as const,
      schemaPageType: schemaPageType.value,
      schemaArticleType: schemaArticleType.value,
      ogTitle: ogTitle.value,
      ogDescription: ogDescription.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterDescription: twitterDescription.value,
      twitterImage: twitterImage.value
    }

    postStore.addPost(postPayload)

    try {
      await laravelClient.post('/articles', {
        ...postPayload,
        status: 'draft',
        category: selectedCategories.value[0] || 'Branding'
      })
    } catch (e) {
      console.warn('Could not sync draft to backend:', e)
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

    // 1. Update Pinia Store state
    postStore.updatePost(id, {
      title: title.value,
      slug: slug.value,
      content: content.value,
      focusKeyword: focusKeyphrase.value,
      seoTitle: seoTitle.value,
      metaDescription: metaDescription.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: (robotsIndex.value === 'noindex' ? 'noindex, follow' : 'index, follow') as Post['robotsMeta'],
      status: status.value,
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
      ogDescription: ogDescription.value,
      ogImage: ogImage.value,
      twitterTitle: twitterTitle.value,
      twitterDescription: twitterDescription.value,
      twitterImage: twitterImage.value
    })

    // 2. Synchronize to Laravel MySQL database
    try {
      await laravelClient.put(`/articles/${id}`, {
        title: title.value,
        slug: slug.value,
        content: content.value,
        focus_keyword: focusKeyphrase.value,
        seo_title: seoTitle.value,
        meta_description: metaDescription.value,
        canonical_url: canonicalUrl.value,
        status: status.value.toLowerCase(),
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
        og_description: ogDescription.value,
        og_image: ogImage.value,
        twitter_title: twitterTitle.value,
        twitter_description: twitterDescription.value,
        twitter_image: twitterImage.value
      })
    } catch (e) {
      console.warn('Could not sync update to backend:', e)
    }

    isSaving.value = false
    showNotification('success', 'Postingan dan Yoast SEO berhasil diperbarui & disinkronkan ke database!', 3000)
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

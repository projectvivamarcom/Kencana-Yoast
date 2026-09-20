import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '../../../stores/postStore'
import { generateSlug } from '../../../utils/slug'
import { debounce } from '../../../utils/debounce'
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
  const publishDate = ref('')
  const selectedCategories = ref<string[]>(['Properti'])
  const selectedTags = ref<string[]>([])
  const featuredImage = ref('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop')

  // Scores & UI State
  const seoScore = ref(70)
  const readabilityScore = ref(75)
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

  // Auto-generate slug and SEO Title from Title
  watch(title, (newTitle) => {
    if (!initialPostId && (!slug.value || slug.value === 'sample-post' || slug.value.startsWith('sample'))) {
      slug.value = generateSlug(newTitle)
    }
    if (!seoTitle.value) {
      seoTitle.value = newTitle ? `${newTitle} | Kencana` : ''
    }
    canonicalUrl.value = `https://kencana.id/posts/${slug.value || 'sample-post'}`
  })

  watch(slug, (newSlug) => {
    canonicalUrl.value = `https://kencana.id/posts/${newSlug || 'sample-post'}`
  })

  // Analysis Execution
  const executeAnalysis = async () => {
    const payload = {
      title: seoTitle.value || title.value,
      slug: slug.value,
      meta_description: metaDescription.value,
      focus_keyphrase: focusKeyphrase.value,
      content: content.value
    }

    const res = await postStore.runAnalysis(payload)
    seoScore.value = res.computedSeoScore
    readabilityScore.value = res.computedReadabilityScore
  }

  const debouncedAnalysis = debounce(executeAnalysis, 1000)

  watch([content, focusKeyphrase, seoTitle, metaDescription, slug], () => {
    debouncedAnalysis()
  })

  // Load existing post if editing
  const loadPost = (id: number) => {
    const post = postStore.posts.find((p) => p.id === id)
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
    canonicalUrl.value = post.canonicalUrl || `https://kencana.id/posts/${post.slug}`
    robotsMeta.value = post.robotsMeta || 'index, follow'
    status.value = post.status
    publishDate.value = post.date
    selectedCategories.value = [...post.categories]
    selectedTags.value = [...post.tags]
    featuredImage.value = post.featuredImage || ''
    seoScore.value = post.seoScore
    readabilityScore.value = post.readabilityScore

    executeAnalysis()
    return true
  }

  // Publish / Save New Post
  const handlePublishNew = () => {
    if (!title.value.trim()) {
      showNotification('error', 'Silakan isi judul postingan terlebih dahulu.')
      return
    }

    isSaving.value = true
    status.value = 'Published'

    const created = postStore.addPost({
      title: title.value,
      slug: slug.value || 'post-slug',
      author: 'Admin Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value || title.value,
      metaDescription: metaDescription.value,
      focusKeyword: focusKeyphrase.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: robotsMeta.value,
      indexStatus: robotsMeta.value.includes('noindex') ? 'Noindex' : 'Indexed',
      status: 'Published',
      content: content.value,
      featuredImage: featuredImage.value
    })

    isSaving.value = false
    showNotification('success', `Post "${created.title}" berhasil dipublikasikan!`, 1200)

    setTimeout(() => {
      router.push('/posts')
    }, 1200)
  }

  // Save Draft New Post
  const handleSaveDraftNew = () => {
    isSaving.value = true
    status.value = 'Draft'

    postStore.addPost({
      title: title.value || 'Draft Post Tanpa Judul',
      slug: slug.value || 'draft-post',
      author: 'Admin Kencana',
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value,
      seoTitle: seoTitle.value,
      metaDescription: metaDescription.value,
      focusKeyword: focusKeyphrase.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: robotsMeta.value,
      indexStatus: 'Indexed',
      status: 'Draft',
      content: content.value,
      featuredImage: featuredImage.value
    })

    isSaving.value = false
    showNotification('success', 'Draft berhasil disimpan.')
  }

  // Update Existing Post
  const handleUpdateExisting = (id: number) => {
    if (!title.value.trim()) {
      showNotification('error', 'Judul tidak boleh kosong.')
      return
    }

    isSaving.value = true

    postStore.updatePost(id, {
      title: title.value,
      slug: slug.value,
      content: content.value,
      focusKeyword: focusKeyphrase.value,
      seoTitle: seoTitle.value,
      metaDescription: metaDescription.value,
      canonicalUrl: canonicalUrl.value,
      robotsMeta: robotsMeta.value,
      status: status.value,
      categories: [...selectedCategories.value],
      tags: [...selectedTags.value],
      featuredImage: featuredImage.value,
      seoScore: seoScore.value,
      readabilityScore: readabilityScore.value
    })

    isSaving.value = false
    showNotification('success', 'Post berhasil diperbarui.', 3500)
  }

  // Delete Post
  const handleDeletePost = (id: number) => {
    if (confirm(`Yakin ingin memindahkan postingan "${title.value}" ke tong sampah?`)) {
      postStore.deletePost(id)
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
    seoScore,
    readabilityScore,
    isSaving,
    notification,
    showNotification,
    executeAnalysis,
    loadPost,
    handlePublishNew,
    handleSaveDraftNew,
    handleUpdateExisting,
    handleDeletePost
  }
}

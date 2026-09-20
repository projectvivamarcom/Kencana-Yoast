import { ref, computed, onMounted } from 'vue'
import { usePostStore } from '../../../stores/postStore'
import { useAuthStore } from '../../../stores/authStore'
import { dashboardService } from '../services/dashboard.service'

export function useDashboard() {
  const postStore = usePostStore()
  const authStore = useAuthStore()

  const serverStats = ref<any>(null)
  const isLoadingStats = ref(false)

  // Quick Draft state
  const quickDraftTitle = ref('')
  const quickDraftContent = ref('')
  const draftNotice = ref<string | null>(null)

  const saveQuickDraft = () => {
    if (!quickDraftTitle.value.trim()) return

    postStore.addPost({
      title: quickDraftTitle.value,
      slug: quickDraftTitle.value.toLowerCase().replace(/\s+/g, '-'),
      author: authStore.user?.name || 'Admin Kencana',
      categories: ['Properti'],
      tags: [],
      seoScore: 50,
      readabilityScore: 60,
      seoTitle: quickDraftTitle.value,
      metaDescription: '',
      focusKeyword: '',
      canonicalUrl: '',
      robotsMeta: 'index, follow',
      indexStatus: 'Indexed',
      status: 'Draft',
      content: quickDraftContent.value
    })

    quickDraftTitle.value = ''
    quickDraftContent.value = ''
    draftNotice.value = 'Draft berhasil disimpan ke sistem!'
    setTimeout(() => {
      draftNotice.value = null
    }, 3000)
  }

  // SEO Statistics Breakdown
  const seoStats = computed(() => {
    const posts = postStore.posts
    const good = posts.filter((p) => (p.seoScore ?? 0) >= 76).length
    const improvement = posts.filter((p) => (p.seoScore ?? 0) >= 50 && (p.seoScore ?? 0) < 76).length
    const poor = posts.filter((p) => (p.seoScore ?? 0) < 50).length
    const total = posts.length || 1
    const scoredPosts = posts.filter((p) => p.seoScore !== null && p.seoScore !== undefined)

    return {
      good,
      improvement,
      poor,
      goodPercent: Math.round((good / total) * 100),
      improvementPercent: Math.round((improvement / total) * 100),
      poorPercent: Math.round((poor / total) * 100),
      averageScore: scoredPosts.length > 0 
        ? Math.round(scoredPosts.reduce((acc, p) => acc + (p.seoScore || 0), 0) / scoredPosts.length)
        : 0
    }
  })

  // HR Sample Vacancies
  const sampleVacancies = ref([
    { id: 1, title: 'Structural Engineer - Steel Fabrication', dept: 'Engineering', location: 'Surabaya HQ', status: 'Active', applicants: 8 },
    { id: 2, title: 'Digital Marketing & SEO Specialist', dept: 'Marketing', location: 'Jakarta Branch', status: 'Active', applicants: 14 },
    { id: 3, title: 'Plant Supervisor Baja Ringan', dept: 'Production', location: 'Mojokerto Plant', status: 'Active', applicants: 5 },
    { id: 4, title: 'Finance & Accounting Officer', dept: 'Finance', location: 'Surabaya HQ', status: 'Draft', applicants: 0 },
  ])

  // Admin Sample Products
  const sampleProducts = ref([
    { id: 1, name: 'Kencana Truss C75.75', category: 'Rangka Atap', standard: 'SNI 8399:2017', status: 'Tersedia' },
    { id: 2, name: 'Genteng Metal Pasir Kencana', category: 'Penutup Atap', standard: 'SNI Terverifikasi', status: 'Tersedia' },
    { id: 3, name: 'Bondek Plat Cor Kencana', category: 'Flooring Deck', standard: 'SNI 07-2053', status: 'Tersedia' },
    { id: 4, name: 'Hollow Galvalume 40x40', category: 'Plafon & Partisi', standard: 'SNI Terverifikasi', status: 'Tersedia' },
  ])

  onMounted(async () => {
    try {
      isLoadingStats.value = true
      const res = await dashboardService.fetchStats()
      serverStats.value = res
    } catch (e) {
      console.warn('Could not load server stats from Laravel backend (fallback to client state):', e)
    } finally {
      isLoadingStats.value = false
    }
  })

  return {
    postStore,
    authStore,
    serverStats,
    isLoadingStats,
    quickDraftTitle,
    quickDraftContent,
    draftNotice,
    saveQuickDraft,
    seoStats,
    sampleVacancies,
    sampleProducts
  }
}

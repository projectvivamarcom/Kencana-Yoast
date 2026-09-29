import { ref, computed } from 'vue'
import { KENCANA_BRANCHES, type BranchLocation } from '~/data/branchesData'
import type { Branch } from '~/types'

export const useBranches = () => {
  const branches = ref<Branch[]>(
    KENCANA_BRANCHES.map(b => ({
      ...b,
      phone: b.phone || '081-1311-5777', // Hotline WhatsApp Kencana Pusat
      email: 'customercare@kencana.org'
    }))
  )

  const isLoading = ref(false)
  const isLiveFetched = ref(false)

  const regions = [
    'Semua',
    'Jawa',
    'Sumatera',
    'Kalimantan',
    'Sulawesi',
    'Bali',
    'Nusa Tenggara Barat'
  ]

  const selectedRegion = ref<string>('Semua')
  const searchQuery = ref<string>('')
  const selectedBranchId = ref<number | null>(null)

  const filteredBranches = computed(() => {
    return branches.value.filter(branch => {
      // Region filter
      const matchesRegion =
        selectedRegion.value === 'Semua' || branch.region === selectedRegion.value

      // Search query filter (matches name, city, state, address)
      const q = searchQuery.value.trim().toLowerCase()
      const matchesSearch =
        !q ||
        branch.name.toLowerCase().includes(q) ||
        branch.city.toLowerCase().includes(q) ||
        (branch.state && branch.state.toLowerCase().includes(q)) ||
        branch.address.toLowerCase().includes(q)

      return matchesRegion && matchesSearch
    })
  })

  const regionCounts = computed(() => {
    const counts: Record<string, number> = {
      Semua: branches.value.length
    }
    regions.slice(1).forEach(reg => {
      counts[reg] = branches.value.filter(b => b.region === reg).length
    })
    return counts
  })

  const fetchLiveBranches = async () => {
    isLoading.value = true
    try {
      const config = useRuntimeConfig()
      const apiBase = config.public?.apiBase || 'http://127.0.0.1:8080'
      const url = `${apiBase.replace(/\/$/, '')}/api/v1/public/branches`
      const res = await $fetch<{ status: string; total: number; data: any[] }>(url)
      if (res && res.status === 'success' && Array.isArray(res.data) && res.data.length > 0) {
        branches.value = res.data.map(b => ({
          ...b,
          phone: b.phone || '081-1311-5777',
          email: b.email || 'customercare@kencana.org'
        }))
        isLiveFetched.value = true
      }
    } catch (e) {
      // Graceful fallback to static data
      console.warn('Menggunakan data statis cabang Kencana:', e)
    } finally {
      isLoading.value = false
    }
  }

  return {
    branches,
    regions,
    selectedRegion,
    searchQuery,
    selectedBranchId,
    filteredBranches,
    regionCounts,
    isLoading,
    isLiveFetched,
    fetchLiveBranches
  }
}


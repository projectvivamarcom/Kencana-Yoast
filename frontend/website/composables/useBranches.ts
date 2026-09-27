import { ref, computed } from 'vue'
import { KENCANA_BRANCHES, type BranchLocation } from '~/data/branchesData'
import type { Branch } from '~/types'

export const useBranches = () => {
  const branches = ref<Branch[]>(
    KENCANA_BRANCHES.map(b => ({
      ...b,
      phone: b.phone || '081-1311-5777', // Hotline WhatsApp Kencana Pusat
      email: 'customercare@kencanaindonesia.co.id'
    }))
  )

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

  return {
    branches,
    regions,
    selectedRegion,
    searchQuery,
    selectedBranchId,
    filteredBranches,
    regionCounts
  }
}

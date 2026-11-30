<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  MapPin,
  Building2,
  Plus,
  Search,
  RotateCcw,
  Download,
  Filter,
  ExternalLink,
  Phone,
  Copy,
  Check,
  Edit2,
  Trash2,
  Eye,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  Navigation,
  Globe2,
  ShieldCheck,
  CheckCircle2,
  Maximize2,
  Minimize2,
  X
} from 'lucide-vue-next'
import { branchService, type BranchItem, type BranchStats } from '../../services/branchService'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'
import BranchModal from './components/BranchModal.vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Map View Options
const isMapExpanded = ref(false)
const selectedBranchId = ref<number | null>(null)
const markersMap = new Map<number, L.Marker>()
let resizeObserver: ResizeObserver | null = null

// State
const branches = ref<BranchItem[]>([])
const allBranches = ref<BranchItem[]>([]) // For map and export
const stats = ref<BranchStats>({
  total: 0,
  active: 0,
  inactive: 0,
  headquarters: 0,
  provinces_count: 0,
  regions: [],
  types: []
})
const isLoading = ref(false)
const isSaving = ref(false)
const isSyncing = ref(false)

// Filters & Pagination
const searchQuery = ref('')
const selectedRegion = ref('Semua')
const selectedType = ref('Semua')
const selectedStatus = ref<'active' | 'inactive' | 'all'>('all')
const currentPage = ref(1)
const perPage = ref(15)
const totalBranches = ref(0)
const lastPage = ref(1)

// Modal State
const isModalOpen = ref(false)
const isEditing = ref(false)
const selectedBranch = ref<BranchItem | null>(null)

// Delete Confirm Modal
const isDeleteModalOpen = ref(false)
const branchToDelete = ref<BranchItem | null>(null)
const isDeleting = ref(false)

// Toast State
const toast = ref<{ show: boolean; type: 'success' | 'error' | 'info'; message: string }>({
  show: false,
  type: 'success',
  message: ''
})
let toastTimer: any = null

const showToast = (type: 'success' | 'error' | 'info', message: string) => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { show: true, type, message }
  toastTimer = setTimeout(() => {
    toast.value.show = false
  }, 4000)
}

// Copy Feedback
const copiedId = ref<number | null>(null)
const copyCoordinates = (branch: BranchItem) => {
  const text = `${branch.latitude}, ${branch.longitude}`
  navigator.clipboard.writeText(text)
  copiedId.value = branch.id
  showToast('info', `Koordinat ${branch.name} disalin: ${text}`)
  setTimeout(() => {
    if (copiedId.value === branch.id) copiedId.value = null
  }, 2000)
}

// Full Map Overview State
const overviewMapEl = ref<HTMLElement | null>(null)
let overviewMap: L.Map | null = null
let overviewLayer: L.LayerGroup | null = null

const createMapPinIcon = (isSelected: boolean, isPusat: boolean) => {
  const pinColor = isPusat ? '#990000' : isSelected ? '#B3000B' : '#E3000F'
  const width = isSelected ? 34 : 26
  const height = isSelected ? 44 : 34

  const svg = `
    <div style="position:relative; width:${width}px; height:${height}px; display:flex; justify-content:center; align-items:center; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35)); cursor:pointer; transform: translateY(${isSelected ? '-4px' : '0'}); transition: all 0.2s ease;">
      <svg viewBox="0 0 24 32" width="${width}" height="${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.37258 0 0 5.37258 0 12C0 20.25 10.5 31.05 11.25 31.8C11.65 32.2 12.35 32.2 12.75 31.8C13.5 31.05 24 20.25 24 12C24 5.37258 18.6274 0 12 0Z" fill="${pinColor}"/>
        <circle cx="12" cy="12" r="5" fill="#FFFFFF"/>
        ${isPusat ? '<circle cx="12" cy="12" r="2.5" fill="#990000"/>' : ''}
      </svg>
    </div>
  `

  return L.divIcon({
    className: 'kencana-custom-marker',
    html: svg,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -(height - 4)]
  })
}

const buildMapPopup = (branch: BranchItem) => {
  return `
    <div class="p-2 font-sans max-w-[280px]">
      <div class="flex items-center gap-1.5 mb-1.5">
        <span class="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
          branch.is_headquarters
            ? 'bg-red-100 text-red-800 border border-red-200'
            : 'bg-slate-100 text-slate-700 border border-slate-200'
        }">
          ${branch.type}
        </span>
        <span class="text-[10px] font-semibold text-slate-400">• ${branch.region}</span>
      </div>
      <h4 class="text-sm font-bold text-slate-900 leading-snug mb-1">
        ${branch.name}
      </h4>
      <p class="text-xs text-slate-600 mb-2 leading-relaxed">
        ${branch.address}
      </p>
      <div class="space-y-1 mb-3 text-[11px] text-slate-600">
        <div><strong>Kota:</strong> ${branch.city} ${branch.province ? `(${branch.province})` : ''}</div>
        ${branch.phone ? `<div><strong>Telp:</strong> ${branch.phone}</div>` : ''}
        ${branch.operating_hours ? `<div><strong>Jam:</strong> ${branch.operating_hours}</div>` : ''}
      </div>
      <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
        ${
          branch.google_maps_url
            ? `<a href="${branch.google_maps_url}" target="_blank" rel="noopener noreferrer" class="kencana-popup-btn inline-flex items-center justify-center px-3 py-1.5 bg-[#E3000F] hover:bg-[#B3000B] text-white text-[11px] font-bold rounded-lg transition-colors shadow-2xs" style="color: #ffffff !important; text-decoration: none !important;"><span style="color: #ffffff !important;">Buka Maps</span></a>`
            : ''
        }
      </div>
    </div>
  `
}

const initOverviewMap = () => {
  if (!overviewMapEl.value) return

  if (!overviewMap) {
    overviewMap = L.map(overviewMapEl.value, {
      center: [-2.5489, 118.0149], // Indonesia Center
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      minZoom: 3,
      keepBuffer: 8
    }).addTo(overviewMap)

    overviewLayer = L.layerGroup().addTo(overviewMap)

    // Automatically invalidate size whenever container dimensions change
    if (typeof ResizeObserver !== 'undefined' && overviewMapEl.value) {
      if (resizeObserver) resizeObserver.disconnect()
      resizeObserver = new ResizeObserver(() => {
        if (overviewMap) {
          overviewMap.invalidateSize({ pan: false })
        }
      })
      resizeObserver.observe(overviewMapEl.value)
    }
  }

  renderOverviewMarkers()
}

const renderOverviewMarkers = () => {
  if (!overviewMap || !overviewLayer) return
  overviewLayer.clearLayers()
  markersMap.clear()

  const listToRender = allBranches.value.filter((b) => {
    if (selectedRegion.value !== 'Semua' && b.region !== selectedRegion.value) return false
    if (selectedType.value !== 'Semua' && b.type !== selectedType.value) return false
    if (selectedStatus.value === 'active' && !b.is_active) return false
    if (selectedStatus.value === 'inactive' && b.is_active) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q)
      )
    }
    return true
  })

  const latlngs: [number, number][] = []

  listToRender.forEach((branch) => {
    if (!branch.latitude || !branch.longitude) return
    const lat = Number(branch.latitude)
    const lng = Number(branch.longitude)
    if (isNaN(lat) || isNaN(lng)) return

    latlngs.push([lat, lng])

    const marker = L.marker([lat, lng], {
      icon: createMapPinIcon(selectedBranchId.value === branch.id, branch.is_headquarters)
    })

    marker.bindPopup(buildMapPopup(branch))
    marker.on('click', () => {
      selectedBranchId.value = branch.id
    })

    markersMap.set(branch.id, marker)
    overviewLayer!.addLayer(marker)
  })

  if (latlngs.length > 0) {
    try {
      const bounds = L.latLngBounds(latlngs)
      overviewMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
    } catch (e) {
      console.warn('fitBounds error:', e)
    }
  }

  setTimeout(() => {
    overviewMap?.invalidateSize()
  }, 200)
}

// Map resize animation helper
const onMapResizeToggle = () => {
  nextTick(() => {
    if (!overviewMap) return
    overviewMap.invalidateSize({ pan: false })
    requestAnimationFrame(() => {
      overviewMap?.invalidateSize({ pan: false })
      if (selectedBranchId.value) {
        const branch = allBranches.value.find((b) => b.id === selectedBranchId.value)
        if (branch && branch.latitude && branch.longitude) {
          overviewMap?.panTo([Number(branch.latitude), Number(branch.longitude)], { animate: false })
        }
      }
    })
  })
}

// Focus and Fly to branch on map from table row
const focusBranchOnMap = (branch: BranchItem) => {
  if (!branch.latitude || !branch.longitude) {
    showToast('info', `Cabang ${branch.name} belum memiliki titik koordinat GPS.`)
    return
  }
  const lat = Number(branch.latitude)
  const lng = Number(branch.longitude)
  if (isNaN(lat) || isNaN(lng)) return

  selectedBranchId.value = branch.id

  if (overviewMapEl.value) {
    overviewMapEl.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  if (overviewMap) {
    overviewMap.setView([lat, lng], 15)
    overviewMap.invalidateSize({ pan: false })
    const marker = markersMap.get(branch.id)
    if (marker) {
      setTimeout(() => {
        marker.openPopup()
      }, 300)
    }
  }
}

// Filtered branches count for badge
const filteredBranchesCount = computed(() => {
  return allBranches.value.filter((b) => {
    if (selectedRegion.value !== 'Semua' && b.region !== selectedRegion.value) return false
    if (selectedType.value !== 'Semua' && b.type !== selectedType.value) return false
    if (selectedStatus.value === 'active' && !b.is_active) return false
    if (selectedStatus.value === 'inactive' && b.is_active) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q)
      )
    }
    return true
  }).length
})

// Reset Map to Indonesia Full View
const resetMapView = () => {
  if (!overviewMap) return
  overviewMap.setView([-2.5489, 118.0149], 5)
}

// Fetch branches data
const fetchBranches = async () => {
  isLoading.value = true
  try {
    const res = await branchService.getBranches({
      search: searchQuery.value,
      region: selectedRegion.value,
      type: selectedType.value,
      status: selectedStatus.value,
      page: currentPage.value,
      per_page: perPage.value
    })

    branches.value = res.data || []
    totalBranches.value = res.meta?.total || 0
    lastPage.value = res.meta?.last_page || 1
  } catch (error: any) {
    showToast('error', error.response?.data?.message || 'Gagal memuat data cabang.')
  } finally {
    isLoading.value = false
  }
}

// Fetch all branches (for map and export)
const fetchAllBranches = async () => {
  try {
    const res = await branchService.getBranches({ all: true })
    allBranches.value = res.data || []
    if (overviewMap) {
      renderOverviewMarkers()
    }
  } catch (error) {
    console.error('Failed to load all branches for map:', error)
  }
}

// Fetch KPI stats
const fetchStats = async () => {
  try {
    stats.value = await branchService.getStats()
  } catch (error) {
    console.error('Failed to load branch stats:', error)
  }
}

// Watch filters
let searchTimeout: any = null
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchBranches()
    renderOverviewMarkers()
  }, 350)
})

watch([selectedRegion, selectedType, selectedStatus], () => {
  currentPage.value = 1
  fetchBranches()
  renderOverviewMarkers()
})

// Toggle Status
const handleToggleStatus = async (branch: BranchItem) => {
  try {
    const res = await branchService.toggleStatus(branch.id)
    branch.is_active = res.is_active
    showToast('success', `Status ${branch.name} berhasil diperbarui.`)
    fetchStats()
    fetchAllBranches()
  } catch (error: any) {
    showToast('error', error.response?.data?.message || 'Gagal memperbarui status.')
  }
}

// Open Create Modal
const openCreateModal = () => {
  isEditing.value = false
  selectedBranch.value = null
  isModalOpen.value = true
}

// Open Edit Modal
const openEditModal = (branch: BranchItem) => {
  isEditing.value = true
  selectedBranch.value = { ...branch }
  isModalOpen.value = true
}


const route = useRoute()
const router = useRouter()

onMounted(() => {
  if (route.query.action === 'new') {
    openCreateModal()
    router.replace({ query: { ...route.query, action: undefined } })
  }
  window.addEventListener('kencana:open-create-branch', openCreateModal)
})

onUnmounted(() => {
  window.removeEventListener('kencana:open-create-branch', openCreateModal)
})

watch(() => route.query.action, (action: any) => {
  if (action === 'new') {
    openCreateModal()
    router.replace({ query: { ...route.query, action: undefined } })
  }
})

// Handle Save
const handleSaveBranch = async (payload: Partial<BranchItem>) => {
  isSaving.value = true
  try {
    if (isEditing.value && selectedBranch.value?.id) {
      await branchService.updateBranch(selectedBranch.value.id, payload)
      showToast('success', `Data cabang ${payload.name} berhasil diperbarui.`)
    } else {
      await branchService.createBranch(payload)
      showToast('success', `Cabang baru ${payload.name} berhasil ditambahkan.`)
    }
    isModalOpen.value = false
    fetchBranches()
    fetchAllBranches()
    fetchStats()
  } catch (error: any) {
    const errData = error.response?.data
    let msg = errData?.message || 'Gagal menyimpan cabang. Periksa inputan Anda.'
    if (errData?.errors) {
      const firstErr = Object.values(errData.errors)[0]
      if (Array.isArray(firstErr) && firstErr[0]) {
        msg = firstErr[0] as string
      }
    }
    showToast('error', msg)
  } finally {
    isSaving.value = false
  }
}

// Delete Confirmation
const confirmDelete = (branch: BranchItem) => {
  branchToDelete.value = branch
  isDeleteModalOpen.value = true
}

const handleDeleteBranch = async () => {
  if (!branchToDelete.value) return
  isDeleting.value = true
  try {
    await branchService.deleteBranch(branchToDelete.value.id)
    showToast('success', `Cabang ${branchToDelete.value.name} berhasil dihapus.`)
    isDeleteModalOpen.value = false
    branchToDelete.value = null
    fetchBranches()
    fetchAllBranches()
    fetchStats()
  } catch (error: any) {
    showToast('error', error.response?.data?.message || 'Gagal menghapus cabang.')
  } finally {
    isDeleting.value = false
  }
}

// Seed / Sync 65 Default Branches
const handleSyncDefault = async () => {
  if (
    !confirm(
      'Sinkronisasi 65 Titik Cabang Kencana?\nTindakan ini akan mengimpor atau memperbarui seluruh 65 titik cabang resmi Kencana dari database pusat.'
    )
  ) {
    return
  }

  isSyncing.value = true
  try {
    const res = await branchService.seedDefaultBranches()
    showToast('success', res.message || 'Berhasil melakukan sinkronisasi data 65 cabang!')
    fetchBranches()
    fetchAllBranches()
    fetchStats()
  } catch (error: any) {
    showToast('error', error.response?.data?.message || 'Gagal melakukan sinkronisasi cabang.')
  } finally {
    isSyncing.value = false
  }
}

// Helper: Ensure clean mobile WhatsApp number (avoids concatenated landline numbers)
const getCleanWhatsApp = (whatsapp?: string | null, phone?: string | null): string => {
  const clean = (whatsapp || '').replace(/[^0-9]/g, '')
  if (clean && clean.length >= 10 && clean.length <= 15 && (clean.startsWith('08') || clean.startsWith('628'))) {
    return clean
  }
  if (phone) {
    const parts = phone.split(/[,/]/)
    for (const p of parts) {
      const d = p.replace(/[^0-9]/g, '')
      if (d.startsWith('08') || d.startsWith('628')) {
        return d
      }
    }
  }
  return clean.slice(0, 13)
}

// Export CSV
const exportToCsv = () => {
  if (allBranches.value.length === 0) {
    showToast('info', 'Tidak ada data cabang untuk diekspor.')
    return
  }

  const headers = [
    'ID',
    'Kode Cabang',
    'Nama Cabang',
    'Tipe Fasilitas',
    'Wilayah Pulau',
    'Provinsi',
    'Kota/Kabupaten',
    'Alamat Lengkap',
    'Latitude',
    'Longitude',
    'Telepon',
    'WhatsApp',
    'Email',
    'Link Google Maps',
    'Status Aktif'
  ]

  const rows = allBranches.value.map((b) => [
    b.id,
    `"${b.code || ''}"`,
    `"${(b.name || '').replace(/"/g, '""')}"`,
    `"${b.type || ''}"`,
    `"${b.region || ''}"`,
    `"${b.province || ''}"`,
    `"${b.city || ''}"`,
    `"${(b.address || '').replace(/"/g, '""')}"`,
    b.latitude,
    b.longitude,
    `"${b.phone || ''}"`,
    `"${getCleanWhatsApp(b.whatsapp, b.phone)}"`,
    `"${b.email || ''}"`,
    `"${b.google_maps_url || ''}"`,
    b.is_active ? 'Aktif' : 'Nonaktif'
  ])

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `Kencana_Cabang_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  showToast('success', `Berhasil mengekspor ${allBranches.value.length} data cabang ke CSV.`)
}

onMounted(async () => {
  await Promise.all([
    fetchBranches(),
    fetchAllBranches(),
    fetchStats()
  ])
  nextTick(() => {
    initOverviewMap()
  })
})

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (overviewMap) {
    overviewMap.remove()
    overviewMap = null
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Toast Notification -->
    <Teleport to="body">
      <div
        v-if="toast.show"
        class="fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-4 py-3 rounded-lg shadow-xl border text-xs font-semibold animate-in slide-in-from-bottom-5 duration-200"
        :class="{
          'bg-emerald-600 text-white border-emerald-700': toast.type === 'success',
          'bg-rose-600 text-white border-rose-700': toast.type === 'error',
          'bg-slate-900 text-white border-slate-800': toast.type === 'info'
        }"
      >
        <span>{{ toast.message }}</span>
        <button @click="toast.show = false" class="text-white/80 hover:text-white ml-2">
          <X class="w-4 h-4" />
        </button>
      </div>
    </Teleport>

    <!-- Top Page Header -->
    <PageHeader
      title="Jaringan Cabang"
      subtitle="Manajemen persebaran kantor cabang, pabrik, dan titik koordinat GPS se-Indonesia"
      :totalCount="stats.total"
      totalLabel="Titik Jaringan"
    >
      <template #actions>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md bg-[#C8102E] hover:bg-[#A80D26] text-white text-xs font-medium transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Cabang Baru</span>
        </button>
      </template>

      <template #right>
        <button
          @click="handleSyncDefault"
          :disabled="isSyncing"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          title="Sinkronisasi 65 titik cabang resmi Kencana ke database"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': isSyncing }" />
          <span>{{ isSyncing ? 'Menyinkronkan...' : 'Sinkron 65 Cabang' }}</span>
        </button>

        <button
          @click="exportToCsv"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
          title="Unduh seluruh data cabang dalam format CSV"
        >
          <Download class="w-3.5 h-3.5" />
          <span>Ekspor CSV</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Titik Cabang -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
        <div class="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <MapPin class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Titik Jaringan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ stats.total }} <span class="text-xs font-normal text-slate-400">Lokasi</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            {{ stats.regions.length }} Wilayah Pulau
          </div>
        </div>
      </div>

      <!-- Cabang Aktif -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
        <div class="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Cabang Aktif</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">{{ stats.active }} <span class="text-xs font-normal text-slate-400">Aktif</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span v-if="stats.inactive > 0" class="text-amber-600 font-medium">{{ stats.inactive }} nonaktif</span>
            <span v-else>100% Beroperasi</span>
          </div>
        </div>
      </div>

      <!-- Kantor Pusat & Fasilitas Distribusi -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
        <div class="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <Building2 class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Kantor Pusat &amp; Cabang</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {{ stats.headquarters }} <span class="text-xs font-normal text-slate-400">Head Office</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>{{ stats.provinces_count }} Provinsi Terjangkau</span>
          </div>
        </div>
      </div>

      <!-- Sebaran Pulau Utama -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
        <div class="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <Globe2 class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Cakupan Terbesar</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
            {{ stats.regions[0]?.region || 'Jawa' }} ({{ stats.regions[0]?.count || 0 }})
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>{{ stats.regions[1]?.region || 'Sumatera' }}: {{ stats.regions[1]?.count || 0 }} titik</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Mode Switcher Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari cabang, kota, alamat, telp..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        <!-- Status indicator for unified view -->
        <div class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 rounded-lg border border-slate-200/70 dark:border-slate-700">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="font-semibold text-slate-700 dark:text-slate-300">Tampilan Terpadu (Peta &amp; Tabel)</span>
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <!-- Region Dropdown -->
        <select
          v-model="selectedRegion"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="Semua">Semua Wilayah Pulau ({{ stats.total }})</option>
          <option v-for="r in stats.regions" :key="r.region" :value="r.region">
            {{ r.region }} ({{ r.count }})
          </option>
        </select>

        <!-- Type Dropdown -->
        <select
          v-model="selectedType"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="Semua">Semua Tipe Fasilitas</option>
          <option v-for="t in stats.types" :key="t.type" :value="t.type">
            {{ t.type }} ({{ t.count }})
          </option>
        </select>

        <!-- Status Dropdown -->
        <select
          v-model="selectedStatus"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif ({{ stats.active }})</option>
          <option value="inactive">Nonaktif ({{ stats.inactive }})</option>
        </select>

        <!-- Reset Button -->
        <button
          v-if="selectedRegion !== 'Semua' || selectedType !== 'Semua' || selectedStatus !== 'all' || searchQuery"
          @click="selectedRegion = 'Semua'; selectedType = 'Semua'; selectedStatus = 'all'; searchQuery = ''"
          class="text-red-600 hover:text-red-700 font-semibold px-2 py-1 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw class="w-3 h-3" />
          <span>Reset Filter</span>
        </button>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- SECTION 1: INTERACTIVE SEBARAN MAP                       -->
    <!-- ======================================================== -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Map Header & Controls -->
      <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center border border-red-100 dark:bg-red-950/40 dark:border-red-900/60">
            <MapPin class="w-4 h-4" />
          </div>
          <div>
            <div class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Peta Persebaran Jaringan Kencana</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                {{ filteredBranchesCount }} Titik Terpetakan
              </span>
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">
              Visualisasi geografis seluruh kantor cabang, pabrik, dan titik distribusi se-Indonesia
            </div>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <!-- Reset Map View -->
          <button
            @click="resetMapView"
            type="button"
            class="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Kembalikan tampilan peta ke seluruh wilayah Indonesia"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Fokus Indonesia</span>
          </button>

          <!-- Toggle Map Size / Expand -->
          <button
            @click="isMapExpanded = !isMapExpanded; onMapResizeToggle()"
            type="button"
            class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            :class="isMapExpanded ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-950/60' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'"
            :title="isMapExpanded ? 'Kecilkan tinggi peta' : 'Perbesar tinggi peta'"
          >
            <Maximize2 v-if="!isMapExpanded" class="w-3.5 h-3.5" />
            <Minimize2 v-else class="w-3.5 h-3.5" />
            <span>{{ isMapExpanded ? 'Peta Kompak' : 'Perluas Peta' }}</span>
          </button>
        </div>
      </div>

      <!-- Map Element -->
      <div
        ref="overviewMapEl"
        class="w-full bg-slate-100 relative dark:bg-slate-800"
        :style="{ height: isMapExpanded ? '540px' : '380px' }"
      ></div>

      <!-- Map Footer Legend & Guide -->
      <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2 select-none dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1.5 font-medium">
            <span class="w-3 h-3 rounded-full bg-[#E3000F] inline-block shadow-xs"></span>
            <span>Kantor Cabang</span>
          </div>
          <div class="flex items-center gap-1.5 font-medium">
            <span class="w-3 h-3 rounded-full bg-[#990000] inline-block shadow-xs"></span>
            <span>Kantor Pusat KMB</span>
          </div>
        </div>
        <div class="text-[11px] text-slate-500 flex items-center gap-1 dark:text-slate-400">
          <Sparkles class="w-3.5 h-3.5 text-amber-500" />
          <span>Klik tombol <strong>Lihat di Peta</strong> pada baris tabel di bawah untuk menyorot lokasi cabang secara otomatis.</span>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- SECTION 2: DATA TABLE VIEW                               -->
    <!-- ======================================================== -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Table Header Bar -->
      <div class="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850 flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <Layers class="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <h3 class="text-xs font-semibold text-slate-900 dark:text-white">Daftar Rinci Cabang</h3>
          <span class="text-[11px] text-slate-500 font-mono dark:text-slate-400">({{ totalBranches }} Cabang)</span>
        </div>
        <div class="text-xs text-slate-500 dark:text-slate-400">
          Halaman <strong class="text-slate-800 dark:text-slate-100">{{ currentPage }}</strong> dari {{ lastPage }}
        </div>
      </div>
      <!-- Loading indicator -->
      <div v-if="isLoading" class="p-8 text-center text-slate-500 text-xs dark:text-slate-400">
        <div class="inline-block animate-spin text-lg mb-2">🔄</div>
        <div>Memuat data cabang...</div>
      </div>

      <!-- Empty state -->
      <div v-else-if="branches.length === 0" class="p-12 text-center text-slate-500 text-xs space-y-3 dark:text-slate-400">
        <div class="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 dark:bg-slate-800">
          <MapPin class="w-6 h-6" />
        </div>
        <div class="text-sm font-semibold text-slate-800 dark:text-slate-100">Tidak ada cabang ditemukan</div>
        <p class="text-slate-500 max-w-sm mx-auto dark:text-slate-400">
          Coba ubah kata kunci pencarian atau reset filter untuk menampilkan cabang kembali.
        </p>
        <button
          @click="handleSyncDefault"
          class="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold text-xs hover:bg-red-700 cursor-pointer"
        >
          Muat 65 Cabang Kencana Default
        </button>
      </div>

      <!-- Table Content -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold select-none">
              <th class="py-3 px-4 w-12 text-center">No</th>
              <th class="py-3 px-4">Nama &amp; Tipe Cabang</th>
              <th class="py-3 px-4">Wilayah &amp; Kota</th>
              <th class="py-3 px-4">Alamat &amp; Koordinat GPS</th>
              <th class="py-3 px-4">Kontak Layanan</th>
              <th class="py-3 px-4 text-center">Status</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
            <tr
              v-for="(b, idx) in branches"
              :key="b.id"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors"
            >
              <!-- No -->
              <td class="py-3 px-4 text-center font-mono text-slate-400">
                {{ (currentPage - 1) * perPage + idx + 1 }}
              </td>

              <!-- Nama & Tipe -->
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 text-sm leading-snug dark:text-white">
                  {{ b.name }}
                </div>
                <div class="flex items-center gap-1.5 mt-1">
                  <span
                    class="px-2 py-0.5 rounded-full font-semibold text-[10px] uppercase tracking-wider"
                    :class="b.is_headquarters ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900/60' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'"
                  >
                    {{ b.type }}
                  </span>
                  <span v-if="b.code" class="text-[10px] font-mono text-slate-400">({{ b.code }})</span>
                </div>
              </td>

              <!-- Wilayah & Kota -->
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-800 dark:text-slate-100">{{ b.city }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ b.province ? `${b.province} • ` : '' }}{{ b.region }}</div>
              </td>

              <!-- Alamat & Koordinat -->
              <td class="py-3 px-4 max-w-xs">
                <div class="line-clamp-2 text-slate-600 leading-relaxed dark:text-slate-300" :title="b.address">
                  {{ b.address }}
                </div>
                <div class="flex items-center flex-wrap gap-1.5 mt-1.5">
                  <div class="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/60 dark:bg-slate-800 dark:border-slate-700/80 dark:text-slate-400">
                    <span>{{ b.latitude }}, {{ b.longitude }}</span>
                    <button
                      @click="copyCoordinates(b)"
                      class="p-0.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer dark:hover:text-white"
                      title="Salin Koordinat"
                    >
                      <Check v-if="copiedId === b.id" class="w-3 h-3 text-emerald-600" />
                      <Copy v-else class="w-3 h-3" />
                    </button>
                  </div>

                  <!-- Lihat di Peta Button -->
                  <button
                    v-if="b.latitude && b.longitude"
                    type="button"
                    @click="focusBranchOnMap(b)"
                    class="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded-md border border-red-200/60 transition-colors cursor-pointer dark:bg-red-950/40 dark:hover:bg-red-950/60 dark:border-red-900/60"
                    title="Sorot titik ini pada peta di atas"
                  >
                    <MapPin class="w-3 h-3" />
                    <span>Lihat di Peta</span>
                  </button>
                </div>
              </td>

              <!-- Kontak Layanan -->
              <td class="py-3 px-4 whitespace-nowrap">
                <div v-if="b.phone" class="font-medium text-slate-800 flex items-center gap-1 dark:text-slate-100">
                  <Phone class="w-3 h-3 text-slate-400" />
                  <span>{{ b.phone }}</span>
                </div>
                <div v-if="getCleanWhatsApp(b.whatsapp, b.phone)" class="text-[11px] text-emerald-700 font-semibold mt-0.5 dark:text-emerald-300">
                  <a :href="`https://wa.me/${getCleanWhatsApp(b.whatsapp, b.phone).replace(/^0/, '62')}`" target="_blank" class="hover:underline flex items-center gap-1">
                    <span>WA: {{ getCleanWhatsApp(b.whatsapp, b.phone) }}</span>
                  </a>
                </div>
                <div v-if="!b.phone && !getCleanWhatsApp(b.whatsapp, b.phone)" class="text-slate-400 italic text-[11px]">
                  Tidak ada kontak
                </div>
              </td>

              <!-- Status Toggle Switch -->
              <td class="py-3 px-4 text-center">
                <button
                  type="button"
                  @click="handleToggleStatus(b)"
                  class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer"
                  :class="b.is_active ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/60' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'"
                >
                  <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="b.is_active ? 'bg-emerald-600' : 'bg-slate-400'"></span>
                  <span>{{ b.is_active ? 'Aktif' : 'Nonaktif' }}</span>
                </button>
              </td>

              <!-- Aksi -->
              <td class="py-3 px-4 text-right whitespace-nowrap">
                <div class="flex items-center justify-end space-x-1">
                  <!-- Focus Map Button -->
                  <button
                    v-if="b.latitude && b.longitude"
                    type="button"
                    @click="focusBranchOnMap(b)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer dark:hover:bg-red-950/60"
                    title="Fokuskan & Buka Titik di Peta"
                  >
                    <Navigation class="w-4 h-4" />
                  </button>

                  <!-- Google Maps Link -->
                  <a
                    v-if="b.google_maps_url"
                    :href="b.google_maps_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors dark:hover:bg-red-950/60"
                    title="Buka di Google Maps"
                  >
                    <ExternalLink class="w-4 h-4" />
                  </a>

                  <!-- Edit -->
                  <button
                    @click="openEditModal(b)"
                    class="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit Cabang"
                  >
                    <Edit2 class="w-4 h-4" />
                  </button>

                  <!-- Delete -->
                  <button
                    @click="confirmDelete(b)"
                    class="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    title="Hapus Cabang"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs text-slate-500 dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
        <div>
          Menampilkan <span class="font-semibold text-slate-800 dark:text-slate-100">{{ branches.length }}</span> dari <span class="font-semibold text-slate-800 dark:text-slate-100">{{ totalBranches }}</span> cabang
        </div>
        <div class="flex items-center space-x-2">
          <button
            @click="currentPage > 1 && (currentPage--, fetchBranches())"
            :disabled="currentPage === 1"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="font-mono text-slate-700 dark:text-slate-300">Halaman {{ currentPage }} dari {{ lastPage }}</span>
          <button
            @click="currentPage < lastPage && (currentPage++, fetchBranches())"
            :disabled="currentPage >= lastPage"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>


    <!-- Modals -->
    <BranchModal
      :isOpen="isModalOpen"
      :isEditing="isEditing"
      :branchData="selectedBranch"
      :isLoading="isSaving"
      @close="isModalOpen = false"
      @save="handleSaveBranch"
    />

    <ConfirmDeleteModal
      :isOpen="isDeleteModalOpen"
      title="Hapus Kantor Cabang"
      :message="`Apakah Anda yakin ingin menghapus kantor cabang ${branchToDelete?.name || ''}? Tindakan ini akan menghapus cabang dari peta dan website resmi.`"
      :itemName="branchToDelete?.name"
      confirmLabel="Ya, Hapus Cabang"
      cancelLabel="Batal"
      @confirm="handleDeleteBranch"
      @cancel="isDeleteModalOpen = false"
    />
  </div>
</template>

<style scoped>
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 14px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  padding: 2px;
}
:deep(.leaflet-popup-content) {
  margin: 8px 12px;
}
:deep(.leaflet-popup-content a),
:deep(.leaflet-popup-content a:hover),
:deep(.leaflet-popup-content a:visited),
:deep(.leaflet-popup-content a span) {
  color: #ffffff !important;
  text-decoration: none !important;
}
</style>


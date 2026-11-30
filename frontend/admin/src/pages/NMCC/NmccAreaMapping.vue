<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapPin,
  Layers,
  Store,
  Tv,
  Radio,
  Newspaper,
  Search,
  Filter,
  Plus,
  Trash2,
  X,
  ExternalLink,
  RefreshCw,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-vue-next'
import { nmccService, type NmccBranchMapping } from '../../services/nmccService'
import PageHeader from '../../components/common/PageHeader.vue'

const loading = ref(true)
const branches = ref<NmccBranchMapping[]>([])
const summary = ref<any>(null)

const selectedRegion = ref<string>('all')
const selectedStatus = ref<string>('all')
const searchQuery = ref<string>('')
const selectedBranch = ref<NmccBranchMapping | null>(null)

// Coverage area modal
const showCoverageModal = ref(false)
const targetBranch = ref<NmccBranchMapping | null>(null)
const newAreaName = ref('')
const newAreaType = ref('kota')
const savingArea = ref(false)

// Leaflet map instance
const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let markerLayerGroup: L.LayerGroup | null = null

// Filtered branches list
const filteredBranches = computed(() => {
  return branches.value.filter((b) => {
    if (selectedRegion.value !== 'all' && !b.region?.toLowerCase().includes(selectedRegion.value.toLowerCase())) {
      return false
    }
    if (selectedStatus.value !== 'all' && b.gap_status !== selectedStatus.value) {
      return false
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      return b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
    }
    return true
  })
})

function getStatusBadge(status: string) {
  switch (status) {
    case 'strong': return { label: 'Strong (>=5)', class: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
    case 'medium': return { label: 'Medium (2-4)', class: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' }
    case 'low': return { label: 'Low (1)', class: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
    default: return { label: 'No Coverage (0)', class: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' }
  }
}

function initMap() {
  if (!mapContainer.value || mapInstance) return

  // Center of Indonesia archipelago
  mapInstance = L.map(mapContainer.value, {
    center: [-2.5, 118.0],
    zoom: 5,
    minZoom: 4,
    maxZoom: 14,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors | PT Kencana Maju Bersama',
  }).addTo(mapInstance)

  markerLayerGroup = L.layerGroup().addTo(mapInstance)
  renderMarkers()
}

function renderMarkers() {
  if (!mapInstance || !markerLayerGroup) return
  markerLayerGroup.clearLayers()

  filteredBranches.value.forEach((b) => {
    if (!b.lat || !b.lng) return

    // Color marker based on gap_status
    let colorHex = '#E30613' // red for no coverage
    if (b.gap_status === 'strong') colorHex = '#10B981' // green
    else if (b.gap_status === 'medium') colorHex = '#3B82F6' // blue
    else if (b.gap_status === 'low') colorHex = '#F59E0B' // amber

    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="background-color: ${colorHex}; width: 22px; height: 22px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 10px; font-weight: bold;">
          ${b.media_counts.total}
        </div>
      `,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    })

    const marker = L.marker([b.lat, b.lng], { icon: customIcon })

    marker.bindPopup(`
      <div style="font-family: inherit; font-size: 12px; min-width: 200px; padding: 2px;">
        <div style="font-weight: 800; font-size: 14px; margin-bottom: 2px; color: #0f172a;">${b.name}</div>
        <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">${b.city}, ${b.province} (${b.code})</div>
        <div style="background-color: #f8fafc; padding: 6px 8px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 6px;">
          <div style="font-weight: 700; margin-bottom: 4px;">Media Aktif (${b.media_counts.total}):</div>
          <div>OOH: <b>${b.media_counts.ooh}</b> &bull; PNT: <b>${b.media_counts.pnt}</b></div>
          <div>TV: <b>${b.media_counts.tv}</b> &bull; Radio: <b>${b.media_counts.radio}</b> &bull; Portal: <b>${b.media_counts.portal}</b></div>
        </div>
        <div style="font-size: 11px; color: #475569;">PIC: ${b.pic_name || '-'} (${b.pic_phone || '-'})</div>
      </div>
    `)

    marker.on('click', () => {
      selectedBranch.value = b
    })

    markerLayerGroup!.addLayer(marker)
  })
}

function zoomToBranch(b: NmccBranchMapping) {
  selectedBranch.value = b
  if (mapInstance && b.lat && b.lng) {
    mapInstance.setView([b.lat, b.lng], 10, { animate: true })
  }
}

async function loadData() {
  loading.value = true
  try {
    const res = await nmccService.getMapping({
      region: selectedRegion.value,
      status: selectedStatus.value,
    })
    branches.value = res.branches
    summary.value = res.summary
    await nextTick()
    if (!mapInstance) {
      initMap()
    } else {
      renderMarkers()
    }
  } catch (err) {
    console.error('Failed to load area mapping:', err)
  } finally {
    loading.value = false
  }
}

function openCoverageModal(b: NmccBranchMapping) {
  targetBranch.value = b
  newAreaName.value = ''
  newAreaType.value = 'kota'
  showCoverageModal.value = true
}

async function handleAddCoverageArea() {
  if (!targetBranch.value || !newAreaName.value.trim()) return
  savingArea.value = true
  try {
    await nmccService.storeCoverageArea({
      branch_id: targetBranch.value.branch_id,
      area_name: newAreaName.value.trim(),
      area_type: newAreaType.value,
      province: targetBranch.value.province,
      is_primary: false,
    })
    showCoverageModal.value = false
    await loadData()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menambahkan wilayah coverage.')
  } finally {
    savingArea.value = false
  }
}

async function handleDeleteCoverageArea(areaId: number) {
  if (!confirm('Yakin ingin menghapus wilayah coverage ini?')) return
  try {
    await nmccService.deleteCoverageArea(areaId)
    await loadData()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus wilayah coverage.')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">

    <!-- Top Page Header -->
    <PageHeader
      title="Pemetaan Media & Analisis Media Gap Nasional"
      subtitle="Visualisasi distribusi titik media marketing terintegrasi jaringan cabang se-Indonesia"
      :totalCount="branches.length || 65"
      totalLabel="Titik Jaringan Terintegrasi"
    >
      <template #right>
        <button
          @click="loadData"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data pemetaan"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Strong Coverage -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Strong Coverage</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
            {{ summary?.status_breakdown?.strong || 0 }} <span class="text-xs font-normal text-emerald-600 font-semibold">Cabang</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">&ge; 5 Media marketing aktif</div>
        </div>
      </div>

      <!-- Medium Coverage -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Building2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Medium Coverage</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
            {{ summary?.status_breakdown?.medium || 0 }} <span class="text-xs font-normal text-slate-400">Cabang</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">2 - 4 Media marketing aktif</div>
        </div>
      </div>

      <!-- Low Coverage -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Low Coverage</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
            {{ summary?.status_breakdown?.low || 0 }} <span class="text-xs font-normal text-amber-600 font-semibold">Cabang</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Hanya 1 media marketing</div>
        </div>
      </div>

      <!-- No Coverage (Gap Kritis) -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <MapPin class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">No Coverage (Gap)</div>
          <div class="text-2xl font-semibold text-red-600 dark:text-red-400 mt-0.5">
            {{ summary?.status_breakdown?.no_coverage || 0 }} <span class="text-xs font-normal text-red-600 font-semibold">Cabang</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Belum ada media marketing</div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            @input="renderMarkers"
            type="text"
            placeholder="Cari cabang, kota, coverage..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        <div class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 rounded-lg border border-slate-200/70 dark:border-slate-700">
          <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="font-semibold text-slate-700 dark:text-slate-200">Terintegrasi Real-Time dengan Jaringan Cabang ({{ branches.length || 65 }})</span>
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedRegion"
          @change="renderMarkers"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Pulau</option>
          <option value="Jawa">Pulau Jawa</option>
          <option value="Sumatera">Sumatera</option>
          <option value="Kalimantan">Kalimantan</option>
          <option value="Sulawesi">Sulawesi</option>
          <option value="Bali">Bali &amp; Nusa Tenggara</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="renderMarkers"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status Coverage</option>
          <option value="strong">Strong Coverage (&ge; 5)</option>
          <option value="medium">Medium Coverage (2-4)</option>
          <option value="low">Low Coverage (1)</option>
          <option value="no_coverage">No Coverage (0)</option>
        </select>
      </div>
    </div>

    <!-- MAIN MAP & BRANCH LIST CONTAINER -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">

      <!-- PETA INTERAKTIF LEAFLET (2 KOLOM) -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs relative">
        <div ref="mapContainer" class="w-full h-[620px] rounded-lg overflow-hidden z-10 border border-slate-100 dark:border-slate-850"></div>
      </div>

      <!-- DAFTAR CABANG & DETAIL COVERAGE (1 KOLOM) -->
      <div class="space-y-4">

        <!-- Search Bar -->
        <div class="relative">
          <Search class="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            v-model="searchQuery"
            @input="renderMarkers"
            type="text"
            placeholder="Cari nama cabang atau kota..."
            class="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#C8102E]"
          />
        </div>

        <!-- Detail Cabang Terpilih (Jika ada klik di marker atau list) -->
        <div v-if="selectedBranch" class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-300 dark:border-slate-700 shadow-2xs space-y-3">
          <div class="flex items-start justify-between">
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Cabang Terpilih</span>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ selectedBranch.name }}</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ selectedBranch.city }}, {{ selectedBranch.province }} &bull; {{ selectedBranch.code }}</p>
            </div>
            <button @click="selectedBranch = null" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Media Count Badge -->
          <div class="grid grid-cols-3 gap-2 text-center text-xs">
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">OOH</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{{ selectedBranch.media_counts.ooh }}</span>
            </div>
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">PNT</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{{ selectedBranch.media_counts.pnt }}</span>
            </div>
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">Broadcast</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">{{ selectedBranch.media_counts.tv + selectedBranch.media_counts.radio }}</span>
            </div>
          </div>

          <!-- Wilayah Coverage -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Wilayah Coverage:</span>
              <button
                @click="openCoverageModal(selectedBranch)"
                class="text-[11px] font-semibold text-[#C8102E] hover:underline flex items-center cursor-pointer"
              >
                <Plus class="w-3 h-3 mr-0.5" />
                <span>Tambah Wilayah</span>
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="area in selectedBranch.coverage_areas"
                :key="area.id"
                class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              >
                <span>{{ area.area_name }}</span>
                <button @click.stop="handleDeleteCoverageArea(area.id)" class="ml-1 text-slate-400 hover:text-red-500 cursor-pointer">
                  <X class="w-3 h-3" />
                </button>
              </span>
              <span v-if="selectedBranch.coverage_areas.length === 0" class="text-xs text-slate-400 italic">
                Belum ada wilayah cakupan tambahan.
              </span>
            </div>
          </div>

          <div class="text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 dark:text-slate-400">
            <span>PIC: <strong>{{ selectedBranch.pic_name || '-' }}</strong> ({{ selectedBranch.pic_phone || '-' }})</span>
          </div>
        </div>

        <!-- Scrollable List of 60 Branches -->
        <div class="bg-white dark:bg-slate-900 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800 shadow-2xs max-h-[500px] overflow-y-auto space-y-2">
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Daftar Cabang Kencana</span>
            <span class="text-xs font-semibold text-slate-400 tabular-nums">{{ filteredBranches.length }} Cabang</span>
          </div>

          <div
            v-for="b in filteredBranches"
            :key="b.branch_id"
            @click="zoomToBranch(b)"
            class="p-2.5 rounded-lg border transition cursor-pointer flex items-center justify-between"
            :class="selectedBranch?.branch_id === b.branch_id
              ? 'bg-red-50 dark:bg-red-950/40 border-[#C8102E]/50'
              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-slate-100 dark:border-slate-800'"
          >
            <div class="min-w-0 pr-2">
              <p class="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate">{{ b.name }}</p>
              <p class="text-[11px] text-slate-400">{{ b.city }} &bull; {{ b.region }}</p>
            </div>
            <div class="text-right shrink-0">
              <span :class="['px-2 py-0.5 rounded-md text-[10px] font-semibold block', getStatusBadge(b.gap_status).class]">
                {{ b.media_counts.total }} Media
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>

    <!-- MODAL TAMBAH WILAYAH COVERAGE -->
    <div
      v-if="showCoverageModal && targetBranch"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Coverage Area</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ targetBranch.name }}</h3>
          </div>
          <button @click="showCoverageModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleAddCoverageArea" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Kota / Kabupaten / Wilayah</label>
            <input
              v-model="newAreaName"
              type="text"
              required
              placeholder="Contoh: Kab. Sidoarjo, Kota Batu, dll."
              class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#C8102E] text-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tingkat Wilayah</label>
            <select
              v-model="newAreaType"
              class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer text-slate-800 dark:text-slate-100"
            >
              <option value="kota">Kota</option>
              <option value="kabupaten">Kabupaten</option>
              <option value="kecamatan">Kecamatan</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              @click="showCoverageModal = false"
              class="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 cursor-pointer dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="savingArea || !newAreaName.trim()"
              class="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white shadow-2xs transition disabled:opacity-50 cursor-pointer"
            >
              {{ savingArea ? 'Menyimpan...' : 'Tambah Wilayah' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<style>
.custom-map-pin {
  background: transparent;
  border: none;
}
</style>

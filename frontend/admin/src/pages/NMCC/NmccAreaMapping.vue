<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapPin,
  Search,
  Plus,
  X,
  RefreshCw,
  Building2,
  CheckCircle2,
  AlertTriangle,
  MapPinOff,
  Lock
} from 'lucide-vue-next'
import { nmccService, type NmccBranchMapping } from '../../services/nmccService'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'

const authStore = useAuthStore()
const loading = ref(true)
const branches = ref<NmccBranchMapping[]>([])
const summary = ref<any>(null)
const provinces = ref<string[]>([])
const sampleKemendagriCodes = ref<Array<{ code: string; name: string; type: string; province: string }>>([])

const currentYear = new Date().getFullYear()
const selectedRegion = ref<string>('all')
const selectedProvince = ref<string>('all')
const selectedStatus = ref<string>('all')
const selectedMediaLayer = ref<string>('all')
const selectedYear = ref<number | undefined>(undefined)
const selectedMonth = ref<number | undefined>(undefined)
const searchQuery = ref<string>('')
const showMediaDots = ref(true)
const selectedBranch = ref<NmccBranchMapping | null>(null)

// Coverage area modal
const showCoverageModal = ref(false)
const targetBranch = ref<NmccBranchMapping | null>(null)
const newAreaName = ref('')
const newAreaType = ref('kota')
const newKemendagriCode = ref('')
const savingArea = ref(false)
const areaError = ref('')

// Leaflet map instance
const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let markerLayerGroup: L.LayerGroup | null = null
let subMarkerLayerGroup: L.LayerGroup | null = null

const p0Layers = [
  { key: 'all', label: 'Semua Layer P0' },
  { key: 'ooh_billboard', label: 'OOH Billboard' },
  { key: 'ooh_pnt', label: 'OOH PNT' },
  { key: 'ooh_shop_sign', label: 'OOH Shop Sign' },
  { key: 'tv', label: 'TV' },
  { key: 'radio', label: 'Radio' },
  { key: 'portal', label: 'Portal Online' },
]

const filteredBranches = computed(() => {
  return branches.value.filter((b) => {
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      const hitArea = b.coverage_areas?.some(
        (a) => a.area_name?.toLowerCase().includes(q) || a.kemendagri_code?.toLowerCase().includes(q)
      )
      return (
        b.name.toLowerCase().includes(q) ||
        b.city?.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.province?.toLowerCase().includes(q) ||
        Boolean(hitArea)
      )
    }
    return true
  })
})

function getStatusBadge(status: string) {
  switch (status) {
    case 'strong': return { label: 'Strong (>=5)', class: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
    case 'medium': return { label: 'Medium (2-4)', class: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' }
    case 'low': return { label: 'Low (1)', class: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
    case 'not_mapped': return { label: 'Not Mapped', class: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' }
    default: return { label: 'No Coverage (0)', class: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' }
  }
}

function formatRupiah(val: number | undefined) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val || 0))
}

function initMap() {
  if (!mapContainer.value || mapInstance) return

  mapInstance = L.map(mapContainer.value, {
    center: [-2.5, 118.0],
    zoom: 5,
    minZoom: 4,
    maxZoom: 15,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors | PT Kencana Maju Bersama',
  }).addTo(mapInstance)

  markerLayerGroup = L.layerGroup().addTo(mapInstance)
  subMarkerLayerGroup = L.layerGroup().addTo(mapInstance)
  renderMarkers()
}

function renderMarkers() {
  if (!mapInstance || !markerLayerGroup || !subMarkerLayerGroup) return
  markerLayerGroup.clearLayers()
  subMarkerLayerGroup.clearLayers()

  filteredBranches.value.forEach((b) => {
    if (!b.lat || !b.lng) return

    let colorHex = '#E30613' // no_coverage
    if (b.gap_status === 'strong') colorHex = '#10B981'
    else if (b.gap_status === 'medium') colorHex = '#3B82F6'
    else if (b.gap_status === 'low') colorHex = '#F59E0B'
    else if (b.gap_status === 'not_mapped') colorHex = '#64748B'

    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div style="background-color: ${colorHex}; width: 24px; height: 24px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 10px; font-weight: bold;">
          ${b.media_counts.total}
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })

    const marker = L.marker([b.lat, b.lng], { icon: customIcon })

    marker.bindPopup(`
      <div style="font-family: inherit; font-size: 12px; min-width: 220px; padding: 2px;">
        <div style="font-weight: 800; font-size: 13px; margin-bottom: 2px; color: #0f172a;">${b.name}</div>
        <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">${b.city}, ${b.province} (${b.code}) &bull; ${b.gap_label}</div>
        <div style="background-color: #f8fafc; padding: 6px 8px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 6px;">
          <div style="font-weight: 700; margin-bottom: 4px;">Media Aktif P0 (${b.media_counts.total}):</div>
          <div>Billboard: <b>${b.media_counts.ooh_billboard ?? b.media_counts.ooh}</b> &bull; Shop Sign: <b>${b.media_counts.ooh_shop_sign ?? 0}</b></div>
          <div>PNT: <b>${b.media_counts.pnt}</b> &bull; TV: <b>${b.media_counts.tv}</b> &bull; Radio: <b>${b.media_counts.radio}</b> &bull; Portal: <b>${b.media_counts.portal}</b></div>
        </div>
        <div style="font-size: 11px; color: #475569;">PIC: ${b.pic_name || '-'} (${b.pic_phone || '-'})</div>
      </div>
    `)

    marker.on('click', () => {
      selectedBranch.value = b
    })

    markerLayerGroup!.addLayer(marker)

    // Sub-markers for specific physical media dots (Billboard, Shop Sign, PNT)
    if (showMediaDots.value) {
      const renderDotList = (items: any[] | undefined, badgeColor: string, labelPrefix: string) => {
        if (!items?.length) return
        items.forEach((m) => {
          const lat = Number(m.lat ?? m.store_lat)
          const lng = Number(m.lng ?? m.store_lng)
          if (!lat || !lng) return
          const dotIcon = L.divIcon({
            className: 'custom-map-pin',
            html: `<div style="background-color: ${badgeColor}; width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.35);"></div>`,
            iconSize: [10, 10],
            iconAnchor: [5, 5],
          })
          const subMarker = L.marker([lat, lng], { icon: dotIcon })
          subMarker.bindPopup(`
            <div style="font-size: 11px; min-width: 190px;">
              <div style="font-weight: 700; color: #0f172a;">${labelPrefix}: ${m.location_name || m.store_name}</div>
              <div style="color: #64748b; margin-bottom: 4px;">Kode: ${m.ooh_code || m.pnt_code} &bull; Cabang: ${b.name}</div>
              <div>Budget/Biaya: <b>${formatRupiah(m.total_cost)}</b></div>
              <div>Periode: ${m.contract_start || '-'} s/d ${m.contract_end || '-'}</div>
              <div>PIC: ${m.pic_name || '-'}</div>
              <div>Kelengkapan Bukti: <b>${m.evidence_badge || '-'}</b></div>
            </div>
          `)
          subMarkerLayerGroup!.addLayer(subMarker)
        })
      }

      if (selectedMediaLayer.value === 'all' || selectedMediaLayer.value === 'ooh_billboard') {
        renderDotList(b.ooh_markers, '#7C3AED', 'Billboard')
      }
      if (selectedMediaLayer.value === 'all' || selectedMediaLayer.value === 'ooh_shop_sign') {
        renderDotList(b.shop_sign_markers, '#0284C7', 'Shop Sign')
      }
      if (selectedMediaLayer.value === 'all' || selectedMediaLayer.value === 'ooh_pnt') {
        renderDotList(b.pnt_markers, '#EA580C', 'PNT')
      }
    }
  })
}

function zoomToBranch(b: NmccBranchMapping) {
  selectedBranch.value = b
  if (mapInstance && b.lat && b.lng) {
    mapInstance.setView([b.lat, b.lng], 10, { animate: true })
  }
}

async function loadOptions() {
  try {
    const opts = await nmccService.getMasterOptions()
    provinces.value = opts?.provinces || []
    sampleKemendagriCodes.value = Array.isArray(opts?.kemendagri_sample_codes) ? opts.kemendagri_sample_codes : []
  } catch (e) {
    console.error(e)
  }
}

async function loadData() {
  loading.value = true
  try {
    const res = await nmccService.getMapping({
      region: selectedRegion.value !== 'all' ? selectedRegion.value : undefined,
      province: selectedProvince.value !== 'all' ? selectedProvince.value : undefined,
      status: selectedStatus.value !== 'all' ? selectedStatus.value : undefined,
      media_type: selectedMediaLayer.value !== 'all' ? selectedMediaLayer.value : undefined,
      year: selectedYear.value,
      month: selectedMonth.value,
    })
    branches.value = res.branches || []
    summary.value = res.summary || null
    if (selectedBranch.value) {
      selectedBranch.value = branches.value.find((x) => x.branch_id === selectedBranch.value?.branch_id) || null
    }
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
  newKemendagriCode.value = ''
  areaError.value = ''
  showCoverageModal.value = true
}

async function handleAddCoverageArea() {
  if (!targetBranch.value || !newAreaName.value.trim() || !newKemendagriCode.value.trim()) return
  savingArea.value = true
  areaError.value = ''
  try {
    await nmccService.storeCoverageArea({
      branch_id: targetBranch.value.branch_id,
      area_name: newAreaName.value.trim(),
      area_type: newAreaType.value,
      kemendagri_code: newKemendagriCode.value.trim(),
      province: targetBranch.value.province,
      is_primary: false,
    })
    showCoverageModal.value = false
    await loadData()
  } catch (err: any) {
    areaError.value = err?.response?.data?.message || 'Gagal menambahkan wilayah coverage. Pastikan format kode Kemendagri valid (XX / XX.XX / XX.XX.XX).'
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

onMounted(async () => {
  await loadOptions()
  await loadData()
})
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">

    <PageHeader
      title="Pemetaan Media & Analisis Media Gap Nasional"
      subtitle="Visualisasi distribusi titik media P0 berbasis jaringan cabang & kode wilayah resmi Kemendagri (BRD v1.3 Bagian 4.1)"
      :totalCount="branches.length || 66"
      totalLabel="Cabang Terpantau"
    >
      <template #right>
        <div class="flex items-center gap-2">
          <span v-if="!authStore.canNmccWrite" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-medium">
            <Lock class="w-3 h-3" /> Read-Only
          </span>
          <button
            @click="loadData"
            :disabled="loading"
            class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
            <span>Segarkan</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <!-- 5 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Strong (&ge;5)</div>
          <div class="text-xl font-bold text-slate-900 dark:text-white">{{ summary?.status_breakdown?.strong || 0 }}</div>
        </div>
      </div>

      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
          <Building2 class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Medium (2-4)</div>
          <div class="text-xl font-bold text-slate-900 dark:text-white">{{ summary?.status_breakdown?.medium || 0 }}</div>
        </div>
      </div>

      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Low (1)</div>
          <div class="text-xl font-bold text-slate-900 dark:text-white">{{ summary?.status_breakdown?.low || 0 }}</div>
        </div>
      </div>

      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <MapPin class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">No Coverage (0)</div>
          <div class="text-xl font-bold text-red-600 dark:text-red-400">{{ summary?.status_breakdown?.no_coverage || 0 }}</div>
        </div>
      </div>

      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <MapPinOff class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Not Mapped</div>
          <div class="text-xl font-bold text-slate-700 dark:text-slate-300">{{ summary?.status_breakdown?.not_mapped || 0 }}</div>
        </div>
      </div>
    </div>

    <!-- Filter & Layer Toolbar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <!-- Media Layer Toggle Pills (P0 active vs P1 disabled) -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-semibold text-slate-500 uppercase mr-1">Layer Media:</span>
          <button
            v-for="layer in p0Layers"
            :key="layer.key"
            @click="selectedMediaLayer = layer.key; loadData()"
            class="px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer"
            :class="selectedMediaLayer === layer.key ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'"
          >
            {{ layer.label }}
          </button>
          <span class="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800/60 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 cursor-not-allowed" title="Layer PR aktif pada fase P1 setelah modul PR Management rilis">
            PR (Fase P1)
          </span>
          <span class="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800/60 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 cursor-not-allowed" title="Layer Hijacking aktif pada fase P1 setelah modul Hijacking rilis">
            Hijacking (Fase P1)
          </span>
        </div>

        <label class="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" v-model="showMediaDots" @change="renderMarkers" class="rounded border-slate-300 text-[#C8102E]" />
          Tampilkan titik detail OOH/PNT
        </label>
      </div>

      <!-- Geographic & Period Filters -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 text-xs">
        <div class="relative lg:col-span-2">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            @input="renderMarkers"
            type="text"
            placeholder="Cari cabang, kota, kode Kemendagri..."
            class="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 outline-hidden text-xs text-slate-800 dark:text-slate-100"
          />
        </div>

        <select v-model="selectedProvince" @change="loadData" class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <option value="all">Semua Provinsi</option>
          <option v-for="p in provinces" :key="p" :value="p">{{ p }}</option>
        </select>

        <select v-model="selectedRegion" @change="loadData" class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <option value="all">Semua Wilayah/Pulau</option>
          <option value="Jawa">Pulau Jawa</option>
          <option value="Sumatera">Sumatera</option>
          <option value="Kalimantan">Kalimantan</option>
          <option value="Sulawesi">Sulawesi</option>
          <option value="Bali">Bali &amp; Nusa Tenggara</option>
          <option value="Papua">Maluku &amp; Papua</option>
        </select>

        <select v-model="selectedStatus" @change="loadData" class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <option value="all">Semua Status Coverage</option>
          <option value="strong">Strong Coverage (&ge; 5)</option>
          <option value="medium">Medium Coverage (2-4)</option>
          <option value="low">Low Coverage (1)</option>
          <option value="no_coverage">No Coverage (0)</option>
          <option value="not_mapped">Not Mapped</option>
        </select>

        <select v-model="selectedYear" @change="loadData" class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <option :value="undefined">Semua Tahun</option>
          <option :value="currentYear - 1">{{ currentYear - 1 }}</option>
          <option :value="currentYear">{{ currentYear }}</option>
          <option :value="currentYear + 1">{{ currentYear + 1 }}</option>
        </select>
      </div>
    </div>

    <!-- MAIN MAP & BRANCH LIST -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs relative">
        <div ref="mapContainer" class="w-full h-[620px] rounded-lg overflow-hidden z-10 border border-slate-100 dark:border-slate-850"></div>
      </div>

      <div class="space-y-4">
        <!-- Selected Branch Detail -->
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

          <div class="grid grid-cols-3 gap-2 text-center text-xs">
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">Billboard / Shop</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white">{{ selectedBranch.media_counts.ooh_billboard ?? selectedBranch.media_counts.ooh }} / {{ selectedBranch.media_counts.ooh_shop_sign ?? 0 }}</span>
            </div>
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">PNT</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white">{{ selectedBranch.media_counts.pnt }}</span>
            </div>
            <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-400 block font-semibold">TV/Rad/Portal</span>
              <span class="text-sm font-semibold text-slate-900 dark:text-white">{{ selectedBranch.media_counts.tv }}/{{ selectedBranch.media_counts.radio }}/{{ selectedBranch.media_counts.portal }}</span>
            </div>
          </div>

          <!-- Wilayah Coverage dengan Kode Kemendagri & Overlap -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-300">Wilayah Coverage (Kemendagri):</span>
              <button
                v-if="authStore.canNmccWrite"
                @click="openCoverageModal(selectedBranch)"
                class="text-[11px] font-semibold text-[#C8102E] hover:underline flex items-center cursor-pointer"
              >
                <Plus class="w-3 h-3 mr-0.5" />
                <span>Tambah Wilayah</span>
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <div
                v-for="area in selectedBranch.coverage_areas"
                :key="area.id"
                class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
              >
                <span class="font-mono text-[10px] px-1 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">{{ area.kemendagri_code || 'N/A' }}</span>
                <span>{{ area.area_name }}</span>
                <span v-if="(area.overlap_count || 1) > 1" class="px-1 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10px] font-semibold">
                  Overlap {{ area.overlap_count }} Cabang
                </span>
                <button v-if="authStore.canNmccWrite" @click.stop="handleDeleteCoverageArea(area.id)" class="ml-0.5 text-slate-400 hover:text-red-500 cursor-pointer">
                  <X class="w-3 h-3" />
                </button>
              </div>
              <span v-if="!selectedBranch.coverage_areas?.length" class="text-xs text-slate-400 italic">
                Belum ada wilayah cakupan terdaftar.
              </span>
            </div>
          </div>

          <div class="text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 dark:text-slate-400">
            <span>PIC Cabang: <strong>{{ selectedBranch.pic_name || '-' }}</strong> ({{ selectedBranch.pic_phone || '-' }})</span>
          </div>
        </div>

        <!-- Branch List -->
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
              <p class="text-[11px] text-slate-400">{{ b.city }} &bull; {{ b.coverage_areas?.length || 0 }} area</p>
            </div>
            <div class="text-right shrink-0">
              <span :class="['px-2 py-0.5 rounded-md text-[10px] font-semibold block', getStatusBadge(b.gap_status).class]">
                {{ b.gap_status === 'not_mapped' ? 'Not Mapped' : `${b.media_counts.total} Media` }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL TAMBAH WILAYAH COVERAGE (KODE KEMENDAGRI WAJIB) -->
    <div
      v-if="showCoverageModal && targetBranch"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Tambah Coverage (Kemendagri)</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ targetBranch.name }}</h3>
          </div>
          <button @click="showCoverageModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="handleAddCoverageArea" class="space-y-4">
          <div v-if="areaError" class="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            {{ areaError }}
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kode Wilayah Kemendagri * (XX / XX.XX / XX.XX.XX)</label>
            <input
              v-model="newKemendagriCode"
              type="text"
              required
              placeholder="Contoh: 35.78 atau 35.78.01"
              class="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
            <div v-if="sampleKemendagriCodes.length" class="flex flex-wrap gap-1 mt-1.5">
              <button
                v-for="item in sampleKemendagriCodes.slice(0, 6)"
                :key="item.code"
                type="button"
                @click="newKemendagriCode = item.code; if (!newAreaName) newAreaName = item.name; newAreaType = item.type"
                class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"
              >
                {{ item.code }} ({{ item.name }})
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Kota / Kabupaten / Kecamatan *</label>
            <input
              v-model="newAreaName"
              type="text"
              required
              placeholder="Contoh: Kota Surabaya, Kab. Sidoarjo"
              class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tingkat Wilayah *</label>
            <select v-model="newAreaType" class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100">
              <option value="provinsi">Provinsi</option>
              <option value="kota">Kota</option>
              <option value="kabupaten">Kabupaten</option>
              <option value="kecamatan">Kecamatan</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showCoverageModal = false" class="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">Batal</button>
            <button
              type="submit"
              :disabled="savingArea || !newAreaName.trim() || !newKemendagriCode.trim()"
              class="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50"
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

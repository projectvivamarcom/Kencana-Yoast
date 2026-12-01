<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Upload,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Camera,
  X,
  FileText,
  DollarSign,
  MapPin,
  Wallet,
  RotateCcw,
  Lock
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()
const loading = ref(true)
const oohList = ref<any[]>([])
const summary = ref<any>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])
const stores = ref<any[]>([])

// Filter state
const search = ref('')
const selectedBranch = ref('')
const selectedStatus = ref('all')
const selectedType = ref('all')
const selectedSubType = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form Create/Edit
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  branch_id: '',
  vendor_id: '',
  campaign_id: '',
  location_name: '',
  address: '',
  lat: null,
  lng: null,
  ooh_type: 'Billboard',
  ooh_sub_type: 'billboard',
  store_id: '',
  permit_number: '',
  permit_expiry_date: '',
  reklame_tax_status: 'paid',
  reklame_tax_bearer: 'vendor',
  rotation_status: 'none',
  shop_sign_rental_cost: null,
  shop_sign_start_date: '',
  shop_sign_end_date: '',
  tax_borne_by_store: true,
  initiative_by: 'kencana',
  width_m: null,
  height_m: null,
  side_count: 1,
  orientation: 'Landscape',
  contract_start: '',
  contract_end: '',
  monthly_cost: null,
  total_cost: null,
  po_number: '',
  status: 'pending',
  notes: '',
})

// Modal Upload Dokumen/Foto
const showUploadModal = ref(false)
const targetOoh = ref<any>(null)
const uploadType = ref('foto_pasang')
const uploadNotes = ref('')
const selectedFile = ref<File | null>(null)
const uploading = ref(false)

// Modal Inspeksi
const showInspectionModal = ref(false)
const inspectionDate = ref(new Date().toISOString().slice(0, 10))
const inspectionNotes = ref('')
const inspectionStatus = ref('active')
const savingInspection = ref(false)

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'active': return { label: 'Aktif Terpasang', class: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
    case 'expired': return { label: 'Kontrak Berakhir', class: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' }
    case 'pending': return { label: 'Menunggu Pasang', class: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
    case 'removed': return { label: 'Dilepas / Diturunkan', class: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' }
    default: return { label: status, class: 'bg-slate-100 text-slate-700' }
  }
}

async function fetchData(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getOohList({
      page,
      search: search.value,
      branch_id: selectedBranch.value || undefined,
      status: selectedStatus.value,
      ooh_type: selectedType.value,
      ooh_sub_type: selectedSubType.value !== 'all' ? selectedSubType.value : undefined,
    })
    oohList.value = res.data.data
    totalPages.value = res.data.last_page
    summary.value = res.summary
  } catch (err) {
    console.error('Failed to load OOH list:', err)
  } finally {
    loading.value = false
  }
}

async function loadOptions() {
  try {
    const [b, v, c, s] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getVendors(),
      nmccService.getCampaigns(),
      nmccService.getStores({ per_page: 200 }),
    ])
    branches.value = b
    vendors.value = v
    campaigns.value = c
    stores.value = Array.isArray(s) ? s : (s?.data || [])
  } catch (err) {
    console.error('Failed to load options:', err)
  }
}

function onSelectShopSignStore() {
  const st = stores.value.find((s) => s.id === Number(formData.value.store_id))
  if (st) {
    if (!formData.value.location_name) formData.value.location_name = st.store_name
    if (!formData.value.address) formData.value.address = st.address || ''
    if (st.branch_id) formData.value.branch_id = st.branch_id
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    branch_id: branches.value[0]?.id || '',
    vendor_id: '',
    campaign_id: '',
    store_id: '',
    location_name: '',
    address: '',
    lat: null,
    lng: null,
    ooh_type: 'Billboard',
    ooh_sub_type: 'billboard',
    permit_number: '',
    permit_expiry_date: '',
    reklame_tax_status: 'paid',
    reklame_tax_bearer: 'vendor',
    rotation_status: 'none',
    shop_sign_rental_cost: null,
    shop_sign_start_date: '',
    shop_sign_end_date: '',
    tax_borne_by_store: true,
    initiative_by: 'kencana',
    width_m: null,
    height_m: null,
    side_count: 1,
    orientation: 'Landscape',
    contract_start: '',
    contract_end: '',
    monthly_cost: null,
    total_cost: null,
    po_number: '',
    status: 'pending',
    notes: '',
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    branch_id: item.branch_id,
    vendor_id: item.vendor_id || '',
    campaign_id: item.campaign_id || '',
    store_id: item.store_id || '',
    location_name: item.location_name,
    address: item.address || '',
    lat: item.lat,
    lng: item.lng,
    ooh_type: item.ooh_type,
    ooh_sub_type: item.ooh_sub_type || 'billboard',
    permit_number: item.permit_number || '',
    permit_expiry_date: item.permit_expiry_date ? String(item.permit_expiry_date).slice(0, 10) : '',
    reklame_tax_status: item.reklame_tax_status || 'paid',
    reklame_tax_bearer: item.reklame_tax_bearer || 'vendor',
    rotation_status: item.rotation_status || 'none',
    shop_sign_rental_cost: item.shop_sign_rental_cost || null,
    shop_sign_start_date: item.shop_sign_start_date ? String(item.shop_sign_start_date).slice(0, 10) : '',
    shop_sign_end_date: item.shop_sign_end_date ? String(item.shop_sign_end_date).slice(0, 10) : '',
    tax_borne_by_store: item.tax_borne_by_store ?? true,
    initiative_by: item.initiative_by || 'kencana',
    width_m: item.width_m,
    height_m: item.height_m,
    side_count: item.side_count || 1,
    orientation: item.orientation || 'Landscape',
    contract_start: item.contract_start ? item.contract_start.slice(0, 10) : '',
    contract_end: item.contract_end ? item.contract_end.slice(0, 10) : '',
    monthly_cost: item.monthly_cost,
    total_cost: item.total_cost,
    po_number: item.po_number || '',
    status: item.status,
    notes: item.notes || '',
  }
  showFormModal.value = true
}

async function handleSaveForm() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updateOoh(formData.value.id, formData.value)
    } else {
      await nmccService.createOoh(formData.value)
    }
    showFormModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan titik OOH.')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  if (!confirm('Yakin ingin menghapus titik OOH ini?')) return
  try {
    await nmccService.deleteOoh(id)
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus titik OOH.')
  }
}

function openUploadModal(item: any) {
  targetOoh.value = item
  uploadType.value = 'foto_pasang'
  uploadNotes.value = ''
  selectedFile.value = null
  showUploadModal.value = true
}

function handleFileSelect(e: any) {
  if (e.target.files?.length) {
    selectedFile.value = e.target.files[0]
  }
}

async function handleUpload() {
  if (!targetOoh.value || !selectedFile.value) return
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', selectedFile.value)
    fd.append('type', uploadType.value)
    if (uploadNotes.value) fd.append('notes', uploadNotes.value)

    await nmccService.uploadOohDocument(targetOoh.value.id, fd)
    showUploadModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunggah dokumen/foto OOH.')
  } finally {
    uploading.value = false
  }
}

function openInspectionModal(item: any) {
  targetOoh.value = item
  inspectionDate.value = new Date().toISOString().slice(0, 10)
  inspectionNotes.value = item.inspection_notes || ''
  inspectionStatus.value = item.status
  showInspectionModal.value = true
}

async function handleSaveInspection() {
  if (!targetOoh.value || !inspectionNotes.value.trim()) return
  savingInspection.value = true
  try {
    await nmccService.recordOohInspection(targetOoh.value.id, {
      inspection_date: inspectionDate.value,
      inspection_notes: inspectionNotes.value,
      status: inspectionStatus.value,
    })
    showInspectionModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mencatat inspeksi OOH.')
  } finally {
    savingInspection.value = false
  }
}

onMounted(() => {
  fetchData()
  loadOptions()
})
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">

    <!-- Top Page Header -->
    <PageHeader
      title="Monitoring Penempatan OOH Nasional"
      subtitle="Kelola titik pemasangan billboard, baliho, status sewa kontrak vendor, dan inspeksi fisik lapangan"
      :totalCount="summary?.total_active"
      totalLabel="Titik Aktif"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Titik OOH</span>
        </button>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>

      <template #right>
        <button
          @click="fetchData(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data OOH"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- 1. Total Titik Aktif -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <MapPin class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Titik Aktif</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.total_active || 0 }} <span class="text-xs font-normal text-slate-400">Titik</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Tersebar di jaringan cabang</div>
        </div>
      </div>

      <!-- 2. Billboard vs Shop Sign -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Format Utama</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
            {{ summary?.billboard_count || 0 }} BB &bull; {{ summary?.shop_sign_count || 0 }} Sign
          </div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Billboard &amp; Shop Sign Toko</div>
        </div>
      </div>

      <!-- 3. Mendekati Habis -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mendekati Habis</div>
          <div class="text-2xl font-semibold text-amber-600 dark:text-amber-400 mt-0.5">{{ summary?.total_expiring || 0 }} <span class="text-xs font-normal text-amber-600 font-semibold">Titik</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Jatuh tempo &le; 30 hari</div>
        </div>
      </div>

      <!-- 4. Total Nilai Kontrak OOH -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nilai Kontrak OOH</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatRupiah(summary?.total_cost) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Total komitmen sewa media</div>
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
            v-model="search"
            @keyup.enter="fetchData(1)"
            type="text"
            placeholder="Cari kode atau lokasi OOH..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedSubType"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Sub-Tipe OOH</option>
          <option value="billboard">Billboard</option>
          <option value="shop_sign">Shop Sign (Sewa Toko 1 Thn)</option>
          <option value="videotron">Videotron / Megatron</option>
          <option value="baliho">Baliho</option>
        </select>

        <select
          v-model="selectedBranch"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Cabang ({{ branches.length }})</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="pending">Pending</option>
          <option value="expired">Expired</option>
          <option value="removed">Diturunkan</option>
        </select>

        <select
          v-model="selectedType"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Format</option>
          <option value="Billboard">Billboard</option>
          <option value="Baliho">Baliho</option>
          <option value="Megatron">Megatron / Videotron</option>
          <option value="Neon Box">Neon Box</option>
          <option value="Spanduk">Spanduk</option>
        </select>
      </div>
    </div>

    <!-- TABEL DAFTAR OOH -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Layers class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Titik Penempatan OOH</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Monitoring status fisik, masa berlaku sewa, dan bukti foto lapangan</p>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
            <tr>
              <th class="py-2.5 px-3">Kode &amp; Foto</th>
              <th class="py-2.5 px-3">Lokasi &amp; Alamat</th>
              <th class="py-2.5 px-3">Cabang</th>
              <th class="py-2.5 px-3">Spesifikasi</th>
              <th class="py-2.5 px-3">Vendor &amp; PO</th>
              <th class="py-2.5 px-3">Masa Kontrak</th>
              <th class="py-2.5 px-3">Biaya Total</th>
              <th class="py-2.5 px-3">Status</th>
              <th class="py-2.5 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="9" class="py-8 text-center text-slate-400">Memuat data titik OOH...</td>
            </tr>
            <tr v-else-if="oohList.length === 0">
              <td colspan="9" class="py-8 text-center text-slate-400">Tidak ada titik OOH yang sesuai dengan filter.</td>
            </tr>
            <tr
              v-for="item in oohList"
              :key="item.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
            >
              <!-- Kode & Foto Thumbnail -->
              <td class="py-3 px-4">
                <div class="flex items-center gap-2.5">
                  <div class="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700/80">
                    <img v-if="item.installation_photo" :src="item.installation_photo" class="w-full h-full object-cover" />
                    <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
                      <Camera class="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 dark:text-slate-100 block">{{ item.ooh_code }}</span>
                    <span class="text-[10px] text-slate-400 font-mono">{{ item.ooh_type }}</span>
                    <div class="mt-0.5">
                      <span
                        v-if="item.ooh_sub_type === 'shop_sign'"
                        class="inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        title="Shop Sign Toko: Pajak reklame tahunan ditanggung toko"
                      >
                        Shop Sign
                      </span>
                      <span
                        v-else
                        class="inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                      >
                        Billboard
                      </span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Lokasi -->
              <td class="py-3 px-4 max-w-[200px]">
                <span class="font-semibold text-slate-800 dark:text-slate-200 block truncate" :title="item.location_name">{{ item.location_name }}</span>
                <span class="text-[11px] text-slate-400 truncate block" :title="item.address">{{ item.address || '-' }}</span>
              </td>

              <!-- Cabang -->
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="font-semibold text-slate-800 dark:text-slate-200 block">{{ item.branch?.name }}</span>
                <span class="text-[10px] text-slate-400">{{ item.branch?.city }}</span>
              </td>

              <!-- Spesifikasi -->
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="block">{{ item.width_m || '-' }}m &times; {{ item.height_m || '-' }}m</span>
                <span class="text-[10px] text-slate-400">{{ item.side_count }} Muka &bull; {{ item.orientation }}</span>
              </td>

              <!-- Vendor & PO -->
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="font-semibold text-slate-800 dark:text-slate-200 block">{{ item.vendor?.name || '-' }}</span>
                <span class="text-[10px] text-slate-400 font-mono">PO: {{ item.po_number || '-' }}</span>
              </td>

              <!-- Masa Kontrak & Izin Reklame -->
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="block">{{ item.contract_start ? item.contract_start.slice(0, 10) : '-' }} s/d {{ item.contract_end ? item.contract_end.slice(0, 10) : '-' }}</span>
                <span v-if="item.ooh_sub_type !== 'shop_sign' && item.permit_expiry_date" class="text-[10px] text-amber-600 dark:text-amber-400 block">
                  Izin Exp: {{ String(item.permit_expiry_date).slice(0, 10) }}
                </span>
                <span v-if="item.ooh_sub_type === 'shop_sign'" class="text-[10px] text-emerald-600 block">
                  Pajak: Ditanggung Toko
                </span>
              </td>

              <!-- Biaya -->
              <td class="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {{ formatRupiah(item.total_cost) }}
              </td>

              <!-- Status -->
              <td class="py-3 px-4 whitespace-nowrap">
                <span :class="['px-2 py-0.5 rounded-md text-[10px] font-semibold', getStatusBadge(item.status).class]">
                  {{ getStatusBadge(item.status).label }}
                </span>
              </td>

              <!-- Aksi -->
              <td class="py-3 px-4 text-center whitespace-nowrap">
                <div v-if="authStore.canNmccWrite" class="inline-flex items-center gap-1">
                  <!-- Upload Foto/Dokumen -->
                  <button
                    @click="openUploadModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-slate-400"
                    title="Upload Foto / Dokumen"
                  >
                    <Upload class="w-3.5 h-3.5" />
                  </button>

                  <!-- Catat Inspeksi -->
                  <button
                    @click="openInspectionModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-slate-400"
                    title="Catat Hasil Inspeksi Fisik"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                  </button>

                  <!-- Edit -->
                  <button
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-slate-400"
                    title="Edit Titik OOH"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>

                  <!-- Hapus -->
                  <button
                    v-if="authStore.canNmccApprove"
                    @click="handleDelete(item.id)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700 dark:text-slate-400"
                    title="Hapus Titik OOH"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
                <span v-else class="text-[11px] text-slate-400">Read-Only</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div v-if="totalPages > 1" class="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
        <span class="text-slate-500 dark:text-slate-400">Halaman {{ currentPage }} dari {{ totalPages }}</span>
        <div class="flex gap-1">
          <button
            :disabled="currentPage <= 1"
            @click="fetchData(currentPage - 1)"
            class="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
          >
            Sebelumnya
          </button>
          <button
            :disabled="currentPage >= totalPages"
            @click="fetchData(currentPage + 1)"
            class="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL FORM CREATE / EDIT OOH -->
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-2xl shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Form Titik OOH</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ isEditing ? 'Edit Data OOH' : 'Tambah Titik OOH Baru' }}</h3>
          </div>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleSaveForm" class="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1 text-xs">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Penanggung Jawab *</label>
              <select
                v-model="formData.branch_id"
                required
                class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Vendor OOH / Toko Pemilik</label>
              <select
                v-model="formData.vendor_id"
                class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="">Pilih Vendor...</option>
                <option v-for="v in vendors" :key="v.id" :value="v.id">{{ v.name }}</option>
              </select>
            </div>
          </div>

          <!-- Sub-Tipe OOH (Billboard vs Shop Sign) -->
          <div class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">Klasifikasi Sub-Tipe OOH *</label>
              <div class="flex gap-4">
                <label class="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                  <input type="radio" v-model="formData.ooh_sub_type" value="billboard" class="text-[#C8102E] text-slate-800 dark:text-slate-100" />
                  <span>Billboard / Baliho Reguler</span>
                </label>
                <label class="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer text-emerald-700 dark:text-emerald-400">
                  <input type="radio" v-model="formData.ooh_sub_type" value="shop_sign" class="text-emerald-600 text-slate-800 dark:text-slate-100" />
                  <span>Shop Sign (Sewa Ruang Toko 1 Thn)</span>
                </label>
              </div>
            </div>

            <!-- Khusus Shop Sign -->
            <div v-if="formData.ooh_sub_type === 'shop_sign'" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
              <div class="text-[11px] text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <strong>Ketentuan SOP Kencana (BRD 4.2 &amp; 4.7):</strong> Shop Sign menggunakan Master Toko tunggal dan dicatat sebagai Vendor sewa 1 tahun. Pajak reklame tahunan ditanggung oleh pihak Toko.
              </div>

              <div>
                <label class="block text-xs font-semibold mb-1">Toko dari Master Toko (Single ID)</label>
                <select v-model="formData.store_id" @change="onSelectShopSignStore" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700">
                  <option value="">Pilih Toko dari Master Toko...</option>
                  <option v-for="st in stores" :key="st.id" :value="st.id">{{ st.store_code }} - {{ st.store_name }} ({{ st.city || '-' }})</option>
                </select>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold mb-1">Biaya Sewa Toko 1 Thn (Rp) *</label>
                  <input v-model.number="formData.shop_sign_rental_cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold tabular-nums text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Mulai Sewa Toko</label>
                  <input v-model="formData.shop_sign_start_date" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Akhir Sewa Toko</label>
                  <input v-model="formData.shop_sign_end_date" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
                </div>
              </div>

              <div class="flex items-center gap-2">
                <input type="checkbox" id="tax_borne_by_store" v-model="formData.tax_borne_by_store" class="rounded text-emerald-600 text-slate-800 dark:text-slate-100" />
                <label for="tax_borne_by_store" class="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  Pajak reklame tahunan ditanggung oleh Toko (Klausul Perjanjian Standar)
                </label>
              </div>
            </div>

            <!-- Khusus Billboard (Izin, Pajak & Rotasi - BRD 4.2) -->
            <div v-else class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold mb-1">No. Izin Reklame</label>
                  <input v-model="formData.permit_number" type="text" placeholder="Nomor Izin Pemda" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Tgl Jatuh Tempo Izin</label>
                  <input v-model="formData.permit_expiry_date" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700" />
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Status Pajak Reklame</label>
                  <select v-model="formData.reklame_tax_status" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700">
                    <option value="paid">Lunas (Paid)</option>
                    <option value="pending">Belum Lunas / Proses</option>
                    <option value="exempt">Dikecualikan</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Penanggung Pajak Reklame</label>
                  <select v-model="formData.reklame_tax_bearer" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700">
                    <option value="vendor">Vendor Reklame</option>
                    <option value="kencana">Kencana</option>
                    <option value="toko">Toko</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1">Status Rotasi / Perpanjangan</label>
                  <select v-model="formData.rotation_status" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-700">
                    <option value="none">Normal (Belum Rotasi)</option>
                    <option value="renewal">Perpanjangan (Renewal)</option>
                    <option value="rotasi">Rotasi Lokasi</option>
                    <option value="ganti_materi">Ganti Materi Visual</option>
                    <option value="terminasi">Terminasi</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Lokasi / Titik Penempatan *</label>
            <input
              v-model="formData.location_name"
              type="text"
              required
              placeholder="Contoh: Jl. Ahmad Yani Simpang 4, Dekat Bandara"
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#C8102E] text-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Alamat Lengkap</label>
            <textarea
              v-model="formData.address"
              rows="2"
              placeholder="Alamat detail titik reklame"
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            ></textarea>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jenis Media *</label>
              <select
                v-model="formData.ooh_type"
                required
                class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="Billboard">Billboard</option>
                <option value="Baliho">Baliho</option>
                <option value="Megatron">Megatron / Videotron</option>
                <option value="Neon Box">Neon Box</option>
                <option value="Spanduk">Spanduk</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lebar (m)</label>
              <input v-model.number="formData.width_m" type="number" step="0.1" placeholder="P" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 tabular-nums text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tinggi (m)</label>
              <input v-model.number="formData.height_m" type="number" step="0.1" placeholder="L" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 tabular-nums text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jumlah Muka</label>
              <input v-model.number="formData.side_count" type="number" min="1" max="4" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 tabular-nums text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Mulai Kontrak</label>
              <input v-model="formData.contract_start" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Berakhir Kontrak</label>
              <input v-model="formData.contract_end" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nomor PO</label>
              <input v-model="formData.po_number" type="text" placeholder="PO-XXXX" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biaya Sewa / Bulan (Rp)</label>
              <input v-model.number="formData.monthly_cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 tabular-nums font-semibold text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Nilai Kontrak (Rp)</label>
              <input v-model.number="formData.total_cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 tabular-nums font-semibold text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Penempatan</label>
              <select v-model="formData.status" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white">
                <option value="pending">Pending (Menunggu Pasang)</option>
                <option value="active">Aktif Terpasang</option>
                <option value="expired">Expired</option>
                <option value="removed">Diturunkan</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showFormModal = false"
              class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white shadow-2xs transition disabled:opacity-50"
            >
              {{ saving ? 'Menyimpan...' : 'Simpan Titik OOH' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL UPLOAD DOKUMEN / FOTO PASANG -->
    <div
      v-if="showUploadModal && targetOoh"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Unggah Berkas OOH</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100 font-mono">{{ targetOoh.ooh_code }}</h3>
          </div>
          <button @click="showUploadModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleUpload" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jenis Dokumen / Foto *</label>
            <select
              v-model="uploadType"
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="foto_pasang">Foto Pemasangan Fisik (Menjadikan OOH Aktif)</option>
              <option value="izin_reklame">Bukti Izin &amp; Pajak Reklame (Wajib Billboard)</option>
              <option value="contract">Berkas Perjanjian / Kontrak Sewa</option>
              <option value="bukti_bayar">Bukti Pembayaran / Transfer</option>
              <option value="inspeksi">Foto Inspeksi Fisik Lapangan</option>
              <option value="po">Surat Purchase Order (PO)</option>
              <option value="invoice">Invoice Tagihan Vendor</option>
              <option value="lainnya">Dokumen Pendukung Lainnya</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih File (JPG, PNG, PDF, max 20MB) *</label>
            <input
              type="file"
              required
              @change="handleFileSelect"
              class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-[#C8102E] file:text-white hover:file:bg-red-700 cursor-pointer dark:text-slate-400"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
            <input
              v-model="uploadNotes"
              type="text"
              placeholder="Contoh: Foto diambil tampak depan siang hari"
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showUploadModal = false"
              class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="uploading || !selectedFile"
              class="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white shadow-2xs transition disabled:opacity-50 cursor-pointer"
            >
              {{ uploading ? 'Mengunggah...' : 'Upload Dokumen' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL CATAT INSPEKSI -->
    <div
      v-if="showInspectionModal && targetOoh"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Inspeksi Lapangan</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100 font-mono">{{ targetOoh.ooh_code }}</h3>
          </div>
          <button @click="showInspectionModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleSaveInspection" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Inspeksi *</label>
            <input
              v-model="inspectionDate"
              type="date"
              required
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kondisi Fisik &amp; Catatan Temuan *</label>
            <textarea
              v-model="inspectionNotes"
              rows="3"
              required
              placeholder="Contoh: Lampu sorot menyala normal, banner tidak sobek, rangka besi kokoh..."
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
            ></textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status OOH Setelah Inspeksi</label>
            <select
              v-model="inspectionStatus"
              class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value="active">Tetap Aktif &amp; Layak</option>
              <option value="on_hold">Perlu Perbaikan / On Hold</option>
              <option value="removed">Sudah Diturunkan</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showInspectionModal = false"
              class="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="savingInspection || !inspectionNotes.trim()"
              class="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white shadow-2xs transition disabled:opacity-50 cursor-pointer"
            >
              {{ savingInspection ? 'Menyimpan...' : 'Simpan Hasil Inspeksi' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

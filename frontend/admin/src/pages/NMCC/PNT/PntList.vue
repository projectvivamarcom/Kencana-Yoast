<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Store,
  Plus,
  Search,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  Trash2,
  Edit,
  Eye,
  CheckSquare,
  Wrench,
  ShieldCheck,
  Building2,
  RotateCcw
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'

const loading = ref(true)
const pntList = ref<any[]>([])
const summary = ref<any>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])

// Filter
const search = ref('')
const selectedBranch = ref('')
const selectedStatus = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  store_name: '',
  store_owner: '',
  owner_phone: '',
  store_address: '',
  city: '',
  province: '',
  lat: null,
  lng: null,
  branch_id: '',
  vendor_id: '',
  campaign_id: '',
  signage_type: 'neon_box',
  width_m: null,
  height_m: null,
  cost_production: null,
  cost_installation: null,
  status: 'draft',
  installation_date: '',
  warranty_expiry_date: '',
  qc_inspector: '',
  qc_date: '',
  qc_notes: '',
  defect_notes: '',
  notes: ''
})

// Modal Approval
const showApprovalModal = ref(false)
const targetPnt = ref<any>(null)
const approvalAction = ref<'approved' | 'rejected' | 'next_stage'>('approved')
const approvalToStatus = ref('')
const approvalNotes = ref('')
const approvalSaving = ref(false)

// Modal Document
const showDocModal = ref(false)
const uploadingDoc = ref(false)
const docType = ref('mockup')
const docNotes = ref('')
const selectedFile = ref<File | null>(null)

// Detail Modal
const showDetailModal = ref(false)
const detailData = ref<any>(null)

const statusLabels: Record<string, { label: string; class: string }> = {
  draft: { label: 'Draft Pengajuan', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700' },
  design_review: { label: 'Review Desain', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800' },
  approved: { label: 'Disetujui', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  in_production: { label: 'Proses Produksi', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  installed: { label: 'Terpasang', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800' },
  qc_check: { label: 'Pemeriksaan QC', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  qc_passed: { label: 'Lolos QC', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  active: { label: 'Aktif Terpasang', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  warranty: { label: 'Masa Garansi', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700' },
  defect: { label: 'Ada Kerusakan (Defect)', class: 'bg-red-50 text-[#E30613] dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/60' },
  rejected: { label: 'Ditolak', class: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700' }
}

onMounted(async () => {
  await Promise.all([loadBranches(), loadVendors(), loadCampaigns(), fetchPntList()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) {
    console.error('Failed to load branches', err)
  }
}

async function loadVendors() {
  try {
    const res = await nmccService.getVendors({ category: 'pnt' })
    vendors.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load vendors', err)
  }
}

async function loadCampaigns() {
  try {
    const res = await nmccService.getCampaigns({ status: 'active' })
    campaigns.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load campaigns', err)
  }
}

async function fetchPntList(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getPntList({
      page,
      search: search.value || undefined,
      branch_id: selectedBranch.value || undefined,
      status: selectedStatus.value === 'all' ? undefined : selectedStatus.value
    })
    pntList.value = res.data?.data || []
    totalPages.value = res.data?.last_page || 1
    summary.value = res.summary || null
  } catch (err) {
    console.error('Failed to fetch PNT list', err)
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    store_name: '',
    store_owner: '',
    owner_phone: '',
    store_address: '',
    city: '',
    province: '',
    lat: null,
    lng: null,
    branch_id: '',
    vendor_id: '',
    campaign_id: '',
    signage_type: 'neon_box',
    width_m: null,
    height_m: null,
    cost_production: null,
    cost_installation: null,
    status: 'draft',
    installation_date: '',
    warranty_expiry_date: '',
    qc_inspector: '',
    qc_date: '',
    qc_notes: '',
    defect_notes: '',
    notes: ''
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    store_name: item.store_name,
    store_owner: item.store_owner,
    owner_phone: item.owner_phone,
    store_address: item.store_address,
    city: item.city,
    province: item.province,
    lat: item.lat,
    lng: item.lng,
    branch_id: item.branch_id,
    vendor_id: item.vendor_id,
    campaign_id: item.campaign_id,
    signage_type: item.signage_type,
    width_m: item.width_m,
    height_m: item.height_m,
    cost_production: item.cost_production,
    cost_installation: item.cost_installation,
    status: item.status,
    installation_date: item.installation_date,
    warranty_expiry_date: item.warranty_expiry_date,
    qc_inspector: item.qc_inspector,
    qc_date: item.qc_date,
    qc_notes: item.qc_notes,
    defect_notes: item.defect_notes,
    notes: item.notes
  }
  showFormModal.value = true
}

async function savePnt() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updatePnt(formData.value.id, formData.value)
    } else {
      await nmccService.createPnt(formData.value)
    }
    showFormModal.value = false
    await fetchPntList(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan data PNT')
  } finally {
    saving.value = false
  }
}

async function deletePnt(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus data Papan Nama Toko ini?')) return
  try {
    await nmccService.deletePnt(id)
    await fetchPntList(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus data')
  }
}

function openApprovalModal(item: any) {
  targetPnt.value = item
  approvalAction.value = 'next_stage'
  approvalNotes.value = ''
  // Default next status logic
  if (item.status === 'draft') approvalToStatus.value = 'design_review'
  else if (item.status === 'design_review') approvalToStatus.value = 'approved'
  else if (item.status === 'approved') approvalToStatus.value = 'in_production'
  else if (item.status === 'in_production') approvalToStatus.value = 'installed'
  else if (item.status === 'installed') approvalToStatus.value = 'qc_check'
  else if (item.status === 'qc_check') approvalToStatus.value = 'qc_passed'
  else if (item.status === 'qc_passed') approvalToStatus.value = 'active'
  else approvalToStatus.value = item.status

  showApprovalModal.value = true
}

async function submitApproval() {
  if (!targetPnt.value) return
  approvalSaving.value = true
  try {
    await nmccService.approvePnt(targetPnt.value.id, {
      action: approvalAction.value,
      to_status: approvalToStatus.value,
      notes: approvalNotes.value
    })
    showApprovalModal.value = false
    await fetchPntList(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal memproses approval')
  } finally {
    approvalSaving.value = false
  }
}

function openDocModal(item: any) {
  targetPnt.value = item
  docType.value = 'foto_terpasang'
  docNotes.value = ''
  selectedFile.value = null
  showDocModal.value = true
}

function onFileSelected(event: any) {
  const file = event.target.files[0]
  if (file) selectedFile.value = file
}

async function submitDocument() {
  if (!targetPnt.value || !selectedFile.value) {
    alert('Pilih file terlebih dahulu')
    return
  }
  uploadingDoc.value = true
  try {
    const fData = new FormData()
    fData.append('file', selectedFile.value)
    fData.append('doc_type', docType.value)
    if (docNotes.value) fData.append('notes', docNotes.value)

    await nmccService.uploadPntDocument(targetPnt.value.id, fData)
    showDocModal.value = false
    await fetchPntList(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunggah dokumen/foto')
  } finally {
    uploadingDoc.value = false
  }
}

async function viewDetail(item: any) {
  try {
    detailData.value = await nmccService.getPntDetail(item.id)
    showDetailModal.value = true
  } catch (err) {
    console.error('Failed to load detail', err)
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

const downloadingDigitalStores = ref(false)
async function exportDigitalStores() {
  downloadingDigitalStores.value = true
  try {
    const stores = await nmccService.exportDigitalStores()
    nmccService.exportToExcel('Kencana_Toko_PNT_Saluran_Digital', stores)
    alert('Daftar toko PNT untuk saluran digital berhasil diekspor. Seluruh data pribadi kontak pemilik toko telah dihapus sesuai prinsip UU No. 27/2022 PDP.')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengekspor data toko digital')
  } finally {
    downloadingDigitalStores.value = false
  }
}
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Top Page Header -->
    <PageHeader
      title="Pengelolaan Papan Nama Toko (PNT)"
      subtitle="Siklus hidup Papan Nama Toko: pengajuan, approval desain, produksi, instalasi, dan kepatuhan UU PDP"
      :totalCount="summary?.total"
      totalLabel="Total Mitra PNT"
    >
      <template #actions>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah PNT Baru</span>
        </button>
      </template>

      <template #right>
        <button
          @click="exportDigitalStores"
          :disabled="downloadingDigitalStores"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Ekspor daftar toko PNT tanpa data pribadi kontak sesuai UU No. 27/2022 PDP"
        >
          <ShieldCheck class="w-3.5 h-3.5 text-emerald-600" />
          <span>Ekspor Toko Digital (UU PDP)</span>
        </button>

        <button
          @click="fetchPntList(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data PNT"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 5 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Store class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Toko PNT</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.total || 0 }} <span class="text-xs font-normal text-slate-400">Mitra</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Jaringan toko se-Indonesia</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dalam Produksi</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.in_production || 0 }} <span class="text-xs font-normal text-slate-400">Unit</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Sedang difabrikasi vendor</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <CheckSquare class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Terpasang &amp; QC</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.installed || 0 }} <span class="text-xs font-normal text-slate-400">Unit</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Menunggu approval QC</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Aktif &amp; Lolos QC</div>
          <div class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ summary?.qc_passed || 0 }} <span class="text-xs font-normal text-emerald-600 font-semibold">Live</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Beroperasi penuh</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Defect / Rusak</div>
          <div class="text-2xl font-semibold text-rose-600 dark:text-rose-400 mt-0.5">{{ summary?.defect || 0 }} <span class="text-xs font-normal text-rose-600 font-semibold">Unit</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Klaim garansi vendor</div>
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
            @keyup.enter="fetchPntList(1)"
            type="text"
            placeholder="Cari nama toko, kode, pemilik, kota..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedBranch"
          @change="fetchPntList(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Cabang ({{ branches.length }})</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="fetchPntList(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status</option>
          <option value="draft">Draft Pengajuan</option>
          <option value="design_review">Review Desain</option>
          <option value="approved">Disetujui</option>
          <option value="in_production">Dalam Produksi</option>
          <option value="installed">Terpasang</option>
          <option value="qc_check">Pemeriksaan QC</option>
          <option value="qc_passed">Lolos QC</option>
          <option value="active">Aktif</option>
          <option value="warranty">Masa Garansi</option>
          <option value="defect">Kerusakan (Defect)</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>
    </div>

    <!-- Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Store class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Titik Papan Nama Toko</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Monitoring status produksi, instalasi, dan sertifikasi QC retail</p>
          </div>
        </div>
      </div>
      <div v-if="loading" class="p-8 text-center text-neutral-500">
        Memuat data Papan Nama Toko...
      </div>
      <div v-else-if="pntList.length === 0" class="p-8 text-center text-neutral-500">
        Belum ada data PNT yang sesuai filter.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
            <tr>
              <th class="px-4 py-3">Kode / Toko</th>
              <th class="px-4 py-3">Cabang & Kota</th>
              <th class="px-4 py-3">Spesifikasi</th>
              <th class="px-4 py-3">Total Biaya</th>
              <th class="px-4 py-3">Status Lifecycle</th>
              <th class="px-4 py-3">QC & Garansi</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
            <tr v-for="item in pntList" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <Store class="w-4 h-4 text-[#C8102E] shrink-0" />
                  {{ item.store_name }}
                </div>
                <div class="text-xs text-neutral-500 font-mono">{{ item.item_code }}</div>
                <div class="text-xs text-neutral-500 mt-0.5 flex items-center gap-1 flex-wrap">
                  <span>{{ item.store_owner || item.store_pic_name || 'Pemilik Toko' }}</span>
                  <span>({{ item.owner_phone || item.store_pic_phone || '-' }})</span>
                  <span
                    v-if="(item.owner_phone || item.store_pic_phone)?.includes('****')"
                    class="inline-flex items-center text-[10px] font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded"
                    title="Nomor telepon diproteksi sesuai UU No. 27/2022 PDP"
                  >
                    <ShieldCheck class="w-2.5 h-2.5 mr-0.5" /> Proteksi PDP
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="text-xs font-semibold text-neutral-900 dark:text-white">{{ item.branch?.name || '-' }}</div>
                <div class="text-xs text-neutral-500">{{ item.city || item.branch?.city || '-' }}, {{ item.province || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-xs font-medium uppercase text-neutral-800 dark:text-neutral-200">{{ item.signage_type }}</div>
                <div class="text-xs text-neutral-500">{{ item.width_m || 0 }}m × {{ item.height_m || 0 }}m ({{ (item.width_m * item.height_m).toFixed(1) }} m²)</div>
                <div class="text-xs text-neutral-400 truncate max-w-[150px]">Vendor: {{ item.vendor?.name || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-xs font-semibold text-neutral-900 dark:text-white">{{ formatRupiah(item.total_cost) }}</div>
                <div class="text-[11px] text-neutral-500">Prod: {{ formatRupiah(item.cost_production) }}</div>
                <div class="text-[11px] text-neutral-500">Inst: {{ formatRupiah(item.cost_installation) }}</div>
              </td>
              <td class="px-4 py-3">
                <span
                  :class="statusLabels[item.status]?.class || 'bg-neutral-100 text-neutral-700'"
                  class="px-2.5 py-1 text-xs font-medium rounded-full inline-block"
                >
                  {{ statusLabels[item.status]?.label || item.status }}
                </span>
                <div v-if="item.installation_date" class="text-[11px] text-neutral-500 mt-1">
                  Pasang: {{ item.installation_date }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div v-if="item.qc_inspector" class="text-xs text-neutral-800 dark:text-neutral-200">
                  QC: {{ item.qc_inspector }}
                </div>
                <div v-if="item.warranty_expiry_date" class="text-[11px] text-neutral-500">
                  Garansi s/d: {{ item.warranty_expiry_date }}
                </div>
                <div v-if="item.status === 'defect'" class="text-[11px] text-red-600 font-medium">
                  Defect: {{ item.defect_notes }}
                </div>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    @click="viewDetail(item)"
                    title="Lihat Detail"
                    class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="openApprovalModal(item)"
                    title="Workflow Approval / Update Status"
                    class="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg"
                  >
                    <CheckSquare class="w-4 h-4" />
                  </button>
                  <button
                    @click="openDocModal(item)"
                    title="Upload Foto / BAST"
                    class="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg"
                  >
                    <Upload class="w-4 h-4" />
                  </button>
                  <button
                    @click="openEditModal(item)"
                    title="Edit Data"
                    class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="deletePnt(item.id)"
                    title="Hapus"
                    class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="p-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-center text-sm">
        <span class="text-neutral-500">Halaman {{ currentPage }} dari {{ totalPages }}</span>
        <div class="flex gap-2">
          <button
            :disabled="currentPage <= 1"
            @click="fetchPntList(currentPage - 1)"
            class="px-3 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <button
            :disabled="currentPage >= totalPages"
            @click="fetchPntList(currentPage + 1)"
            class="px-3 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-50"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form (Create / Edit) -->
    <div v-if="showFormModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditing ? 'Edit Data Papan Nama Toko' : 'Tambah Papan Nama Toko Baru' }}
          </h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="savePnt" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Toko Mitra *</label>
              <input v-model="formData.store_name" required type="text" placeholder="Contoh: Toko Bangunan Berkah Jaya" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Kencana Terkait *</label>
              <select v-model="formData.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="">Pilih Cabang</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Pemilik Toko</label>
              <input v-model="formData.store_owner" type="text" placeholder="Nama Pemilik" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Telp / HP Pemilik</label>
              <input v-model="formData.owner_phone" type="text" placeholder="08xxxxxxxxxx" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Alamat Toko</label>
              <input v-model="formData.store_address" type="text" placeholder="Jl. Raya Utama No. 123" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kota / Kabupaten</label>
              <input v-model="formData.city" type="text" placeholder="Kota" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Provinsi</label>
              <input v-model="formData.province" type="text" placeholder="Provinsi" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="border-t pt-3.5 border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Signage</label>
              <select v-model="formData.signage_type" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="neon_box">Neon Box</option>
                <option value="plang_cat">Plang Cat</option>
                <option value="spanduk_vinyl">Spanduk Vinyl</option>
                <option value="letter_timbul">Letter Timbul Acrylic</option>
                <option value="billboard_mini">Billboard Mini</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Lebar (Meter)</label>
              <input v-model.number="formData.width_m" type="number" step="0.1" placeholder="3.0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tinggi (Meter)</label>
              <input v-model.number="formData.height_m" type="number" step="0.1" placeholder="1.2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Vendor Pelaksana</label>
              <select v-model="formData.vendor_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="">Pilih Vendor</option>
                <option v-for="v in vendors" :key="v.id" :value="v.id">{{ v.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biaya Produksi (Rp)</label>
              <input v-model.number="formData.cost_production" type="number" placeholder="0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biaya Instalasi (Rp)</label>
              <input v-model.number="formData.cost_installation" type="number" placeholder="0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>

          <div class="border-t pt-3.5 border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Lifecycle PNT</label>
              <select v-model="formData.status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="draft">Draft Pengajuan</option>
                <option value="design_review">Review Desain</option>
                <option value="approved">Disetujui</option>
                <option value="in_production">Dalam Produksi</option>
                <option value="installed">Terpasang</option>
                <option value="qc_check">Pemeriksaan QC</option>
                <option value="qc_passed">Lolos QC</option>
                <option value="active">Aktif Terpasang</option>
                <option value="warranty">Masa Garansi</option>
                <option value="defect">Kerusakan (Defect)</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pemasangan</label>
              <input v-model="formData.installation_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Masa Berlaku Garansi s/d</label>
              <input v-model="formData.warranty_expiry_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Petugas QC</label>
              <input v-model="formData.qc_inspector" type="text" placeholder="Nama Petugas QC" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div v-if="formData.status === 'defect'" class="sm:col-span-2">
              <label class="block text-xs font-semibold text-red-600 mb-1">Catatan Kerusakan (Defect)</label>
              <textarea v-model="formData.defect_notes" rows="2" placeholder="Jelaskan bagian yang rusak, lampu mati, robek, atau vendor yang bertanggung jawab..." class="w-full px-3 py-2 rounded-lg border border-red-300 bg-red-50 text-red-900 text-xs dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300 text-slate-800 dark:text-slate-100"></textarea>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
              {{ saving ? 'Menyimpan...' : 'Simpan PNT' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Workflow Approval / Update Status -->
    <div v-if="showApprovalModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <CheckSquare class="w-4 h-4 text-blue-600" />
            <span>Proses Approval &amp; Tahap PNT</span>
          </h2>
          <button @click="showApprovalModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg mb-3 border border-slate-200 dark:border-slate-700">
            <div class="font-semibold text-slate-900 dark:text-white">{{ targetPnt?.store_name }}</div>
            <div class="text-[11px] text-slate-500 font-mono dark:text-slate-400">{{ targetPnt?.item_code }}</div>
            <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Status Saat Ini: <span class="font-semibold text-slate-700 dark:text-slate-300">{{ statusLabels[targetPnt?.status]?.label || targetPnt?.status }}</span></div>
          </div>

          <div class="space-y-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Aksi Approval</label>
              <select v-model="approvalAction" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="next_stage">Lanjut ke Tahap Berikutnya</option>
                <option value="approved">Setujui Pengajuan</option>
                <option value="rejected">Tolak Pengajuan</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Ubah Status Menjadi</label>
              <select v-model="approvalToStatus" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="draft">Draft Pengajuan</option>
                <option value="design_review">Review Desain</option>
                <option value="approved">Disetujui</option>
                <option value="in_production">Dalam Produksi</option>
                <option value="installed">Terpasang</option>
                <option value="qc_check">Pemeriksaan QC</option>
                <option value="qc_passed">Lolos QC</option>
                <option value="active">Aktif Terpasang</option>
                <option value="defect">Kerusakan (Defect)</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan / Keterangan Approval</label>
              <textarea v-model="approvalNotes" rows="3" placeholder="Masukkan catatan approval atau perbaikan yang diperlukan..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showApprovalModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            Batal
          </button>
          <button @click="submitApproval" :disabled="approvalSaving" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
            {{ approvalSaving ? 'Memproses...' : 'Konfirmasi Approval' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Document / Foto Upload -->
    <div v-if="showDocModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Upload class="w-4 h-4 text-emerald-600" />
            <span>Upload Dokumen / Foto PNT</span>
          </h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Dokumen</label>
            <select v-model="docType" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="foto_terpasang">Foto Hasil Terpasang</option>
              <option value="foto_sebelum">Foto Lokasi Toko Sebelum Pasang</option>
              <option value="mockup">Mockup / Approval Desain</option>
              <option value="bast">BAST (Berita Acara Serah Terima)</option>
              <option value="foto_defect">Foto Kerusakan (Defect)</option>
              <option value="garansi">Surat Garansi Vendor</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">File Dokumen / Foto *</label>
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200 dark:text-slate-400" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
            <textarea v-model="docNotes" rows="2" placeholder="Keterangan foto atau berkas..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload File' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Detail PNT -->
    <div v-if="showDetailModal && detailData" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Store class="w-4 h-4 text-[#C8102E]" />
              <span>{{ detailData.store_name }}</span>
            </h2>
            <div class="text-[11px] text-slate-500 font-mono dark:text-slate-400">{{ detailData.item_code }}</div>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700">
            <div>
              <div class="text-[11px] text-slate-400">Cabang Kencana</div>
              <div class="font-semibold text-slate-900 dark:text-white">{{ detailData.branch?.name }} ({{ detailData.branch?.code }})</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Status</div>
              <div class="font-semibold text-slate-900 dark:text-white">{{ statusLabels[detailData.status]?.label || detailData.status }}</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Pemilik &amp; Kontak</div>
              <div class="text-slate-800 dark:text-slate-200">{{ detailData.store_owner }} ({{ detailData.owner_phone }})</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Alamat</div>
              <div class="text-slate-800 dark:text-slate-200">{{ detailData.store_address }}, {{ detailData.city }}</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Spesifikasi Signage</div>
              <div class="text-slate-800 dark:text-slate-200">{{ detailData.signage_type }} ({{ detailData.width_m }}m &times; {{ detailData.height_m }}m)</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Vendor Pelaksana</div>
              <div class="text-slate-800 dark:text-slate-200">{{ detailData.vendor?.name || '-' }}</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Total Biaya</div>
              <div class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(detailData.total_cost) }}</div>
            </div>
            <div>
              <div class="text-[11px] text-slate-400">Garansi Berlaku Hingga</div>
              <div class="text-slate-800 dark:text-slate-200 tabular-nums">{{ detailData.warranty_expiry_date || '-' }}</div>
            </div>
          </div>

          <!-- Riwayat Approval -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 dark:text-slate-400">Riwayat Persetujuan (Approval Trail)</h3>
            <div v-if="!detailData.approvals || detailData.approvals.length === 0" class="text-xs text-slate-400 italic">
              Belum ada riwayat persetujuan.
            </div>
            <div v-else class="space-y-1.5">
              <div v-for="app in detailData.approvals" :key="app.id" class="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs flex justify-between bg-white dark:bg-slate-900">
                <div>
                  <div class="font-semibold text-slate-900 dark:text-white">{{ app.approver?.name || 'User' }} ({{ app.action }})</div>
                  <div class="text-slate-500 text-[11px] dark:text-slate-400">{{ app.notes || '-' }}</div>
                </div>
                <div class="text-right text-slate-400 text-[11px]">
                  <div>{{ app.created_at?.slice(0, 16) }}</div>
                  <div class="font-semibold text-slate-700 dark:text-slate-300">{{ app.to_status }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Dokumen & Foto Terlampir -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 dark:text-slate-400">Dokumen &amp; Foto Lapangan ({{ detailData.documents?.length || 0 }})</h3>
            <div v-if="!detailData.documents || detailData.documents.length === 0" class="text-xs text-slate-400 italic">
              Belum ada dokumen atau foto yang diunggah.
            </div>
            <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div v-for="doc in detailData.documents" :key="doc.id" class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs">
                <div class="font-semibold truncate text-slate-900 dark:text-white">{{ doc.doc_type }}</div>
                <div class="text-[11px] text-slate-400">{{ doc.created_at?.slice(0, 10) }}</div>
                <a :href="doc.file_url" target="_blank" class="text-xs text-[#C8102E] hover:underline font-medium mt-1 inline-block">
                  Buka Berkas &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showDetailModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

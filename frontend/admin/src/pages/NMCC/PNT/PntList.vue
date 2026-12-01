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
  ShieldCheck,
  RotateCcw,
  Lock
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()
const loading = ref(true)
const pntList = ref<any[]>([])
const summary = ref<any>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])
const stores = ref<any[]>([])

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
  store_id: '',
  store_name: '',
  store_pic_name: '',
  store_pic_phone: '',
  store_address: '',
  store_city: '',
  store_lat: null,
  store_lng: null,
  branch_id: '',
  vendor_id: '',
  campaign_id: '',
  pnt_type: 'neon_box',
  width_m: null,
  height_m: null,
  qty: 1,
  production_cost: null,
  installation_cost: null,
  offer_date: '',
  agreement_date: '',
  is_eligible: true,
  tax_borne_by_store: true,
  store_status: 'aktif',
  board_status: 'terpasang',
  status: 'draft',
  installation_date: '',
  warranty_months: 12,
  last_inspection_date: '',
  inspection_notes: '',
  qc_notes: '',
  defect_notes: '',
  notes: ''
})

// Modal Approval
const showApprovalModal = ref(false)
const targetPnt = ref<any>(null)
const approvalAction = ref<'design_approve' | 'production_approve' | 'mark_installed' | 'qc_approve' | 'mark_defect' | 'reject'>('design_approve')
const approvalToStatus = ref('approved')
const approvalNotes = ref('')
const approvalSaving = ref(false)

// Modal Document
const showDocModal = ref(false)
const uploadingDoc = ref(false)
const docType = ref('foto_before_after')
const docNotes = ref('')
const selectedFile = ref<File | null>(null)

// Detail Modal
const showDetailModal = ref(false)
const detailData = ref<any>(null)

const statusLabels: Record<string, { label: string; class: string }> = {
  draft: { label: 'Draft / Penawaran', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  design_review: { label: 'Review Desain', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
  approved: { label: 'Disetujui', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  in_production: { label: 'Proses Produksi', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
  installed: { label: 'Terpasang', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
  qc_check: { label: 'Pemeriksaan QC', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
  qc_passed: { label: 'Lolos QC', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  active: { label: 'Aktif Terpasang', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  warranty: { label: 'Masa Garansi', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  defect: { label: 'Defect / Rusak', class: 'bg-red-50 text-[#E30613] dark:bg-red-950/40 dark:text-red-400' },
  rejected: { label: 'Ditolak', class: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' }
}

onMounted(async () => {
  await Promise.all([loadBranches(), loadVendors(), loadCampaigns(), loadStores(), fetchPntList()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) { console.error(err) }
}

async function loadVendors() {
  try {
    const res = await nmccService.getVendors({ category: 'pnt' })
    vendors.value = Array.isArray(res) ? res : []
  } catch (err) { console.error(err) }
}

async function loadCampaigns() {
  try {
    const res = await nmccService.getCampaigns({ status: 'active' })
    campaigns.value = Array.isArray(res) ? res : []
  } catch (err) { console.error(err) }
}

async function loadStores() {
  try {
    const res = await nmccService.getStores({ per_page: 200 })
    stores.value = Array.isArray(res) ? res : (res?.data || [])
  } catch (err) { console.error(err) }
}

function onSelectMasterStore() {
  const st = stores.value.find((s) => s.id === Number(formData.value.store_id))
  if (st) {
    formData.value.store_name = st.store_name
    formData.value.store_pic_name = st.owner_name || ''
    formData.value.store_pic_phone = st.owner_phone || ''
    formData.value.store_address = st.address || ''
    formData.value.store_city = st.city || ''
    formData.value.store_lat = st.lat
    formData.value.store_lng = st.lng
    if (st.branch_id) formData.value.branch_id = st.branch_id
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
    store_id: '',
    store_name: '',
    store_pic_name: '',
    store_pic_phone: '',
    store_address: '',
    store_city: '',
    store_lat: null,
    store_lng: null,
    branch_id: branches.value[0]?.id || '',
    vendor_id: '',
    campaign_id: '',
    pnt_type: 'neon_box',
    width_m: null,
    height_m: null,
    qty: 1,
    production_cost: null,
    installation_cost: null,
    offer_date: '',
    agreement_date: '',
    is_eligible: true,
    tax_borne_by_store: true,
    store_status: 'aktif',
    board_status: 'terpasang',
    status: 'draft',
    installation_date: '',
    warranty_months: 12,
    last_inspection_date: '',
    inspection_notes: '',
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
    store_id: item.store_id || '',
    store_name: item.store_name,
    store_pic_name: item.store_pic_name || '',
    store_pic_phone: item.store_pic_phone || '',
    store_address: item.store_address || '',
    store_city: item.store_city || '',
    store_lat: item.store_lat,
    store_lng: item.store_lng,
    branch_id: item.branch_id,
    vendor_id: item.vendor_id || '',
    campaign_id: item.campaign_id || '',
    pnt_type: item.pnt_type || 'neon_box',
    width_m: item.width_m,
    height_m: item.height_m,
    qty: item.qty || 1,
    production_cost: item.production_cost,
    installation_cost: item.installation_cost,
    offer_date: item.offer_date ? String(item.offer_date).slice(0, 10) : '',
    agreement_date: item.agreement_date ? String(item.agreement_date).slice(0, 10) : '',
    is_eligible: item.is_eligible ?? true,
    tax_borne_by_store: item.tax_borne_by_store ?? true,
    store_status: item.store_status || 'aktif',
    board_status: item.board_status || 'terpasang',
    status: item.status,
    installation_date: item.installation_date ? String(item.installation_date).slice(0, 10) : '',
    warranty_months: item.warranty_months ?? 12,
    last_inspection_date: item.last_inspection_date ? String(item.last_inspection_date).slice(0, 10) : '',
    inspection_notes: item.inspection_notes || '',
    qc_notes: item.qc_notes || '',
    defect_notes: item.defect_notes || '',
    notes: item.notes || ''
  }
  showFormModal.value = true
}

async function savePnt() {
  saving.value = true
  try {
    const payload = {
      ...formData.value,
      store_id: formData.value.store_id ? Number(formData.value.store_id) : null,
      vendor_id: formData.value.vendor_id ? Number(formData.value.vendor_id) : null,
      campaign_id: formData.value.campaign_id ? Number(formData.value.campaign_id) : null,
    }
    if (isEditing.value && formData.value.id) {
      await nmccService.updatePnt(formData.value.id, payload)
    } else {
      await nmccService.createPnt(payload)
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
  approvalNotes.value = ''
  if (item.status === 'draft' || item.status === 'design_review') {
    approvalAction.value = 'design_approve'
    approvalToStatus.value = 'approved'
  } else if (item.status === 'approved') {
    approvalAction.value = 'production_approve'
    approvalToStatus.value = 'in_production'
  } else if (item.status === 'in_production') {
    approvalAction.value = 'mark_installed'
    approvalToStatus.value = 'installed'
  } else {
    approvalAction.value = 'qc_approve'
    approvalToStatus.value = 'qc_passed'
  }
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
    alert(err?.response?.data?.message || 'Gagal memproses approval PNT')
  } finally {
    approvalSaving.value = false
  }
}

function openDocModal(item: any) {
  targetPnt.value = item
  docType.value = 'foto_before_after'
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
    fData.append('type', docType.value)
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
    const storesExport = await nmccService.exportDigitalStores()
    nmccService.exportToExcel('Kencana_Toko_PNT_Saluran_Digital_P1', storesExport)
    alert('Daftar toko PNT untuk saluran digital (Fitur P1) diekspor tanpa nomor pribadi pemilik sesuai UU No. 27/2022 PDP.')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengekspor data toko digital')
  } finally {
    downloadingDigitalStores.value = false
  }
}
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">
    <PageHeader
      title="Pengelolaan Papan Nama Toko (PNT)"
      subtitle="Inisiatif Kencana ke Toko: Master Toko tunggal (BRD 4.7), pajak reklame ditanggung toko, siklus QC &amp; inspeksi berkala (BRD 4.2)"
      :totalCount="summary?.total_items"
      totalLabel="Total Mitra PNT"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah PNT Baru</span>
        </button>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>

      <template #right>
        <button
          @click="exportDigitalStores"
          :disabled="downloadingDigitalStores"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
          title="Fitur P1: Ekspor toko PNT terpasang (bebas data pribadi UU PDP)"
        >
          <ShieldCheck class="w-3.5 h-3.5 text-emerald-600" />
          <span>Ekspor Saluran Digital (P1 • PDP)</span>
        </button>

        <button
          @click="fetchPntList(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Store class="w-5 h-5" /></div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Total PNT</div>
          <div class="text-xl font-bold">{{ summary?.total_items || 0 }}</div>
        </div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><Clock class="w-5 h-5" /></div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Produksi</div>
          <div class="text-xl font-bold">{{ summary?.total_in_production || 0 }}</div>
        </div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><CheckCircle2 class="w-5 h-5" /></div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Terpasang &amp; Aktif</div>
          <div class="text-xl font-bold text-emerald-600">{{ summary?.total_installed || 0 }}</div>
        </div>
      </div>
      <div class="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0"><AlertTriangle class="w-5 h-5" /></div>
        <div>
          <div class="text-[11px] font-semibold text-slate-500 uppercase">Defect / Rusak</div>
          <div class="text-xl font-bold text-rose-600">{{ summary?.total_defect || 0 }}</div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div class="relative w-full sm:w-80">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input v-model="search" @keyup.enter="fetchPntList(1)" type="text" placeholder="Cari toko, kode PNT, kota..." class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs" />
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <select v-model="selectedBranch" @change="fetchPntList(1)" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <option value="">Semua Cabang ({{ branches.length }})</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
        </select>
        <select v-model="selectedStatus" @change="fetchPntList(1)" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <option value="all">Semua Status</option>
          <option value="draft">Draft / Penawaran</option>
          <option value="design_review">Review Desain</option>
          <option value="approved">Disetujui</option>
          <option value="in_production">Dalam Produksi</option>
          <option value="installed">Terpasang</option>
          <option value="qc_check">Pemeriksaan QC</option>
          <option value="qc_passed">Lolos QC</option>
          <option value="active">Aktif</option>
          <option value="defect">Defect</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div v-if="loading" class="p-8 text-center text-neutral-500">Memuat data Papan Nama Toko...</div>
      <div v-else-if="pntList.length === 0" class="p-8 text-center text-neutral-500">Belum ada data PNT sesuai filter.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th class="px-4 py-3">Kode / Master Toko</th>
              <th class="px-4 py-3">Cabang &amp; Kota</th>
              <th class="px-4 py-3">Spesifikasi &amp; Pajak</th>
              <th class="px-4 py-3">Total Biaya</th>
              <th class="px-4 py-3">Status &amp; Kondisi Lapangan</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
            <tr v-for="item in pntList" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5">
                  <Store class="w-4 h-4 text-[#C8102E] shrink-0" />
                  <span>{{ item.store_name }}</span>
                  <span v-if="item.store?.store_code" class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{{ item.store.store_code }}</span>
                </div>
                <div class="text-[11px] text-neutral-500 font-mono">{{ item.pnt_code }}</div>
                <div class="text-[11px] text-neutral-500 mt-0.5 flex items-center gap-1 flex-wrap">
                  <span>{{ item.store_pic_name || 'Pemilik' }} ({{ item.store_pic_phone || '-' }})</span>
                  <span v-if="item.store_pic_phone?.includes('****')" class="inline-flex items-center text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                    <ShieldCheck class="w-2.5 h-2.5 mr-0.5" /> PDP
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold">{{ item.branch?.name || '-' }}</div>
                <div class="text-[11px] text-neutral-500">{{ item.store_city || item.branch?.city || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium uppercase">{{ item.pnt_type }} ({{ item.width_m || 0 }}m × {{ item.height_m || 0 }}m)</div>
                <div class="text-[11px] text-emerald-600">{{ item.tax_borne_by_store ? 'Pajak: Ditanggung Toko' : 'Pajak: Kencana' }}</div>
                <div class="text-[10px] text-neutral-400">Eligible: {{ item.is_eligible ? 'Ya' : 'Tidak' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold">{{ formatRupiah(item.total_cost) }}</div>
                <div class="text-[10px] text-neutral-500">Prod: {{ formatRupiah(item.production_cost) }} | Inst: {{ formatRupiah(item.installation_cost) }}</div>
              </td>
              <td class="px-4 py-3 space-y-1">
                <span :class="statusLabels[item.status]?.class || 'bg-neutral-100 text-neutral-700'" class="px-2 py-0.5 text-[11px] font-medium rounded-full inline-block">
                  {{ statusLabels[item.status]?.label || item.status }}
                </span>
                <div class="text-[10px] text-neutral-500">
                  Toko: <strong class="capitalize">{{ item.store_status || 'aktif' }}</strong> &bull; Papan: <strong class="capitalize">{{ item.board_status || 'terpasang' }}</strong>
                </div>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-1">
                  <button @click="viewDetail(item)" title="Lihat Detail" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Eye class="w-4 h-4" /></button>
                  <template v-if="authStore.canNmccWrite">
                    <button @click="openApprovalModal(item)" title="Workflow / Update Status" class="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><CheckSquare class="w-4 h-4" /></button>
                    <button @click="openDocModal(item)" title="Upload Dokumen / Foto" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Upload class="w-4 h-4" /></button>
                    <button @click="openEditModal(item)" title="Edit Data" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg"><Edit class="w-4 h-4" /></button>
                    <button v-if="authStore.canNmccApprove" @click="deletePnt(item.id)" title="Hapus" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 class="w-4 h-4" /></button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Create / Edit -->
    <div v-if="showFormModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold uppercase">{{ isEditing ? 'Edit Data PNT' : 'Tambah Pengajuan PNT Baru' }}</h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="savePnt" class="space-y-3.5 text-xs">
          <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <label class="block font-semibold mb-1">Pilih dari Master Toko Tunggal (Single ID - BRD 4.7)</label>
            <select v-model="formData.store_id" @change="onSelectMasterStore" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
              <option value="">-- Input Manual atau Pilih Master Toko --</option>
              <option v-for="st in stores" :key="st.id" :value="st.id">{{ st.store_code }} - {{ st.store_name }} ({{ st.city || '-' }})</option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold mb-1">Nama Toko Mitra *</label>
              <input v-model="formData.store_name" required type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Cabang Kencana *</label>
              <select v-model="formData.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="">Pilih Cabang</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Nama Pemilik / PIC Toko</label>
              <input v-model="formData.store_pic_name" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-semibold mb-1">No. HP Pemilik (Diproteksi UU PDP)</label>
              <input v-model="formData.store_pic_phone" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold mb-1">Alamat &amp; Kota</label>
              <div class="grid grid-cols-3 gap-2">
                <input v-model="formData.store_address" type="text" placeholder="Alamat Lengkap" class="col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <input v-model="formData.store_city" type="text" placeholder="Kota" class="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
            </div>
          </div>

          <div class="border-t pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-semibold mb-1">Tipe PNT *</label>
              <select v-model="formData.pnt_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="neon_box">Neon Box</option>
                <option value="plang_cat">Plang Cat</option>
                <option value="spanduk_vinyl">Spanduk Vinyl</option>
                <option value="letter_timbul">Letter Timbul</option>
                <option value="billboard_mini">Billboard Mini</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Lebar (m) &amp; Tinggi (m)</label>
              <div class="grid grid-cols-2 gap-1.5">
                <input v-model.number="formData.width_m" type="number" step="0.1" placeholder="L" class="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
                <input v-model.number="formData.height_m" type="number" step="0.1" placeholder="T" class="w-full px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
              </div>
            </div>
            <div>
              <label class="block font-semibold mb-1">Vendor Pelaksana</label>
              <select v-model="formData.vendor_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="">Pilih Vendor</option>
                <option v-for="v in vendors" :key="v.id" :value="v.id">{{ v.name }}</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Biaya Produksi (Rp)</label>
              <input v-model.number="formData.production_cost" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Biaya Instalasi (Rp)</label>
              <input v-model.number="formData.installation_cost" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block font-semibold mb-1">Tgl Penawaran &amp; Kesepakatan</label>
              <input v-model="formData.offer_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>

          <div class="border-t pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-semibold mb-1">Status Lifecycle PNT</label>
              <select v-model="formData.status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="draft">Draft / Penawaran</option>
                <option value="design_review">Review Desain</option>
                <option value="approved">Disetujui</option>
                <option value="in_production">Dalam Produksi</option>
                <option value="installed">Terpasang</option>
                <option value="qc_check">Pemeriksaan QC</option>
                <option value="qc_passed">Lolos QC</option>
                <option value="active">Aktif Terpasang</option>
                <option value="warranty">Masa Garansi</option>
                <option value="defect">Defect / Rusak</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Status Operasional Toko (Pasca Pasang)</label>
              <select v-model="formData.store_status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="aktif">Toko Aktif</option>
                <option value="tutup">Toko Tutup</option>
                <option value="beralih_merek">Beralih Merek</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Kondisi Papan (Pasca Pasang)</label>
              <select v-model="formData.board_status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="terpasang">Terpasang Baik</option>
                <option value="rusak">Rusak / Lampu Mati</option>
                <option value="dibongkar">Dibongkar</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">Tgl Inspeksi Berkala Terakhir</label>
              <input v-model="formData.last_inspection_date" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div class="sm:col-span-2 flex items-center gap-4 pt-4">
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" v-model="formData.is_eligible" class="rounded text-[#C8102E]" />
                <span>Toko Eligible</span>
              </label>
              <label class="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" v-model="formData.tax_borne_by_store" class="rounded text-emerald-600" />
                <span>Pajak Reklame Ditanggung Toko</span>
              </label>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs">Batal</button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white font-medium text-xs disabled:opacity-50">
              {{ saving ? 'Menyimpan...' : 'Simpan PNT' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Approval -->
    <div v-if="showApprovalModal && targetPnt" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold uppercase">Proses Approval &amp; Tahap PNT</h2>
          <button @click="showApprovalModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <div class="font-semibold">{{ targetPnt.store_name }}</div>
            <div class="text-[11px] text-slate-500 font-mono">{{ targetPnt.pnt_code }}</div>
          </div>
          <div>
            <label class="block font-semibold mb-1">Aksi Tahap Workflow *</label>
            <select v-model="approvalAction" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="design_approve">Setujui Desain (Design Approve)</option>
              <option value="production_approve">Mulai Produksi (Production Approve)</option>
              <option value="mark_installed">Tandai Terpasang (Mark Installed)</option>
              <option value="qc_approve">Lolos QC (QC Approve)</option>
              <option value="mark_defect">Laporkan Kerusakan (Mark Defect)</option>
              <option value="reject">Tolak Pengajuan (Reject)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Status Baru *</label>
            <select v-model="approvalToStatus" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="approved">Disetujui</option>
              <option value="in_production">Dalam Produksi</option>
              <option value="installed">Terpasang</option>
              <option value="qc_check">Pemeriksaan QC</option>
              <option value="qc_passed">Lolos QC</option>
              <option value="active">Aktif</option>
              <option value="defect">Defect</option>
              <option value="draft">Kembalikan ke Draft</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Catatan</label>
            <textarea v-model="approvalNotes" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showApprovalModal = false" class="px-3.5 py-1.5 text-xs rounded-lg border border-slate-300">Batal</button>
          <button @click="submitApproval" :disabled="approvalSaving" class="px-4 py-1.5 text-xs rounded-lg bg-[#C8102E] text-white font-semibold">
            {{ approvalSaving ? 'Memproses...' : 'Konfirmasi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Upload Dokumen -->
    <div v-if="showDocModal && targetPnt" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold uppercase">Upload Dokumen / Foto PNT (Matriks 4.9)</h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div>
            <label class="block font-semibold mb-1">Jenis Dokumen Bukti *</label>
            <select v-model="docType" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="agreement_toko">Surat Persetujuan Toko &amp; Pajak (Wajib)</option>
              <option value="foto_before_after">Foto Before &amp; After Pemasangan (Wajib)</option>
              <option value="hasil_qc">Hasil Pemeriksaan QC (Wajib)</option>
              <option value="foto_instalasi">Foto Instalasi</option>
              <option value="mockup">Mockup Desain</option>
              <option value="invoice">Invoice / Bukti Pembayaran</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">File Dokumen / Foto *</label>
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Catatan</label>
            <textarea v-model="docNotes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs rounded-lg border border-slate-300">Batal</button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs rounded-lg bg-[#C8102E] text-white font-semibold">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload File' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Detail -->
    <div v-if="showDetailModal && detailData" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-base font-semibold">{{ detailData.store_name }}</h2>
            <div class="text-[11px] text-slate-500 font-mono">{{ detailData.pnt_code }}</div>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <div class="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <div><div class="text-[11px] text-slate-400">Cabang</div><div class="font-semibold">{{ detailData.branch?.name }}</div></div>
          <div><div class="text-[11px] text-slate-400">Status Lifecycle</div><div class="font-semibold">{{ statusLabels[detailData.status]?.label || detailData.status }}</div></div>
          <div><div class="text-[11px] text-slate-400">Pemilik &amp; Kontak</div><div>{{ detailData.store_pic_name || '-' }} ({{ detailData.store_pic_phone || '-' }})</div></div>
          <div><div class="text-[11px] text-slate-400">Alamat</div><div>{{ detailData.store_address }}, {{ detailData.store_city }}</div></div>
          <div><div class="text-[11px] text-slate-400">Status Toko / Papan</div><div class="capitalize">{{ detailData.store_status || 'aktif' }} / {{ detailData.board_status || 'terpasang' }}</div></div>
          <div><div class="text-[11px] text-slate-400">Total Biaya</div><div class="font-semibold">{{ formatRupiah(detailData.total_cost) }}</div></div>
        </div>

        <div class="text-xs">
          <h3 class="font-semibold uppercase text-slate-500 mb-2">Dokumen Terlampir ({{ detailData.documents?.length || 0 }})</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div v-for="doc in detailData.documents" :key="doc.id" class="p-2 rounded border border-slate-200 dark:border-slate-700">
              <div class="font-semibold truncate">{{ doc.type }}</div>
              <a :href="doc.file_path" target="_blank" class="text-[#C8102E] hover:underline">Buka Berkas &rarr;</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

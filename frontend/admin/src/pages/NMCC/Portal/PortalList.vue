<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Newspaper,
  Plus,
  Search,
  ExternalLink,
  Upload,
  CheckCircle2,
  XCircle,
  Link2,
  Calendar,
  X,
  Trash2,
  Edit,
  Eye,
  Wallet,
  RotateCcw,
  Award,
  Lock
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()

const loading = ref(true)
const portalList = ref<any[]>([])
const summary = ref<any>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])

const search = ref('')
const selectedType = ref('all')
const selectedStatus = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  branch_id: '',
  vendor_id: '',
  campaign_id: '',
  portal_name: '',
  portal_url: '',
  category: 'nasional',
  coverage_area: 'Nasional',
  domain_authority: null,
  domain_rating: null,
  da_dr_source: 'Ahrefs / Moz',
  da_dr_checked_at: '',
  traffic_estimate: null,
  article_title: '',
  article_url: '',
  published_at: new Date().toISOString().slice(0, 10),
  type: 'press_release',
  backlink_exists: false,
  backlink_url: '',
  backlink_purpose: '',
  backlink_attribute: 'dofollow',
  is_paid: true,
  is_national: true,
  status: 'published',
  cost: null,
  notes: '',
})

// Modal Upload Screenshot
const showProofModal = ref(false)
const targetPortal = ref<any>(null)
const selectedProofFile = ref<File | null>(null)
const uploadingProof = ref(false)

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

async function fetchData(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getPortalList({
      page,
      search: search.value,
      type: selectedType.value,
      status: selectedStatus.value,
    })
    portalList.value = res.data.data
    totalPages.value = res.data.last_page
    summary.value = res.summary
  } catch (err) {
    console.error('Failed to load Portal list:', err)
  } finally {
    loading.value = false
  }
}

async function loadOptions() {
  try {
    const [b, v, c] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getVendors({ type: 'Portal' }),
      nmccService.getCampaigns(),
    ])
    branches.value = b
    vendors.value = v
    campaigns.value = c
  } catch (err) {
    console.error('Failed to load options:', err)
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    branch_id: '',
    vendor_id: '',
    campaign_id: '',
    portal_name: '',
    portal_url: '',
    category: 'nasional',
    coverage_area: 'Nasional',
    domain_authority: null,
    domain_rating: null,
    da_dr_source: 'Ahrefs / Moz',
    da_dr_checked_at: '',
    traffic_estimate: null,
    article_title: '',
    article_url: '',
    published_at: new Date().toISOString().slice(0, 10),
    type: 'press_release',
    backlink_exists: true,
    backlink_url: 'https://kencanaindonesia.co.id',
    backlink_purpose: 'SEO / Brand Awareness',
    backlink_attribute: 'dofollow',
    is_paid: true,
    is_national: true,
    status: 'published',
    cost: null,
    notes: '',
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    branch_id: item.branch_id || '',
    vendor_id: item.vendor_id || '',
    campaign_id: item.campaign_id || '',
    portal_name: item.portal_name,
    portal_url: item.portal_url || '',
    category: item.category || 'nasional',
    coverage_area: item.coverage_area || 'Nasional',
    domain_authority: item.domain_authority,
    domain_rating: item.domain_rating,
    da_dr_source: item.da_dr_source || '',
    da_dr_checked_at: item.da_dr_checked_at ? String(item.da_dr_checked_at).slice(0, 10) : '',
    traffic_estimate: item.traffic_estimate ?? null,
    article_title: item.article_title || '',
    article_url: item.article_url || '',
    published_at: item.published_at ? item.published_at.slice(0, 10) : '',
    type: item.type,
    backlink_exists: !!item.backlink_exists,
    backlink_url: item.backlink_url || '',
    backlink_purpose: item.backlink_purpose || '',
    backlink_attribute: item.backlink_attribute || 'dofollow',
    is_paid: true,
    is_national: Boolean(item.is_national),
    status: item.status,
    cost: item.cost,
    notes: item.notes || '',
  }
  showFormModal.value = true
}

async function handleSaveForm() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updatePortal(formData.value.id, formData.value)
    } else {
      await nmccService.createPortal(formData.value)
    }
    showFormModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan publikasi portal.')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  if (!confirm('Yakin ingin menghapus publikasi portal ini?')) return
  try {
    await nmccService.deletePortal(id)
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus publikasi portal.')
  }
}

function openProofModal(item: any) {
  targetPortal.value = item
  selectedProofFile.value = null
  showProofModal.value = true
}

function handleFileSelect(e: any) {
  if (e.target.files?.length) {
    selectedProofFile.value = e.target.files[0]
  }
}

async function handleUploadProof() {
  if (!targetPortal.value || !selectedProofFile.value) return
  uploadingProof.value = true
  try {
    const fd = new FormData()
    fd.append('file', selectedProofFile.value)
    await nmccService.uploadPortalProof(targetPortal.value.id, fd)
    showProofModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunggah screenshot.')
  } finally {
    uploadingProof.value = false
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
      title="Monitoring Publikasi Portal Online (Berbayar / Berkontrak)"
      subtitle="Publikasi berbayar / advertorial berkontrak (P0). Publikasi non-berbayar / earned media dikelola pada modul PR Management (P1)."
      :totalCount="summary?.total_published"
      totalLabel="Artikel Tayang"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Publikasi Portal</span>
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
          title="Segarkan data publikasi portal"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Newspaper class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Artikel Tayang</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.total_published || 0 }} <span class="text-xs font-normal text-slate-400">Publikasi</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Siaran pers &amp; advertorial</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Link2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Memiliki Backlink</div>
          <div class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ summary?.total_with_backlink || 0 }} <span class="text-xs font-normal text-emerald-600 font-semibold">Aktif</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Tautan SEO ke web Kencana</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Award class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata Otoritas (DA)</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.avg_domain_authority || 0 }} <span class="text-xs font-normal text-slate-400">/ 100</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Domain Authority media online</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Biaya Media Online</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatRupiah(summary?.total_cost) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Total investasi publikasi digital</div>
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
            placeholder="Cari portal atau judul artikel..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedType"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Tipe Publikasi</option>
          <option value="press_release">Press Release</option>
          <option value="advertorial">Advertorial</option>
          <option value="review">Review Produk</option>
          <option value="feature">Feature / Liputan Khusus</option>
          <option value="berita">Berita Industri</option>
        </select>
      </div>
    </div>

    <!-- TABEL PORTAL -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Newspaper class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Publikasi Portal Berita</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Monitoring artikel online, verifikasi tautan backlink, dan bukti siar pers</p>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
            <tr>
              <th class="py-2.5 px-3">Kode &amp; Nama Portal</th>
              <th class="py-2.5 px-3">Judul Artikel</th>
              <th class="py-2.5 px-3">Skor Otoritas (DA/DR)</th>
              <th class="py-2.5 px-3">Backlink</th>
              <th class="py-2.5 px-3">Tipe &amp; Tanggal</th>
              <th class="py-2.5 px-3">Biaya</th>
              <th class="py-2.5 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="7" class="py-8 text-center text-slate-400">Memuat publikasi portal online...</td>
            </tr>
            <tr v-else-if="portalList.length === 0">
              <td colspan="7" class="py-8 text-center text-slate-400">Tidak ada artikel portal yang sesuai.</td>
            </tr>
            <tr
              v-for="item in portalList"
              :key="item.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
            >
              <td class="py-3 px-4">
                <span class="font-semibold text-slate-900 dark:text-slate-100 block">{{ item.portal_name }}</span>
                <span class="text-[10px] text-slate-400 font-mono">{{ item.portal_code }}</span>
              </td>
              <td class="py-3 px-4 max-w-xs">
                <div class="font-semibold line-clamp-2" :title="item.article_title">
                  {{ item.article_title || 'Belum diisi' }}
                </div>
                <a
                  v-if="item.article_url"
                  :href="item.article_url"
                  target="_blank"
                  class="inline-flex items-center text-[10px] text-blue-600 hover:underline mt-0.5"
                >
                  <ExternalLink class="w-3 h-3 mr-1" />
                  <span>Buka Tautan Artikel</span>
                </a>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 mr-1 font-mono">
                  DA: {{ item.domain_authority || '-' }}
                </span>
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  DR: {{ item.domain_rating || '-' }}
                </span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold"
                  :class="item.backlink_exists ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'"
                >
                  <Link2 class="w-3 h-3 mr-1" />
                  <span>{{ item.backlink_exists ? 'Ada Backlink' : 'Tanpa Backlink' }}</span>
                </span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="font-semibold capitalize block text-[11px]">{{ item.type.replace('_', ' ') }}</span>
                <span class="text-[10px] text-slate-400">{{ item.published_at ? item.published_at.slice(0, 10) : '-' }}</span>
              </td>
              <td class="py-3 px-4 font-semibold whitespace-nowrap">
                {{ formatRupiah(item.cost) }}
              </td>
              <td class="py-3 px-4 text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <button
                    v-if="authStore.canNmccWrite"
                    @click="openProofModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Upload Bukti Screenshot"
                  >
                    <Upload class="w-3.5 h-3.5" />
                  </button>
                  <a
                    v-if="item.proof_screenshot"
                    :href="item.proof_screenshot"
                    target="_blank"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Lihat Screenshot"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </a>
                  <button
                    v-if="authStore.canNmccWrite"
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Edit"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="authStore.canNmccApprove"
                    @click="handleDelete(item.id)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL FORM PORTAL -->
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-xl shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Form Publikasi Portal</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ isEditing ? 'Edit Publikasi' : 'Tambah Publikasi Portal' }}</h3>
          </div>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleSaveForm" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Portal Berita *</label>
              <input v-model="formData.portal_name" required placeholder="Contoh: Kompas.com, Detik.com" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Konten *</label>
              <select v-model="formData.type" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white">
                <option value="press_release">Press Release</option>
                <option value="advertorial">Advertorial</option>
                <option value="review">Review Produk</option>
                <option value="feature">Feature</option>
                <option value="berita">Berita Industri</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Artikel Tayang</label>
            <input v-model="formData.article_title" placeholder="Judul artikel persis seperti di portal" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">URL / Link Artikel</label>
            <input v-model="formData.article_url" type="url" placeholder="https://..." class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono" />
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Domain Authority (DA)</label>
              <input v-model.number="formData.domain_authority" type="number" min="0" max="100" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Domain Rating (DR)</label>
              <input v-model.number="formData.domain_rating" type="number" min="0" max="100" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Publikasi</label>
              <input v-model="formData.published_at" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keberadaan Backlink</label>
              <select v-model="formData.backlink_exists" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white">
                <option :value="true">Ada Backlink ke Web Kencana</option>
                <option :value="false">Tanpa Backlink</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biaya Publikasi Berbayar (Rp)</label>
              <input v-model.number="formData.cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kategori Portal</label>
              <select v-model="formData.category" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700">
                <option value="nasional">Media Nasional</option>
                <option value="lokal">Media Daerah / Lokal</option>
                <option value="bisnis_industri">Bisnis &amp; Konstruksi</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Area Cakupan Berita</label>
              <input v-model="formData.coverage_area" placeholder="Nasional / Jawa Timur / dll" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Atribut Backlink</label>
              <select v-model="formData.backlink_attribute" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700">
                <option value="dofollow">dofollow</option>
                <option value="nofollow">nofollow</option>
                <option value="sponsored">sponsored</option>
                <option value="ugc">ugc</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tujuan Backlink</label>
              <input v-model="formData.backlink_purpose" placeholder="Contoh: SEO Produk Atap Baja Ringan" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Sumber Cek DA/DR</label>
              <input v-model="formData.da_dr_source" placeholder="Contoh: Ahrefs / Moz" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tgl Pengecekan DA/DR &amp; Estimasi Traffic</label>
              <div class="grid grid-cols-2 gap-1.5">
                <input v-model="formData.da_dr_checked_at" type="date" class="w-full px-2 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
                <input v-model.number="formData.traffic_estimate" type="number" min="0" placeholder="Traffic/bln" class="w-full px-2 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">Batal</button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ saving ? 'Menyimpan...' : 'Simpan Publikasi' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL UPLOAD SCREENSHOT -->
    <div
      v-if="showProofModal && targetPortal"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Upload Screenshot Artikel</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ targetPortal.portal_name }}</h3>
          </div>
          <button @click="showProofModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleUploadProof" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Gambar Screenshot (JPG, PNG)</label>
            <input type="file" accept="image/*" required @change="handleFileSelect" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 hover:file:bg-slate-200 file:text-slate-700 cursor-pointer dark:text-slate-400" />
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showProofModal = false" class="px-3.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">Batal</button>
            <button type="submit" :disabled="uploadingProof || !selectedProofFile" class="px-4 py-1.5 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ uploadingProof ? 'Mengunggah...' : 'Upload Screenshot' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

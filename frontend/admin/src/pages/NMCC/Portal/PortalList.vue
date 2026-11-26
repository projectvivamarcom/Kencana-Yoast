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
  Eye
} from 'lucide-vue-next'
import { nmccService } from '../../../services/nmccService'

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
  domain_authority: null,
  domain_rating: null,
  article_title: '',
  article_url: '',
  published_at: new Date().toISOString().slice(0, 10),
  type: 'press_release',
  backlink_exists: false,
  backlink_url: '',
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
    domain_authority: 50,
    domain_rating: 45,
    article_title: '',
    article_url: '',
    published_at: new Date().toISOString().slice(0, 10),
    type: 'press_release',
    backlink_exists: true,
    backlink_url: 'https://kencanaindonesia.co.id',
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
    domain_authority: item.domain_authority,
    domain_rating: item.domain_rating,
    article_title: item.article_title || '',
    article_url: item.article_url || '',
    published_at: item.published_at ? item.published_at.slice(0, 10) : '',
    type: item.type,
    backlink_exists: !!item.backlink_exists,
    backlink_url: item.backlink_url || '',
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

    <!-- HEADER & ACTION -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Hubungan Media &amp; PR</span>
            <span>&bull;</span>
            <span>Portal Berita Online</span>
          </div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Monitoring Publikasi Portal Berita &amp; Artikel
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Pantau artikel siaran pers (Press Release), advertorial, skor DA/DR portal, kualitas backlink SEO, dan bukti tayang media online.
          </p>
        </div>

        <button
          @click="openCreateModal"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white shadow-2xs transition cursor-pointer self-start sm:self-auto"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Publikasi Portal</span>
        </button>
      </div>

      <!-- KPI Bar -->
      <div v-if="summary" class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Artikel Tayang</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ summary.total_published }} <span class="text-xs font-normal text-slate-500">Publikasi</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Memiliki Backlink</span>
          <span class="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{{ summary.total_with_backlink }} <span class="text-xs font-normal text-slate-500">Aktif</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Rata-rata Otoritas (DA)</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ summary.avg_domain_authority }} <span class="text-xs font-normal text-slate-500">/ 100</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Total Biaya Media Online</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(summary.total_cost) }}</span>
        </div>
      </div>
    </div>

    <!-- FILTERS -->
    <div class="bg-white dark:bg-slate-900 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5 flex-1">
        <div class="relative w-64">
          <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            v-model="search"
            @keyup.enter="fetchData(1)"
            type="text"
            placeholder="Cari portal atau judul artikel..."
            class="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#E30613]"
          />
        </div>

        <select
          v-model="selectedType"
          @change="fetchData(1)"
          class="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">Semua Tipe</option>
          <option value="press_release">Press Release</option>
          <option value="advertorial">Advertorial</option>
          <option value="review">Review Produk</option>
          <option value="feature">Feature / Liputan Khusus</option>
          <option value="berita">Berita Industri</option>
        </select>
      </div>

      <button
        @click="fetchData(1)"
        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
      >
        Terapkan
      </button>
    </div>

    <!-- TABEL PORTAL -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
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
                <span class="font-bold text-slate-900 dark:text-slate-100 block">{{ item.portal_name }}</span>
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
                  class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold"
                  :class="item.backlink_exists ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'"
                >
                  <Link2 class="w-3 h-3 mr-1" />
                  <span>{{ item.backlink_exists ? 'Ada Backlink' : 'Tanpa Backlink' }}</span>
                </span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="font-bold capitalize block text-[11px]">{{ item.type.replace('_', ' ') }}</span>
                <span class="text-[10px] text-slate-400">{{ item.published_at ? item.published_at.slice(0, 10) : '-' }}</span>
              </td>
              <td class="py-3 px-4 font-bold whitespace-nowrap">
                {{ formatRupiah(item.cost) }}
              </td>
              <td class="py-3 px-4 text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <button
                    @click="openProofModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 hover:bg-slate-100"
                    title="Upload Bukti Screenshot"
                  >
                    <Upload class="w-3.5 h-3.5" />
                  </button>
                  <a
                    v-if="item.proof_screenshot"
                    :href="item.proof_screenshot"
                    target="_blank"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100"
                    title="Lihat Screenshot"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </a>
                  <button
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100"
                    title="Edit"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="handleDelete(item.id)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100"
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
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Form Publikasi Portal</span>
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">{{ isEditing ? 'Edit Publikasi' : 'Tambah Publikasi Portal' }}</h3>
          </div>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600">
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
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Biaya Publikasi (Rp)</label>
              <input v-model.number="formData.cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer">Batal</button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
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
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Upload Screenshot Artikel</span>
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100">{{ targetPortal.portal_name }}</h3>
          </div>
          <button @click="showProofModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="handleUploadProof" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Gambar Screenshot (JPG, PNG)</label>
            <input type="file" accept="image/*" required @change="handleFileSelect" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 hover:file:bg-slate-200 file:text-slate-700 cursor-pointer" />
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showProofModal = false" class="px-3.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer">Batal</button>
            <button type="submit" :disabled="uploadingProof || !selectedProofFile" class="px-4 py-1.5 text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ uploadingProof ? 'Mengunggah...' : 'Upload Screenshot' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

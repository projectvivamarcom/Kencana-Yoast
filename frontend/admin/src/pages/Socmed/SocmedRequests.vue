<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Upload,
  Link as LinkIcon,
  MessageSquare,
  FileText,
  ChevronRight,
  ExternalLink,
  X,
  Send,
  Eye
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()

const loading = ref(true)
const requests = ref<any[]>([])
const pillars = ref<any[]>([])

const filters = reactive({
  platform: 'all',
  pillar_id: 'all',
  status: 'all',
  overdue_only: false,
  search: '',
  page: 1,
})

// Modal Review & Ganti Status
const showStatusModal = ref(false)
const selectedRequest = ref<any>(null)
const targetStatus = ref('proses')
const statusNote = ref('')
const statusSubmitting = ref(false)
const statusError = ref<string | null>(null)

// Modal Upload Hasil Produksi
const showUploadModal = ref(false)
const uploadTarget = ref<any>(null)
const uploadLink = ref('')
const uploadFile = ref<File | null>(null)
const uploadSubmitting = ref(false)

// Drawer Detail
const showDetailDrawer = ref(false)

async function loadInitial() {
  try {
    const pRes = await socmedApi.getPillars()
    pillars.value = pRes
  } catch (e) {
    console.error('Failed to load pillars:', e)
  }
}

async function loadRequests() {
  loading.value = true
  try {
    const res = await socmedApi.getRequests({
      platform: filters.platform,
      pillar_id: filters.pillar_id,
      status: filters.status,
      overdue_only: filters.overdue_only,
      search: filters.search,
      page: filters.page,
    })
    requests.value = res.data
  } catch (e) {
    console.error('Failed to load requests:', e)
  } finally {
    loading.value = false
  }
}

function openStatusChange(item: any, newStatus: string) {
  selectedRequest.value = item
  targetStatus.value = newStatus
  statusNote.value = ''
  statusError.value = null
  showStatusModal.value = true
}

async function submitStatusChange() {
  if (targetStatus.value === 'revisi' && !statusNote.value.trim()) {
    statusError.value = 'Catatan revisi WAJIB diisi agar tim produksi mengetahui hal yang perlu diperbaiki.'
    return
  }

  statusSubmitting.value = true
  statusError.value = null
  try {
    await socmedApi.updateRequestStatus(selectedRequest.value.id, targetStatus.value, statusNote.value)
    showStatusModal.value = false
    loadRequests()
  } catch (e: any) {
    statusError.value = e.response?.data?.message || 'Gagal mengubah status.'
  } finally {
    statusSubmitting.value = false
  }
}

function openUploadResult(item: any) {
  uploadTarget.value = item
  uploadLink.value = item.result_link || ''
  uploadFile.value = null
  showUploadModal.value = true
}

function handleFileChange(e: any) {
  if (e.target.files && e.target.files[0]) {
    uploadFile.value = e.target.files[0]
  }
}

async function submitUploadResult() {
  if (!uploadTarget.value) return
  if (!uploadLink.value && !uploadFile.value) {
    alert('Harap masukkan URL Google Drive atau pilih file hasil karya.')
    return
  }

  uploadSubmitting.value = true
  try {
    const formData = new FormData()
    if (uploadLink.value) formData.append('result_link', uploadLink.value)
    if (uploadFile.value) formData.append('result_file', uploadFile.value)

    await socmedApi.uploadResult(uploadTarget.value.id, formData)
    showUploadModal.value = false
    loadRequests()
  } catch (e: any) {
    alert('Gagal mengunggah hasil karya: ' + (e.response?.data?.message || e.message))
  } finally {
    uploadSubmitting.value = false
  }
}

function openDetail(item: any) {
  selectedRequest.value = item
  showDetailDrawer.value = true
}

function isOverdue(item: any) {
  if (['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'].includes(item.status)) return false
  return new Date(item.deadline_at) < new Date()
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'proses': return { text: 'Proses Produksi', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    case 'selesai': return { text: 'Selesai', color: 'bg-teal-50 text-teal-700 border-teal-200' }
    case 'revisi': return { text: 'Perlu Revisi', color: 'bg-rose-50 text-rose-700 border-rose-200' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    case 'tracking_selesai': return { text: 'Tracking Selesai', color: 'bg-slate-100 text-slate-700 border-slate-200' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700 border-slate-200' }
  }
}

onMounted(() => {
  loadInitial()
  loadRequests()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <Layers class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Manajemen Request &amp; Produksi Konten
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Workflow pengerjaan visual: Request Baru &rarr; Proses &rarr; Selesai &rarr; Revisi &rarr; Ready to Post
            </p>
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-3">
        <label class="flex items-center space-x-2 text-xs font-semibold cursor-pointer p-2.5 rounded-xl border" :class="filters.overdue_only ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-600 border-slate-200'">
          <input type="checkbox" v-model="filters.overdue_only" @change="loadRequests" class="rounded text-rose-600" />
          <span>Hanya Lewat Deadline</span>
        </label>
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center gap-3">
      <!-- Search Input -->
      <div class="relative flex-1 min-w-[220px]">
        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="filters.search"
          @input="loadRequests"
          type="text"
          placeholder="Cari brief, judul, atau target..."
          class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-200"
        />
      </div>

      <!-- Platform Filter -->
      <select
        v-model="filters.platform"
        @change="loadRequests"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-700 dark:text-slate-200"
      >
        <option value="all">Semua Platform</option>
        <option value="instagram">Instagram</option>
        <option value="tiktok">TikTok</option>
        <option value="youtube">YouTube</option>
      </select>

      <!-- Status Filter -->
      <select
        v-model="filters.status"
        @change="loadRequests"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-700 dark:text-slate-200"
      >
        <option value="all">Semua Status Workflow</option>
        <option value="request_baru">Request Baru</option>
        <option value="proses">Sedang Diproses</option>
        <option value="selesai">Selesai Produksi</option>
        <option value="revisi">Perlu Revisi</option>
        <option value="ready_to_post">Ready to Post</option>
      </select>
    </div>

    <!-- Cards Grid Workflow Produksi -->
    <div v-if="loading" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
      Memuat daftar pengerjaan konten...
    </div>

    <div v-else-if="requests.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
      Tidak ada request produksi yang ditemukan.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="item in requests"
        :key="item.id"
        class="bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
        :class="isOverdue(item) 
          ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/10' 
          : 'border-slate-200/80 dark:border-slate-800'"
      >
        <!-- Card Top -->
        <div class="p-5 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" :style="{ backgroundColor: `${item.pillar?.color}15`, color: item.pillar?.color }">
              {{ item.platform }} • {{ item.pillar?.name }}
            </span>
            <span v-if="isOverdue(item)" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
              LEWAT DEADLINE
            </span>
            <span v-else class="text-[10px] font-semibold px-2 py-0.5 rounded-md border" :class="getStatusBadge(item.status).color">
              {{ getStatusBadge(item.status).text }}
            </span>
          </div>

          <div>
            <h3 @click="openDetail(item)" class="font-bold text-sm text-slate-900 dark:text-white hover:text-rose-600 cursor-pointer line-clamp-2">
              {{ item.title }}
            </h3>
            <p class="text-[11px] text-slate-400 mt-1 line-clamp-2">
              {{ item.objective }}
            </p>
          </div>

          <!-- Brief Preview Snippet -->
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <div class="font-semibold text-[11px] text-slate-500 uppercase tracking-wider">Brief Ringkas:</div>
            <p class="line-clamp-3 italic">{{ item.brief }}</p>
          </div>

          <!-- Meta Info -->
          <div class="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
            <div>
              <span class="text-slate-400">Format:</span>
              <p class="font-medium text-slate-700 dark:text-slate-300">{{ item.format }}</p>
            </div>
            <div>
              <span class="text-slate-400">PIC:</span>
              <p class="font-medium text-slate-700 dark:text-slate-300">{{ item.assignee?.name || 'Belum Ditugaskan' }}</p>
            </div>
            <div>
              <span class="text-slate-400">Deadline:</span>
              <p class="font-semibold" :class="isOverdue(item) ? 'text-rose-600 font-bold' : 'text-slate-700 dark:text-slate-300'">
                {{ new Date(item.deadline_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }}
              </p>
            </div>
            <div>
              <span class="text-slate-400">Produk:</span>
              <p class="font-medium text-slate-700 dark:text-slate-300">{{ item.target_product || '-' }}</p>
            </div>
          </div>

          <!-- Hasil link jika ada -->
          <div v-if="item.result_link || item.result_file_path" class="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/20 border border-teal-200 text-teal-700 dark:text-teal-300 text-[11px] flex items-center justify-between">
            <span class="font-semibold flex items-center space-x-1.5">
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>Hasil Produksi Tersedia</span>
            </span>
            <a :href="item.result_link || item.result_file_path" target="_blank" class="font-bold underline hover:no-underline">
              Buka File &rarr;
            </a>
          </div>
        </div>

        <!-- Workflow Action Bar (Footer) -->
        <div class="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 rounded-b-2xl flex items-center justify-between text-xs">
          <button
            @click="openUploadResult(item)"
            class="flex items-center space-x-1 text-slate-600 hover:text-slate-900 font-medium p-1.5 rounded-lg hover:bg-slate-200/50"
            title="Unggah Hasil Produksi"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>Upload Karya</span>
          </button>

          <!-- Status Action Dropdown / Buttons -->
          <div class="flex items-center space-x-1.5">
            <!-- Jika Request Baru -> Ambil untuk Proses -->
            <button
              v-if="item.status === 'request_baru'"
              @click="openStatusChange(item, 'proses')"
              class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[11px]"
            >
              Mulai Pengerjaan
            </button>

            <!-- Jika Proses -> Tandai Selesai -->
            <button
              v-if="item.status === 'proses'"
              @click="openStatusChange(item, 'selesai')"
              class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-[11px]"
            >
              Tandai Selesai
            </button>

            <!-- Jika Selesai -> Siap Diposting atau Minta Revisi -->
            <template v-if="['selesai', 'revisi'].includes(item.status)">
              <button
                @click="openStatusChange(item, 'revisi')"
                class="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 font-semibold text-[11px]"
              >
                Revisi
              </button>
              <button
                @click="openStatusChange(item, 'ready_to_post')"
                class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
              >
                Ready to Post
              </button>
            </template>

            <!-- Buka Detail -->
            <button
              @click="openDetail(item)"
              class="p-1.5 text-slate-400 hover:text-slate-700"
              title="Lihat Detail Lengkap"
            >
              <Eye class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Status Change & Revision Note -->
    <div v-if="showStatusModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white">
          Ubah Status Menjadi: <span class="capitalize text-rose-600">{{ targetStatus.replace('_', ' ') }}</span>
        </h2>
        <p class="text-xs text-slate-500">
          Konten: <strong>{{ selectedRequest?.title }}</strong>
        </p>

        <div v-if="statusError" class="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs">
          {{ statusError }}
        </div>

        <div class="space-y-2 text-xs">
          <label class="block font-semibold text-slate-700 dark:text-slate-300">
            Catatan Perubahan <span v-if="targetStatus === 'revisi'" class="text-rose-600">* (Wajib untuk status Revisi)</span>
          </label>
          <textarea
            v-model="statusNote"
            rows="3"
            placeholder="Tuliskan catatan revisi atau instruksi pengerjaan..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
          ></textarea>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showStatusModal = false" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">Batal</button>
          <button
            @click="submitStatusChange"
            :disabled="statusSubmitting"
            class="bg-[#E30613] hover:bg-red-700 text-white px-5 py-2 rounded-xl text-xs font-semibold"
          >
            {{ statusSubmitting ? 'Memproses...' : 'Konfirmasi Ubah Status' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Upload Hasil Produksi -->
    <div v-if="showUploadModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Upload class="w-4 h-4 text-rose-600" />
          <span>Upload Hasil Karya / File Produksi</span>
        </h2>
        <p class="text-xs text-slate-500">
          Konten: <strong>{{ uploadTarget?.title }}</strong>
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Tautan Google Drive / Cloud Link</label>
            <input
              v-model="uploadLink"
              type="url"
              placeholder="https://drive.google.com/drive/folders/..."
              class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs"
            />
          </div>

          <div class="text-center font-bold text-slate-400 py-1">— ATAU —</div>

          <div>
            <label class="block font-semibold mb-1">Unggah Berkas Langsung (Video/Gambar max 50MB)</label>
            <input
              type="file"
              @change="handleFileChange"
              accept="video/*,image/*,.pdf,.zip"
              class="w-full bg-slate-50 p-2 rounded-xl border text-xs"
            />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-3">
          <button @click="showUploadModal = false" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">Batal</button>
          <button
            @click="submitUploadResult"
            :disabled="uploadSubmitting"
            class="bg-[#E30613] text-white px-5 py-2 rounded-xl text-xs font-semibold"
          >
            {{ uploadSubmitting ? 'Mengunggah...' : 'Simpan Hasil Produksi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Drawer -->
    <div v-if="showDetailDrawer && selectedRequest" class="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-2xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl h-full shadow-2xl overflow-y-auto p-6 space-y-5 border-l border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {{ selectedRequest.platform }} • {{ selectedRequest.format }}
            </span>
            <h2 class="text-base font-bold text-slate-900 dark:text-white mt-1">{{ selectedRequest.title }}</h2>
          </div>
          <button @click="showDetailDrawer = false" class="p-1 text-slate-400 hover:text-slate-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-4 text-xs">
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Brief Lengkap</h3>
            <div class="bg-slate-50 dark:bg-slate-800 p-3.5 rounded-xl text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {{ selectedRequest.brief }}
            </div>
          </div>

          <div v-if="selectedRequest.references?.length > 0">
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Link Referensi</h3>
            <div class="space-y-1.5">
              <a
                v-for="refItem in selectedRequest.references"
                :key="refItem.id"
                :href="refItem.url"
                target="_blank"
                class="flex items-center space-x-1.5 text-rose-600 hover:underline bg-rose-50 dark:bg-rose-950/20 p-2.5 rounded-xl font-medium"
              >
                <LinkIcon class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ refItem.url }}</span>
              </a>
            </div>
          </div>

          <div v-if="selectedRequest.result_link">
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Hasil Karya / Storage</h3>
            <a :href="selectedRequest.result_link" target="_blank" class="flex items-center space-x-2 text-teal-600 bg-teal-50 p-2.5 rounded-xl font-bold underline">
              <ExternalLink class="w-4 h-4" />
              <span>Buka {{ selectedRequest.result_link }}</span>
            </a>
          </div>

          <!-- Activity Audit Log -->
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-2">Riwayat Perubahan Status</h3>
            <div class="space-y-2">
              <div
                v-for="log in selectedRequest.status_logs"
                :key="log.id"
                class="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-[11px]"
              >
                <div class="flex justify-between text-slate-400">
                  <span class="font-bold text-slate-700 dark:text-slate-300">{{ log.user?.name || 'Sistem' }}</span>
                  <span>{{ new Date(log.changed_at).toLocaleString('id-ID') }}</span>
                </div>
                <div class="mt-1">
                  Status: <strong>{{ log.from_status }}</strong> &rarr; <strong class="text-rose-600">{{ log.to_status }}</strong>
                </div>
                <div v-if="log.note" class="mt-1 text-slate-600 italic bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100">
                  "{{ log.note }}"
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

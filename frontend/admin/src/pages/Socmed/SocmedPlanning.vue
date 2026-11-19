<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import {
  FileText,
  Plus,
  Search,
  Filter,
  Copy,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Trash2,
  Edit,
  X,
  Upload,
  Layers,
  Sparkles,
  Link as LinkIcon,
  Send
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()

// State Data
const loading = ref(true)
const requests = ref<any[]>([])
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])
const productionTeam = ref<any[]>([])
const pagination = ref({ current_page: 1, last_page: 1, total: 0 })

// Filter State
const filters = reactive({
  content_type: 'all',
  platform: 'all',
  pillar_id: 'all',
  status: 'all',
  search: '',
  page: 1,
})

// Modal Form State (Dua Tahap)
const showModal = ref(false)
const modalStep = ref(1) // 1: Tipe, Platform, Pillar; 2: Detail Brief Organik
const formSubmitting = ref(false)
const formError = ref<string | null>(null)

const formData = reactive({
  // Tahap 1
  content_type: 'organik',
  platform: 'instagram',
  pillar_id: '' as any,

  // Tahap 2
  title: '',
  brief: '',
  objective: '',
  format: 'Reels',
  references: [''],
  deadline_at: '',
  planned_post_at: '',
  priority: 'normal',
  caption: '',
  target_product: 'Baja Ringan SNI',
  assigned_to: '' as any,
  result_link: '',
  headline: '',
  subheadline: '',
  cover_ref_url: '',
})

// Format options per platform
const formatOptions = computed(() => {
  switch (formData.platform) {
    case 'instagram': return ['Reels', 'Motion', 'Feed Design', 'Carousel', 'Stories', 'Collab Post']
    case 'tiktok': return ['TikTok Video', 'Trending Sound', 'Tutorial Singkat', 'TikTok Carousel']
    case 'youtube': return ['YouTube Video', 'Shorts', 'Webinar / Podcast', 'Vlog Pabrik']
    default: return ['Reels', 'Feed', 'Video']
  }
})

// Modal Duplikasi State
const showDuplicateModal = ref(false)
const duplicateTarget = ref<any>(null)
const duplicateForm = reactive({
  target_platform: 'tiktok',
  new_format: 'TikTok Video',
})

// Modal Tandai Sudah Diposting State
const showPostModal = ref(false)
const postTarget = ref<any>(null)
const postForm = reactive({
  account_id: '' as any,
  post_url: '',
  external_post_id: '',
  posted_at: new Date().toISOString().substring(0, 16),
})

// Detail Drawer
const showDetailDrawer = ref(false)
const selectedDetail = ref<any>(null)

async function loadPillarsAndAccounts() {
  try {
    const [pRes, aRes, teamRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getAccounts(),
      socmedApi.getProductionTeam().catch(() => [])
    ])
    pillars.value = pRes
    accounts.value = aRes
    productionTeam.value = teamRes || []
    if (pillars.value.length > 0 && !formData.pillar_id) {
      formData.pillar_id = pillars.value[0].id
    }
    if (accounts.value.length > 0) {
      postForm.account_id = accounts.value[0].id
    }
  } catch (e) {
    console.error('Failed to load pillars/accounts:', e)
  }
}

async function loadRequests() {
  loading.value = true
  try {
    const res = await socmedApi.getRequests({
      content_type: filters.content_type,
      platform: filters.platform,
      pillar_id: filters.pillar_id,
      status: filters.status,
      search: filters.search,
      page: filters.page,
    })
    requests.value = res.data
    pagination.value = {
      current_page: res.current_page,
      last_page: res.last_page,
      total: res.total,
    }
  } catch (e) {
    console.error('Failed to load requests:', e)
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  modalStep.value = 1
  formError.value = null
  formData.title = ''
  formData.brief = ''
  formData.objective = ''
  formData.references = ['']
  formData.deadline_at = ''
  formData.planned_post_at = ''
  formData.caption = ''
  formData.headline = ''
  formData.subheadline = ''
  formData.cover_ref_url = ''
  formData.result_link = ''
  showModal.value = true
}

function nextStep() {
  if (!formData.platform) {
    formError.value = 'Platform wajib dipilih.'
    return
  }
  if (formData.content_type === 'organik' && !formData.pillar_id) {
    formError.value = 'Content Pillar wajib dipilih.'
    return
  }
  formError.value = null
  modalStep.value = 2
}

function addReferenceUrl() {
  formData.references.push('')
}

function removeReferenceUrl(index: number) {
  formData.references.splice(index, 1)
}

async function submitCreate() {
  if (!formData.title || !formData.brief || !formData.objective || !formData.deadline_at) {
    formError.value = 'Judul, Brief, Objective, dan Deadline wajib diisi.'
    return
  }

  formSubmitting.value = true
  formError.value = null
  try {
    const cleanRefs = formData.references.filter(r => r.trim() !== '')
    await socmedApi.createRequest({
      ...formData,
      assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null,
      references: cleanRefs,
    })
    showModal.value = false
    loadRequests()
  } catch (e: any) {
    formError.value = e.response?.data?.message || 'Gagal menyimpan request konten.'
  } finally {
    formSubmitting.value = false
  }
}

function openDuplicate(item: any) {
  duplicateTarget.value = item
  duplicateForm.target_platform = item.platform === 'instagram' ? 'tiktok' : (item.platform === 'tiktok' ? 'youtube' : 'instagram')
  duplicateForm.new_format = duplicateForm.target_platform === 'instagram' ? 'Reels' : (duplicateForm.target_platform === 'tiktok' ? 'TikTok Video' : 'Shorts')
  showDuplicateModal.value = true
}

async function submitDuplicate() {
  if (!duplicateTarget.value) return
  try {
    await socmedApi.duplicateRequest(duplicateTarget.value.id, duplicateForm.target_platform, duplicateForm.new_format)
    showDuplicateModal.value = false
    loadRequests()
  } catch (e: any) {
    alert('Gagal menduplikasi: ' + (e.response?.data?.message || e.message))
  }
}

function openPostModal(item: any) {
  postTarget.value = item
  postForm.post_url = ''
  postForm.posted_at = new Date().toISOString().substring(0, 16)
  const matchedAcc = accounts.value.find(a => a.platform === item.platform)
  if (matchedAcc) {
    postForm.account_id = matchedAcc.id
  }
  showPostModal.value = true
}

async function submitMarkPosted() {
  if (!postTarget.value || !postForm.post_url) {
    alert('URL Postingan wajib diisi.')
    return
  }
  try {
    await socmedApi.markAsPosted(postTarget.value.id, postForm)
    showPostModal.value = false
    loadRequests()
  } catch (e: any) {
    alert('Gagal menandai posting: ' + (e.response?.data?.message || e.message))
  }
}

async function openDetail(id: number) {
  try {
    const res = await socmedApi.getRequest(id)
    selectedDetail.value = res
    showDetailDrawer.value = true
  } catch (e) {
    console.error('Failed to get detail:', e)
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'proses': return { text: 'Proses', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    case 'selesai': return { text: 'Selesai', color: 'bg-teal-50 text-teal-700 border-teal-200' }
    case 'revisi': return { text: 'Revisi', color: 'bg-rose-50 text-rose-700 border-rose-200' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    case 'tracking_selesai': return { text: 'Tracking Selesai', color: 'bg-slate-100 text-slate-700 border-slate-200' }
    case 'dibatalkan': return { text: 'Dibatalkan', color: 'bg-red-100 text-red-700 border-red-200' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700 border-slate-200' }
  }
}

onMounted(() => {
  loadPillarsAndAccounts()
  loadRequests()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
      <div>
        <h1 class="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2.5">
          <FileText class="w-6 h-6 text-rose-600" />
          <span>Content Planning Organik &amp; Paid</span>
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Perencanaan konten per platform, target content pillar, penyusunan brief terstruktur, dan penugasan PIC
        </p>
      </div>

      <div class="flex items-center space-x-3">
        <button
          @click="openCreateModal"
          class="flex items-center space-x-2 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
        >
          <Plus class="w-4 h-4" />
          <span>+ Buat Content Plan Baru</span>
        </button>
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
          placeholder="Cari judul, brief, atau target produk..."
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

      <!-- Content Pillar Filter -->
      <select
        v-model="filters.pillar_id"
        @change="loadRequests"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-700 dark:text-slate-200"
      >
        <option value="all">Semua Content Pillar</option>
        <option v-for="p in pillars" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <!-- Status Filter -->
      <select
        v-model="filters.status"
        @change="loadRequests"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-700 dark:text-slate-200"
      >
        <option value="all">Semua Status</option>
        <option value="request_baru">Request Baru</option>
        <option value="proses">Proses Produksi</option>
        <option value="selesai">Selesai</option>
        <option value="revisi">Perlu Revisi</option>
        <option value="ready_to_post">Ready to Post</option>
        <option value="sudah_diposting">Sudah Diposting</option>
        <option value="tracking_selesai">Tracking Selesai</option>
      </select>
    </div>

    <!-- Data Table Content Requests -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
        Memuat daftar content planning...
      </div>

      <div v-else-if="requests.length === 0" class="p-12 text-center text-xs text-slate-400">
        Belum ada request konten yang sesuai dengan filter.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              <th class="p-3.5">Konten &amp; Platform</th>
              <th class="p-3.5">Content Pillar</th>
              <th class="p-3.5">Format &amp; Produk</th>
              <th class="p-3.5">PIC Produksi</th>
              <th class="p-3.5">Deadline</th>
              <th class="p-3.5">Status</th>
              <th class="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
            <tr
              v-for="item in requests"
              :key="item.id"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
              :class="{ 'bg-rose-50/20': item.status === 'revisi' }"
            >
              <!-- Konten & Platform -->
              <td class="p-3.5">
                <div class="space-y-1 max-w-sm">
                  <div class="flex items-center space-x-1.5">
                    <span class="text-[9.5px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600">
                      {{ item.platform }}
                    </span>
                    <span v-if="item.priority === 'urgent'" class="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white animate-pulse">
                      URGENT
                    </span>
                    <span v-else-if="item.priority === 'high'" class="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white">
                      TINGGI
                    </span>
                  </div>
                  <h3
                    @click="openDetail(item.id)"
                    class="font-semibold text-slate-900 dark:text-white hover:text-rose-600 cursor-pointer line-clamp-1"
                  >
                    {{ item.title }}
                  </h3>
                  <p class="text-[11px] text-slate-400 line-clamp-1">{{ item.objective }}</p>
                </div>
              </td>

              <!-- Content Pillar -->
              <td class="p-3.5">
                <span
                  class="text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-2xs"
                  :style="{ backgroundColor: `${item.pillar?.color}15`, color: item.pillar?.color, borderColor: `${item.pillar?.color}30` }"
                >
                  {{ item.pillar?.name || '-' }}
                </span>
              </td>

              <!-- Format & Produk -->
              <td class="p-3.5">
                <div class="space-y-0.5">
                  <p class="font-medium text-slate-800 dark:text-slate-200">{{ item.format }}</p>
                  <p class="text-[11px] text-slate-400">{{ item.target_product || 'Umum' }}</p>
                </div>
              </td>

              <!-- PIC -->
              <td class="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                {{ item.assignee?.name || 'Belum Ditugaskan' }}
              </td>

              <!-- Deadline -->
              <td class="p-3.5">
                <div class="space-y-0.5">
                  <p
                    class="font-medium"
                    :class="new Date(item.deadline_at) < new Date() && !['ready_to_post', 'sudah_diposting'].includes(item.status) ? 'text-rose-600 font-bold' : ''"
                  >
                    {{ new Date(item.deadline_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }}
                  </p>
                  <p class="text-[10px] text-slate-400">
                    {{ new Date(item.deadline_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }} WIB
                  </p>
                </div>
              </td>

              <!-- Status -->
              <td class="p-3.5">
                <span class="text-[10px] font-semibold px-2 py-1 rounded-lg border shadow-2xs" :class="getStatusBadge(item.status).color">
                  {{ getStatusBadge(item.status).text }}
                </span>
              </td>

              <!-- Action buttons -->
              <td class="p-3.5 text-right">
                <div class="flex items-center justify-end space-x-1.5">
                  <!-- Duplikasi ke Platform Lain -->
                  <button
                    @click="openDuplicate(item)"
                    title="Duplikasi ke Platform Lain"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>

                  <!-- Tandai Sudah Diposting (Hanya jika Ready to Post) -->
                  <button
                    v-if="item.status === 'ready_to_post' && (authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst)"
                    @click="openPostModal(item)"
                    title="Tandai Sudah Diposting (Mulai Tracking 7 Hari)"
                    class="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                  >
                    <Send class="w-3.5 h-3.5" />
                  </button>

                  <!-- Buka Detail -->
                  <button
                    @click="openDetail(item.id)"
                    class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Buka Detail Brief &amp; Log"
                  >
                    <ExternalLink class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Dua Tahap -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <!-- Modal Header -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">
              Form Buat Content Planning — Tahap {{ modalStep }} dari 2
            </h2>
            <p class="text-xs text-slate-400">
              {{ modalStep === 1 ? 'Pilih Tipe Perencanaan, Platform Sosial Media, dan Content Pillar' : 'Isi Brief Konten, Referensi, Target Produk, dan Jadwal Produksi' }}
            </p>
          </div>
          <button @click="showModal = false" class="p-1 text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-6 overflow-y-auto space-y-4 text-xs">
          <div v-if="formError" class="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
            {{ formError }}
          </div>

          <!-- TAHAP 1: Tipe, Platform, Pillar -->
          <div v-if="modalStep === 1" class="space-y-4">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tipe Content Planning *</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  @click="formData.content_type = 'organik'"
                  class="p-4 rounded-xl border text-left transition-all"
                  :class="formData.content_type === 'organik' ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-bold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  <div class="font-bold">Organik</div>
                  <div class="text-[11px] font-normal text-slate-400 mt-0.5">Direncanakan &amp; diproduksi sendiri oleh tim internal.</div>
                </button>
                <button
                  type="button"
                  @click="formData.content_type = 'paid'"
                  class="p-4 rounded-xl border text-left transition-all"
                  :class="formData.content_type === 'paid' ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 font-bold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  <div class="font-bold">Paid (Endorsement)</div>
                  <div class="text-[11px] font-normal text-slate-400 mt-0.5">Kerja sama berbayar dengan KOL / Influencer.</div>
                </button>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Platform Sosial Media *</label>
              <div class="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  v-for="plat in ['instagram', 'tiktok', 'youtube']"
                  :key="plat"
                  @click="formData.platform = plat"
                  class="p-3 rounded-xl border text-center capitalize transition-all"
                  :class="formData.platform === plat ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-bold' : 'border-slate-200 dark:border-slate-700 text-slate-600'"
                >
                  {{ plat }}
                </button>
              </div>
            </div>

            <div v-if="formData.content_type === 'organik'">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Kategori Content Pillar (Excel Kencana) *</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  v-for="p in pillars"
                  :key="p.id"
                  @click="formData.pillar_id = p.id"
                  class="p-3 rounded-xl border text-left transition-all flex items-center justify-between"
                  :class="formData.pillar_id === p.id ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20 font-bold' : 'border-slate-200 dark:border-slate-700'"
                >
                  <div>
                    <div class="font-semibold" :style="{ color: p.color }">{{ p.name }}</div>
                    <div class="text-[10px] text-slate-400 line-clamp-1">{{ p.description }}</div>
                  </div>
                  <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                    Target: {{ p.target_quota }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- TAHAP 2: Detail Brief Organik -->
          <div v-else class="space-y-4">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Konten *</label>
              <input
                v-model="formData.title"
                type="text"
                placeholder="Mis. Cara Cek Ketebalan BMT Baja Ringan Kencana Asli"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Format Konten *</label>
                <select
                  v-model="formData.format"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                >
                  <option v-for="f in formatOptions" :key="f" :value="f">{{ f }}</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Produk</label>
                <input
                  v-model="formData.target_product"
                  type="text"
                  placeholder="Mis. Kencana Truss C75, Genteng Klasik"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Objective / Tujuan Konten *</label>
              <textarea
                v-model="formData.objective"
                rows="2"
                placeholder="Mis. Edukasi konsumen agar mengenali sertifikasi SNI resmi dan meningkatkan brand trust"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
              ></textarea>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Brief Konten untuk Tim Produksi *</label>
              <textarea
                v-model="formData.brief"
                rows="3"
                placeholder="Jelaskan alur video/desain, hook detik awal, poin utama, visualisasi yang diinginkan, dan call-to-action (CTA)..."
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
              ></textarea>
            </div>

            <!-- Multi URL Referensi -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="font-semibold text-slate-700 dark:text-slate-300">Link Referensi Konten (Multi URL)</label>
                <button
                  type="button"
                  @click="addReferenceUrl"
                  class="text-[11px] text-rose-600 hover:text-rose-700 font-semibold"
                >
                  + Tambah URL
                </button>
              </div>
              <div class="space-y-2">
                <div v-for="(refUrl, idx) in formData.references" :key="idx" class="flex items-center space-x-2">
                  <input
                    v-model="formData.references[idx]"
                    type="url"
                    placeholder="https://www.tiktok.com/@contoh/video/123..."
                    class="flex-1 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                  />
                  <button
                    v-if="formData.references.length > 1"
                    type="button"
                    @click="removeReferenceUrl(idx)"
                    class="p-2 text-rose-500 hover:text-rose-700"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Deadline Produksi *</label>
                <input
                  v-model="formData.deadline_at"
                  type="datetime-local"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Rencana Posting</label>
                <input
                  v-model="formData.planned_post_at"
                  type="datetime-local"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">PIC Produksi (Assignee)</label>
                <select
                  v-model="formData.assigned_to"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                >
                  <option value="">— Belum Ditugaskan —</option>
                  <option v-for="member in productionTeam" :key="member.id" :value="member.id">
                    {{ member.name }} ({{ member.active_tasks_count || 0 }} tugas aktif)
                  </option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Prioritas</label>
                <select
                  v-model="formData.priority"
                  class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
                >
                  <option value="low">Rendah</option>
                  <option value="normal">Normal</option>
                  <option value="high">Tinggi</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Draft Caption &amp; Hashtag</label>
              <textarea
                v-model="formData.caption"
                rows="2"
                placeholder="Tulis caption dan hashtag resmi #KencanaBajaRingan #SNIPastiAman..."
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <button
            v-if="modalStep === 2"
            type="button"
            @click="modalStep = 1"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            &larr; Kembali ke Tahap 1
          </button>
          <div v-else></div>

          <div class="flex items-center space-x-2">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              v-if="modalStep === 1"
              type="button"
              @click="nextStep"
              class="bg-[#E30613] hover:bg-red-700 text-white px-5 py-2 rounded-xl text-xs font-semibold"
            >
              Lanjut ke Tahap 2 &rarr;
            </button>
            <button
              v-else
              type="button"
              :disabled="formSubmitting"
              @click="submitCreate"
              class="bg-[#E30613] hover:bg-red-700 text-white px-5 py-2 rounded-xl text-xs font-semibold"
            >
              {{ formSubmitting ? 'Menyimpan...' : 'Simpan Content Request' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Duplikasi ke Platform Lain -->
    <div v-if="showDuplicateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 space-y-4">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Copy class="w-4 h-4 text-rose-600" />
          <span>Duplikasi ke Platform Lain</span>
        </h2>
        <p class="text-xs text-slate-500">
          Menyalin brief konten "<strong>{{ duplicateTarget?.title }}</strong>" untuk ditayangkan ke platform berbeda.
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Target Platform Tujuan</label>
            <select v-model="duplicateForm.target_platform" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Format Baru</label>
            <input v-model="duplicateForm.new_format" type="text" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showDuplicateModal = false" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">Batal</button>
          <button @click="submitDuplicate" class="bg-[#E30613] text-white px-4 py-2 rounded-xl text-xs font-semibold">Duplikasi Sekarang</button>
        </div>
      </div>
    </div>

    <!-- Modal Tandai Sudah Diposting (Memicu Tracker 7 Hari) -->
    <div v-if="showPostModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <div class="flex items-center space-x-2.5 text-purple-600">
          <Send class="w-5 h-5" />
          <h2 class="text-sm font-bold text-slate-900 dark:text-white">Tandai Konten Sudah Diposting</h2>
        </div>
        <p class="text-xs text-slate-500">
          Sistem akan mencatat waktu tayang dan secara otomatis memulai pelacakan insight performa selama tepat <strong>7 × 24 jam</strong> sejak waktu posting.
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1">Pilih Akun Platform *</label>
            <select v-model="postForm.account_id" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
              <option v-for="a in accounts" :key="a.id" :value="a.id">
                {{ a.account_name }} ({{ a.account_handle }}) • {{ a.platform }}
              </option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">URL / Link Postingan Tayang *</label>
            <input
              v-model="postForm.post_url"
              type="url"
              placeholder="https://www.instagram.com/reel/C.../"
              class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs"
            />
          </div>

          <div>
            <label class="block font-semibold mb-1">Waktu Posting Tayang *</label>
            <input
              v-model="postForm.posted_at"
              type="datetime-local"
              class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs"
            />
            <p class="text-[10px] text-slate-400 mt-1">Disimpan dalam UTC dan dihitung otomatis selama 7 hari (WIB).</p>
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-3">
          <button @click="showPostModal = false" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">Batal</button>
          <button @click="submitMarkPosted" class="bg-purple-600 text-white px-5 py-2 rounded-xl text-xs font-semibold">
            Konfirmasi &amp; Mulai Tracking 7 Hari
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Drawer -->
    <div v-if="showDetailDrawer && selectedDetail" class="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-2xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl h-full shadow-2xl overflow-y-auto p-6 space-y-5 border-l border-slate-200 dark:border-slate-800">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {{ selectedDetail.platform }} • {{ selectedDetail.format }}
            </span>
            <h2 class="text-base font-bold text-slate-900 dark:text-white mt-1">{{ selectedDetail.title }}</h2>
          </div>
          <button @click="showDetailDrawer = false" class="p-1 text-slate-400 hover:text-slate-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
            <div>
              <span class="text-slate-400">Content Pillar:</span>
              <p class="font-bold text-slate-800 dark:text-slate-200">{{ selectedDetail.pillar?.name }}</p>
            </div>
            <div>
              <span class="text-slate-400">Target Produk:</span>
              <p class="font-bold text-slate-800 dark:text-slate-200">{{ selectedDetail.target_product || '-' }}</p>
            </div>
            <div>
              <span class="text-slate-400">Deadline:</span>
              <p class="font-semibold text-slate-800 dark:text-slate-200">{{ new Date(selectedDetail.deadline_at).toLocaleString('id-ID') }}</p>
            </div>
            <div>
              <span class="text-slate-400">Status:</span>
              <p class="font-semibold" :class="getStatusBadge(selectedDetail.status).color">{{ getStatusBadge(selectedDetail.status).text }}</p>
            </div>
          </div>

          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Objective</h3>
            <p class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">{{ selectedDetail.objective }}</p>
          </div>

          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Brief Konten</h3>
            <div class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl whitespace-pre-line">{{ selectedDetail.brief }}</div>
          </div>

          <div v-if="selectedDetail.references?.length > 0">
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Link Referensi</h3>
            <div class="space-y-1.5">
              <a
                v-for="refItem in selectedDetail.references"
                :key="refItem.id"
                :href="refItem.url"
                target="_blank"
                class="flex items-center space-x-1.5 text-rose-600 hover:underline bg-rose-50 dark:bg-rose-950/20 p-2 rounded-lg"
              >
                <LinkIcon class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ refItem.url }}</span>
              </a>
            </div>
          </div>

          <div v-if="selectedDetail.caption">
            <h3 class="font-bold text-slate-900 dark:text-white mb-1">Caption &amp; Hashtag</h3>
            <p class="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl whitespace-pre-line">{{ selectedDetail.caption }}</p>
          </div>

          <!-- Status Logs & Komentar Revisi -->
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-2">Riwayat Status &amp; Revisi</h3>
            <div class="space-y-2">
              <div
                v-for="log in selectedDetail.status_logs"
                :key="log.id"
                class="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-[11px]"
              >
                <div class="flex justify-between text-slate-400">
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ log.user?.name || 'Sistem' }}</span>
                  <span>{{ new Date(log.changed_at).toLocaleString('id-ID') }}</span>
                </div>
                <div class="mt-1">
                  Status: <strong>{{ log.from_status }}</strong> &rarr; <strong class="text-rose-600">{{ log.to_status }}</strong>
                </div>
                <div v-if="log.note" class="mt-1 text-slate-500 italic bg-slate-50 p-1.5 rounded">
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

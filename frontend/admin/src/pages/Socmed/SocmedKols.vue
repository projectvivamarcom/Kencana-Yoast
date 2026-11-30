<script setup lang="ts">
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Users,
  Plus,
  Search,
  ExternalLink,
  Star,
  Phone,
  Tag,
  CreditCard,
  Edit,
  Trash2,
  FileCheck2,
  MessageCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Layers,
  Video
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import PageHeader from '../../components/common/PageHeader.vue'

const router = useRouter()

const loading = ref(true)
const kols = ref<any[]>([])
const accounts = ref<any[]>([])

const filters = reactive({
  platform: 'all',
  category: 'all',
  account_id: 'all',
  search: '',
  page: 1,
})

const pagination = reactive({
  current_page: 1,
  last_page: 1,
  total: 0,
  from: 0,
  to: 0,
  per_page: 12,
})

const kolKpiStats = computed(() => {
  const total = pagination.total || kols.value.length
  let igCount = 0
  let ttCount = 0
  let ytCount = 0

  kols.value.forEach(k => {
    if (k.platform === 'instagram') igCount++
    else if (k.platform === 'tiktok') ttCount++
    else if (k.platform === 'youtube') ytCount++
  })

  return { total, igCount, ttCount, ytCount }
})

// Modal Tambah KOL
const showCreateModal = ref(false)
const createSubmitting = ref(false)
const kolForm = reactive({
  name: '',
  username: '',
  platform: 'instagram',
  account_id: '' as any,
  profile_url: '',
  category: 'Arsitektur & Konstruksi',
  contact: '',
  payment_account: '',
  notes: '',
  rating: 5.0,
})

// Modal Edit KOL
const showEditModal = ref(false)
const editSubmitting = ref(false)
const editingKolId = ref<number | null>(null)
const editForm = reactive({
  name: '',
  username: '',
  platform: 'instagram',
  account_id: '' as any,
  profile_url: '',
  category: 'Arsitektur & Konstruksi',
  contact: '',
  payment_account: '',
  notes: '',
  rating: 5.0,
})

async function loadAccounts() {
  try {
    const res = await socmedApi.getAccounts()
    accounts.value = res || []
  } catch (e) {
    console.error('Failed to load accounts:', e)
  }
}

function getUniqueAccounts(endorsements: any[] = []) {
  const set = new Set<string>()
  endorsements.forEach(e => {
    if (e.account?.account_handle) set.add(e.account.account_handle)
  })
  return Array.from(set)
}

async function loadKols() {
  loading.value = true
  try {
    const res = await socmedApi.getKols(filters)
    if (res && res.data) {
      kols.value = res.data
      pagination.current_page = res.current_page || 1
      pagination.last_page = res.last_page || 1
      pagination.total = res.total || res.data.length || 0
      pagination.from = res.from || 1
      pagination.to = res.to || res.data.length || 0
      pagination.per_page = res.per_page || 12
    } else if (Array.isArray(res)) {
      kols.value = res
      pagination.total = res.length
      pagination.from = 1
      pagination.to = res.length
    }
  } catch (e) {
    console.error('Failed to load kols:', e)
  } finally {
    loading.value = false
  }
}

function goToPage(page: number) {
  if (page < 1 || page > pagination.last_page || page === filters.page) return
  filters.page = page
  loadKols()
}

watch(
  () => [filters.platform, filters.category, filters.account_id],
  () => {
    filters.page = 1
    loadKols()
  }
)

let searchTimeout: any = null
watch(
  () => filters.search,
  () => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      filters.page = 1
      loadKols()
    }, 400)
  }
)

function openCreate() {
  kolForm.name = ''
  kolForm.username = ''
  kolForm.account_id = ''
  kolForm.profile_url = ''
  kolForm.contact = ''
  kolForm.payment_account = ''
  kolForm.notes = ''
  kolForm.rating = 5.0
  showCreateModal.value = true
}

async function submitCreate() {
  if (!kolForm.name || !kolForm.username) {
    alert('Nama dan Username KOL wajib diisi.')
    return
  }
  createSubmitting.value = true
  try {
    await socmedApi.createKol(kolForm)
    showCreateModal.value = false
    loadKols()
  } catch (e: any) {
    alert('Gagal menambah KOL: ' + (e.response?.data?.message || e.message))
  } finally {
    createSubmitting.value = false
  }
}

function openEdit(kol: any) {
  editingKolId.value = kol.id
  editForm.name = kol.name
  editForm.username = kol.username
  editForm.platform = kol.platform
  editForm.account_id = kol.account_id || ''
  editForm.profile_url = kol.profile_url || ''
  editForm.category = kol.category || 'Arsitektur & Konstruksi'
  editForm.contact = kol.contact || ''
  editForm.payment_account = kol.payment_account || ''
  editForm.notes = kol.notes || ''
  editForm.rating = Number(kol.rating) || 5.0
  showEditModal.value = true
}

async function submitEdit() {
  if (!editingKolId.value) return
  editSubmitting.value = true
  try {
    await socmedApi.updateKol(editingKolId.value, editForm)
    showEditModal.value = false
    loadKols()
  } catch (e: any) {
    alert('Gagal mengupdate KOL: ' + (e.response?.data?.message || e.message))
  } finally {
    editSubmitting.value = false
  }
}

async function handleDelete(kol: any) {
  if (!confirm(`Hapus KOL "${kol.name}" (@${kol.username}) dari direktori?`)) return
  try {
    await socmedApi.deleteKol(kol.id)
    loadKols()
  } catch (e: any) {
    alert(e.response?.data?.message || 'Gagal menghapus KOL.')
  }
}

function createContractForKol(kol: any) {
  router.push({
    path: '/socmed/endorsements',
    query: {
      kol_id: kol.id,
      kol_name: kol.name,
      kol_username: kol.username,
      action: 'new_contract'
    }
  })
}

onMounted(() => {
  loadAccounts()
  loadKols()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Database KOL (Key Opinion Leader) &amp; Selebgram"
      subtitle="Direktori influencer mitra PT Kencana Maju Bersama, kontak, niche kategori, dan rekam jejak kerja sama"
      :totalCount="pagination.total || kols.length"
      totalLabel="Talent"
    >
      <template #actions>
        <button
          @click="openCreate"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah KOL Baru</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadKols"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Talent KOL -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Users class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Talent KOL</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ kolKpiStats.total }} <span class="text-xs font-normal text-slate-400">Talent</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>Database mitra terverifikasi</span>
          </div>
        </div>
      </div>

      <!-- Instagram KOL -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">KOL Instagram</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ kolKpiStats.igCount }} <span class="text-xs font-normal text-pink-600 font-semibold">Kreator</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>Reels, Feed &amp; Story</span>
          </div>
        </div>
      </div>

      <!-- TikTok KOL -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center shrink-0">
          <Video class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">KOL TikTok</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ kolKpiStats.ttCount }} <span class="text-xs font-normal text-slate-600 font-semibold dark:text-slate-300">Kreator</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>Short Video &amp; Sound</span>
          </div>
        </div>
      </div>

      <!-- YouTube KOL -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Star class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">KOL YouTube</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ kolKpiStats.ytCount }} <span class="text-xs font-normal text-red-600 font-semibold">Channel</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
            <span>Review &amp; Long Video</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="filters.search"
            @input="loadKols"
            type="text"
            placeholder="Cari nama KOL, username, atau kategori..."
            class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder-slate-500"
          />
        </div>
      </div>

      <!-- Second Line: Dropdowns with "FILTER:" prefix -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">FILTER:</span>

        <select
          v-model="filters.platform"
          @change="loadKols"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Platform</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
        </select>

        <select
          v-model="filters.category"
          @change="loadKols"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Niche / Kategori</option>
          <option value="Arsitektur">Arsitektur &amp; Konstruksi</option>
          <option value="Tukang">Tukang &amp; Aplikator</option>
          <option value="Interior">Interior &amp; Home Decor</option>
          <option value="Teknik">Edukasi Teknik &amp; Sipil</option>
          <option value="Lifestyle">Lifestyle &amp; Konten Kreator</option>
        </select>

        <select
          v-model="filters.account_id"
          @change="loadKols"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Akun Kencana</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_name }} ({{ acc.account_handle }})
          </option>
        </select>
      </div>
    </div>

    <!-- KOL Data Table (Compact & Space-Saving) -->
    <div v-if="loading" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border">
      Memuat direktori KOL...
    </div>

    <div v-else-if="kols.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border">
      Belum ada data KOL yang terdaftar.
    </div>

    <div v-else class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Card Header -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <Users class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Direktori Talent &amp; Influencer</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Daftar kontak talent, channel media sosial, rate card, dan status kemitraan</p>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-700 dark:text-slate-400">
            <tr>
              <th class="p-3.5">Influencer / KOL</th>
              <th class="p-3.5">Platform</th>
              <th class="p-3.5">Niche / Kategori</th>
              <th class="p-3.5">Akun Target Kencana</th>
              <th class="p-3.5">Kontak &amp; WhatsApp</th>
              <th class="p-3.5 text-center">Rating</th>
              <th class="p-3.5">Info Rekening</th>
              <th class="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="kol in kols"
              :key="kol.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
            >
              <!-- KOL & Username -->
              <td class="p-3.5">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-600 font-semibold flex items-center justify-center text-xs uppercase border border-purple-200/60 dark:border-purple-800 shrink-0">
                    {{ kol.name ? kol.name.substring(0, 2) : 'KL' }}
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 dark:text-white block">{{ kol.name }}</span>
                    <a
                      :href="kol.profile_url || `https://${kol.platform}.com/${kol.username}`"
                      target="_blank"
                      class="text-[11px] text-purple-600 dark:text-purple-400 font-medium hover:underline inline-flex items-center space-x-1"
                    >
                      <span>@{{ kol.username }}</span>
                      <ExternalLink class="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </td>

              <!-- Platform -->
              <td class="p-3.5">
                <span class="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                  {{ kol.platform }}
                </span>
              </td>

              <!-- Niche -->
              <td class="p-3.5">
                <div class="flex items-center space-x-1 text-slate-700 dark:text-slate-300">
                  <Tag class="w-3 h-3 text-slate-400 shrink-0" />
                  <span class="truncate max-w-[140px]">{{ kol.category || 'Konstruksi & Baja Ringan' }}</span>
                </div>
              </td>

              <!-- Account association -->
              <td class="p-3.5">
                <div v-if="kol.account">
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800">
                    {{ kol.account.account_handle }}
                  </span>
                </div>
                <div v-else-if="kol.endorsements && kol.endorsements.length > 0" class="flex flex-wrap items-center gap-1">
                  <span
                    v-for="h in getUniqueAccounts(kol.endorsements)"
                    :key="h"
                    class="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    {{ h }}
                  </span>
                </div>
                <div v-else class="text-slate-400 text-[11px]">-</div>
              </td>

              <!-- Contact -->
              <td class="p-3.5">
                <div v-if="kol.contact" class="flex items-center space-x-2">
                  <span class="font-mono text-[11px] text-slate-700 dark:text-slate-300">{{ kol.contact }}</span>
                  <a
                    v-if="kol.contact.replace(/\D/g, '')"
                    :href="`https://wa.me/${kol.contact.replace(/\D/g, '').replace(/^0/, '62')}`"
                    target="_blank"
                    class="inline-flex items-center space-x-0.5 text-emerald-600 hover:text-emerald-700 font-semibold text-[10px] bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded"
                    title="Kirim Chat WhatsApp"
                  >
                    <MessageCircle class="w-2.5 h-2.5" />
                    <span>WA</span>
                  </a>
                </div>
                <span v-else class="text-slate-400 text-[11px]">-</span>
              </td>

              <!-- Rating -->
              <td class="p-3.5 text-center">
                <div class="inline-flex items-center space-x-1 text-amber-500 font-semibold text-xs bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                  <Star class="w-3 h-3 fill-amber-500" />
                  <span>{{ kol.rating ? Number(kol.rating).toFixed(1) : '5.0' }}</span>
                </div>
              </td>

              <!-- Payment Account -->
              <td class="p-3.5">
                <div v-if="kol.payment_account" class="flex items-center space-x-1 text-[11px] text-slate-600 dark:text-slate-400">
                  <CreditCard class="w-3 h-3 text-slate-400 shrink-0" />
                  <span class="truncate max-w-[130px] font-mono">{{ kol.payment_account }}</span>
                </div>
                <span v-else class="text-slate-400 text-[11px]">-</span>
              </td>

              <!-- Action buttons -->
              <td class="p-3.5 text-right whitespace-nowrap space-x-1">
                <button
                  @click="createContractForKol(kol)"
                  class="inline-flex items-center space-x-1 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 py-1 px-2.5 rounded-lg font-semibold text-[11px] transition cursor-pointer"
                  title="Buat Kontrak Endorsement"
                >
                  <FileCheck2 class="w-3 h-3" />
                  <span>+ Kontrak</span>
                </button>

                <button
                  @click="openEdit(kol)"
                  class="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Edit Profil KOL"
                >
                  <Edit class="w-3.5 h-3.5" />
                </button>

                <button
                  @click="handleDelete(kol)"
                  class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                  title="Hapus KOL"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination Bar KOLs -->
    <div
      v-if="pagination.total > 0"
      class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
    >
      <div>
        Menampilkan
        <span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.from || 1 }}</span>
        -
        <span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.to || kols.length }}</span>
        dari
        <span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.total }}</span> KOL / Influencer
      </div>

      <div class="flex items-center space-x-2">
        <button
          :disabled="pagination.current_page === 1"
          @click="goToPage(1)"
          class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Halaman Pertama"
        >
          <ChevronsLeft class="w-4 h-4" />
        </button>
        <button
          :disabled="pagination.current_page === 1"
          @click="goToPage(pagination.current_page - 1)"
          class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          {{ pagination.current_page }} / {{ pagination.last_page }}
        </span>

        <button
          :disabled="pagination.current_page >= pagination.last_page"
          @click="goToPage(pagination.current_page + 1)"
          class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Halaman Selanjutnya"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
        <button
          :disabled="pagination.current_page >= pagination.last_page"
          @click="goToPage(pagination.last_page)"
          class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          title="Halaman Terakhir"
        >
          <ChevronsRight class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- MODAL TAMBAH KOL -->
    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Tambah KOL Baru</h2>
          <button @click="showCreateModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <form @submit.prevent="submitCreate" class="space-y-3">
          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Nama Lengkap / Channel *</label>
            <input v-model="kolForm.name" type="text" placeholder="Mis. Mitrabangun Arsitektur" required class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Username *</label>
              <input v-model="kolForm.username" type="text" placeholder="mitrabangun" required class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Platform Utama</label>
              <select v-model="kolForm.platform" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Kategori / Niche</label>
            <input v-model="kolForm.category" type="text" placeholder="Mis. Arsitektur, Tukang Baja Ringan" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Target Akun Kencana (Opsional)</label>
            <select v-model="kolForm.account_id" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
              <option value="">-- Multi-Akun / Umum --</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }}) &bull; {{ acc.platform }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Kontak WhatsApp</label>
              <input v-model="kolForm.contact" type="text" placeholder="08123456789" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Rating Kerja Sama</label>
              <input v-model.number="kolForm.rating" type="number" step="0.1" min="1" max="5" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Rekening Pembayaran</label>
            <input v-model="kolForm.payment_account" type="text" placeholder="BCA 12345678 a.n Mitrabangun" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Catatan Tambahan</label>
            <textarea v-model="kolForm.notes" rows="2" placeholder="Catatan karakter konten, rate normal, atau syarat kerja sama" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100"></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-2 border-t">
            <button type="button" @click="showCreateModal = false" class="px-4 py-2 border rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
            <button type="submit" :disabled="createSubmitting" class="px-4 py-2 bg-[#C8102E] hover:bg-red-700 text-white rounded-lg font-semibold">
              {{ createSubmitting ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL EDIT KOL -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-2 border-b">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Edit Profil KOL</h2>
          <button @click="showEditModal = false"><X class="w-4 h-4 text-slate-400" /></button>
        </div>

        <form @submit.prevent="submitEdit" class="space-y-3">
          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Nama Lengkap / Channel *</label>
            <input v-model="editForm.name" type="text" required class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Username *</label>
              <input v-model="editForm.username" type="text" required class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Platform Utama</label>
              <select v-model="editForm.platform" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Kategori / Niche</label>
            <input v-model="editForm.category" type="text" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Target Akun Kencana (Opsional)</label>
            <select v-model="editForm.account_id" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
              <option value="">-- Multi-Akun / Umum --</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }}) &bull; {{ acc.platform }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Kontak WhatsApp</label>
              <input v-model="editForm.contact" type="text" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Rating</label>
              <input v-model.number="editForm.rating" type="number" step="0.1" min="1" max="5" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Rekening Pembayaran</label>
            <input v-model="editForm.payment_account" type="text" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
          </div>

          <div>
            <label class="block text-slate-700 font-semibold mb-1 dark:text-slate-300">Catatan Tambahan</label>
            <textarea v-model="editForm.notes" rows="2" class="w-full bg-slate-50 p-2 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100"></textarea>
          </div>

          <div class="flex justify-end space-x-2 pt-2 border-t">
            <button type="button" @click="showEditModal = false" class="px-4 py-2 border rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
            <button type="submit" :disabled="editSubmitting" class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold">
              {{ editSubmitting ? 'Memperbarui...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

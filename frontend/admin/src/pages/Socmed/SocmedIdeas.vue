<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import {
  Lightbulb,
  Plus,
  Search,
  Sparkles,
  Link as LinkIcon,
  Trash2,
  CheckCircle2,
  X,
  Send,
  ArrowRight,
  RotateCcw,
  ExternalLink,
  Clock,
  Package
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { filterPillarsByAccount } from '../../utils/socmedPillars'
import PageHeader from '../../components/common/PageHeader.vue'

const loading = ref(true)
const ideas = ref<any[]>([])
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])

// Filter & Search
const searchQuery = ref('')
const selectedStatusFilter = ref('all')
const selectedProductFilter = ref('all')

// Modal Buat Ide
const showCreateModal = ref(false)
const createSubmitting = ref(false)
const ideaForm = reactive({
  title: '',
  idea: '',
  reference_urls: '',
  target_product: '',
  account_id: '' as any,
  pillar_id: '' as any,
})

const filteredCreatePillars = computed(() =>
  ideaForm.account_id
    ? filterPillarsByAccount(pillars.value, ideaForm.account_id, undefined, accounts.value)
    : pillars.value
)

watch(() => ideaForm.account_id, () => {
  const list = filteredCreatePillars.value
  if (ideaForm.pillar_id && !list.some(p => Number(p.id) === Number(ideaForm.pillar_id))) {
    ideaForm.pillar_id = ''
  }
})

// Modal Jadikan Request
const showConvertModal = ref(false)
const convertTarget = ref<any>(null)
const convertSubmitting = ref(false)
const convertForm = reactive({
  platform: 'instagram',
  account_id: '' as any,
  format: 'Reels',
  pillar_id: '' as any,
  deadline_at: new Date(Date.now() + 3 * 86400000).toISOString().substring(0, 16),
})

const filteredAccounts = computed(() => {
  if (!convertForm.platform) return accounts.value
  return accounts.value.filter(a => a.platform?.toLowerCase() === convertForm.platform.toLowerCase())
})

const filteredConvertPillars = computed(() =>
  filterPillarsByAccount(pillars.value, convertForm.account_id, convertForm.platform, accounts.value)
)

watch(() => convertForm.platform, () => {
  const list = filteredAccounts.value
  if (!list.some(a => Number(a.id) === Number(convertForm.account_id))) {
    convertForm.account_id = list[0]?.id ?? ''
  }
})

watch(filteredConvertPillars, (list) => {
  if (!list.some(p => Number(p.id) === Number(convertForm.pillar_id))) {
    convertForm.pillar_id = list[0]?.id ?? ''
  }
})

const productOptions = computed(() => {
  const set = new Set<string>()
  ideas.value.forEach(i => {
    if (i.target_product && i.target_product.trim()) set.add(i.target_product.trim())
  })
  return Array.from(set)
})

const filteredIdeas = computed(() => {
  return ideas.value.filter(item => {
    if (selectedStatusFilter.value !== 'all') {
      if (selectedStatusFilter.value === 'baru' && item.status !== 'baru') return false
      if (selectedStatusFilter.value === 'dipakai' && item.status === 'baru') return false
    }
    if (selectedProductFilter.value !== 'all' && item.target_product !== selectedProductFilter.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      const titleMatch = item.title?.toLowerCase().includes(q)
      const ideaMatch = item.idea?.toLowerCase().includes(q)
      const prodMatch = item.target_product?.toLowerCase().includes(q)
      const refMatch = item.reference_urls?.toLowerCase().includes(q)
      if (!titleMatch && !ideaMatch && !prodMatch && !refMatch) return false
    }
    return true
  })
})

const ideaStats = computed(() => {
  const total = ideas.value.length
  const available = ideas.value.filter(i => i.status === 'baru').length
  const used = ideas.value.filter(i => i.status !== 'baru').length
  const products = productOptions.value.length
  return { total, available, used, products }
})

async function loadData() {
  loading.value = true
  try {
    const [iRes, pRes, aRes] = await Promise.all([
      socmedApi.getIdeas(),
      socmedApi.getPillars(),
      socmedApi.getAccounts().catch(() => [])
    ])
    ideas.value = iRes
    pillars.value = pRes
    accounts.value = aRes || []
    if (pillars.value.length > 0) {
      convertForm.pillar_id = pillars.value[0].id
    }
  } catch (e) {
    console.error('Failed to load ideas:', e)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  ideaForm.title = ''
  ideaForm.idea = ''
  ideaForm.reference_urls = ''
  showCreateModal.value = true
}

async function submitCreate() {
  if (!ideaForm.title || !ideaForm.idea) {
    alert('Judul dan Ide konten wajib diisi.')
    return
  }
  createSubmitting.value = true
  try {
    await socmedApi.createIdea(ideaForm)
    showCreateModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal menyimpan ide: ' + (e.response?.data?.message || e.message))
  } finally {
    createSubmitting.value = false
  }
}

function openConvert(item: any) {
  convertTarget.value = item
  if (item.account?.platform) {
    convertForm.platform = item.account.platform.toLowerCase()
  }
  if (item.account_id) {
    convertForm.account_id = item.account_id
  } else if (!convertForm.account_id && filteredAccounts.value.length > 0) {
    convertForm.account_id = filteredAccounts.value[0].id
  }
  convertForm.pillar_id = item.pillar_id || filteredConvertPillars.value[0]?.id || ''
  showConvertModal.value = true
}

async function submitConvert() {
  if (!convertTarget.value) return
  convertSubmitting.value = true
  try {
    await socmedApi.convertIdeaToRequest(convertTarget.value.id, convertForm)
    alert('Ide berhasil dikonversi menjadi Content Request!')
    showConvertModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal mengonversi ide: ' + (e.response?.data?.message || e.message))
  } finally {
    convertSubmitting.value = false
  }
}

async function deleteIdea(id: number) {
  if (!confirm('Yakin ingin menghapus ide ini?')) return
  try {
    await socmedApi.deleteIdea(id)
    loadData()
  } catch (e) {
    alert('Gagal menghapus ide.')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Bank Ide Konten"
      subtitle="Koleksi ide kreatif, video viral referensi, dan tombol satu-klik 'Jadikan Request' ke Content Planning"
      :totalCount="ideas.length"
      totalLabel="Ide"
    >
      <template #actions>
        <button
          @click="openCreate"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Ide</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadData"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Signature KPI Metric Cards (48x48) -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <Lightbulb class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Total Ide Konten</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ ideaStats.total }}
          </h3>
          <p class="text-xs text-slate-500 mt-1 dark:text-slate-400">Total tersimpan</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Ide Tersedia</p>
          <h3 class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight">
            {{ ideaStats.available }}
          </h3>
          <p class="text-xs text-emerald-600 mt-1 font-medium">Siap diproses</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Sudah Digunakan</p>
          <h3 class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {{ ideaStats.used }}
          </h3>
          <p class="text-xs text-slate-500 mt-1 dark:text-slate-400">Masuk workflow</p>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
          <Package class="w-6 h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Target Produk</p>
          <h3 class="text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums tracking-tight">
            {{ ideaStats.products }}
          </h3>
          <p class="text-xs text-slate-500 mt-1 dark:text-slate-400">Lini produk SNI</p>
        </div>
      </div>
    </div>

    <!-- Two-Tier Filter & Toolbar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari ide, produk, URL..."
            class="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-600 transition dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="selectedStatusFilter"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="all">Semua ({{ ideas.length }})</option>
            <option value="baru">Tersedia ({{ ideaStats.available }})</option>
            <option value="dipakai">Dipakai ({{ ideaStats.used }})</option>
          </select>

          <select
            v-model="selectedProductFilter"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="all">Semua Produk</option>
            <option v-for="prod in productOptions" :key="prod" :value="prod">{{ prod }}</option>
          </select>

          <button
            v-if="searchQuery || selectedStatusFilter !== 'all' || selectedProductFilter !== 'all'"
            @click="() => { searchQuery = ''; selectedStatusFilter = 'all'; selectedProductFilter = 'all'; }"
            class="px-2.5 py-1 text-xs text-red-600 hover:text-red-700 font-semibold cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    </div>

    <!-- Enterprise Data Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Lightbulb class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Daftar Ide</h2>
          </div>
        </div>
        <span class="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 tabular-nums dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-400">
          {{ filteredIdeas.length }} Ide
        </span>
      </div>

      <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
        Memuat bank ide konten...
      </div>

      <div v-else-if="filteredIdeas.length === 0" class="p-12 text-center text-xs text-slate-400">
        {{ searchQuery || selectedStatusFilter !== 'all' || selectedProductFilter !== 'all' ? 'Tidak ada ide yang cocok dengan filter yang dipilih.' : 'Belum ada ide yang disimpan di Bank Ide.' }}
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
            <tr>
              <th class="px-4 py-3.5 w-4/12">Ide Konten</th>
              <th class="px-4 py-3.5 w-2/12">Akun & Pilar</th>
              <th class="px-4 py-3.5 w-2/12">Referensi</th>
              <th class="px-4 py-3.5 w-1/12">Diinput Oleh</th>
              <th class="px-4 py-3.5 w-1/12">Status</th>
              <th class="px-4 py-3.5 text-right w-2/12">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="idea in filteredIdeas"
              :key="idea.id"
              class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              :class="{ 'opacity-75 bg-slate-50/30': idea.status === 'dipakai' }"
            >
              <!-- Judul & Konsep -->
              <td class="px-4 py-3.5 align-top">
                <div class="font-semibold text-slate-900 dark:text-white text-sm">
                  {{ idea.title }}
                </div>
                <div class="text-xs text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line leading-relaxed line-clamp-3">
                  {{ idea.idea }}
                </div>
              </td>

              <!-- Akun & Pilar -->
              <td class="px-4 py-3.5 align-top">
                <div class="space-y-1.5">
                  <div v-if="idea.account" class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80">
                    <span>{{ idea.account.account_handle || idea.account.account_name }}</span>
                  </div>
                  <div v-if="idea.pillar" class="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <span class="w-2 h-2 rounded-full bg-red-500 shrink-0"></span>
                    <span>{{ idea.pillar.name }}</span>
                  </div>
                  <span v-if="!idea.account && !idea.pillar" class="text-xs text-slate-400 italic">-</span>
                </div>
              </td>

              <!-- Referensi URL -->
              <td class="px-4 py-3.5 align-top">
                <div v-if="idea.reference_urls" class="space-y-1">
                  <a
                    :href="idea.reference_urls.startsWith('http') ? idea.reference_urls : 'https://' + idea.reference_urls"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:underline max-w-[200px] truncate"
                    title="Buka Referensi di Tab Baru"
                  >
                    <ExternalLink class="w-3.5 h-3.5 shrink-0" />
                    <span class="truncate">{{ idea.reference_urls }}</span>
                  </a>
                </div>
                <span v-else class="text-xs text-slate-400">
                  -
                </span>
              </td>

              <!-- Diinput Oleh -->
              <td class="px-4 py-3.5 align-top whitespace-nowrap">
                <span class="text-xs font-medium text-slate-700 dark:text-slate-200">
                  {{ idea.creator?.name || '-' }}
                </span>
              </td>

              <!-- Status -->
              <td class="px-4 py-3.5 align-top whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"
                  :class="idea.status === 'baru'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full mr-1.5"
                    :class="idea.status === 'baru' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'"
                  ></span>
                  {{ idea.status === 'baru' ? 'Tersedia' : 'Dipakai' }}
                </span>
              </td>

              <!-- Aksi -->
              <td class="px-4 py-3.5 align-top text-right">
                <div class="flex items-center justify-end gap-2">
                  <button
                    v-if="idea.status === 'baru'"
                    @click="openConvert(idea)"
                    class="inline-flex items-center space-x-1.5 bg-red-50 hover:bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 transition-colors cursor-pointer dark:hover:bg-red-950/60 dark:border-red-900/60"
                    title="Jadikan Content Request"
                  >
                    <Sparkles class="w-3.5 h-3.5 text-red-600" />
                    <span>Buat Request</span>
                  </button>

                  <span v-else class="text-xs text-slate-400 italic font-medium">
                    Terkonversi
                  </span>

                  <button
                    @click="deleteIdea(idea.id)"
                    class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                    title="Hapus Ide"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Tambah Ide Baru -->
    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
          <Lightbulb class="w-4 h-4 text-amber-500" />
          <span>Tambah Ide</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Judul Ide *</label>
          <input v-model="ideaForm.title" type="text" placeholder="Mis. Tips Ukur Sudut Kemiringan Atap Pasir" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Akun</label>
            <select v-model="ideaForm.account_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
              <option value="">Semua / Umum</option>
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                {{ acc.account_name }} ({{ acc.account_handle }})
              </option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Pilar Konten</label>
            <select v-model="ideaForm.pillar_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
              <option value="">Pilih Pilar</option>
              <option v-for="p in filteredCreatePillars" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Konsep Ide *</label>
          <textarea v-model="ideaForm.idea" rows="4" placeholder="Konsep, hook, atau sudut pandang konten..." class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100"></textarea>
        </div>

        <div>
          <label class="block font-semibold mb-1">Link Referensi</label>
          <input v-model="ideaForm.reference_urls" type="text" placeholder="https://www.tiktok.com/@..." class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showCreateModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitCreate" :disabled="createSubmitting" class="bg-[#C8102E] text-white px-5 py-2 rounded-lg font-semibold">
            Simpan Ide
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Konversi Ide Jadi Request -->
    <div v-if="showConvertModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
          <Sparkles class="w-4 h-4 text-rose-600" />
          <span>Buat Request Konten</span>
        </h2>
        <p class="text-slate-500 dark:text-slate-400">
          Konversi "<strong>{{ convertTarget?.title }}</strong>" ke request produksi.
        </p>

        <div>
          <label class="block font-semibold mb-1">Platform *</label>
          <select v-model="convertForm.platform" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Akun Target *</label>
          <select v-model="convertForm.account_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
            <option value="">Default Platform</option>
            <option v-for="acc in filteredAccounts" :key="acc.id" :value="acc.id">
              {{ acc.account_name }} ({{ acc.account_handle }})
            </option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Content Pillar *</label>
          <select v-model="convertForm.pillar_id" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100">
            <option v-for="p in filteredConvertPillars" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Format *</label>
          <input v-model="convertForm.format" type="text" placeholder="Reels / TikTok Video" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
        </div>

        <div>
          <label class="block font-semibold mb-1">Deadline *</label>
          <input v-model="convertForm.deadline_at" type="datetime-local" class="w-full bg-slate-50 p-2.5 rounded-lg border text-xs dark:bg-slate-800/60 text-slate-800 dark:text-slate-100" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showConvertModal = false" class="px-4 py-2 rounded-lg text-slate-600 font-semibold dark:text-slate-300">Batal</button>
          <button @click="submitConvert" :disabled="convertSubmitting" class="bg-[#C8102E] text-white px-5 py-2 rounded-lg font-semibold">
            Buat Request
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Edit2,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  X,
  CalendarCheck
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetBillboard, BillboardRenewalStatus, BudgetProgram } from '../../types/budget'

const STATUS_OPTIONS: BillboardRenewalStatus[] = [
  'Belum diproses',
  'Negosiasi',
  'Disetujui',
  'Sudah diperpanjang',
  'Tidak diperpanjang'
]

const BUCKETS = [
  { key: 'exp', label: 'Terlewat', color: 'bg-rose-600', test: (s: number) => s < 0 },
  { key: 'd30', label: '0–30 hari', color: 'bg-orange-500', test: (s: number) => s <= 30 },
  { key: 'd60', label: '31–60 hari', color: 'bg-amber-400', test: (s: number) => s <= 60 },
  { key: 'd90', label: '61–90 hari', color: 'bg-blue-600', test: (s: number) => s <= 90 },
  { key: 'ok', label: 'Aman (>90 hari)', color: 'bg-emerald-600', test: () => true }
]

const activeTab = ref<'renewal' | 'data'>('renewal')
const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const billboards = ref<BudgetBillboard[]>([])
const programs = ref<BudgetProgram[]>([])

// Filters
const bucketFilter = ref<string>('')
const searchQuery = ref<string>('')
const statusFilter = ref<string>('')
const sortBy = ref<'akhir' | 'nilai' | 'nama'>('akhir')

// Modal CRUD
const showModal = ref(false)
const editingItem = ref<BudgetBillboard | null>(null)
const contractFile = ref<File | null>(null)

const form = ref({
  name: '',
  city: '',
  type: '',
  size: '',
  vendor: '',
  contract_no: '',
  start_date: '',
  end_date: '',
  annual_value: 0,
  renewal_status: 'Belum diproses' as BillboardRenewalStatus,
  program_id: null as number | null,
  contract_link: '',
  notes: ''
})

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [bbRes, progRes] = await Promise.all([
      budgetApi.getBillboards(),
      budgetApi.getPrograms({ all: 1 })
    ])
    billboards.value = bbRes
    programs.value = progRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data billboard'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const todayMs = computed(() => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
})

function daysRemaining(endDate: string): number {
  const p = String(endDate).slice(0, 10).split('-')
  const end = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getTime()
  return Math.round((end - todayMs.value) / 86400000)
}

function isDone(bb: BudgetBillboard): boolean {
  return bb.renewal_status === 'Sudah diperpanjang' || bb.renewal_status === 'Tidak diperpanjang'
}

function bucketOf(bb: BudgetBillboard) {
  const s = daysRemaining(bb.end_date)
  return BUCKETS.find(b => b.test(s)) || BUCKETS[BUCKETS.length - 1]
}

function remainingText(s: number): string {
  if (s < 0) return `Terlewat ${-s} hari`
  if (s === 0) return 'Berakhir hari ini'
  return `${s} hari lagi`
}

function formatCompactRp(n: number): string {
  if (!n) return '-'
  if (n >= 1e9) return `Rp ${(n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`
  return `Rp ${Math.round(n / 1e6).toLocaleString('id-ID')} jt`
}

function formatDate(d: string): string {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const actionNeededList = computed(() =>
  billboards.value
    .filter(bb => !isDone(bb) && daysRemaining(bb.end_date) <= 90)
    .sort((a, b) => daysRemaining(a.end_date) - daysRemaining(b.end_date))
)

const stats = computed(() => {
  const all = billboards.value
  const act = actionNeededList.value
  const late = act.filter(bb => daysRemaining(bb.end_date) < 0).length
  const inProcess = all.filter(bb => bb.renewal_status === 'Negosiasi' || bb.renewal_status === 'Disetujui').length
  const activeValue = all.filter(bb => daysRemaining(bb.end_date) >= 0).reduce((s, b) => s + Number(b.annual_value || 0), 0)
  const dueValue = act.reduce((s, b) => s + Number(b.annual_value || 0), 0)
  return { total: all.length, act: act.length, late, inProcess, activeValue, dueValue }
})

const filteredList = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return billboards.value
    .filter(bb => {
      const matchBucket = !bucketFilter.value || bucketOf(bb).key === bucketFilter.value
      const matchStatus = !statusFilter.value || bb.renewal_status === statusFilter.value
      const matchSearch =
        !q ||
        bb.name.toLowerCase().includes(q) ||
        bb.city.toLowerCase().includes(q) ||
        (bb.vendor && bb.vendor.toLowerCase().includes(q))
      return matchBucket && matchStatus && matchSearch
    })
    .sort((a, b) => {
      if (sortBy.value === 'nilai') return Number(b.annual_value) - Number(a.annual_value)
      if (sortBy.value === 'nama') return a.name.localeCompare(b.name)
      return daysRemaining(a.end_date) - daysRemaining(b.end_date)
    })
})

function timelinePos(dateStr: string): number {
  const a = todayMs.value - 120 * 86400000
  const b = todayMs.value + 420 * 86400000
  const t = new Date(dateStr.slice(0, 10)).getTime()
  return Math.max(0, Math.min(100, ((t - a) / (b - a)) * 100))
}

const todayPct = computed(() => {
  const a = todayMs.value - 120 * 86400000
  const b = todayMs.value + 420 * 86400000
  return ((todayMs.value - a) / (b - a)) * 100
})

async function onInlineStatusChange(bb: BudgetBillboard, newStatus: string) {
  try {
    await budgetApi.updateBillboardStatus(bb.id, newStatus)
    bb.renewal_status = newStatus as BillboardRenewalStatus
    successMessage.value = `Status ${bb.name} diperbarui menjadi "${newStatus}".`
    setTimeout(() => { successMessage.value = '' }, 2500)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memperbarui status'
  }
}

function openModal(bb?: BudgetBillboard) {
  contractFile.value = null
  if (bb) {
    editingItem.value = bb
    form.value = {
      name: bb.name,
      city: bb.city,
      type: bb.type || '',
      size: bb.size || '',
      vendor: bb.vendor || '',
      contract_no: bb.contract_no || '',
      start_date: bb.start_date?.slice(0, 10) || '',
      end_date: bb.end_date?.slice(0, 10) || '',
      annual_value: Number(bb.annual_value) || 0,
      renewal_status: bb.renewal_status,
      program_id: bb.program_id,
      contract_link: bb.contract_link || '',
      notes: bb.notes || ''
    }
  } else {
    editingItem.value = null
    form.value = {
      name: '',
      city: '',
      type: '',
      size: '',
      vendor: '',
      contract_no: '',
      start_date: new Date().toISOString().slice(0, 10),
      end_date: '',
      annual_value: 0,
      renewal_status: 'Belum diproses',
      program_id: null,
      contract_link: '',
      notes: ''
    }
  }
  showModal.value = true
}

function handleFile(e: Event) {
  const t = e.target as HTMLInputElement
  if (t.files && t.files[0]) {
    if (t.files[0].size > 8 * 1024 * 1024) {
      errorMessage.value = 'Ukuran file kontrak maksimal 8MB'
      t.value = ''
      contractFile.value = null
      return
    }
    contractFile.value = t.files[0]
  }
}

async function saveBillboard() {
  if (!form.value.name.trim() || !form.value.city.trim() || !form.value.start_date || !form.value.end_date) {
    errorMessage.value = 'Lokasi, kota, tanggal mulai, dan tanggal berakhir wajib diisi'
    return
  }
  actionLoading.value = true
  errorMessage.value = ''
  try {
    const fd = new FormData()
    fd.append('name', form.value.name.trim())
    fd.append('city', form.value.city.trim())
    if (form.value.type) fd.append('type', form.value.type)
    if (form.value.size) fd.append('size', form.value.size)
    if (form.value.vendor) fd.append('vendor', form.value.vendor)
    if (form.value.contract_no) fd.append('contract_no', form.value.contract_no)
    fd.append('start_date', form.value.start_date)
    fd.append('end_date', form.value.end_date)
    fd.append('annual_value', String(form.value.annual_value || 0))
    fd.append('renewal_status', form.value.renewal_status)
    if (form.value.program_id) fd.append('program_id', String(form.value.program_id))
    if (form.value.contract_link) fd.append('contract_link', form.value.contract_link)
    if (form.value.notes) fd.append('notes', form.value.notes)
    if (contractFile.value) fd.append('contract_file', contractFile.value)

    if (editingItem.value) {
      await budgetApi.updateBillboard(editingItem.value.id, fd)
      successMessage.value = 'Data billboard berhasil diperbarui'
    } else {
      await budgetApi.createBillboard(fd)
      successMessage.value = 'Data billboard berhasil ditambahkan'
    }
    showModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan data billboard'
  } finally {
    actionLoading.value = false
  }
}

async function deleteItem(bb: BudgetBillboard) {
  if (!confirm(`Hapus data billboard "${bb.name}"?`)) return
  try {
    await budgetApi.deleteBillboard(bb.id)
    successMessage.value = `Billboard "${bb.name}" berhasil dihapus.`
    await loadData()
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus billboard'
  }
}
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      title="Billboard & Perpanjangan Kontrak"
      subtitle="Pemantauan masa kontrak, timeline jatuh tempo, dan pengelolaan titik billboard"
      :icon="MapPin"
    >
      <template #right>
        <div class="flex items-center gap-2">
          <button
            @click="openModal()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Tambah Billboard</span>
          </button>
          <button
            @click="loadData"
            :disabled="loading"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
            <span>Segarkan</span>
          </button>
        </div>
      </template>
    </PageHeader>

    <div v-if="successMessage" class="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
      <button
        @click="activeTab = 'renewal'"
        :class="['px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors', activeTab === 'renewal' ? 'bg-[#C8102E] text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700']"
      >
        <CalendarCheck class="w-3.5 h-3.5 inline mr-1.5" />Perpanjangan Billboard
      </button>
      <button
        @click="activeTab = 'data'"
        :class="['px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors', activeTab === 'data' ? 'bg-[#C8102E] text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700']"
      >
        <MapPin class="w-3.5 h-3.5 inline mr-1.5" />Data Billboard ({{ billboards.length }})
      </button>
    </div>

    <!-- TAB 1: PERPANJANGAN BILLBOARD -->
    <template v-if="activeTab === 'renewal'">
      <div v-if="!billboards.length" class="p-8 text-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        Belum ada data billboard. Klik <strong>Tambah Billboard</strong> untuk mulai menambahkan titik billboard.
      </div>
      <template v-else>
        <!-- Lead + 6 Stats -->
        <div class="p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <p class="text-sm text-slate-800 dark:text-slate-200">
            <strong class="bg-amber-200/70 dark:bg-amber-500/30 px-1 rounded">{{ stats.act }} dari {{ stats.total }} titik</strong>
            berakhir dalam 90 hari atau sudah lewat tanpa keputusan perpanjangan.
            <span v-if="stats.late"> {{ stats.late }} di antaranya sudah terlewat.</span>
          </p>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Titik billboard</div><div class="text-lg font-semibold">{{ stats.total }}</div></div>
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Perlu tindakan</div><div class="text-lg font-semibold text-rose-600">{{ stats.act }}</div></div>
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Sudah terlewat</div><div class="text-lg font-semibold text-rose-700 dark:text-red-300">{{ stats.late }}</div></div>
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Sedang diproses</div><div class="text-lg font-semibold text-sky-600">{{ stats.inProcess }}</div></div>
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Nilai sewa berjalan</div><div class="text-lg font-semibold">{{ formatCompactRp(stats.activeValue) }}</div></div>
            <div><div class="text-[11px] text-slate-500 dark:text-slate-400">Jatuh tempo 90 hari</div><div class="text-lg font-semibold">{{ formatCompactRp(stats.dueValue) }}</div></div>
          </div>
        </div>

        <!-- Timeline -->
        <div class="p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Jalur Waktu Kontrak</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Garis putus-putus menandai hari ini. Batang pudar berarti keputusan perpanjangan sudah selesai.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              @click="bucketFilter = ''"
              :class="['px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer', bucketFilter === '' ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'border-slate-200 dark:border-slate-700']"
            >
              Semua ({{ billboards.length }})
            </button>
            <button
              v-for="b in BUCKETS"
              :key="b.key"
              @click="bucketFilter = b.key"
              :class="['px-3 py-1 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer', bucketFilter === b.key ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'border-slate-200 dark:border-slate-700']"
            >
              <span :class="['w-2.5 h-2.5 rounded-xs', b.color]"></span>
              <span>{{ b.label }} ({{ billboards.filter(x => bucketOf(x).key === b.key).length }})</span>
            </button>
          </div>

          <div class="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <div class="min-w-[760px] space-y-1.5 relative">
              <div class="grid grid-cols-[200px_1fr] items-center text-[11px] text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>Lokasi</div>
                <div class="relative h-4">
                  <span class="absolute top-0 -translate-x-1/2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-1.5 rounded text-[10px] font-semibold" :style="{ left: todayPct + '%' }">
                    Hari ini
                  </span>
                </div>
              </div>
              <div v-for="bb in filteredList" :key="bb.id" class="grid grid-cols-[200px_1fr] items-center h-7">
                <div class="truncate pr-2 text-xs">
                  <strong class="text-slate-800 dark:text-slate-200">{{ bb.name }}</strong>
                  <span class="text-slate-400 ml-1">{{ bb.city }}</span>
                </div>
                <div class="relative h-7 border-l border-slate-100 dark:border-slate-800">
                  <div class="absolute top-0 bottom-0 border-l-2 border-dashed border-slate-400" :style="{ left: todayPct + '%' }"></div>
                  <div
                    :class="['absolute top-1 h-5 rounded text-[10px] font-semibold text-white flex items-center justify-end px-1.5 overflow-hidden', bucketOf(bb).color, isDone(bb) ? 'opacity-40' : '']"
                    :style="{
                      left: timelinePos(bb.start_date) + '%',
                      width: Math.max(2, timelinePos(bb.end_date) - timelinePos(bb.start_date)) + '%'
                    }"
                    :title="`${bb.name}: berakhir ${formatDate(bb.end_date)} (${remainingText(daysRemaining(bb.end_date))})`"
                  >
                    <span class="truncate">{{ isDone(bb) ? bb.renewal_status : remainingText(daysRemaining(bb.end_date)) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Perlu Tindakan -->
        <div class="p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Perlu Tindakan ({{ actionNeededList.length }})</h3>
          <p class="text-xs text-slate-500 mb-3 dark:text-slate-400">Kontrak yang belum selesai diputuskan dan jatuh tempo dalam 90 hari atau sudah terlewat.</p>
          <div v-if="actionNeededList.length" class="divide-y divide-slate-100 dark:divide-slate-800">
            <div v-for="bb in actionNeededList.slice(0, 6)" :key="bb.id" class="py-2.5 flex items-center justify-between gap-3">
              <div>
                <div class="text-xs font-semibold text-slate-900 dark:text-white">{{ bb.name }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ bb.city }}<span v-if="bb.vendor"> · {{ bb.vendor }}</span> · status {{ bb.renewal_status.toLowerCase() }}</div>
              </div>
              <span :class="['px-2.5 py-0.5 rounded text-[11px] font-semibold text-white whitespace-nowrap', bucketOf(bb).color]">
                {{ remainingText(daysRemaining(bb.end_date)) }}
              </span>
            </div>
          </div>
          <div v-else class="text-xs text-slate-400">Tidak ada kontrak yang perlu ditindaklanjuti. Semua aman.</div>
        </div>
      </template>
    </template>

    <!-- TABEL DAFTAR BILLBOARD (Muncul di kedua tab) -->
    <div class="p-5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div class="flex flex-wrap gap-3 items-center">
        <div class="relative flex-1 min-w-[220px]">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Cari lokasi, kota, atau vendor..."
            class="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          />
        </div>
        <select v-model="statusFilter" class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
          <option value="">Semua status perpanjangan</option>
          <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
        </select>
        <select v-model="sortBy" class="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
          <option value="akhir">Paling dekat berakhir</option>
          <option value="nilai">Nilai sewa tertinggi</option>
          <option value="nama">Nama A–Z</option>
        </select>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th class="py-2.5 px-3">Billboard</th>
              <th class="py-2.5 px-3">Jenis &amp; Ukuran</th>
              <th class="py-2.5 px-3">Vendor</th>
              <th class="py-2.5 px-3">Masa Kontrak</th>
              <th class="py-2.5 px-3">Sisa Waktu</th>
              <th class="py-2.5 px-3">Nilai Sewa / Thn</th>
              <th class="py-2.5 px-3">Status Perpanjangan</th>
              <th class="py-2.5 px-3">Kontrak</th>
              <th class="py-2.5 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="bb in filteredList" :key="bb.id" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <td class="py-2.5 px-3">
                <div class="font-semibold text-slate-900 dark:text-white">{{ bb.name }}</div>
                <div class="text-[11px] text-slate-400">{{ bb.city }}</div>
              </td>
              <td class="py-2.5 px-3">
                <div>{{ bb.type || '-' }}</div>
                <div class="text-[11px] text-slate-400">{{ bb.size || '-' }}</div>
              </td>
              <td class="py-2.5 px-3">
                <div>{{ bb.vendor || '-' }}</div>
                <div v-if="bb.contract_no" class="text-[11px] text-slate-400">Kontrak {{ bb.contract_no }}</div>
              </td>
              <td class="py-2.5 px-3 whitespace-nowrap">
                <div>{{ formatDate(bb.start_date) }}</div>
                <div class="text-[11px] text-slate-400">s/d {{ formatDate(bb.end_date) }}</div>
              </td>
              <td class="py-2.5 px-3 whitespace-nowrap">
                <span :class="['px-2 py-0.5 rounded text-[11px] font-semibold text-white', bucketOf(bb).color]">
                  {{ remainingText(daysRemaining(bb.end_date)) }}
                </span>
              </td>
              <td class="py-2.5 px-3 whitespace-nowrap">{{ formatCompactRp(Number(bb.annual_value)) }}</td>
              <td class="py-2.5 px-3">
                <select
                  :value="bb.renewal_status"
                  @change="onInlineStatusChange(bb, ($event.target as HTMLSelectElement).value)"
                  class="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                >
                  <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
                </select>
              </td>
              <td class="py-2.5 px-3">
                <a v-if="bb.contract_file_path || bb.contract_link" :href="bb.contract_file_path || bb.contract_link || '#'" target="_blank" class="inline-flex items-center gap-1 text-sky-600 hover:underline">
                  <ExternalLink class="w-3 h-3" /> Kontrak
                </a>
                <span v-else class="text-slate-400">-</span>
              </td>
              <td class="py-2.5 px-3 text-right whitespace-nowrap">
                <button @click="openModal(bb)" class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer dark:text-slate-400" title="Edit">
                  <Edit2 class="w-3.5 h-3.5" />
                </button>
                <button @click="deleteItem(bb)" class="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer" title="Hapus">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
            <tr v-if="!filteredList.length">
              <td colspan="9" class="py-8 text-center text-slate-400">Tidak ada data billboard yang cocok.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL INPUT / EDIT BILLBOARD -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
            {{ editingItem ? `Edit Billboard (${editingItem.billboard_id})` : 'Input Data Billboard' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X class="w-5 h-5" /></button>
        </div>

        <form @submit.prevent="saveBillboard" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Nama Lokasi *</label>
              <input v-model="form.name" type="text" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Kota *</label>
              <input v-model="form.city" type="text" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Jenis</label>
              <input v-model="form.type" type="text" placeholder="Billboard Besar / Mini / Videotron" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Ukuran</label>
              <input v-model="form.size" type="text" placeholder="mis. 6 x 12 m" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Vendor / Pemilik Titik</label>
              <input v-model="form.vendor" type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">No. Kontrak</label>
              <input v-model="form.contract_no" type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Tanggal Mulai Kontrak *</label>
              <input v-model="form.start_date" type="date" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Tanggal Berakhir Kontrak *</label>
              <input v-model="form.end_date" type="date" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Nilai Sewa / Tahun (Rp)</label>
              <input v-model.number="form.annual_value" type="number" min="0" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Status Perpanjangan</label>
              <select v-model="form.renewal_status" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
                <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Program (Opsional)</label>
              <select v-model="form.program_id" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100">
                <option :value="null">-- Pilih program --</option>
                <option v-for="p in programs" :key="p.id" :value="p.id">{{ p.program_id }} — {{ p.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Upload File Kontrak (Maks 8MB)</label>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" @change="handleFile" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">atau Link Kontrak (URL)</label>
              <input v-model="form.contract_link" type="url" placeholder="https://..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">Catatan</label>
            <textarea v-model="form.notes" rows="2" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showModal = false" class="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700">Batal</button>
            <button type="submit" :disabled="actionLoading" class="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50">
              {{ actionLoading ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

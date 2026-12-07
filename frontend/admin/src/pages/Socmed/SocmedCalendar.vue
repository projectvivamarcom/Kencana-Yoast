<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Plus,
  X,
  Tag,
  Share2,
  AlertCircle
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { filterPillarsByAccount } from '../../utils/socmedPillars'
import PageHeader from '../../components/common/PageHeader.vue'

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth()) // 0 - 11

const loading = ref(true)
const calendarEvents = ref<any[]>([])
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])
const selectedPlatformFilter = ref('all')
const selectedAccountFilter = ref('all')

// Modal Detail Event
const showEventModal = ref(false)
const selectedEvent = ref<any>(null)

// Modal Quick Add Schedule
const showQuickAddModal = ref(false)
const quickAddSubmitting = ref(false)
const quickAddForm = reactive({
  title: '',
  platform: 'instagram',
  account_id: '' as any,
  format: 'Reels',
  pillar_id: '' as any,
  target_product: 'Baja Ringan SNI',
  priority: 'normal',
  date: '',
  time: '17:00',
  brief: ''
})

const filteredQuickAddAccounts = computed(() => {
  const plat = (quickAddForm.platform || '').toLowerCase()
  return accounts.value.filter(a => !plat || a.platform?.toLowerCase() === plat)
})

const filteredQuickAddPillars = computed(() =>
  filterPillarsByAccount(pillars.value, quickAddForm.account_id, quickAddForm.platform, accounts.value)
)

watch(() => quickAddForm.platform, () => {
  const list = filteredQuickAddAccounts.value
  if (!list.some(a => Number(a.id) === Number(quickAddForm.account_id))) {
    quickAddForm.account_id = list[0]?.id ?? ''
  }
})

watch(filteredQuickAddPillars, (list) => {
  if (!list.some(p => Number(p.id) === Number(quickAddForm.pillar_id))) {
    quickAddForm.pillar_id = list[0]?.id ?? ''
  }
})

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const currentMonthLabel = computed(() => `${monthNames[currentMonth.value]} ${currentYear.value}`)

// Filter events by platform & account if set
const filteredEvents = computed(() => {
  return calendarEvents.value.filter(e => {
    if (selectedPlatformFilter.value !== 'all') {
      const pl = (e.platform || '').toLowerCase()
      if (!pl.includes(selectedPlatformFilter.value.toLowerCase())) return false
    }
    if (selectedAccountFilter.value !== 'all') {
      if (String(e.account_id) !== String(selectedAccountFilter.value)) return false
    }
    return true
  })
})

// Generate grid dates for current month
const calendarDays = computed(() => {
  const firstDayIndex = new Date(currentYear.value, currentMonth.value, 1).getDay()
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const prevMonthDays = new Date(currentYear.value, currentMonth.value, 0).getDate()

  const days: any[] = []

  // Prev month padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = prevMonthDays - i
    const m = currentMonth.value === 0 ? 11 : currentMonth.value - 1
    const y = currentMonth.value === 0 ? currentYear.value - 1 : currentYear.value
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ dayNumber: d, isCurrentMonth: false, dateStr, events: [] })
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    const evs = filteredEvents.value.filter(e => e.date === dateStr)
    days.push({ dayNumber: i, isCurrentMonth: true, dateStr, events: evs })
  }

  // Next month padding to fill grid
  const remaining = (7 - (days.length % 7)) % 7
  for (let i = 1; i <= remaining; i++) {
    const m = currentMonth.value === 11 ? 0 : currentMonth.value + 1
    const y = currentMonth.value === 11 ? currentYear.value + 1 : currentYear.value
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    days.push({ dayNumber: i, isCurrentMonth: false, dateStr, events: [] })
  }

  return days
})

async function loadCalendar() {
  loading.value = true
  try {
    const start = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-01`
    const end = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-31`
    const [eventsRes, pillarsRes, accountsRes] = await Promise.all([
      socmedApi.getCalendarEvents(start, end, {
        account_id: selectedAccountFilter.value !== 'all' ? selectedAccountFilter.value : undefined,
        platform: selectedPlatformFilter.value !== 'all' ? selectedPlatformFilter.value : undefined
      }),
      socmedApi.getPillars().catch(() => []),
      socmedApi.getAccounts().catch(() => [])
    ])
    calendarEvents.value = eventsRes || []
    pillars.value = pillarsRes || []
    accounts.value = accountsRes || []
  } catch (e) {
    console.error('Failed to load calendar events:', e)
  } finally {
    loading.value = false
  }
}

function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
  loadCalendar()
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
  loadCalendar()
}

function jumpToToday() {
  const now = new Date()
  currentYear.value = now.getFullYear()
  currentMonth.value = now.getMonth()
  loadCalendar()
}

function openEventDetail(ev: any) {
  selectedEvent.value = ev
  showEventModal.value = true
}

function openQuickAdd(dateStr: string) {
  quickAddForm.date = dateStr
  quickAddForm.title = ''
  quickAddForm.platform = 'instagram'
  const firstAcc = accounts.value.find(a => a.platform?.toLowerCase() === 'instagram')
  quickAddForm.account_id = firstAcc?.id ?? ''
  quickAddForm.format = 'Reels'
  quickAddForm.pillar_id = filteredQuickAddPillars.value[0]?.id || ''
  quickAddForm.target_product = 'Baja Ringan SNI'
  quickAddForm.priority = 'normal'
  quickAddForm.time = '17:00'
  quickAddForm.brief = ''
  showQuickAddModal.value = true
}

async function submitQuickAdd() {
  if (!quickAddForm.title.trim()) {
    alert('Judul konten wajib diisi.')
    return
  }
  quickAddSubmitting.value = true
  try {
    await socmedApi.createRequest({
      content_type: 'organik',
      platform: quickAddForm.platform,
      account_id: quickAddForm.account_id ? Number(quickAddForm.account_id) : null,
      format: quickAddForm.format,
      pillar_id: quickAddForm.pillar_id || null,
      title: quickAddForm.title,
      brief: quickAddForm.brief || `Rencana konten ${quickAddForm.format} dijadwalkan via Kalender.`,
      target_product: quickAddForm.target_product,
      deadline_at: quickAddForm.date,
      planned_post_at: `${quickAddForm.date} ${quickAddForm.time}:00`,
      priority: quickAddForm.priority,
      status: 'request_baru'
    })
    showQuickAddModal.value = false
    await loadCalendar()
  } catch (err: any) {
    alert('Gagal menjadwalkan konten: ' + (err.response?.data?.message || err.message))
  } finally {
    quickAddSubmitting.value = false
  }
}

onMounted(() => {
  loadCalendar()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Kalender Konten"
      subtitle="Jadwal rencana posting, deadline produksi tim, dan agenda kolaborasi bulanan"
      :totalCount="calendarEvents.length"
      totalLabel="Agenda"
    >
      <template #actions>
        <router-link
          to="/socmed/planning"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Jadwal</span>
        </router-link>
      </template>

      <template #right>
        <!-- Month Navigator -->
        <div class="flex items-center space-x-1.5 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <button @click="prevMonth" class="p-1 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition" title="Bulan Sebelumnya">
            <ChevronLeft class="w-3.5 h-3.5" />
          </button>
          <span class="text-xs font-semibold px-2 text-slate-800 dark:text-slate-200 min-w-[120px] text-center select-none">
            {{ currentMonthLabel }}
          </span>
          <button @click="nextMonth" class="p-1 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition" title="Bulan Berikutnya">
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          @click="jumpToToday"
          class="px-3 py-1.5 bg-white hover:bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 transition shadow-xs cursor-pointer dark:hover:bg-slate-800"
        >
          Hari Ini
        </button>

        <button
          @click="loadCalendar"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Filter Bar & Legend -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs">
      <!-- Platform Filters -->
      <div class="flex items-center space-x-2 overflow-x-auto">
        <button
          @click="selectedPlatformFilter = 'all'"
          class="px-3 py-1 rounded-lg text-xs font-semibold transition"
          :class="selectedPlatformFilter === 'all' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'"
        >
          Semua
        </button>
        <button
          @click="selectedPlatformFilter = 'instagram'"
          class="px-3 py-1 rounded-lg text-xs font-semibold transition"
          :class="selectedPlatformFilter === 'instagram' ? 'bg-pink-600 text-white shadow-xs' : 'bg-pink-50 text-pink-700 hover:bg-pink-100 dark:bg-pink-950/40 dark:text-pink-300'"
        >
          Instagram
        </button>
        <button
          @click="selectedPlatformFilter = 'tiktok'"
          class="px-3 py-1 rounded-lg text-xs font-semibold transition"
          :class="selectedPlatformFilter === 'tiktok' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'"
        >
          TikTok
        </button>
        <button
          @click="selectedPlatformFilter = 'youtube'"
          class="px-3 py-1 rounded-lg text-xs font-semibold transition"
          :class="selectedPlatformFilter === 'youtube' ? 'bg-red-600 text-white shadow-xs' : 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300'"
        >
          YouTube
        </button>

        <div class="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

        <!-- Multi-Account Filter -->
        <select
          v-model="selectedAccountFilter"
          @change="loadCalendar"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
        >
          <option value="all">Semua Akun</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_handle || acc.account_name }}
          </option>
        </select>
      </div>

      <!-- Legend -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          <span class="text-slate-600 dark:text-slate-400">Jadwal Posting</span>
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-red-500"></span>
          <span class="text-slate-600 dark:text-slate-400">Deadline</span>
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
          <span class="text-slate-600 dark:text-slate-400">Collab KOL</span>
        </div>
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden">
      <!-- Days of Week Header -->
      <div class="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center text-xs font-semibold text-slate-500 py-3 dark:text-slate-400">
        <div v-for="d in daysOfWeek" :key="d">{{ d }}</div>
      </div>

      <!-- Calendar Cells -->
      <div class="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800 border-b">
        <div
          v-for="(cell, idx) in calendarDays"
          :key="idx"
          @click="openQuickAdd(cell.dateStr)"
          class="min-h-[125px] p-2 flex flex-col justify-between transition-colors group cursor-pointer"
          :class="cell.isCurrentMonth ? 'bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/50' : 'bg-slate-50/40 dark:bg-slate-900/40 opacity-40'"
        >
          <!-- Cell Date Header -->
          <div class="flex items-center justify-between mb-1">
            <span
              class="text-xs font-semibold px-1.5 py-0.5 rounded-full transition"
              :class="cell.dateStr === new Date().toISOString().substring(0, 10) ? 'bg-[#C8102E] text-white font-semibold shadow-xs' : 'text-slate-700 dark:text-slate-300'"
            >
              {{ cell.dayNumber }}
            </span>

            <button
              type="button"
              class="opacity-0 group-hover:opacity-100 transition p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              title="Jadwalkan konten di tanggal ini"
            >
              <Plus class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Cell Events -->
          <div class="space-y-1 overflow-y-auto max-h-[95px] pr-0.5">
            <div
              v-for="ev in cell.events"
              :key="ev.id"
              @click.stop="openEventDetail(ev)"
              class="px-1.5 py-1 rounded text-xs font-medium leading-tight truncate border cursor-pointer hover:shadow-xs transition transform hover:scale-[1.02]"
              :style="{ backgroundColor: `${ev.color}15`, borderColor: `${ev.color}40`, color: ev.color }"
              :title="ev.title"
            >
              <span class="font-semibold mr-1">{{ ev.time || '' }}</span>
              <span v-if="ev.account_handle" class="font-semibold px-1 rounded bg-black/10 dark:bg-white/10 mr-1">{{ ev.account_handle }}</span>
              <span>{{ ev.title }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL: EVENT DETAIL POP-UP -->
    <div v-if="showEventModal && selectedEvent" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-xs animate-in fade-in zoom-in-95">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: selectedEvent.color }"></div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Detail Agenda Konten</h3>
          </div>
          <button @click="showEventModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X class="w-4 h-4" /></button>
        </div>

        <div class="space-y-3">
          <div>
            <span class="text-xs font-semibold uppercase text-slate-400">Judul</span>
            <p class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{{ selectedEvent.title }}</p>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-1">
            <div class="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg">
              <span class="text-xs font-semibold text-slate-400 block">Jadwal</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200">{{ selectedEvent.date }} • {{ selectedEvent.time || '17:00' }}</span>
            </div>
            <div class="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg">
              <span class="text-xs font-semibold text-slate-400 block">Platform</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200 capitalize">{{ selectedEvent.platform || selectedEvent.type || '-' }}</span>
            </div>
            <div v-if="selectedEvent.account_handle || selectedEvent.account_name" class="col-span-2 bg-blue-50/60 dark:bg-blue-950/30 p-2.5 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
              <span class="text-xs font-semibold text-blue-600 dark:text-blue-400 block">Akun Target</span>
              <span class="font-semibold text-blue-900 dark:text-blue-200">{{ selectedEvent.account_name }} ({{ selectedEvent.account_handle }})</span>
            </div>
          </div>

          <div v-if="selectedEvent.post_url" class="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
            <span class="text-emerald-800 dark:text-emerald-300 font-medium">Postingan Tayang</span>
            <a :href="selectedEvent.post_url" target="_blank" class="text-emerald-600 font-semibold hover:underline flex items-center space-x-1">
              <span>Buka</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end space-x-2">
          <router-link
            :to="`/socmed/planning?search=${encodeURIComponent(selectedEvent.title)}`"
            class="px-4 py-2 bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-slate-900 font-semibold rounded-lg text-xs transition"
          >
            Buka Planning
          </router-link>
        </div>
      </div>
    </div>

    <!-- MODAL: QUICK SCHEDULE CONTENT -->
    <div v-if="showQuickAddModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-xs">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-2">
            <div class="p-2 rounded-lg bg-rose-50 text-rose-600 dark:bg-red-950/40"><Plus class="w-4 h-4" /></div>
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Jadwal Cepat</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">Tanggal: <strong class="text-slate-800 dark:text-slate-200">{{ quickAddForm.date }}</strong></p>
            </div>
          </div>
          <button @click="showQuickAddModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="submitQuickAdd" class="space-y-3.5">
          <div>
            <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Judul Konten *</label>
            <input
              v-model="quickAddForm.title"
              type="text"
              placeholder="Mis: Cek ketebalan kanal C Kencana"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Platform</label>
              <select v-model="quickAddForm.platform" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100">
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
            </div>

            <div>
              <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Format</label>
              <select v-model="quickAddForm.format" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100">
                <option value="Reels">Reels / Video Pendek</option>
                <option value="Carousel">Carousel Edukasi</option>
                <option value="Feed Design">Feed Banner / Infografis</option>
                <option value="Feed Mix">Feed Mix</option>
                <option value="Stories">Stories Interaktif</option>
                <option value="YouTube Shorts">Shorts / Video Panjang</option>
              </select>
            </div>
          </div>

            <div>
              <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Akun Target</label>
              <select v-model="quickAddForm.account_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100">
                <option value="">Default Platform</option>
                <option v-for="acc in filteredQuickAddAccounts" :key="acc.id" :value="acc.id">
                  {{ acc.account_name }} ({{ acc.account_handle }})
                </option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Pillar</label>
                <select v-model="quickAddForm.pillar_id" class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100">
                  <option v-for="pil in filteredQuickAddPillars" :key="pil.id" :value="pil.id">{{ pil.name }} ({{ pil.code }})</option>
                </select>
              </div>

            <div>
              <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Jam Posting</label>
              <input
                v-model="quickAddForm.time"
                type="time"
                class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label class="block text-slate-700 dark:text-slate-300 font-semibold mb-1">Produk Kencana</label>
            <input
              v-model="quickAddForm.target_product"
              type="text"
              placeholder="Misal: Kencana Truss C75, Genteng Pasir"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-none text-slate-800 dark:text-slate-100"
            />
          </div>

          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end space-x-2">
            <button type="button" @click="showQuickAddModal = false" class="px-4 py-2 border rounded-lg font-semibold text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-slate-300">Batal</button>
            <button
              type="submit"
              :disabled="quickAddSubmitting"
              class="px-5 py-2 bg-[#C8102E] hover:bg-red-700 text-white font-semibold rounded-lg shadow-xs transition"
            >
              {{ quickAddSubmitting ? 'Menyimpan...' : 'Simpan Jadwal' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

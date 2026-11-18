<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Building2,
  User,
  Target,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Plus,
  RefreshCw,
  Filter,
  Award,
  Sparkles,
  X,
  List,
  CalendarCheck
} from 'lucide-vue-next'
import { eventService } from '../../services/eventService'
import { useAuthStore } from '../../stores/authStore'
import EventCreateModal from './components/EventCreateModal.vue'

const router = useRouter()
const authStore = useAuthStore()

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth()) // 0 - 11

const loading = ref(true)
const calendarEvents = ref<any[]>([])
const branches = ref<Array<{ id: number; name: string; code: string; city: string }>>([])

// Filters
const selectedBranch = ref<string>('')
const selectedPortfolio = ref<string>('all')
const selectedGoal = ref<string>('')

// Modals
const showCreateModal = ref(false)
const selectedEvent = ref<any | null>(null)
const selectedDayEvents = ref<{ dateStr: string; dayNumber: number; events: any[] } | null>(null)

const canCreate = computed(() => {
  return authStore.hasPermission('events.create') ||
    authStore.role === 'super_admin' ||
    authStore.role === 'event_pic' ||
    authStore.role === 'event_marketing'
})

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const currentMonthLabel = computed(() => `${monthNames[currentMonth.value]} ${currentYear.value}`)

// Generate calendar days for monthly grid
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
    const evs = calendarEvents.value.filter(e => e.date === dateStr)
    days.push({ dayNumber: i, isCurrentMonth: true, dateStr, events: evs })
  }

  // Next month padding to fill complete weeks (35 or 42 cells)
  const remaining = (7 - (days.length % 7)) % 7
  for (let i = 1; i <= remaining; i++) {
    const m = currentMonth.value === 11 ? 0 : currentMonth.value + 1
    const y = currentMonth.value === 11 ? currentYear.value + 1 : currentYear.value
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    days.push({ dayNumber: i, isCurrentMonth: false, dateStr, events: [] })
  }

  return days
})

// Monthly stats
const monthStats = computed(() => {
  const total = calendarEvents.value.length
  const verified = calendarEvents.value.filter(e => e.verification_status === 'terverifikasi').length
  const pending = calendarEvents.value.filter(e => e.verification_status === 'belum_diperiksa').length
  const sales = calendarEvents.value.filter(e => e.goal === 'sales').length
  const awareness = calendarEvents.value.filter(e => e.goal === 'awareness').length
  const relationship = calendarEvents.value.filter(e => e.goal === 'relationship').length
  return { total, verified, pending, sales, awareness, relationship }
})

async function loadBranches() {
  try {
    branches.value = await eventService.getBranches()
  } catch (err) {
    console.error('Failed to load branches:', err)
  }
}

async function loadCalendar() {
  loading.value = true
  try {
    const start = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-01`
    const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
    const end = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

    const res = await eventService.getCalendarEvents({
      start,
      end,
      branch_id: selectedBranch.value || undefined,
      portfolio: selectedPortfolio.value !== 'all' ? selectedPortfolio.value : undefined,
      goal: selectedGoal.value || undefined,
    })
    calendarEvents.value = res || []
  } catch (err) {
    console.error('Failed to load event calendar:', err)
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

function goToToday() {
  const now = new Date()
  currentYear.value = now.getFullYear()
  currentMonth.value = now.getMonth()
  loadCalendar()
}

function openEventDetail(event: any) {
  selectedEvent.value = event
}

function openDayModal(cell: any) {
  if (cell.events && cell.events.length > 0) {
    selectedDayEvents.value = cell
  }
}

function formatRupiah(val: number | null | undefined) {
  if (val === null || val === undefined) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

function onEventCreated() {
  showCreateModal.value = false
  loadCalendar()
}

onMounted(() => {
  loadBranches()
  loadCalendar()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header Page (Ramah Bapak-bapak: Navigasi Bulan Besar, Tombol Berlabel Jelas) -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-100 dark:bg-red-900/40 text-[#E30613] dark:text-red-400">
            <Building2 class="w-3.5 h-3.5 mr-1.5" />
            Kalender Event Marketing Kencana
          </span>
          <h1 class="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100 mt-2">
            Jadwal Agenda Bulanan Seluruh Cabang
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau agenda pameran, gathering, seminar, dan aktivasi pemasaran seluruh cabang secara terpusat.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Navigasi Bulan -->
          <div class="flex items-center bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-2xl overflow-hidden shadow-xs">
            <button
              @click="prevMonth"
              class="px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition font-bold cursor-pointer"
              title="Bulan Sebelumnya"
            >
              <ChevronLeft class="w-5 h-5" />
            </button>
            <span class="text-base font-black px-4 text-slate-900 dark:text-slate-100 min-w-[160px] text-center border-x-2 border-slate-200 dark:border-slate-600">
              {{ currentMonthLabel }}
            </span>
            <button
              @click="nextMonth"
              class="px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition font-bold cursor-pointer"
              title="Bulan Berikutnya"
            >
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>

          <!-- Kembali ke Bulan Ini -->
          <button
            @click="goToToday"
            class="px-4 py-2.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 transition border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            Bulan Ini
          </button>

          <!-- Ke Daftar Master Event -->
          <router-link
            to="/events"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 shadow-xs transition"
          >
            <List class="w-4 h-4 mr-2 text-slate-500" />
            Daftar Tabel
          </router-link>

          <!-- Ajukan Event Baru -->
          <button
            v-if="canCreate"
            @click="showCreateModal = true"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition cursor-pointer"
          >
            <Plus class="w-4 h-4 mr-1.5" />
            Ajukan Event Baru
          </button>
        </div>
      </div>
    </div>

    <!-- Filter Bar (Berlabel, Ukuran Nyaman, Ramah Dibaca) -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <!-- Filter Cabang -->
        <div class="w-full sm:w-52">
          <select
            v-model="selectedBranch"
            @change="loadCalendar"
            class="w-full px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer"
          >
            <option value="">Semua Cabang</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">
              {{ b.name }}
            </option>
          </select>
        </div>

        <!-- Filter Portofolio -->
        <div class="w-full sm:w-48">
          <select
            v-model="selectedPortfolio"
            @change="loadCalendar"
            class="w-full px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer"
          >
            <option value="all">Semua Jenis Event</option>
            <option value="operational">Operasional Resmi</option>
            <option value="demo">Simulasi (DEMO)</option>
            <option value="uat">Uji Sistem (UAT)</option>
          </select>
        </div>

        <!-- Filter Tujuan Event -->
        <div class="w-full sm:w-52">
          <select
            v-model="selectedGoal"
            @change="loadCalendar"
            class="w-full px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer"
          >
            <option value="">Semua Tujuan</option>
            <option value="sales">Penjualan (Sales)</option>
            <option value="awareness">Branding / Brand Awareness</option>
            <option value="relationship">Kemitraan / Relationship</option>
          </select>
        </div>
      </div>

      <!-- Statistik Ringkas Bulan Ini -->
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 font-bold text-slate-800 dark:text-slate-200 text-sm">
          Total <strong class="text-[#E30613]">{{ monthStats.total }}</strong> event
        </span>
        <span class="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold text-sm border border-emerald-200 dark:border-emerald-800">
          {{ monthStats.verified }} Terverifikasi
        </span>
        <span v-if="monthStats.pending > 0" class="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-bold text-sm border border-amber-200 dark:border-amber-800">
          {{ monthStats.pending }} Menunggu Verifikasi
        </span>
      </div>
    </div>

    <!-- Calendar Legend -->
    <div class="flex flex-wrap items-center justify-between gap-4 text-xs bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
      <div class="flex flex-wrap items-center gap-4">
        <span class="font-bold text-slate-400 text-[11px] uppercase tracking-wider">Kategori Tujuan:</span>
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          <span class="text-slate-600 dark:text-slate-300">Penjualan (Sales)</span>
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
          <span class="text-slate-600 dark:text-slate-300">Brand Awareness</span>
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <span class="text-slate-600 dark:text-slate-300">Hubungan Kemitraan</span>
        </div>
      </div>

      <div class="flex items-center space-x-2 text-slate-400 text-[11px]">
        <span>Klik pada kotak agenda event untuk melihat evaluasi dan detail</span>
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <!-- Days of Week Header -->
      <div class="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-center text-xs font-bold text-slate-600 dark:text-slate-400 py-3">
        <div v-for="(d, idx) in daysOfWeek" :key="d" :class="{ 'text-red-500': idx === 0 }">
          {{ d }}
        </div>
      </div>

      <!-- Loading State Overlay -->
      <div v-if="loading" class="p-16 text-center text-slate-400">
        <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#E30613]" />
        <p class="text-xs">Memuat agenda kalender event...</p>
      </div>

      <!-- Calendar Cells -->
      <div v-else class="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="(cell, idx) in calendarDays"
          :key="idx"
          class="min-h-[130px] p-2 flex flex-col justify-between transition-colors relative group"
          :class="[
            cell.isCurrentMonth
              ? 'bg-white dark:bg-slate-900 hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
              : 'bg-slate-50/40 dark:bg-slate-900/40 opacity-40',
            cell.dateStr === new Date().toISOString().substring(0, 10) ? 'ring-1 ring-[#E30613]/30 bg-red-50/20' : ''
          ]"
        >
          <!-- Cell Date Header -->
          <div class="flex items-center justify-between mb-1.5">
            <span
              class="text-xs font-semibold px-2 py-0.5 rounded-lg transition"
              :class="cell.dateStr === new Date().toISOString().substring(0, 10)
                ? 'bg-[#E30613] text-white font-bold shadow-xs'
                : 'text-slate-700 dark:text-slate-300'"
            >
              {{ cell.dayNumber }}
            </span>

            <span v-if="cell.events.length > 0" class="text-[10px] text-slate-400 font-medium">
              {{ cell.events.length }} event
            </span>
          </div>

          <!-- Cell Events List -->
          <div class="space-y-1.5 overflow-y-auto max-h-[95px] pr-0.5">
            <div
              v-for="ev in cell.events.slice(0, 2)"
              :key="ev.id"
              @click="openEventDetail(ev)"
              class="p-1.5 rounded-xl text-[10.5px] font-medium leading-tight border transition shadow-2xs hover:scale-[1.02] cursor-pointer"
              :style="{
                backgroundColor: `${ev.color}12`,
                borderColor: `${ev.color}35`,
                color: ev.color
              }"
              :title="`${ev.code} - ${ev.name} (${ev.branch_name})`"
            >
              <div class="flex items-center justify-between gap-1">
                <span class="font-bold truncate font-mono text-[10px]">{{ ev.code }}</span>
                <span v-if="ev.verification_status === 'terverifikasi'" class="text-[10px]" title="Terverifikasi">✓</span>
              </div>
              <div class="truncate text-slate-700 dark:text-slate-200 mt-0.5 font-semibold">
                {{ ev.name }}
              </div>
              <div class="text-[9.5px] opacity-75 truncate">
                {{ ev.branch_name }}
              </div>
            </div>

            <!-- More Events Button -->
            <button
              v-if="cell.events.length > 2"
              @click="openDayModal(cell)"
              class="w-full text-center py-0.5 text-[10px] font-bold text-slate-500 hover:text-[#E30613] transition bg-slate-100 dark:bg-slate-800 rounded"
            >
              +{{ cell.events.length - 2 }} lainnya
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Detail Event Saat Kartu Diklik -->
    <div
      v-if="selectedEvent"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <!-- Modal Header -->
        <div class="p-6 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between">
          <div class="space-y-1">
            <div class="flex items-center space-x-2">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-red-100 dark:bg-red-900/40 text-[#E30613]">
                {{ selectedEvent.code }}
              </span>
              <span
                class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white"
                :style="{ backgroundColor: selectedEvent.color }"
              >
                {{ selectedEvent.goal_label }}
              </span>
            </div>
            <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
              {{ selectedEvent.name }}
            </h2>
          </div>
          <button
            @click="selectedEvent = null"
            class="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body Content -->
        <div class="p-6 space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold">Tanggal Event</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5 block">
                {{ selectedEvent.event_date_formatted }}
              </span>
            </div>
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold">Cabang Penyelenggara</span>
              <span class="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5 block truncate">
                {{ selectedEvent.branch_name }}
              </span>
            </div>
          </div>

          <div class="space-y-2.5">
            <div class="flex items-start space-x-2.5 text-slate-600 dark:text-slate-300">
              <MapPin class="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <strong class="text-slate-700 dark:text-slate-200">Lokasi:</strong>
                <span class="ml-1">{{ selectedEvent.location || '-' }}</span>
              </div>
            </div>

            <div class="flex items-center space-x-2.5 text-slate-600 dark:text-slate-300">
              <User class="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <strong class="text-slate-700 dark:text-slate-200">PIC Acara:</strong>
                <span class="ml-1">{{ selectedEvent.pic_name || '-' }}</span>
              </div>
            </div>

            <div class="flex items-center space-x-2.5 text-slate-600 dark:text-slate-300">
              <Target class="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <strong class="text-slate-700 dark:text-slate-200">Tema Produk:</strong>
                <span class="ml-1">{{ selectedEvent.theme_product || '-' }}</span>
              </div>
            </div>

            <div class="flex items-center space-x-2.5 text-slate-600 dark:text-slate-300">
              <DollarSign class="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <strong class="text-slate-700 dark:text-slate-200">Biaya Pengajuan:</strong>
                <span class="ml-1 font-semibold text-slate-900 dark:text-white">{{ formatRupiah(selectedEvent.proposal_cost) }}</span>
              </div>
            </div>
          </div>

          <!-- Status & Keputusan -->
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div class="flex justify-between items-center">
              <span class="text-slate-500">Status Verifikasi Marketing:</span>
              <span
                class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider"
                :class="{
                  'bg-emerald-100 text-emerald-700': selectedEvent.verification_status === 'terverifikasi',
                  'bg-amber-100 text-amber-700': selectedEvent.verification_status === 'belum_diperiksa',
                  'bg-rose-100 text-rose-700': selectedEvent.verification_status === 'perlu_koreksi',
                }"
              >
                {{ selectedEvent.verification_status_label }}
              </span>
            </div>

            <div v-if="selectedEvent.director_decision" class="flex justify-between items-center">
              <span class="text-slate-500">Keputusan Direksi:</span>
              <span class="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px]">
                {{ selectedEvent.director_decision }}
              </span>
            </div>
          </div>
        </div>

        <!-- Modal Actions Footer -->
        <div class="p-6 pt-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            @click="selectedEvent = null"
            class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition"
          >
            Tutup
          </button>

          <div class="flex items-center space-x-2">
            <router-link
              :to="`/events/print/${selectedEvent.id}`"
              class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              Cetak A4
            </router-link>

            <button
              @click="router.push(`/events/dashboard?event_id=${selectedEvent.id}`)"
              class="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-xs transition"
            >
              <span>Detail Evaluasi</span>
              <ExternalLink class="w-3.5 h-3.5 ml-1.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Daftar Event Harian (Jika > 2 Event di Satu Tanggal) -->
    <div
      v-if="selectedDayEvents"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daftar Agenda Event</span>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">
              {{ selectedDayEvents.dayNumber }} {{ currentMonthLabel }}
            </h3>
          </div>
          <button
            @click="selectedDayEvents = null"
            class="p-1 rounded-xl text-slate-400 hover:text-slate-600"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-2 max-h-80 overflow-y-auto">
          <div
            v-for="ev in selectedDayEvents.events"
            :key="ev.id"
            @click="selectedDayEvents = null; openEventDetail(ev)"
            class="p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:border-[#E30613] transition cursor-pointer flex items-center justify-between"
          >
            <div>
              <div class="flex items-center space-x-1.5">
                <span class="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">{{ ev.code }}</span>
                <span class="text-[10px] px-2 py-0.2 rounded-full text-white" :style="{ backgroundColor: ev.color }">
                  {{ ev.goal_label }}
                </span>
              </div>
              <p class="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5 truncate max-w-xs">
                {{ ev.name }}
              </p>
              <p class="text-[11px] text-slate-400">
                {{ ev.branch_name }}
              </p>
            </div>
            <ExternalLink class="w-4 h-4 text-slate-400" />
          </div>
        </div>

        <button
          @click="selectedDayEvents = null"
          class="w-full py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition"
        >
          Tutup
        </button>
      </div>
    </div>

    <!-- Modal Pengajuan Event Baru -->
    <EventCreateModal
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="onEventCreated"
    />
  </div>
</template>

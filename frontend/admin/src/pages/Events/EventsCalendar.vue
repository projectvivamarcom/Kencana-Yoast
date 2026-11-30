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
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpLoadingState from '../../components/corporate/CorpLoadingState.vue'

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
  <div class="space-y-5 text-[#263445] dark:text-slate-100 pb-8">
    <!-- HEADER -->
    <CorpPageHeader
      eyebrow="Sistem Evaluasi Event (H+90)"
      title="Kalender Event Cabang"
      description="Pantau agenda pameran, gathering, dan aktivasi pemasaran seluruh cabang."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events/dashboard' },
        { label: 'Kalender Event' },
      ]"
    >
      <template #actions>
        <div class="flex items-center border border-[#E0E5EB] dark:border-slate-700 rounded-md overflow-hidden bg-white dark:bg-slate-800">
          <button @click="prevMonth" class="px-2.5 py-2 hover:bg-[#F3F5F7] dark:hover:bg-slate-700 cursor-pointer" title="Bulan Sebelumnya">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="text-xs font-semibold px-3 min-w-[130px] text-center border-x border-[#E0E5EB] dark:border-slate-700">
            {{ currentMonthLabel }}
          </span>
          <button @click="nextMonth" class="px-2.5 py-2 hover:bg-[#F3F5F7] dark:hover:bg-slate-700 cursor-pointer" title="Bulan Berikutnya">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>

        <button @click="goToToday" class="corp-btn-secondary">Bulan Ini</button>
        <router-link to="/events" class="corp-btn-secondary">
          <List class="w-3.5 h-3.5" />
          <span>Daftar Tabel</span>
        </router-link>
        <button v-if="canCreate" @click="showCreateModal = true" class="corp-btn-primary">
          <Plus class="w-3.5 h-3.5" />
          <span>Ajukan Event</span>
        </button>
      </template>

      <template #filters>
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <select v-model="selectedBranch" @change="loadCalendar" class="corp-select w-full sm:w-48 text-slate-800 dark:text-slate-100">
              <option value="">Semua Cabang</option>
              <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
            <select v-model="selectedPortfolio" @change="loadCalendar" class="corp-select w-full sm:w-44 text-slate-800 dark:text-slate-100">
              <option value="all">Semua Portofolio</option>
              <option value="operational">Operasional Resmi</option>
              <option value="demo">Simulasi (DEMO)</option>
              <option value="uat">Uji Sistem (UAT)</option>
            </select>
            <select v-model="selectedGoal" @change="loadCalendar" class="corp-select w-full sm:w-44 text-slate-800 dark:text-slate-100">
              <option value="">Semua Tujuan</option>
              <option value="sales">Penjualan (Sales)</option>
              <option value="awareness">Brand Awareness</option>
              <option value="relationship">Kemitraan</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <CorpStatusBadge :label="`Total ${monthStats.total} event`" variant="navy" />
            <CorpStatusBadge :label="`${monthStats.verified} Terverifikasi`" variant="success" />
            <CorpStatusBadge v-if="monthStats.pending > 0" :label="`${monthStats.pending} Menunggu`" variant="warning" />
          </div>
        </div>
      </template>
    </CorpPageHeader>

    <!-- Legend -->
    <div class="corp-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div class="flex flex-wrap items-center gap-4">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Tujuan:</span>
        <span class="inline-flex items-center gap-1.5 text-[#263445] dark:text-slate-300"><span class="w-2 h-2 rounded-full bg-[#203B5B]"></span>Penjualan (Sales)</span>
        <span class="inline-flex items-center gap-1.5 text-[#263445] dark:text-slate-300"><span class="w-2 h-2 rounded-full bg-[#E05A1E]"></span>Brand Awareness</span>
        <span class="inline-flex items-center gap-1.5 text-[#263445] dark:text-slate-300"><span class="w-2 h-2 rounded-full bg-emerald-600"></span>Hubungan Kemitraan</span>
      </div>
      <span class="text-[11px] text-[#64748B]">Klik agenda pada tanggal untuk melihat detail evaluasi.</span>
    </div>

    <!-- Calendar Grid -->
    <CorpLoadingState v-if="loading" message="Memuat agenda kalender event..." />

    <div v-else class="corp-surface overflow-hidden">
      <div class="grid grid-cols-7 border-b border-[#E0E5EB] dark:border-slate-800 bg-[#F3F5F7] dark:bg-slate-800/60 text-center text-[11px] font-semibold uppercase tracking-wider text-[#64748B] py-2.5">
        <div v-for="(d, idx) in daysOfWeek" :key="d" :class="{ 'text-red-600': idx === 0 }">{{ d }}</div>
      </div>

      <div class="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-[#E0E5EB] dark:divide-slate-800">
        <div
          v-for="(cell, idx) in calendarDays"
          :key="idx"
          class="min-h-[120px] p-2 flex flex-col justify-between transition-colors"
          :class="[
            cell.isCurrentMonth ? 'bg-white dark:bg-slate-900' : 'bg-[#F3F5F7]/60 dark:bg-slate-900/40 opacity-50',
            cell.dateStr === new Date().toISOString().substring(0, 10) ? 'bg-[#F3F5F7] ring-1 ring-inset ring-[#203B5B]/30' : ''
          ]"
        >
          <div class="flex items-center justify-between mb-1">
            <span
              class="text-xs font-semibold px-1.5 py-0.5 rounded tabular-nums"
              :class="cell.dateStr === new Date().toISOString().substring(0, 10) ? 'bg-[#203B5B] text-white' : 'text-[#263445] dark:text-slate-300'"
            >
              {{ cell.dayNumber }}
            </span>
            <span v-if="cell.events.length > 0" class="text-[10px] text-[#64748B]">{{ cell.events.length }}</span>
          </div>

          <div class="space-y-1 overflow-y-auto max-h-[88px]">
            <div
              v-for="ev in cell.events.slice(0, 2)"
              :key="ev.id"
              @click="openEventDetail(ev)"
              class="px-2 py-1 rounded text-[10.5px] leading-tight border-l-2 bg-[#F3F5F7] dark:bg-slate-800 hover:bg-[#E0E5EB]/60 transition-colors cursor-pointer"
              :class="ev.goal === 'sales' ? 'border-[#203B5B]' : ev.goal === 'awareness' ? 'border-[#E05A1E]' : 'border-emerald-600'"
              :title="`${ev.code} - ${ev.name} (${ev.branch_name})`"
            >
              <div class="flex items-center justify-between gap-1 font-mono text-[10px] font-semibold text-[#203B5B] dark:text-slate-200">
                <span class="truncate">{{ ev.code }}</span>
                <span v-if="ev.verification_status === 'terverifikasi'" class="text-emerald-600">✓</span>
              </div>
              <div class="truncate text-[#263445] dark:text-slate-200 font-medium">{{ ev.name }}</div>
              <div class="text-[9.5px] text-[#64748B] truncate">{{ ev.branch_name }}</div>
            </div>

            <button
              v-if="cell.events.length > 2"
              @click="openDayModal(cell)"
              class="w-full text-center py-0.5 text-[10px] font-semibold text-[#203B5B] hover:text-[#E05A1E] bg-[#F3F5F7] dark:bg-slate-800 rounded cursor-pointer"
            >
              +{{ cell.events.length - 2 }} lainnya
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Detail Event -->
    <div v-if="selectedEvent" class="corp-modal-backdrop">
      <div class="corp-modal-panel w-full max-w-lg">
        <div class="p-5 border-b border-[#E0E5EB] dark:border-slate-800 flex items-start justify-between">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-semibold text-[#203B5B] dark:text-slate-200">{{ selectedEvent.code }}</span>
              <CorpStatusBadge :label="selectedEvent.goal_label" variant="navy" />
            </div>
            <h2 class="text-base font-semibold text-[#263445] dark:text-white">{{ selectedEvent.name }}</h2>
          </div>
          <button @click="selectedEvent = null" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3 bg-[#F3F5F7] dark:bg-slate-800/60 rounded-md border border-[#E0E5EB] dark:border-slate-700">
            <div>
              <span class="text-[#64748B] block text-[10px] uppercase font-semibold">Tanggal Event</span>
              <span class="font-semibold text-[#263445] dark:text-white mt-0.5 block tabular-nums">{{ selectedEvent.event_date_formatted }}</span>
            </div>
            <div>
              <span class="text-[#64748B] block text-[10px] uppercase font-semibold">Cabang</span>
              <span class="font-semibold text-[#263445] dark:text-white mt-0.5 block truncate">{{ selectedEvent.branch_name }}</span>
            </div>
          </div>

          <div class="space-y-2 text-[#263445] dark:text-slate-300">
            <div><strong class="text-[#64748B]">Lokasi:</strong> {{ selectedEvent.location || '-' }}</div>
            <div><strong class="text-[#64748B]">PIC Acara:</strong> {{ selectedEvent.pic_name || '-' }}</div>
            <div><strong class="text-[#64748B]">Tema Produk:</strong> {{ selectedEvent.theme_product || '-' }}</div>
            <div><strong class="text-[#64748B]">Biaya Pengajuan:</strong> <span class="font-semibold tabular-nums">{{ formatRupiah(selectedEvent.proposal_cost) }}</span></div>
          </div>

          <div class="pt-3 border-t border-[#E0E5EB] dark:border-slate-800 space-y-2">
            <div class="flex justify-between items-center">
              <span class="text-[#64748B]">Status Verifikasi:</span>
              <CorpStatusBadge
                :label="selectedEvent.verification_status_label"
                :variant="selectedEvent.verification_status === 'terverifikasi' ? 'success' : selectedEvent.verification_status === 'belum_diperiksa' ? 'warning' : 'danger'"
              />
            </div>
            <div v-if="selectedEvent.director_decision" class="flex justify-between items-center">
              <span class="text-[#64748B]">Keputusan Direksi:</span>
              <span class="font-semibold text-[#263445] dark:text-white">{{ selectedEvent.director_decision }}</span>
            </div>
          </div>
        </div>

        <div class="px-5 py-3.5 bg-[#F3F5F7] dark:bg-slate-800/40 border-t border-[#E0E5EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button @click="selectedEvent = null" class="corp-btn-secondary">Tutup</button>
          <div class="flex items-center gap-2">
            <router-link :to="`/events/print/${selectedEvent.id}`" class="corp-btn-secondary">Cetak A4</router-link>
            <button @click="router.push(`/events/dashboard?event_id=${selectedEvent.id}`)" class="corp-btn-primary">
              <span>Detail Evaluasi</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Daftar Event Harian -->
    <div v-if="selectedDayEvents" class="corp-modal-backdrop">
      <div class="corp-modal-panel w-full max-w-md p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-[#E0E5EB] dark:border-slate-800 pb-3">
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Agenda Event</span>
            <h3 class="text-sm font-semibold text-[#263445] dark:text-white">{{ selectedDayEvents.dayNumber }} {{ currentMonthLabel }}</h3>
          </div>
          <button @click="selectedDayEvents = null" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer"><X class="w-4 h-4" /></button>
        </div>
        <div class="space-y-2 max-h-80 overflow-y-auto">
          <div
            v-for="ev in selectedDayEvents.events"
            :key="ev.id"
            @click="selectedDayEvents = null; openEventDetail(ev)"
            class="p-3 rounded-md border border-[#E0E5EB] dark:border-slate-800 hover:border-[#203B5B] transition-colors cursor-pointer flex items-center justify-between"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs font-semibold text-[#203B5B] dark:text-slate-200">{{ ev.code }}</span>
                <CorpStatusBadge :label="ev.goal_label" variant="neutral" />
              </div>
              <p class="text-xs font-semibold text-[#263445] dark:text-slate-200 mt-0.5 truncate max-w-xs">{{ ev.name }}</p>
              <p class="text-[11px] text-[#64748B]">{{ ev.branch_name }}</p>
            </div>
            <ExternalLink class="w-4 h-4 text-[#64748B]" />
          </div>
        </div>
        <button @click="selectedDayEvents = null" class="corp-btn-secondary w-full">Tutup</button>
      </div>
    </div>

    <EventCreateModal :is-open="showCreateModal" @close="showCreateModal = false" @created="onEventCreated" />
  </div>
</template>

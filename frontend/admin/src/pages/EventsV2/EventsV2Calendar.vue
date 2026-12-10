<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, RefreshCw, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-vue-next'
import { eventsV2Api, type EventV2ApiItem } from '../../services/eventsV2Api'
import { BRANCHES_V2, formatRupiahId } from '../../data/eventsV2Mock'
import EventV2CreateModal from './components/EventV2CreateModal.vue'

type CalendarView = 'month' | 'week' | 'day'

const events = ref<EventV2ApiItem[]>([])
const loading = ref(false)
const errorMsg = ref('')

const viewMode = ref<CalendarView>('month')
const currentDate = ref(new Date())

// Filters
const filterArea = ref('')
const filterBranch = ref('')
const filterStaff = ref('')
const filterType = ref('')
const filterStatus = ref('')

const showCreateModal = ref(false)
const selectedEvent = ref<EventV2ApiItem | null>(null)

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const DAYS_SHORT = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB']

async function loadEvents() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await eventsV2Api.getEvents({ per_page: 200 })
    events.value = res?.data?.data ?? res?.data ?? res ?? []
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message || 'Gagal memuat data kalender dari API.'
  } finally {
    loading.value = false
  }
}

onMounted(loadEvents)

const currentYear = computed(() => currentDate.value.getFullYear())
const currentMonth = computed(() => currentDate.value.getMonth())

const headerLabel = computed(() => {
  if (viewMode.value === 'day') {
    return currentDate.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }
  return `${MONTHS_ID[currentMonth.value]} ${currentYear.value}`
})

function prevPeriod() {
  const d = new Date(currentDate.value)
  if (viewMode.value === 'month') d.setMonth(d.getMonth() - 1)
  else if (viewMode.value === 'week') d.setDate(d.getDate() - 7)
  else d.setDate(d.getDate() - 1)
  currentDate.value = d
}

function nextPeriod() {
  const d = new Date(currentDate.value)
  if (viewMode.value === 'month') d.setMonth(d.getMonth() + 1)
  else if (viewMode.value === 'week') d.setDate(d.getDate() + 7)
  else d.setDate(d.getDate() + 1)
  currentDate.value = d
}

function goToday() {
  currentDate.value = new Date()
}

const filteredEvents = computed(() => {
  return events.value.filter((e) => {
    if (filterArea.value && (e.area || '') !== filterArea.value) return false
    if (filterBranch.value && (e.branch?.name || '') !== filterBranch.value) return false
    if (filterStaff.value && (e.pic_staff_code || '') !== filterStaff.value) return false
    const cat = e.event_category === 'Lainnya' ? (e.custom_event_type || 'Lainnya') : (e.event_category || e.type)
    if (filterType.value && cat !== filterType.value) return false
    if (filterStatus.value && e.verification_status !== filterStatus.value) return false
    return true
  })
})

const verifiedCount = computed(() => filteredEvents.value.filter((e) => e.verification_status === 'terverifikasi').length)
const pendingCount = computed(() => filteredEvents.value.filter((e) => e.verification_status !== 'terverifikasi').length)

function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function eventsOnDate(dateStr: string): EventV2ApiItem[] {
  return filteredEvents.value.filter((e) => {
    const start = (e.start_date || e.event_date || '').slice(0, 10)
    const end = (e.end_date || e.start_date || e.event_date || '').slice(0, 10)
    return start && dateStr >= start && dateStr <= end
  })
}

function hasConflictOnDate(dateStr: string): boolean {
  const dayEvents = eventsOnDate(dateStr)
  if (dayEvents.length < 2) return false
  const seenBranch = new Set<number>()
  for (const ev of dayEvents) {
    if (seenBranch.has(ev.branch_id)) return true
    seenBranch.add(ev.branch_id)
  }
  return false
}

const monthGridDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  const firstDay = new Date(year, month, 1)
  const startOffset = firstDay.getDay() // 0 = Sun
  const startDate = new Date(year, month, 1 - startOffset)
  const days: Array<{ date: Date; dateStr: string; inMonth: boolean; isToday: boolean }> = []
  const todayStr = toDateStr(new Date())

  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate)
    d.setDate(startDate.getDate() + i)
    const dateStr = toDateStr(d)
    days.push({
      date: d,
      dateStr,
      inMonth: d.getMonth() === month,
      isToday: dateStr === todayStr,
    })
  }
  return days
})

const weekGridDays = computed(() => {
  const d = new Date(currentDate.value)
  const dayOfWeek = d.getDay()
  const start = new Date(d)
  start.setDate(d.getDate() - dayOfWeek)
  const todayStr = toDateStr(new Date())
  const days = []
  for (let i = 0; i < 7; i++) {
    const cur = new Date(start)
    cur.setDate(start.getDate() + i)
    const dateStr = toDateStr(cur)
    days.push({
      date: cur,
      dateStr,
      inMonth: true,
      isToday: dateStr === todayStr,
    })
  }
  return days
})

function goalDotClass(goal: string) {
  if (goal === 'sales') return 'bg-slate-800'
  if (goal === 'awareness') return 'bg-orange-500'
  return 'bg-emerald-500'
}
</script>

<template>
  <div class="space-y-4">
    <!-- Top Header (Devon Calendar Style) -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">Kalender Event</h1>
        <p class="text-xs text-gray-500">Planner &amp; jadwal event nasional, per area, staff, dan cabang.</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="flex items-center rounded-lg border border-gray-200 bg-white px-1 py-1 shadow-xs">
          <button @click="prevPeriod" class="p-1.5 rounded hover:bg-gray-100 text-gray-600">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="px-3 text-xs font-semibold text-gray-800 min-w-[130px] text-center">{{ headerLabel }}</span>
          <button @click="nextPeriod" class="p-1.5 rounded hover:bg-gray-100 text-gray-600">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>

        <button @click="goToday" class="px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50">
          Bulan Ini
        </button>

        <div class="flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs font-medium">
          <button @click="viewMode = 'month'" :class="viewMode === 'month' ? 'bg-gray-900 text-white' : 'text-gray-600'" class="px-2.5 py-1.5 rounded-md">Bulanan</button>
          <button @click="viewMode = 'week'" :class="viewMode === 'week' ? 'bg-gray-900 text-white' : 'text-gray-600'" class="px-2.5 py-1.5 rounded-md">Mingguan</button>
          <button @click="viewMode = 'day'" :class="viewMode === 'day' ? 'bg-gray-900 text-white' : 'text-gray-600'" class="px-2.5 py-1.5 rounded-md">Harian</button>
        </div>

        <button @click="showCreateModal = true" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700">
          <Plus class="w-4 h-4" />
          Ajukan Event
        </button>
      </div>
    </div>

    <!-- Filter & Summary Pills -->
    <div class="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-200 dark:border-gray-800">
      <div class="flex flex-wrap items-center gap-2">
        <select v-model="filterArea" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
          <option value="">Semua Area</option>
          <option value="Indonesia Barat">Indonesia Barat</option>
          <option value="Indonesia Timur">Indonesia Timur</option>
        </select>
        <select v-model="filterStaff" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
          <option value="">Semua Staff</option>
          <option value="staff_event_1">Staff Event 1 (Barat)</option>
          <option value="staff_event_2">Staff Event 2 (Timur)</option>
        </select>
        <select v-model="filterBranch" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
          <option value="">Semua Cabang</option>
          <option v-for="b in BRANCHES_V2" :key="b.no" :value="b.name">{{ b.name }}</option>
        </select>
        <select v-model="filterType" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
          <option value="">Semua Jenis Event</option>
          <option value="Gathering Customer">Gathering Customer</option>
          <option value="Exhibition">Exhibition</option>
          <option value="Sponsorship">Sponsorship</option>
          <option value="CSR">CSR</option>
          <option value="Event Media">Event Media</option>
        </select>
        <select v-model="filterStatus" class="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs">
          <option value="">Semua Status</option>
          <option value="terverifikasi">Terverifikasi</option>
          <option value="belum_diperiksa">Menunggu</option>
        </select>
      </div>

      <div class="flex items-center gap-2 text-xs font-semibold">
        <span class="px-2.5 py-1 rounded-md bg-gray-900 text-white">Total {{ filteredEvents.length }} event</span>
        <span class="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">{{ verifiedCount }} Terverifikasi</span>
        <span class="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200">{{ pendingCount }} Menunggu</span>
      </div>
    </div>

    <!-- Legend -->
    <div class="flex flex-wrap items-center gap-4 px-4 py-2 bg-white rounded-xl border border-gray-200 text-xs text-gray-600">
      <span class="font-semibold text-gray-500">TUJUAN:</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-800"></span> Sales</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-orange-500"></span> Awareness</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> Relationship / Kemitraan</span>
      <span class="ml-auto inline-flex items-center gap-1 text-amber-700">
        <AlertTriangle class="w-3.5 h-3.5" /> Indikator bentrok jadwal cabang
      </span>
    </div>

    <!-- Loading / Error -->
    <div v-if="loading" class="flex items-center justify-center py-12 bg-white rounded-xl border border-gray-200 text-xs text-gray-500 gap-2">
      <RefreshCw class="w-4 h-4 animate-spin" /> Memuat kalender event...
    </div>
    <div v-else-if="errorMsg" class="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center justify-between">
      <span>{{ errorMsg }}</span>
      <button @click="loadEvents" class="px-3 py-1 rounded bg-red-600 text-white font-semibold">Coba Lagi</button>
    </div>

    <!-- Month / Week Grid -->
    <div v-else-if="viewMode === 'month' || viewMode === 'week'" class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="grid grid-cols-7 border-b border-gray-200 bg-gray-50/70">
        <div
          v-for="(day, idx) in DAYS_SHORT"
          :key="day"
          class="py-2.5 text-center text-[11px] font-bold tracking-wider"
          :class="idx === 0 ? 'text-red-500' : 'text-gray-500'"
        >
          {{ day }}
        </div>
      </div>

      <div class="grid grid-cols-7">
        <div
          v-for="cell in (viewMode === 'month' ? monthGridDays : weekGridDays)"
          :key="cell.dateStr"
          class="min-h-[115px] border-b border-r border-gray-100 p-1.5 flex flex-col gap-1"
          :class="cell.inMonth ? 'bg-white' : 'bg-gray-50/50 text-gray-400'"
        >
          <div class="flex items-center justify-between px-1">
            <span
              class="text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-md"
              :class="cell.isToday ? 'bg-slate-800 text-white' : ''"
            >
              {{ cell.date.getDate() }}
            </span>
            <span v-if="hasConflictOnDate(cell.dateStr)" title="Bentrok jadwal di cabang yang sama" class="text-amber-600">
              <AlertTriangle class="w-3.5 h-3.5" />
            </span>
          </div>

          <div class="space-y-1 overflow-y-auto max-h-[85px]">
            <button
              v-for="ev in eventsOnDate(cell.dateStr).slice(0, 3)"
              :key="ev.id"
              @click="selectedEvent = ev"
              class="w-full text-left px-1.5 py-1 rounded border border-gray-200 bg-gray-50 hover:bg-blue-50/60 transition flex items-start gap-1.5"
            >
              <span class="w-1.5 h-1.5 rounded-full mt-1 shrink-0" :class="goalDotClass(ev.goal)"></span>
              <div class="min-w-0 flex-1">
                <div class="text-[10px] font-bold text-gray-800 truncate flex items-center gap-1">
                  {{ ev.code }}
                  <CheckCircle2 v-if="ev.verification_status === 'terverifikasi'" class="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                </div>
                <div class="text-[10px] text-gray-600 truncate">{{ ev.name }}</div>
              </div>
            </button>
            <div v-if="eventsOnDate(cell.dateStr).length > 3" class="text-[10px] text-center text-gray-500 font-medium">
              +{{ eventsOnDate(cell.dateStr).length - 3 }} lainnya
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Day View -->
    <div v-else class="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <div class="flex items-center gap-2 text-sm font-bold text-gray-800">
        <CalendarIcon class="w-4 h-4 text-red-600" />
        <span>Jadwal Tanggal {{ toDateStr(currentDate) }}</span>
      </div>
      <div v-if="eventsOnDate(toDateStr(currentDate)).length === 0" class="py-8 text-center text-xs text-gray-500">
        Tidak ada event pada tanggal ini.
      </div>
      <div v-else class="space-y-2">
        <div
          v-for="ev in eventsOnDate(toDateStr(currentDate))"
          :key="ev.id"
          @click="selectedEvent = ev"
          class="p-3 rounded-xl border border-gray-200 hover:border-red-300 cursor-pointer flex items-center justify-between"
        >
          <div>
            <div class="text-xs font-bold text-gray-900">{{ ev.code }} — {{ ev.name }}</div>
            <div class="text-[11px] text-gray-500">{{ ev.branch?.name }} • {{ ev.location }} • {{ ev.event_category || ev.type }}</div>
          </div>
          <span class="text-xs font-semibold text-gray-700">{{ formatRupiahId(Number(ev.proposal_cost || 0)) }}</span>
        </div>
      </div>
    </div>

    <!-- Event Detail Quick Modal -->
    <div v-if="selectedEvent" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3 shadow-xl">
        <div class="flex items-start justify-between">
          <div>
            <span class="text-[11px] font-bold text-red-600">{{ selectedEvent.code }}</span>
            <h3 class="text-base font-bold text-gray-900">{{ selectedEvent.name }}</h3>
          </div>
          <button @click="selectedEvent = null" class="text-xs text-gray-400 hover:text-gray-700">Tutup</button>
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 bg-gray-50 p-3 rounded-xl">
          <div><span class="font-semibold">Jenis:</span> {{ selectedEvent.event_category === 'Lainnya' ? selectedEvent.custom_event_type : (selectedEvent.event_category || selectedEvent.type) }}</div>
          <div><span class="font-semibold">Cabang:</span> {{ selectedEvent.branch?.name || '-' }}</div>
          <div><span class="font-semibold">Tanggal:</span> {{ (selectedEvent.start_date || selectedEvent.event_date).slice(0, 10) }} s/d {{ (selectedEvent.end_date || selectedEvent.start_date || selectedEvent.event_date).slice(0, 10) }}</div>
          <div><span class="font-semibold">Biaya Proposal:</span> {{ formatRupiahId(Number(selectedEvent.proposal_cost || 0)) }}</div>
        </div>
        <div class="text-xs text-gray-700">
          <div class="font-semibold mb-1">Benefit yang Didapatkan:</div>
          <p class="bg-gray-50 p-2.5 rounded-lg">{{ selectedEvent.benefit || '-' }}</p>
        </div>
      </div>
    </div>

    <EventV2CreateModal :isOpen="showCreateModal" @close="showCreateModal = false" @created="loadEvents" />
  </div>
</template>

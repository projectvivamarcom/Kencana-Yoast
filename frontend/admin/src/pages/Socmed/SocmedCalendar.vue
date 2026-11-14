<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Plus
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth()) // 0 - 11

const loading = ref(true)
const calendarEvents = ref<any[]>([])

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const currentMonthLabel = computed(() => `${monthNames[currentMonth.value]} ${currentYear.value}`)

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
    const evs = calendarEvents.value.filter(e => e.date === dateStr)
    days.push({ dayNumber: i, isCurrentMonth: true, dateStr, events: evs })
  }

  // Next month padding to fill 35 or 42 cells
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
    const res = await socmedApi.getCalendarEvents(start, end)
    calendarEvents.value = res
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

onMounted(() => {
  loadCalendar()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <CalendarIcon class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Kalender Konten Sosial Media
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Jadwal rencana posting, deadline produksi tim, dan agenda kolaborasi bulanan
            </p>
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-3">
        <!-- Month Navigator -->
        <div class="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
          <button @click="prevMonth" class="p-1 rounded-lg hover:bg-white text-slate-600">
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="text-xs font-bold px-2 text-slate-800 dark:text-slate-200 min-w-[120px] text-center">
            {{ currentMonthLabel }}
          </span>
          <button @click="nextMonth" class="p-1 rounded-lg hover:bg-white text-slate-600">
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>

        <router-link
          to="/socmed/planning"
          class="flex items-center space-x-1.5 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs"
        >
          <Plus class="w-4 h-4" />
          <span>+ Buat Jadwal Baru</span>
        </router-link>
      </div>
    </div>

    <!-- Calendar Legend -->
    <div class="flex flex-wrap items-center gap-4 text-xs bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80">
      <span class="font-bold text-slate-400 text-[11px] uppercase tracking-wider">Keterangan:</span>
      <div class="flex items-center space-x-1.5">
        <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
        <span class="text-slate-600">Jadwal Posting</span>
      </div>
      <div class="flex items-center space-x-1.5">
        <span class="w-2.5 h-2.5 rounded-full bg-red-500"></span>
        <span class="text-slate-600">Deadline Produksi</span>
      </div>
      <div class="flex items-center space-x-1.5">
        <span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
        <span class="text-slate-600">Jadwal Collab KOL</span>
      </div>
      <div class="flex items-center space-x-1.5">
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
        <span class="text-slate-600">Timetable / To-Do</span>
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Days of Week Header -->
      <div class="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center text-xs font-bold text-slate-500 py-3">
        <div v-for="d in daysOfWeek" :key="d">{{ d }}</div>
      </div>

      <!-- Calendar Cells -->
      <div class="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800 border-b">
        <div
          v-for="(cell, idx) in calendarDays"
          :key="idx"
          class="min-h-[120px] p-2 flex flex-col justify-between transition-colors"
          :class="cell.isCurrentMonth ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/40 dark:bg-slate-900/40 opacity-40'"
        >
          <!-- Cell Date Number -->
          <div class="flex items-center justify-between mb-1">
            <span
              class="text-xs font-semibold px-1.5 py-0.5 rounded-full"
              :class="cell.dateStr === new Date().toISOString().substring(0, 10) ? 'bg-[#E30613] text-white font-bold' : 'text-slate-700 dark:text-slate-300'"
            >
              {{ cell.dayNumber }}
            </span>
          </div>

          <!-- Cell Events -->
          <div class="space-y-1 overflow-y-auto max-h-[90px]">
            <div
              v-for="ev in cell.events"
              :key="ev.id"
              class="p-1 rounded text-[10px] font-medium leading-tight truncate border"
              :style="{ backgroundColor: `${ev.color}15`, borderColor: `${ev.color}30`, color: ev.color }"
              :title="ev.title"
            >
              <span class="font-bold mr-1">{{ ev.time }}</span>
              <span>{{ ev.title }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

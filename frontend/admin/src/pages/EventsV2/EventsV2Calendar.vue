<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, AlertTriangle, Calendar as CalendarIcon } from 'lucide-vue-next'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()

const currentYear = ref(2027)
const currentMonth = ref(2) // Maret 2027
const viewMode = ref<'month' | 'week' | 'day'>('month')
const selectedDate = ref('2027-03-10')
const filterArea = ref('')
const filterFormat = ref('')
const approvedOnly = ref(false)

const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const dayHeaders = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const approvedStatuses = ['Approved', 'Preparation', 'Ready', 'In Progress', 'Completed', 'Evaluation', 'Closed']

const visibleEvents = computed(() => {
  return store.allEvents.value.filter((e) => {
    if (filterArea.value && e.area !== filterArea.value) return false
    if (filterFormat.value && e.format !== filterFormat.value) return false
    if (approvedOnly.value && !approvedStatuses.includes(e.status)) return false
    if (e.status === 'Cancelled' || e.status === 'Rejected') return false
    return true
  })
})

function dateHasAreaConflict(dateStr: string): string[] {
  const dayEvents = visibleEvents.value.filter((e) => e.date === dateStr)
  const areas: string[] = []
  if (dayEvents.filter((e) => e.area === 'Indonesia Barat').length > 1) areas.push('Indonesia Barat')
  if (dayEvents.filter((e) => e.area === 'Indonesia Timur').length > 1) areas.push('Indonesia Timur')
  return areas
}

const monthCells = computed(() => {
  const firstDay = new Date(currentYear.value, currentMonth.value, 1).getDay()
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const cells: Array<{ day: number | null; dateStr: string; events: EventV2[]; conflicts: string[] }> = []

  for (let i = 0; i < firstDay; i++) cells.push({ day: null, dateStr: '', events: [], conflicts: [] })
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({
      day: d,
      dateStr,
      events: visibleEvents.value.filter((e) => e.date === dateStr),
      conflicts: dateHasAreaConflict(dateStr),
    })
  }
  return cells
})

const weekDays = computed(() => {
  const base = new Date(selectedDate.value + 'T00:00:00')
  const start = new Date(base)
  start.setDate(base.getDate() - base.getDay())
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    days.push({
      label: `${dayHeaders[i]} ${d.getDate()} ${monthNames[d.getMonth()].slice(0, 3)}`,
      dateStr,
      events: visibleEvents.value.filter((e) => e.date === dateStr),
      conflicts: dateHasAreaConflict(dateStr),
    })
  }
  return days
})

const dayEvents = computed(() => visibleEvents.value.filter((e) => e.date === selectedDate.value))

function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else currentMonth.value--
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else currentMonth.value++
}

function openEvent(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD v1.3 (Data Pratinjau)"
      title="Event Planner & Calendar"
      description="Kalender nasional, per area (Barat/Timur), dan deteksi bentrok jadwal pada tanggal dan area yang sama."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Event Planner & Calendar' },
      ]"
    >
      <template #actions>
        <div class="flex bg-[#F3F5F7] dark:bg-slate-800 p-0.5 rounded-md border border-[#E0E5EB] dark:border-slate-700 text-xs">
          <button @click="viewMode = 'month'" class="px-3 py-1.5 rounded font-semibold cursor-pointer" :class="viewMode === 'month' ? 'bg-white dark:bg-slate-700 text-[#203B5B] dark:text-white' : 'text-[#64748B]'">Bulanan</button>
          <button @click="viewMode = 'week'" class="px-3 py-1.5 rounded font-semibold cursor-pointer" :class="viewMode === 'week' ? 'bg-white dark:bg-slate-700 text-[#203B5B] dark:text-white' : 'text-[#64748B]'">Mingguan</button>
          <button @click="viewMode = 'day'" class="px-3 py-1.5 rounded font-semibold cursor-pointer" :class="viewMode === 'day' ? 'bg-white dark:bg-slate-700 text-[#203B5B] dark:text-white' : 'text-[#64748B]'">Harian</button>
        </div>
      </template>

      <template #filters>
        <div class="flex flex-wrap items-center gap-2.5 text-xs">
          <select v-model="filterArea" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Nasional (Barat &amp; Timur)</option>
            <option value="Indonesia Barat">Indonesia Barat (Staff 1)</option>
            <option value="Indonesia Timur">Indonesia Timur (Staff 2)</option>
          </select>
          <select v-model="filterFormat" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Format</option>
            <option value="Hadir Staff">Hadir Staff</option>
            <option value="Event Kit">Event Kit</option>
          </select>
          <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E0E5EB] dark:border-slate-700 cursor-pointer">
            <input v-model="approvedOnly" type="checkbox" class="accent-[#203B5B] text-slate-800 dark:text-slate-100" />
            <span>Hanya Approved+</span>
          </label>
        </div>
      </template>
    </CorpPageHeader>

    <div v-if="viewMode === 'month'" class="corp-surface overflow-hidden">
      <div class="corp-panel-header">
        <div class="flex items-center gap-2">
          <button @click="prevMonth" class="p-1.5 rounded hover:bg-[#F3F5F7] dark:hover:bg-slate-800 cursor-pointer"><ChevronLeft class="w-4 h-4" /></button>
          <h2 class="font-semibold text-sm">{{ monthNames[currentMonth] }} {{ currentYear }}</h2>
          <button @click="nextMonth" class="p-1.5 rounded hover:bg-[#F3F5F7] dark:hover:bg-slate-800 cursor-pointer"><ChevronRight class="w-4 h-4" /></button>
        </div>
        <div class="flex items-center gap-4 text-[11px] text-[#64748B]">
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#203B5B]"></span> Barat (Staff 1)</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#E05A1E]"></span> Timur (Staff 2)</span>
          <span class="inline-flex items-center gap-1 text-amber-700 font-semibold dark:text-amber-300"><AlertTriangle class="w-3.5 h-3.5" /> Bentrok Area</span>
        </div>
      </div>

      <div class="grid grid-cols-7 bg-[#F3F5F7] dark:bg-slate-800/70 border-b border-[#E0E5EB] dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] text-center py-2">
        <div v-for="d in dayHeaders" :key="d">{{ d }}</div>
      </div>

      <div class="grid grid-cols-7 divide-x divide-y divide-[#E0E5EB] dark:divide-slate-800">
        <div
          v-for="(cell, idx) in monthCells"
          :key="idx"
          @click="cell.dateStr && (selectedDate = cell.dateStr)"
          class="min-h-[108px] p-2 text-xs transition-colors"
          :class="[
            !cell.day ? 'bg-[#F3F5F7]/50 dark:bg-slate-950/30' : 'cursor-pointer hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/30',
            cell.conflicts.length ? 'bg-amber-50/50 dark:bg-amber-950/20' : '',
            cell.dateStr === selectedDate ? 'ring-1 ring-inset ring-[#203B5B]' : ''
          ]"
        >
          <div v-if="cell.day" class="flex items-center justify-between mb-1">
            <span class="font-semibold text-[#263445] dark:text-slate-300 tabular-nums">{{ cell.day }}</span>
            <span v-if="cell.conflicts.length" class="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300" :title="'Bentrok di ' + cell.conflicts.join(', ')">
              <AlertTriangle class="w-3 h-3" /> Bentrok
            </span>
          </div>
          <div class="space-y-1">
            <div
              v-for="evt in cell.events"
              :key="evt.id"
              @click.stop="openEvent(evt)"
              class="px-1.5 py-1 rounded text-[10px] font-medium truncate cursor-pointer border-l-2 bg-[#F3F5F7] dark:bg-slate-800 text-[#263445] dark:text-slate-200"
              :class="evt.area === 'Indonesia Barat' ? 'border-[#203B5B]' : 'border-[#E05A1E]'"
              :title="`${evt.branchName}: ${evt.name} (${evt.status})`"
            >
              <strong>{{ evt.branchName }}</strong> · {{ evt.name }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="viewMode === 'week'" class="grid grid-cols-1 md:grid-cols-7 gap-3">
      <div v-for="w in weekDays" :key="w.dateStr" class="corp-surface p-3 space-y-2">
        <div class="flex items-center justify-between border-b border-[#E0E5EB] dark:border-slate-800 pb-2 text-xs font-semibold">
          <span>{{ w.label }}</span>
          <AlertTriangle v-if="w.conflicts.length" class="w-3.5 h-3.5 text-amber-600" />
        </div>
        <div v-if="w.events.length === 0" class="text-[11px] text-[#64748B] py-4 text-center">Kosong</div>
        <div v-for="evt in w.events" :key="evt.id" @click="openEvent(evt)" class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800 text-xs cursor-pointer space-y-1 border border-[#E0E5EB] dark:border-slate-700">
          <span class="font-semibold block">{{ evt.branchName }}</span>
          <span class="text-[11px] text-[#64748B] block">{{ evt.name }}</span>
          <EventV2StatusBadge :status="evt.status" />
        </div>
      </div>
    </div>

    <div v-else class="corp-surface p-5 space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <CalendarIcon class="w-4 h-4 text-[#203B5B]" />
          <input v-model="selectedDate" type="date" class="corp-input w-auto font-semibold text-slate-800 dark:text-slate-100" />
        </div>
        <span v-if="dateHasAreaConflict(selectedDate).length" class="text-xs font-semibold text-amber-800 flex items-center gap-1 dark:text-amber-300">
          <AlertTriangle class="w-4 h-4" /> Bentrok jadwal di: {{ dateHasAreaConflict(selectedDate).join(', ') }}
        </span>
      </div>

      <div v-if="dayEvents.length === 0" class="py-8 text-center text-xs text-[#64748B]">Tidak ada event pada tanggal {{ selectedDate }}.</div>
      <div v-else class="space-y-2">
        <div v-for="evt in dayEvents" :key="evt.id" @click="openEvent(evt)" class="p-3.5 rounded-md border border-[#E0E5EB] dark:border-slate-800 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F3F5F7]/70">
          <div>
            <span class="text-xs font-mono text-[#64748B]">{{ evt.code }} · {{ evt.timeRange }}</span>
            <h3 class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</h3>
            <p class="text-xs text-[#64748B]">{{ evt.branchName }} ({{ evt.area }} · {{ evt.staffSlot }}) · {{ evt.location }}</p>
          </div>
          <EventV2StatusBadge :status="evt.status" />
        </div>
      </div>
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>

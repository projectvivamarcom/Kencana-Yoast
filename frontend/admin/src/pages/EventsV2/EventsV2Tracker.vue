<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  CheckCircle2,
  AlertTriangle,
  Columns3,
  List,
  ChevronDown,
  ChevronRight,
  Search,
  Eye
} from 'lucide-vue-next'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()
const viewMode = ref<'table' | 'board'>('table')
const filterState = ref<'all' | 'delayed' | 'pending' | 'done'>('all')
const search = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const expandedIds = ref<Record<string, boolean>>({})
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

watch([filterState, search, pageSize], () => {
  currentPage.value = 1
})

const summary = computed(() => {
  const items = store.allEvents.value.flatMap((e) => e.checklist)
  const total = items.length
  const completed = items.filter((i) => i.status === 'Completed').length
  const inProgress = items.filter((i) => i.status === 'In Progress').length
  const delayed = items.filter((i) => i.status === 'Delayed').length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  return { total, completed, inProgress, delayed, pct }
})

const eventsWithChecklist = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.allEvents.value.filter((e) => {
    if (!e.checklist.length) return false
    if (q && !e.name.toLowerCase().includes(q) && !e.code.toLowerCase().includes(q) && !e.branchName.toLowerCase().includes(q)) {
      return false
    }
    const hasDelayed = e.checklist.some((c) => c.status === 'Delayed')
    const allDone = e.checklist.every((c) => c.status === 'Completed')
    if (filterState.value === 'delayed') return hasDelayed
    if (filterState.value === 'pending') return !allDone
    if (filterState.value === 'done') return allDone
    return true
  })
})

const paginatedEventsWithChecklist = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return eventsWithChecklist.value.slice(start, start + pageSize.value)
})

const flatTasks = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.allEvents.value.flatMap((e) =>
    e.checklist
      .filter((c) => !q || c.activity.toLowerCase().includes(q) || e.name.toLowerCase().includes(q) || e.branchName.toLowerCase().includes(q))
      .map((c) => ({ ...c, event: e }))
  )
})

const kanbanColumns = computed(() => [
  { key: 'Delayed', label: 'Delayed', dot: 'bg-red-500', items: flatTasks.value.filter((t) => t.status === 'Delayed') },
  { key: 'Active', label: 'Progress / Belum Mulai', dot: 'bg-amber-500', items: flatTasks.value.filter((t) => t.status === 'In Progress' || t.status === 'Not Started') },
  { key: 'Completed', label: 'Selesai', dot: 'bg-emerald-500', items: flatTasks.value.filter((t) => t.status === 'Completed') },
])

function isExpanded(evt: EventV2) {
  return Boolean(expandedIds.value[evt.id])
}

function toggleExpand(evt: EventV2) {
  expandedIds.value[evt.id] = !isExpanded(evt)
}

function eventProgress(evt: EventV2) {
  const done = evt.checklist.filter((c) => c.status === 'Completed').length
  const total = evt.checklist.length
  const delayed = evt.checklist.filter((c) => c.status === 'Delayed').length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return { done, total, delayed, pct }
}

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-3 text-xs text-[#263445] dark:text-slate-100">
    <!-- Single-Row Compact Header + Inline Stats + Controls -->
    <div class="corp-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-3">
        <h1 class="text-sm font-bold tracking-tight text-[#263445] dark:text-white">Operational Tracker</h1>
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold tabular-nums">
            {{ summary.pct }}% Siap ({{ summary.completed }}/{{ summary.total }})
          </span>
          <span class="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold tabular-nums">
            Progress: {{ summary.inProgress }}
          </span>
          <span
            v-if="summary.delayed > 0"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 font-semibold tabular-nums"
          >
            <AlertTriangle class="w-3 h-3" /> Delayed: {{ summary.delayed }}
          </span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative w-44 sm:w-56">
          <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-2" />
          <input v-model="search" type="text" placeholder="Cari event / aktivitas..." class="corp-input py-1.5 pl-8 text-xs text-slate-800 dark:text-slate-100" />
        </div>

        <select v-if="viewMode === 'table'" v-model="filterState" class="corp-select py-1.5 text-xs text-slate-800 dark:text-slate-100">
          <option value="all">Semua</option>
          <option value="delayed">Ada Delayed</option>
          <option value="pending">Belum 100%</option>
          <option value="done">Siap 100%</option>
        </select>

        <div class="inline-flex rounded-md border border-[#E0E5EB] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 p-0.5">
          <button
            @click="viewMode = 'table'"
            class="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold cursor-pointer"
            :class="viewMode === 'table' ? 'bg-[#203B5B] text-white' : 'text-[#64748B]'"
          >
            <List class="w-3.5 h-3.5" /> Tabel
          </button>
          <button
            @click="viewMode = 'board'"
            class="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold cursor-pointer"
            :class="viewMode === 'board' ? 'bg-[#203B5B] text-white' : 'text-[#64748B]'"
          >
            <Columns3 class="w-3.5 h-3.5" /> Board
          </button>
        </div>
      </div>
    </div>

    <!-- VIEW 1: SLIM EXPANDABLE TABLE (All events fit cleanly on 1 screen) -->
    <div v-if="viewMode === 'table'" class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="corp-table-head">
            <tr>
              <th class="px-3 py-2 w-8"></th>
              <th class="px-3 py-2">Event</th>
              <th class="px-3 py-2">Cabang &amp; Tanggal</th>
              <th class="px-3 py-2">Status</th>
              <th class="px-3 py-2 w-48">Progress Checklist</th>
              <th class="px-3 py-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <template v-for="evt in paginatedEventsWithChecklist" :key="evt.id">
              <tr
                @click="toggleExpand(evt)"
                class="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
              >
                <td class="px-3 py-2 text-[#64748B]">
                  <ChevronDown v-if="isExpanded(evt)" class="w-3.5 h-3.5" />
                  <ChevronRight v-else class="w-3.5 h-3.5" />
                </td>
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[11px] text-[#64748B]">{{ evt.code }}</span>
                    <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
                  </div>
                </td>
                <td class="px-3 py-2 text-[#64748B] whitespace-nowrap">
                  {{ evt.branchName }} · {{ evt.date }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap">
                  <div class="flex items-center gap-1.5">
                    <EventV2StatusBadge :status="evt.status" />
                    <span v-if="eventProgress(evt).delayed > 0" class="px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 text-[10px] font-bold">
                      {{ eventProgress(evt).delayed }} Delayed
                    </span>
                  </div>
                </td>
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        class="h-full rounded-full"
                        :class="eventProgress(evt).delayed > 0 ? 'bg-amber-500' : eventProgress(evt).pct === 100 ? 'bg-emerald-500' : 'bg-blue-600'"
                        :style="{ width: `${eventProgress(evt).pct}%` }"
                      ></div>
                    </div>
                    <span class="font-bold tabular-nums text-[11px] w-9 text-right">{{ eventProgress(evt).done }}/{{ eventProgress(evt).total }}</span>
                  </div>
                </td>
                <td class="px-3 py-2 text-right whitespace-nowrap">
                  <button
                    @click.stop="openDetail(evt)"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E0E5EB] dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-[11px] font-medium cursor-pointer"
                  >
                    <Eye class="w-3 h-3" /> Detail
                  </button>
                </td>
              </tr>

              <!-- Inline Compact Checklist Drawer -->
              <tr v-if="isExpanded(evt)" class="bg-[#F8FAFC] dark:bg-slate-900/50">
                <td colspan="6" class="px-8 py-2">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    <label
                      v-for="item in evt.checklist"
                      :key="item.id"
                      class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border border-[#E0E5EB]/80 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer hover:border-[#203B5B]/40"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          :checked="item.status === 'Completed'"
                          @change="store.toggleChecklistItem(evt.id, item.id)"
                          class="w-3.5 h-3.5 accent-[#203B5B] cursor-pointer shrink-0"
                        />
                        <span class="truncate text-[11px]" :class="item.status === 'Completed' ? 'line-through text-[#94A3B8]' : 'font-medium'">
                          {{ item.activity }}
                        </span>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <span class="text-[10px] font-mono text-[#64748B]">{{ item.deadline.slice(5) }}</span>
                        <CheckCircle2 v-if="item.status === 'Completed'" class="w-3.5 h-3.5 text-emerald-500" />
                        <CorpStatusBadge
                          v-else
                          :label="item.status"
                          :variant="item.status === 'Delayed' ? 'danger' : item.status === 'In Progress' ? 'navy' : 'neutral'"
                        />
                      </div>
                    </label>
                  </div>
                </td>
              </tr>
            </template>
            <tr v-if="!eventsWithChecklist.length">
              <td colspan="6" class="px-4 py-8 text-center text-[#64748B]">Tidak ada checklist sesuai filter.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-if="eventsWithChecklist.length > 0"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="eventsWithChecklist.length"
      />
    </div>

    <!-- VIEW 2: COMPACT KANBAN BOARD -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
      <div v-for="col in kanbanColumns" :key="col.key" class="corp-surface p-2.5 space-y-2 bg-[#F8FAFC] dark:bg-slate-900/60">
        <div class="flex items-center justify-between px-1">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full" :class="col.dot"></span>
            <h3 class="text-[11px] font-bold uppercase tracking-wider">{{ col.label }}</h3>
          </div>
          <span class="text-[11px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-[#E0E5EB] dark:border-slate-700">{{ col.items.length }}</span>
        </div>

        <div class="space-y-1.5 max-h-[520px] overflow-y-auto">
          <div
            v-for="task in col.items"
            :key="`${task.event.id}-${task.id}`"
            class="px-2.5 py-2 rounded border border-[#E0E5EB] dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2"
          >
            <label class="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
              <input
                type="checkbox"
                :checked="task.status === 'Completed'"
                @change="store.toggleChecklistItem(task.event.id, task.id)"
                class="w-3.5 h-3.5 accent-[#203B5B] cursor-pointer shrink-0"
              />
              <div class="min-w-0">
                <div class="truncate font-medium text-[11px]" :class="task.status === 'Completed' ? 'line-through text-[#94A3B8]' : ''">{{ task.activity }}</div>
                <button @click.prevent="openDetail(task.event)" class="text-[10px] text-[#64748B] hover:underline truncate block">
                  {{ task.event.code }} · {{ task.event.branchName }}
                </button>
              </div>
            </label>
            <span class="text-[10px] font-mono text-[#64748B] shrink-0">{{ task.deadline.slice(5) }}</span>
          </div>
        </div>
      </div>
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>

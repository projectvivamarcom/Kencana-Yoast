<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import type { EventV2 } from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()
const onlyDelayed = ref(false)
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

const eventsWithChecklist = computed(() =>
  store.allEvents.value.filter((e) => e.checklist.length > 0 && (!onlyDelayed.value || e.checklist.some((c) => c.status === 'Delayed')))
)

const summary = computed(() => {
  const items = store.allEvents.value.flatMap((e) => e.checklist)
  return {
    total: items.length,
    completed: items.filter((i) => i.status === 'Completed').length,
    inProgress: items.filter((i) => i.status === 'In Progress').length,
    delayed: items.filter((i) => i.status === 'Delayed').length,
  }
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.5 (Data Pratinjau)"
      title="Operational Tracker"
      description="Checklist persiapan pra-event lintas cabang, status Delayed otomatis saat lewat deadline, dan konfirmasi penerimaan Event Kit."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Operational Tracker' },
      ]"
    >
      <template #actions>
        <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E0E5EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs cursor-pointer">
          <input v-model="onlyDelayed" type="checkbox" class="accent-[#E05A1E] text-slate-800 dark:text-slate-100" />
          <span>Hanya yang Delayed</span>
        </label>
      </template>
    </CorpPageHeader>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard label="Total Aktivitas" :value="summary.total" unit="item" context="Seluruh checklist event aktif" />
      <CorpKpiCard label="Completed" :value="summary.completed" unit="item" context="Aktivitas persiapan selesai" accent="success" />
      <CorpKpiCard label="In Progress" :value="summary.inProgress" unit="item" context="Sedang dikerjakan PIC" accent="navy" />
      <CorpKpiCard label="Delayed" :value="summary.delayed" unit="item" context="Melewati deadline persiapan" accent="danger" />
    </div>

    <div class="space-y-4">
      <div v-for="evt in eventsWithChecklist" :key="evt.id" class="corp-surface overflow-hidden">
        <div class="corp-panel-header bg-[#F3F5F7]/60 dark:bg-slate-800/40">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-semibold text-[#203B5B] dark:text-slate-200">{{ evt.code }}</span>
              <EventV2StatusBadge :status="evt.status" />
              <CorpStatusBadge :label="evt.format" variant="neutral" />
            </div>
            <h3 class="text-sm font-semibold text-[#263445] dark:text-white mt-0.5 truncate">{{ evt.name }}</h3>
            <p class="text-[11px] text-[#64748B]">{{ evt.branchName }} ({{ evt.staffSlot }}) · Tanggal Event: {{ evt.date }}</p>
          </div>
          <button @click="openDetail(evt)" class="corp-btn-secondary shrink-0">Detail Event</button>
        </div>

        <div class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
          <div v-for="item in evt.checklist" :key="item.id" class="px-5 py-3 flex items-center justify-between gap-4 text-xs">
            <div class="flex items-start gap-3">
              <input
                type="checkbox"
                :checked="item.status === 'Completed'"
                @change="store.toggleChecklistItem(evt.id, item.id)"
                class="mt-0.5 w-4 h-4 accent-[#203B5B] cursor-pointer text-slate-800 dark:text-slate-100"
              />
              <div>
                <p class="font-medium" :class="{ 'line-through text-[#64748B]': item.status === 'Completed' }">{{ item.activity }}</p>
                <p class="text-[11px] text-[#64748B]">PIC: {{ item.pic }} · Deadline: {{ item.deadline }}</p>
                <p v-if="item.note" class="text-[11px] text-amber-700 mt-0.5 dark:text-amber-300">{{ item.note }}</p>
              </div>
            </div>
            <CorpStatusBadge
              :label="item.status"
              :variant="item.status === 'Completed' ? 'success' : item.status === 'Delayed' ? 'danger' : item.status === 'In Progress' ? 'navy' : 'neutral'"
            />
          </div>
        </div>
      </div>
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>

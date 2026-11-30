<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, Search, QrCode, AlertTriangle, Eye, FileSpreadsheet } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import {
  EVENT_STATUS_FLOW,
  formatRupiahCompact,
  sumBudgetProposed,
  type EventStatusV2,
  type EventV2,
} from '../../data/eventsV2Mock'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'
import EventV2CreateModal from './components/EventV2CreateModal.vue'

const authStore = useAuthStore()
const store = useEventsV2Store()

const search = ref('')
const selectedStatus = ref<'' | EventStatusV2>('')
const selectedArea = ref('')
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)
const showCreateModal = ref(false)

const canCreate = computed(() =>
  authStore.hasPermission('events.create') ||
  authStore.hasPermission('events.manage') ||
  authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing'])
)

const filteredEvents = computed(() => {
  const q = search.value.trim().toLowerCase()
  return store.allEvents.value.filter((e) => {
    if (selectedStatus.value && e.status !== selectedStatus.value) return false
    if (selectedArea.value && e.area !== selectedArea.value) return false
    if (q) {
      return (
        e.code.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.branchName.toLowerCase().includes(q) ||
        e.picName.toLowerCase().includes(q)
      )
    }
    return true
  })
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}

function exportCsvPreview() {
  const rows = [
    ['Kode', 'Nama Event', 'Jenis', 'Format', 'Area', 'Staff', 'Cabang', 'Tier KPI', 'Tanggal', 'Status', 'Diajukan', 'QR Survey'],
    ...filteredEvents.value.map((e) => [
      e.code,
      e.name,
      e.eventType,
      e.format,
      e.area,
      e.staffSlot,
      e.branchName,
      e.effectiveKpiTier,
      e.date,
      e.status,
      sumBudgetProposed(e.budgets),
      e.survey.responses.length,
    ]),
  ]
  const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `event_management_brd_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD v1.3 (Data Pratinjau)"
      title="Event Management"
      description="Pengajuan proposal, approval berjenjang (Staff Event, Manager Marketing, Direktur), dan monitoring siklus 12 status event."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Event Management' },
      ]"
    >
      <template #actions>
        <button @click="exportCsvPreview" class="corp-btn-secondary">
          <FileSpreadsheet class="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
        <button v-if="canCreate" @click="showCreateModal = true" class="corp-btn-primary">
          <Plus class="w-3.5 h-3.5" />
          <span>Ajukan Event Baru</span>
        </button>
      </template>

      <template #filters>
        <div class="space-y-3">
          <div class="flex flex-wrap gap-1.5">
            <button
              @click="selectedStatus = ''"
              class="px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer"
              :class="selectedStatus === '' ? 'bg-[#203B5B] text-white border-[#203B5B]' : 'bg-white dark:bg-slate-800 border-[#E0E5EB] dark:border-slate-700 text-[#64748B] hover:bg-[#F3F5F7]'"
            >
              Semua ({{ store.allEvents.value.length }})
            </button>
            <button
              v-for="st in EVENT_STATUS_FLOW"
              :key="st"
              @click="selectedStatus = st"
              class="px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer"
              :class="selectedStatus === st ? 'bg-[#203B5B] text-white border-[#203B5B]' : 'bg-white dark:bg-slate-800 border-[#E0E5EB] dark:border-slate-700 text-[#64748B] hover:bg-[#F3F5F7]'"
            >
              {{ st }} ({{ store.allEvents.value.filter(e => e.status === st).length }})
            </button>
          </div>

          <div class="flex flex-wrap gap-2.5">
            <div class="relative flex-1 min-w-[220px]">
              <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
              <input v-model="search" type="text" placeholder="Cari kode event, nama, cabang, atau PIC..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
            </div>
            <select v-model="selectedArea" class="corp-select text-slate-800 dark:text-slate-100">
              <option value="">Semua Area</option>
              <option value="Indonesia Barat">Indonesia Barat (Staff 1)</option>
              <option value="Indonesia Timur">Indonesia Timur (Staff 2)</option>
            </select>
          </div>
        </div>
      </template>
    </CorpPageHeader>

    <div class="corp-surface overflow-hidden">
      <CorpEmptyState
        v-if="filteredEvents.length === 0"
        title="Tidak ada event sesuai filter"
        description="Ubah kata kunci pencarian atau pilih status lain."
      />

      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode &amp; Event</th>
              <th class="px-4 py-3">Area &amp; Cabang</th>
              <th class="px-4 py-3">Format / Jenis</th>
              <th class="px-4 py-3 text-right">Budget Diajukan</th>
              <th class="px-4 py-3">Checklist</th>
              <th class="px-4 py-3">QR Survey</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in filteredEvents"
              :key="evt.id"
              @click="openDetail(evt)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-[11px] text-[#64748B] block">{{ evt.code }} · {{ evt.date }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
                <span v-if="store.hasAreaScheduleConflict(evt)" class="inline-flex items-center gap-1 ml-1.5 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
                  <AlertTriangle class="w-3 h-3" /> Bentrok
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="font-semibold block">{{ evt.branchName }} (Tier {{ evt.branchTier }})</span>
                <span class="text-[11px] text-[#64748B]">{{ evt.staffSlot }} · {{ evt.cluster }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ evt.format }}</span>
                <span class="text-[11px] text-[#64748B]">{{ evt.eventType }}</span>
              </td>
              <td class="px-4 py-3 text-right font-semibold tabular-nums">
                {{ formatRupiahCompact(sumBudgetProposed(evt.budgets)) }}
              </td>
              <td class="px-4 py-3 tabular-nums">
                <span v-if="evt.checklist.length === 0" class="text-[#64748B]">-</span>
                <span v-else class="font-medium">{{ evt.checklist.filter(c => c.status === 'Completed').length }}/{{ evt.checklist.length }}</span>
              </td>
              <td class="px-4 py-3 tabular-nums">
                <span class="inline-flex items-center gap-1 text-[#203B5B] dark:text-slate-200 font-medium">
                  <QrCode class="w-3.5 h-3.5 text-[#64748B]" /> {{ evt.survey.responses.length }}
                </span>
              </td>
              <td class="px-4 py-3"><EventV2StatusBadge :status="evt.status" /></td>
              <td class="px-4 py-3 text-center">
                <button @click.stop="openDetail(evt)" class="corp-btn-secondary py-1 px-2.5 text-[11px]">
                  <Eye class="w-3 h-3" /> Detail
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
    <EventV2CreateModal
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="(id) => { const found = store.allEvents.value.find(e => e.id === id); if (found) openDetail(found) }"
    />
  </div>
</template>

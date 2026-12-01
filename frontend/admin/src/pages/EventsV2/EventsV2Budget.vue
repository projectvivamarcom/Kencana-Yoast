<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  formatRupiahCompact,
  formatRupiahId,
  sumBudgetActual,
  sumBudgetApproved,
  sumBudgetProposed,
  type EventV2,
} from '../../data/eventsV2Mock'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()
const filterArea = ref('')
const onlyOverbudget = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

watch([filterArea, onlyOverbudget, pageSize], () => {
  currentPage.value = 1
})

const rows = computed(() => {
  return store.allEvents.value
    .filter((e) => e.status !== 'Cancelled' && e.status !== 'Rejected')
    .filter((e) => !filterArea.value || e.area === filterArea.value)
    .map((e) => {
      const proposed = sumBudgetProposed(e.budgets)
      const approved = sumBudgetApproved(e.budgets)
      const actual = sumBudgetActual(e.budgets)
      const variance = actual - approved
      const utilization = approved > 0 ? Math.round((actual / approved) * 100) : 0
      const overbudget = approved > 0 && actual > approved
      const omzetRatio = actual > 0 && e.execution.revenue30d > 0 ? `${(e.execution.revenue30d / actual).toFixed(2)}x` : '-'
      return { event: e, proposed, approved, actual, variance, utilization, overbudget, omzetRatio }
    })
    .filter((r) => !onlyOverbudget.value || r.overbudget)
})

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return rows.value.slice(start, start + pageSize.value)
})

const totals = computed(() => {
  const proposed = rows.value.reduce((s, r) => s + r.proposed, 0)
  const approved = rows.value.reduce((s, r) => s + r.approved, 0)
  const actual = rows.value.reduce((s, r) => s + r.actual, 0)
  const utilization = approved > 0 ? Math.round((actual / approved) * 100) : 0
  return { proposed, approved, actual, variance: actual - approved, utilization }
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.4 (Data Pratinjau)"
      title="Budget Control"
      description="Pemantauan anggaran diajukan, disetujui, realisasi 8 kategori biaya, selisih (variance), serta rasio omzet terhadap biaya."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Budget Control' },
      ]"
    >
      <template #filters>
        <div class="flex flex-wrap items-center gap-3 text-xs">
          <select v-model="filterArea" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Area</option>
            <option value="Indonesia Barat">Indonesia Barat (Staff 1)</option>
            <option value="Indonesia Timur">Indonesia Timur (Staff 2)</option>
          </select>
          <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#E0E5EB] dark:border-slate-700 cursor-pointer">
            <input v-model="onlyOverbudget" type="checkbox" class="accent-[#E05A1E] text-slate-800 dark:text-slate-100" />
            <span>Hanya Overbudget</span>
          </label>
        </div>
      </template>
    </CorpPageHeader>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard label="Total Diajukan" :value="formatRupiahCompact(totals.proposed)" context="Estimasi awal 8 kategori biaya" />
      <CorpKpiCard label="Total Disetujui" :value="formatRupiahCompact(totals.approved)" context="Pagu resmi hasil approval Direksi" accent="navy" />
      <CorpKpiCard label="Total Realisasi" :value="formatRupiahCompact(totals.actual)" :context="`Utilization ${totals.utilization}% terhadap pagu`" accent="orange" />
      <CorpKpiCard
        label="Budget Variance"
        :value="formatRupiahCompact(totals.variance)"
        :context="totals.variance > 0 ? 'Realisasi melebihi pagu disetujui' : 'Realisasi dalam batas pagu'"
        :accent="totals.variance > 0 ? 'danger' : 'success'"
      />
    </div>

    <div class="corp-surface overflow-hidden">
      <div class="corp-panel-header">
        <h2 class="text-sm font-semibold text-[#263445] dark:text-white">Kontrol Anggaran per Event</h2>
        <span class="text-[11px] text-[#64748B]">Klik baris untuk melihat rincian 8 kategori biaya</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode &amp; Event</th>
              <th class="px-4 py-3">Cabang / Area</th>
              <th class="px-4 py-3 text-right">Diajukan</th>
              <th class="px-4 py-3 text-right">Disetujui</th>
              <th class="px-4 py-3 text-right">Realisasi</th>
              <th class="px-4 py-3 text-right">Variance</th>
              <th class="px-4 py-3 text-right">Utilization</th>
              <th class="px-4 py-3 text-right">Omzet : Biaya</th>
              <th class="px-4 py-3">Status Biaya</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="r in paginatedRows"
              :key="r.event.id"
              @click="openDetail(r.event)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-[11px] text-[#64748B] block">{{ r.event.code }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ r.event.name }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ r.event.branchName }}</span>
                <span class="text-[11px] text-[#64748B]">{{ r.event.staffSlot }}</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">{{ formatRupiahId(r.proposed) }}</td>
              <td class="px-4 py-3 text-right tabular-nums font-medium">{{ formatRupiahId(r.approved) }}</td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">{{ formatRupiahId(r.actual) }}</td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold" :class="r.variance > 0 ? 'text-red-600' : 'text-emerald-700'">
                {{ r.variance > 0 ? '+' : '' }}{{ formatRupiahId(r.variance) }}
              </td>
              <td class="px-4 py-3 text-right tabular-nums">{{ r.utilization }}%</td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">{{ r.omzetRatio }}</td>
              <td class="px-4 py-3">
                <CorpStatusBadge
                  :label="r.overbudget ? 'Overbudget' : r.approved === 0 ? 'Menunggu Approval' : 'Sesuai Pagu'"
                  :variant="r.overbudget ? 'danger' : r.approved === 0 ? 'neutral' : 'success'"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="rows.length"
      />
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>

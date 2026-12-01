<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  TIER_KPI_TARGETS,
  computeKpiAchievementStatus,
  formatRupiahId,
  sumBudgetActual,
  type EventV2,
} from '../../data/eventsV2Mock'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'

const store = useEventsV2Store()
const currentPage = ref(1)
const pageSize = ref(10)
const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)

watch(pageSize, () => {
  currentPage.value = 1
})

const evaluationEvents = computed(() =>
  store.allEvents.value.filter((e) => ['Completed', 'Evaluation', 'Closed'].includes(e.status))
)

const paginatedEvaluationEvents = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return evaluationEvents.value.slice(start, start + pageSize.value)
})

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.8 (Data Pratinjau)"
      title="Post-Event Evaluation"
      description="Validasi laporan pasca-event (batas 2 hari kerja), rekap transaksi 30 hari, serta status capaian otomatis terhadap target Tier (Tercapai / Hampir tercapai / Di bawah target)."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Post-Event Evaluation' },
      ]"
    />

    <div class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode &amp; Event</th>
              <th class="px-4 py-3">Cabang / KPI Tier</th>
              <th class="px-4 py-3 text-right">Peserta (% Target)</th>
              <th class="px-4 py-3 text-right">Leads (% Target)</th>
              <th class="px-4 py-3 text-right">SP 30h &amp; Omzet</th>
              <th class="px-4 py-3 text-right">Omzet : Biaya</th>
              <th class="px-4 py-3">Capaian Tier</th>
              <th class="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in paginatedEvaluationEvents"
              :key="evt.id"
              @click="openDetail(evt)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-[11px] text-[#64748B] block">{{ evt.code }} · Laporan: {{ evt.execution.reportSubmittedAt || 'Belum' }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ evt.branchName }}</span>
                <span class="text-[11px] text-[#64748B]">KPI Tier {{ evt.effectiveKpiTier }} ({{ evt.format }})</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <strong>{{ evt.execution.actualParticipants }}</strong> / {{ TIER_KPI_TARGETS[evt.effectiveKpiTier].pesertaHadir }}
                <span class="block text-[11px] text-[#64748B]">{{ computeKpiAchievementStatus(evt).pesertaPct }}%</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <strong>{{ evt.execution.totalLeads }}</strong> / {{ TIER_KPI_TARGETS[evt.effectiveKpiTier].leadsValid }}
                <span class="block text-[11px] text-[#64748B]">{{ computeKpiAchievementStatus(evt).leadsPct }}%</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <strong class="block">{{ evt.execution.wonOrders30d }} SP</strong>
                <span class="text-[11px] text-[#64748B]">{{ formatRupiahId(evt.execution.revenue30d) }}</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">
                {{ sumBudgetActual(evt.budgets) > 0 ? `${(evt.execution.revenue30d / sumBudgetActual(evt.budgets)).toFixed(2)}x` : '-' }}
              </td>
              <td class="px-4 py-3">
                <CorpStatusBadge
                  :label="computeKpiAchievementStatus(evt).statusLabel"
                  :variant="computeKpiAchievementStatus(evt).statusLabel === 'Tercapai' ? 'success' : computeKpiAchievementStatus(evt).statusLabel === 'Hampir tercapai' ? 'warning' : 'danger'"
                />
              </td>
              <td class="px-4 py-3"><EventV2StatusBadge :status="evt.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="evaluationEvents.length"
      />
    </div>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
  </div>
</template>

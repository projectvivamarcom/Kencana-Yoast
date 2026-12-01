<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Download, Printer } from 'lucide-vue-next'
import {
  EVENT_TYPES_V2,
  computeKpiAchievementStatus,
  formatRupiahId,
  sumBudgetActual,
  sumBudgetApproved,
  sumBudgetProposed,
} from '../../data/eventsV2Mock'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'
import EventV2StatusBadge from './components/EventV2StatusBadge.vue'

const store = useEventsV2Store()
const filterArea = ref('')
const filterTier = ref('')
const filterType = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

watch([filterArea, filterTier, filterType, pageSize], () => {
  currentPage.value = 1
})

const rows = computed(() =>
  store.allEvents.value.filter((e) => {
    if (filterArea.value && e.area !== filterArea.value) return false
    if (filterTier.value && e.effectiveKpiTier !== filterTier.value) return false
    if (filterType.value && e.eventType !== filterType.value) return false
    return true
  })
)

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return rows.value.slice(start, start + pageSize.value)
})

function exportCsv() {
  const headers = ['Kode', 'Nama Event', 'Area', 'Staff', 'Cabang', 'Tier KPI', 'Format', 'Jenis', 'Tanggal', 'Status', 'Anggaran Diajukan', 'Anggaran Disetujui', 'Realisasi', 'Peserta', 'Leads', 'SP 30 Hari', 'Omzet 30 Hari', 'Capaian Tier', 'Respon QR Survey']
  const data = rows.value.map((e) => [
    e.code,
    e.name,
    e.area,
    e.staffSlot,
    e.branchName,
    e.effectiveKpiTier,
    e.format,
    e.eventType,
    e.date,
    e.status,
    sumBudgetProposed(e.budgets),
    sumBudgetApproved(e.budgets),
    sumBudgetActual(e.budgets),
    e.execution.actualParticipants,
    e.execution.totalLeads,
    e.execution.wonOrders30d,
    e.execution.revenue30d,
    computeKpiAchievementStatus(e).statusLabel,
    e.survey.responses.length,
  ])
  const csv = '\uFEFF' + [headers, ...data].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `laporan_event_kencana_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

function printReport() {
  window.print()
}
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Event Marketing · BRD 5.9 (Data Pratinjau)"
      title="Reports & Export"
      description="Rekapitulasi laporan event nasional, per area/staff, per cabang, per Tier, anggaran vs realisasi, dan ekspor CSV/cetak."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Reports & Export' },
      ]"
    >
      <template #actions>
        <button @click="printReport" class="corp-btn-secondary">
          <Printer class="w-3.5 h-3.5" />
          <span>Cetak / PDF</span>
        </button>
        <button @click="exportCsv" class="corp-btn-primary">
          <Download class="w-3.5 h-3.5" />
          <span>Export Excel / CSV</span>
        </button>
      </template>

      <template #filters>
        <div class="flex flex-wrap gap-2.5">
          <select v-model="filterArea" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Area (Nasional)</option>
            <option value="Indonesia Barat">Indonesia Barat (Staff 1)</option>
            <option value="Indonesia Timur">Indonesia Timur (Staff 2)</option>
          </select>
          <select v-model="filterTier" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Tier KPI</option>
            <option value="A">Tier A</option>
            <option value="B">Tier B</option>
            <option value="C">Tier C / Event Kit</option>
          </select>
          <select v-model="filterType" class="corp-select text-slate-800 dark:text-slate-100">
            <option value="">Semua Jenis Event</option>
            <option v-for="t in EVENT_TYPES_V2" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>
      </template>
    </CorpPageHeader>

    <div class="corp-surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode</th>
              <th class="px-4 py-3">Nama Event</th>
              <th class="px-4 py-3">Cabang / Area</th>
              <th class="px-4 py-3">Tier / Format</th>
              <th class="px-4 py-3 text-right">Disetujui</th>
              <th class="px-4 py-3 text-right">Realisasi</th>
              <th class="px-4 py-3 text-right">Peserta / Leads</th>
              <th class="px-4 py-3 text-right">Omzet 30h</th>
              <th class="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="e in paginatedRows" :key="e.id" class="hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3 font-mono font-semibold">{{ e.code }}</td>
              <td class="px-4 py-3 font-medium">{{ e.name }}</td>
              <td class="px-4 py-3">{{ e.branchName }} · {{ e.staffSlot }}</td>
              <td class="px-4 py-3">Tier {{ e.effectiveKpiTier }} · {{ e.format }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ formatRupiahId(sumBudgetApproved(e.budgets)) }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ formatRupiahId(sumBudgetActual(e.budgets)) }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ e.execution.actualParticipants }} / {{ e.execution.totalLeads }}</td>
              <td class="px-4 py-3 text-right tabular-nums font-semibold">{{ formatRupiahId(e.execution.revenue30d) }}</td>
              <td class="px-4 py-3"><EventV2StatusBadge :status="e.status" /></td>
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
  </div>
</template>

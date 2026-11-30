<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Select from 'primevue/select'
import ProgressBar from 'primevue/progressbar'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import { useAuthStore } from '../../stores/authStore'
import {
  ANNUAL_STAFF_TARGETS_2027,
  BRANCHES_V2,
  TIER_KPI_TARGETS,
  computeKpiAchievementStatus,
  formatRupiahCompact,
  formatRupiahId,
  sumBudgetActual,
  sumBudgetApproved,
  sumBudgetProposed,
  type BranchTier,
  type EventArea,
  type EventStatusV2,
  type EventV2,
} from '../../data/eventsV2Mock'
import { useEventsV2Store } from '../../composables/useEventsV2Store'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'
import AreaComparisonChart from './components/AreaComparisonChart.vue'
import EventV2DetailModal from './components/EventV2DetailModal.vue'
import EventV2CreateModal from './components/EventV2CreateModal.vue'

const router = useRouter()
const authStore = useAuthStore()
const store = useEventsV2Store()

// 1. Filter Periode (utama di Executive Dashboard) + Drill-down state
const selectedPeriod = ref<'all_2027' | 'q1_2027' | 'q2_2027' | 'q3_2027' | 'q4_2027'>('all_2027')
const periodSelectOptions = [
  { label: 'Tahun 2027 (Semua Periode)', value: 'all_2027' },
  { label: 'Kuartal 1 · Jan–Mar 2027', value: 'q1_2027' },
  { label: 'Kuartal 2 · Apr–Jun 2027', value: 'q2_2027' },
  { label: 'Kuartal 3 · Jul–Sep 2027', value: 'q3_2027' },
  { label: 'Kuartal 4 · Okt–Des 2027', value: 'q4_2027' }
]
const drillArea = ref<'' | EventArea>('')
const drillBranch = ref<string>('')
const statusFilter = ref<'' | EventStatusV2>('')
const tableSearch = ref('')

const selectedEvent = ref<EventV2 | null>(null)
const showDetailModal = ref(false)
const showCreateModal = ref(false)

const canCreate = computed(() =>
  authStore.hasPermission('events.create') ||
  authStore.hasPermission('events.manage') ||
  authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing'])
)

const periodLabel = computed(() => {
  switch (selectedPeriod.value) {
    case 'q1_2027': return 'Kuartal 1 (Jan–Mar 2027)'
    case 'q2_2027': return 'Kuartal 2 (Apr–Jun 2027)'
    case 'q3_2027': return 'Kuartal 3 (Jul–Sep 2027)'
    case 'q4_2027': return 'Kuartal 4 (Okt–Des 2027)'
    default: return 'Tahun Fiskal 2027'
  }
})

function matchesPeriod(dateStr: string): boolean {
  if (selectedPeriod.value === 'all_2027') return true
  const month = Number(dateStr.split('-')[1] || 0)
  if (selectedPeriod.value === 'q1_2027') return month >= 1 && month <= 3
  if (selectedPeriod.value === 'q2_2027') return month >= 4 && month <= 6
  if (selectedPeriod.value === 'q3_2027') return month >= 7 && month <= 9
  if (selectedPeriod.value === 'q4_2027') return month >= 10 && month <= 12
  return true
}

const periodEvents = computed(() =>
  store.allEvents.value.filter((e) => matchesPeriod(e.date))
)

const activeEvents = computed(() =>
  periodEvents.value.filter((e) => {
    if (drillArea.value && e.area !== drillArea.value) return false
    if (drillBranch.value && e.branchName !== drillBranch.value) return false
    return true
  })
)

// 2. KPI Cards (Total Event, Event Terlaksana, Anggaran Disetujui, Realisasi Anggaran)
const kpiStats = computed(() => {
  const list = activeEvents.value
  const nonCancelled = list.filter((e) => e.status !== 'Cancelled' && e.status !== 'Rejected')
  const executed = list.filter((e) => ['Completed', 'Evaluation', 'Closed'].includes(e.status))
  const totalProposed = nonCancelled.reduce((s, e) => s + sumBudgetProposed(e.budgets), 0)
  const totalApproved = nonCancelled.reduce((s, e) => s + sumBudgetApproved(e.budgets), 0)
  const totalActual = nonCancelled.reduce((s, e) => s + sumBudgetActual(e.budgets), 0)
  const utilization = totalApproved > 0 ? Math.round((totalActual / totalApproved) * 100) : 0
  const executedPct = nonCancelled.length > 0 ? Math.round((executed.length / nonCancelled.length) * 100) : 0

  return {
    totalEvents: list.length,
    executedEvents: executed.length,
    executedPct,
    totalProposed,
    totalApproved,
    totalActual,
    utilization,
    approvedEventsCount: nonCancelled.filter((e) => sumBudgetApproved(e.budgets) > 0).length,
  }
})

// 3. Perbandingan Indonesia Barat vs Indonesia Timur
function buildAreaChartMetrics(area: EventArea) {
  const evts = periodEvents.value.filter((e) => e.area === area && e.status !== 'Cancelled' && e.status !== 'Rejected')
  const executed = evts.filter((e) => ['Completed', 'Evaluation', 'Closed'].includes(e.status))
  return {
    events: evts.length,
    participants: executed.reduce((s, e) => s + e.execution.actualParticipants, 0),
    leads: executed.reduce((s, e) => s + e.execution.totalLeads, 0),
    orders30d: executed.reduce((s, e) => s + e.execution.wonOrders30d, 0),
  }
}

const baratChartMetrics = computed(() => buildAreaChartMetrics('Indonesia Barat'))
const timurChartMetrics = computed(() => buildAreaChartMetrics('Indonesia Timur'))

const areaSummaryRows = computed(() =>
  ANNUAL_STAFF_TARGETS_2027.map((t) => {
    const evts = periodEvents.value.filter((e) => e.area === t.area && e.status !== 'Cancelled' && e.status !== 'Rejected')
    const executed = evts.filter((e) => ['Completed', 'Evaluation', 'Closed'].includes(e.status))
    const actualRev = executed.reduce((s, e) => s + e.execution.revenue30d, 0)
    const actualCost = executed.reduce((s, e) => s + sumBudgetActual(e.budgets), 0)
    return {
      ...t,
      scheduled: evts.length,
      executed: executed.length,
      participants: executed.reduce((s, e) => s + e.execution.actualParticipants, 0),
      leads: executed.reduce((s, e) => s + e.execution.totalLeads, 0),
      revenue30d: actualRev,
      ratio: actualCost > 0 ? `${(actualRev / actualCost).toFixed(2)}x` : '-',
    }
  })
)

// 4. Monitoring Status Event (Approved, Preparation, In Progress, Completed, Evaluation, Cancelled)
const monitoredStatuses: Array<{ status: EventStatusV2; variant: 'navy' | 'warning' | 'success' | 'danger' | 'neutral' }> = [
  { status: 'Approved', variant: 'navy' },
  { status: 'Preparation', variant: 'warning' },
  { status: 'In Progress', variant: 'navy' },
  { status: 'Completed', variant: 'success' },
  { status: 'Evaluation', variant: 'warning' },
  { status: 'Cancelled', variant: 'danger' },
]

const statusCounts = computed(() =>
  monitoredStatuses.map((item) => ({
    ...item,
    count: activeEvents.value.filter((e) => e.status === item.status).length,
  }))
)

// 5. Monitoring Capaian KPI terhadap Target Tier A, B, dan C / Event Kit
const tierPerformance = computed(() => {
  const tiers: BranchTier[] = ['A', 'B', 'C']
  return tiers.map((tier) => {
    const target = TIER_KPI_TARGETS[tier]
    const evts = activeEvents.value.filter((e) => e.effectiveKpiTier === tier && ['Completed', 'Evaluation', 'Closed'].includes(e.status))
    const count = evts.length
    const avgParticipants = count ? Math.round(evts.reduce((s, e) => s + e.execution.actualParticipants, 0) / count) : 0
    const avgLeads = count ? Math.round(evts.reduce((s, e) => s + e.execution.totalLeads, 0) / count) : 0
    const avgOrders30 = count ? Number((evts.reduce((s, e) => s + e.execution.wonOrders30d, 0) / count).toFixed(1)) : 0
    const participantPct = target.pesertaHadir > 0 && count ? Math.round((avgParticipants / target.pesertaHadir) * 100) : 0
    const leadsPct = target.leadsValid > 0 && count ? Math.round((avgLeads / target.leadsValid) * 100) : 0

    let badgeLabel = 'Belum ada data'
    let badgeVariant: 'success' | 'warning' | 'danger' | 'neutral' = 'neutral'
    if (count > 0) {
      if (participantPct >= 100 && leadsPct >= 100) {
        badgeLabel = 'Tercapai'
        badgeVariant = 'success'
      } else if (participantPct >= 80 && leadsPct >= 80) {
        badgeLabel = 'Hampir tercapai'
        badgeVariant = 'warning'
      } else {
        badgeLabel = 'Di bawah target'
        badgeVariant = 'danger'
      }
    }

    return {
      tier,
      label: tier === 'C' ? 'Tier C / Event Kit' : `Tier ${tier}`,
      executedCount: count,
      targetParticipants: target.pesertaHadir,
      avgParticipants,
      targetLeads: target.leadsValid,
      avgLeads,
      targetOrders30: target.transaksi30Hari,
      avgOrders30,
      badgeLabel,
      badgeVariant,
    }
  })
})

// 7. Ringkasan Hasil Event
const outcomeStats = computed(() => {
  const executed = activeEvents.value.filter((e) => ['Completed', 'Evaluation', 'Closed'].includes(e.status))
  const participants = executed.reduce((s, e) => s + e.execution.actualParticipants, 0)
  const newParticipants = executed.reduce((s, e) => s + e.execution.newParticipants, 0)
  const leads = executed.reduce((s, e) => s + e.execution.totalLeads, 0)
  const qualifiedLeads = executed.reduce((s, e) => s + e.execution.qualifiedLeads, 0)
  const hotLeads = executed.reduce((s, e) => s + e.execution.hotLeads, 0)
  const transactions = executed.reduce((s, e) => s + e.execution.wonOrders30d, 0)
  const dayHOrders = executed.reduce((s, e) => s + e.execution.dayHOrders, 0)
  const salesContribution = executed.reduce((s, e) => s + e.execution.revenue30d, 0)
  const conversionRate = leads > 0 ? `${((transactions / leads) * 100).toFixed(1)}%` : '-'
  const surveyResponses = activeEvents.value.reduce((s, e) => s + e.survey.responses.length, 0)
  const omzetBiaya = kpiStats.value.totalActual > 0 ? `${(salesContribution / kpiStats.value.totalActual).toFixed(2)}x` : '-'

  return {
    participants,
    newParticipants,
    leads,
    qualifiedLeads,
    hotLeads,
    transactions,
    dayHOrders,
    salesContribution,
    conversionRate,
    surveyResponses,
    omzetBiaya,
  }
})

// 8. Tabel Event Terbaru / Membutuhkan Perhatian + Drill-down
const tableEvents = computed(() => {
  const q = tableSearch.value.trim().toLowerCase()
  return activeEvents.value.filter((e) => {
    if (statusFilter.value && e.status !== statusFilter.value) return false
    if (q) {
      return (
        e.code.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.branchName.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const attentionList = computed(() => {
  return activeEvents.value.filter((e) => {
    const overbudget = sumBudgetApproved(e.budgets) > 0 && sumBudgetActual(e.budgets) > sumBudgetApproved(e.budgets)
    const delayed = e.checklist.some((c) => c.status === 'Delayed')
    const conflict = store.hasAreaScheduleConflict(e)
    const pendingReview = e.status === 'Review' || e.status === 'Submitted'
    return overbudget || delayed || conflict || pendingReview
  })
})

function statusBadgeVariant(status: EventStatusV2): 'success' | 'warning' | 'danger' | 'neutral' | 'navy' {
  if (status === 'Completed' || status === 'Closed' || status === 'Ready') return 'success'
  if (status === 'Review' || status === 'Revision Required' || status === 'Evaluation' || status === 'Preparation') return 'warning'
  if (status === 'Rejected' || status === 'Cancelled') return 'danger'
  if (status === 'Approved' || status === 'In Progress') return 'navy'
  return 'neutral'
}

function openDetail(evt: EventV2) {
  selectedEvent.value = evt
  showDetailModal.value = true
}

function resetDrilldown() {
  drillArea.value = ''
  drillBranch.value = ''
  statusFilter.value = ''
}
</script>

<template>
  <div class="space-y-5">
    <!-- 1. HEADER HALAMAN & FILTER PERIODE -->
    <CorpPageHeader
      eyebrow="Event Marketing Nasional · BRD v1.3 (Data Pratinjau)"
      title="Executive Dashboard"
      description="Ringkasan aktivitas event, penyerapan anggaran, capaian KPI per Tier, dan perbandingan performa Indonesia Barat vs Indonesia Timur."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Executive Dashboard' }
      ]"
    >
      <template #actions>
        <Select
          v-model="selectedPeriod"
          :options="periodSelectOptions"
          optionLabel="label"
          optionValue="value"
          size="small"
          class="w-full sm:w-60 text-slate-800 dark:text-slate-100"
        />
        <Button
          label="Sistem Live (H+90)"
          icon="pi pi-external-link"
          iconPos="right"
          severity="secondary"
          outlined
          size="small"
          @click="router.push('/events/dashboard')"
        />
        <Button
          v-if="canCreate"
          label="Ajukan Event"
          icon="pi pi-plus"
          size="small"
          @click="showCreateModal = true"
        />
      </template>
    </CorpPageHeader>

    <!-- 2. EMPAT KPI CARDS UTAMA -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <CorpKpiCard
        label="Total Event"
        :value="kpiStats.totalEvents"
        unit="event"
        :context="`${periodLabel} · Target tahunan 236 event`"
        accent="navy"
      />
      <CorpKpiCard
        label="Event Terlaksana"
        :value="kpiStats.executedEvents"
        unit="event"
        :context="`${kpiStats.executedPct}% dari total agenda (Completed, Evaluation, Closed)`"
        accent="success"
      />
      <CorpKpiCard
        label="Anggaran Disetujui"
        :value="formatRupiahCompact(kpiStats.totalApproved)"
        :context="`${kpiStats.approvedEventsCount} event disetujui · Diajukan ${formatRupiahCompact(kpiStats.totalProposed)}`"
        accent="default"
      />
      <CorpKpiCard
        label="Realisasi Anggaran"
        :value="formatRupiahCompact(kpiStats.totalActual)"
        :context="`Budget utilization ${kpiStats.utilization}% terhadap anggaran disetujui`"
        :accent="kpiStats.utilization > 100 ? 'danger' : 'orange'"
      />
    </div>

    <!-- 3. PERBANDINGAN INDONESIA BARAT VS INDONESIA TIMUR -->
    <Card>
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Perbandingan Indonesia Barat vs Indonesia Timur</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Klik baris area untuk melakukan drill-down cabang pada tabel di bawah.</div>
          </div>
          <Tag :value="periodLabel" severity="secondary" class="!text-[11px]" />
        </div>
      </template>
      <template #content>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div class="lg:col-span-7">
            <AreaComparisonChart :barat-data="baratChartMetrics" :timur-data="timurChartMetrics" />
          </div>

          <div class="lg:col-span-5 space-y-3">
            <div
              v-for="row in areaSummaryRows"
              :key="row.area"
              @click="drillArea = drillArea === row.area ? '' : row.area; drillBranch = ''"
              class="p-3.5 rounded-md border transition-colors cursor-pointer"
              :class="drillArea === row.area
                ? 'border-[#C8102E] bg-slate-50 dark:bg-slate-800'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'"
            >
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div class="text-xs font-semibold text-slate-900 dark:text-white">{{ row.staff }}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ row.branchesCount }} cabang · Target 2027: {{ row.totalEvent }} event</div>
                </div>
                <Tag :value="`${row.executed}/${row.scheduled} event`" severity="secondary" class="!text-[11px] tabular-nums" />
              </div>
              <div class="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                <div>
                  <span class="text-slate-500 block dark:text-slate-400">Peserta</span>
                  <span class="font-medium text-slate-900 dark:text-white tabular-nums">{{ row.participants }}</span>
                  <span class="text-slate-400"> / {{ row.peserta.toLocaleString('id-ID') }}</span>
                </div>
                <div>
                  <span class="text-slate-500 block dark:text-slate-400">Leads</span>
                  <span class="font-medium text-slate-900 dark:text-white tabular-nums">{{ row.leads }}</span>
                  <span class="text-slate-400"> / {{ row.leads.toLocaleString('id-ID') }}</span>
                </div>
                <div>
                  <span class="text-slate-500 block dark:text-slate-400">Omzet 30h</span>
                  <span class="font-medium text-slate-900 dark:text-white tabular-nums">{{ formatRupiahCompact(row.revenue30d) }}</span>
                  <span class="text-slate-400"> ({{ row.ratio }})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- 4. MONITORING STATUS EVENT & 5. CAPAIAN KPI TIER A/B/C -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <Card class="lg:col-span-5 h-full">
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Monitoring Status Event</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Klik status untuk menyaring daftar event.</div>
            </div>
            <Button v-if="statusFilter" label="Reset" size="small" text @click="statusFilter = ''" />
          </div>
        </template>
        <template #content>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              v-for="item in statusCounts"
              :key="item.status"
              @click="statusFilter = statusFilter === item.status ? '' : item.status"
              class="p-3 rounded-md border text-left transition-colors cursor-pointer"
              :class="statusFilter === item.status
                ? 'border-[#C8102E] bg-slate-50 dark:bg-slate-800'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'"
            >
              <CorpStatusBadge :label="item.status" :variant="item.variant" />
              <div class="text-xl font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">{{ item.count }}</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">event</div>
            </button>
          </div>
        </template>
      </Card>

      <Card class="lg:col-span-7 h-full">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Capaian KPI vs Target Tier (Lampiran B)</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Rata-rata realisasi event terlaksana dibandingkan standar per Tier.
          </div>
        </template>
        <template #content>
          <DataTable :value="tierPerformance" size="small" stripedRows class="text-xs">
            <Column field="label" header="Tier">
              <template #body="{ data }">
                <span class="font-medium text-slate-900 dark:text-white">{{ data.label }}</span>
              </template>
            </Column>
            <Column field="executedCount" header="Selesai" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums" />
            <Column header="Peserta / Target" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
              <template #body="{ data }">
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ data.avgParticipants }}</span>
                <span class="text-slate-400"> / {{ data.targetParticipants }}</span>
              </template>
            </Column>
            <Column header="Leads / Target" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
              <template #body="{ data }">
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ data.avgLeads }}</span>
                <span class="text-slate-400"> / {{ data.targetLeads }}</span>
              </template>
            </Column>
            <Column header="SP 30h / Target" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
              <template #body="{ data }">
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ data.avgOrders30 }}</span>
                <span class="text-slate-400"> / {{ data.targetOrders30 }}</span>
              </template>
            </Column>
            <Column header="Status">
              <template #body="{ data }">
                <CorpStatusBadge :label="data.badgeLabel" :variant="data.badgeVariant" />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>

    <!-- 6. RINGKASAN ANGGARAN & 7. RINGKASAN HASIL EVENT -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <Card class="lg:col-span-5 h-full">
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Ringkasan Anggaran</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Perbandingan diajukan, disetujui, dan realisasi.</div>
            </div>
            <Button label="Detail Anggaran" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/events-v2/budget')" />
          </div>
        </template>
        <template #content>
          <div class="space-y-4">
            <div class="space-y-2.5 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-500 dark:text-slate-400">Anggaran Diajukan</span>
                <span class="font-medium tabular-nums">{{ formatRupiahId(kpiStats.totalProposed) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500 dark:text-slate-400">Anggaran Disetujui</span>
                <span class="font-medium text-slate-800 dark:text-slate-200 tabular-nums">{{ formatRupiahId(kpiStats.totalApproved) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500 dark:text-slate-400">Realisasi Anggaran</span>
                <span class="font-semibold tabular-nums">{{ formatRupiahId(kpiStats.totalActual) }}</span>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs mb-1.5">
                <span class="font-medium text-slate-500 dark:text-slate-400">Budget Utilization</span>
                <span class="font-semibold tabular-nums" :class="kpiStats.utilization > 100 ? 'text-red-600' : 'text-slate-900 dark:text-white'">
                  {{ kpiStats.utilization }}%
                </span>
              </div>
              <ProgressBar :value="Math.min(100, kpiStats.utilization)" :showValue="false" style="height: 8px" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="lg:col-span-7 h-full">
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Ringkasan Hasil Event &amp; Konversi</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">Akumulasi peserta, leads, transaksi 30 hari, sales contribution, dan QR Survey.</div>
            </div>
            <Tag :value="`Omzet:Biaya ${outcomeStats.omzetBiaya}`" severity="secondary" class="!text-[11px]" />
          </div>
        </template>
        <template #content>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Peserta Hadir</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ outcomeStats.participants }} orang</span>
              <span class="text-[11px] text-slate-400 block">Baru: {{ outcomeStats.newParticipants }}</span>
            </div>
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Total Leads</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ outcomeStats.leads }}</span>
              <span class="text-[11px] text-slate-400 block">Qualified: {{ outcomeStats.qualifiedLeads }} · Hot: {{ outcomeStats.hotLeads }}</span>
            </div>
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Transaksi (SP 30h)</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ outcomeStats.transactions }} SP</span>
              <span class="text-[11px] text-slate-400 block">Order Hari H: {{ outcomeStats.dayHOrders }}</span>
            </div>
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Conversion Rate</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ outcomeStats.conversionRate }}</span>
              <span class="text-[11px] text-slate-400 block">SP 30h / Total Leads</span>
            </div>
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Sales Contribution</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatRupiahCompact(outcomeStats.salesContribution) }}</span>
              <span class="text-[11px] text-slate-400 block">Omzet 30 hari pasca-event</span>
            </div>
            <div class="p-3 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">Responden QR Survey</span>
              <span class="font-medium text-base font-semibold tabular-nums text-slate-900 dark:text-white">{{ outcomeStats.surveyResponses }}</span>
              <span class="text-[11px] text-slate-400 block">Terkumpul dari tautan QR</span>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- 8. TABEL EVENT MEMBUTUHKAN PERHATIAN -->
    <Card v-if="attentionList.length > 0">
      <template #title>
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <i class="pi pi-exclamation-triangle text-amber-600 text-sm" />
            <span class="text-sm font-semibold text-slate-900 dark:text-white">Event Membutuhkan Perhatian ({{ attentionList.length }})</span>
          </div>
          <span class="text-xs font-normal text-slate-500 dark:text-slate-400">Menunggu review, bentrok jadwal area, checklist terlambat, atau overbudget</span>
        </div>
      </template>
      <template #content>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="evt in attentionList"
            :key="evt.id"
            @click="openDetail(evt)"
            class="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded cursor-pointer text-xs"
          >
            <div>
              <span class="font-mono font-medium text-slate-700 dark:text-slate-300 mr-2">{{ evt.code }}</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ evt.name }}</span>
              <span class="text-slate-500 ml-2 dark:text-slate-400">({{ evt.branchName }} · {{ evt.date }})</span>
            </div>
            <div class="flex items-center gap-2 shrink-0 flex-wrap">
              <CorpStatusBadge v-if="store.hasAreaScheduleConflict(evt)" label="Bentrok Jadwal Area" variant="warning" />
              <CorpStatusBadge v-if="sumBudgetApproved(evt.budgets) > 0 && sumBudgetActual(evt.budgets) > sumBudgetApproved(evt.budgets)" label="Overbudget" variant="danger" />
              <CorpStatusBadge v-if="evt.checklist.some(c => c.status === 'Delayed')" label="Checklist Delayed" variant="warning" />
              <CorpStatusBadge :label="evt.status" :variant="statusBadgeVariant(evt.status)" />
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- 9. DRILL-DOWN MONITORING -->
    <Card>
      <template #title>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-1.5 text-xs flex-wrap">
            <Button
              :label="`Nasional (${BRANCHES_V2.length} Cabang)`"
              size="small"
              text
              :severity="!drillArea ? 'primary' : 'secondary'"
              class="!px-1.5 !py-0.5"
              @click="resetDrilldown"
            />
            <template v-if="drillArea">
              <i class="pi pi-chevron-right text-[10px] text-slate-400" />
              <Button
                :label="drillArea"
                size="small"
                text
                :severity="!drillBranch ? 'primary' : 'secondary'"
                class="!px-1.5 !py-0.5"
                @click="drillBranch = ''"
              />
            </template>
            <template v-if="drillBranch">
              <i class="pi pi-chevron-right text-[10px] text-slate-400" />
              <Tag :value="drillBranch" severity="danger" class="!text-[11px]" />
            </template>
          </div>

          <IconField class="w-full sm:w-64">
            <InputIcon class="pi pi-search" />
            <InputText v-model="tableSearch" placeholder="Cari kode, event, atau cabang..." size="small" class="w-full" />
          </IconField>
        </div>
      </template>

      <template #content>
        <CorpEmptyState
          v-if="tableEvents.length === 0"
          title="Tidak ada event pada filter terpilih"
          description="Sesuaikan filter periode, status, atau drill-down area/cabang untuk menampilkan data."
        >
          <template #action>
            <Button label="Reset Filter" severity="secondary" outlined size="small" @click="resetDrilldown(); tableSearch = ''" />
          </template>
        </CorpEmptyState>

        <DataTable
          v-else
          :value="tableEvents"
          size="small"
          stripedRows
          selectionMode="single"
          class="text-xs cursor-pointer"
          @row-click="(e) => openDetail(e.data)"
        >
          <Column header="Kode & Nama Event">
            <template #body="{ data }">
              <span class="font-mono text-[11px] text-slate-400 block">{{ data.code }}</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ data.name }}</span>
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">{{ data.eventType }}</span>
            </template>
          </Column>
          <Column header="Area & Cabang">
            <template #body="{ data }">
              <button
                @click.stop="drillArea = data.area; drillBranch = data.branchName"
                class="font-medium text-slate-800 dark:text-slate-200 hover:text-[#C8102E] cursor-pointer text-left"
              >
                {{ data.branchName }}
              </button>
              <span class="text-[11px] text-slate-500 block dark:text-slate-400">{{ data.staffSlot }} · Tier {{ data.branchTier }}</span>
            </template>
          </Column>
          <Column header="Tanggal & Format">
            <template #body="{ data }">
              <span class="font-medium block tabular-nums">{{ data.date }}</span>
              <span class="text-[11px] text-slate-500 dark:text-slate-400">{{ data.format }} (KPI Tier {{ data.effectiveKpiTier }})</span>
            </template>
          </Column>
          <Column header="Disetujui / Realisasi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
            <template #body="{ data }">
              <span class="font-medium block">{{ formatRupiahCompact(sumBudgetApproved(data.budgets) || sumBudgetProposed(data.budgets)) }}</span>
              <span class="text-[11px] text-slate-500 dark:text-slate-400">Real: {{ formatRupiahCompact(sumBudgetActual(data.budgets)) }}</span>
            </template>
          </Column>
          <Column header="Peserta / Leads" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
            <template #body="{ data }">
              <span class="font-medium block">{{ data.execution.actualParticipants }} / {{ data.targetParticipants }}</span>
              <span class="text-[11px] text-slate-500 dark:text-slate-400">Leads: {{ data.execution.totalLeads }} / {{ data.targetLeads }}</span>
            </template>
          </Column>
          <Column header="Capaian & QR">
            <template #body="{ data }">
              <span class="font-medium block">{{ computeKpiAchievementStatus(data).statusLabel }}</span>
              <span class="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <i class="pi pi-qrcode text-[10px]" /> {{ data.survey.responses.length }} respon
              </span>
            </template>
          </Column>
          <Column header="Status">
            <template #body="{ data }">
              <CorpStatusBadge :label="data.status" :variant="statusBadgeVariant(data.status)" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <EventV2DetailModal :is-open="showDetailModal" :event="selectedEvent" @close="showDetailModal = false" />
    <EventV2CreateModal
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="(id) => { const found = store.allEvents.value.find(e => e.id === id); if (found) openDetail(found) }"
    />
  </div>
</template>

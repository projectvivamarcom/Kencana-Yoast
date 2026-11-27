<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ChevronRight,
  Plus,
  Search,
  AlertTriangle,
  QrCode,
  ArrowUpRight,
} from 'lucide-vue-next'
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
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <!-- 1. HEADER HALAMAN & FILTER PERIODE -->
    <CorpPageHeader
      eyebrow="Event Marketing Nasional · BRD v1.3 (Data Pratinjau)"
      title="Executive Dashboard"
      description="Ringkasan aktivitas event, penyerapan anggaran, capaian KPI per Tier, dan perbandingan performa Indonesia Barat vs Indonesia Timur."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Executive Dashboard' },
      ]"
    >
      <template #actions>
        <select v-model="selectedPeriod" class="corp-select" aria-label="Filter Periode">
          <option value="all_2027">Tahun 2027 (Semua Periode)</option>
          <option value="q1_2027">Kuartal 1 · Jan–Mar 2027</option>
          <option value="q2_2027">Kuartal 2 · Apr–Jun 2027</option>
          <option value="q3_2027">Kuartal 3 · Jul–Sep 2027</option>
          <option value="q4_2027">Kuartal 4 · Okt–Des 2027</option>
        </select>

        <button
          @click="router.push('/events/dashboard')"
          class="corp-btn-secondary"
        >
          Sistem Live (H+90)
          <ArrowUpRight class="w-3.5 h-3.5" />
        </button>

        <button
          v-if="canCreate"
          @click="showCreateModal = true"
          class="corp-btn-primary"
        >
          <Plus class="w-3.5 h-3.5" />
          Ajukan Event
        </button>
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
    <div class="corp-surface">
      <div class="corp-panel-header">
        <div>
          <h2 class="text-sm font-bold text-[#263445] dark:text-white">Perbandingan Indonesia Barat vs Indonesia Timur</h2>
          <p class="text-[11px] text-[#64748B] mt-0.5">Klik baris area untuk melakukan drill-down cabang pada tabel di bawah.</p>
        </div>
        <span class="text-[11px] font-medium text-[#64748B]">{{ periodLabel }}</span>
      </div>

      <div class="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-7">
          <AreaComparisonChart :barat-data="baratChartMetrics" :timur-data="timurChartMetrics" />
        </div>

        <div class="lg:col-span-5 space-y-3">
          <div
            v-for="row in areaSummaryRows"
            :key="row.area"
            @click="drillArea = drillArea === row.area ? '' : row.area; drillBranch = ''"
            class="p-3.5 rounded-md border transition-colors cursor-pointer"
            :class="
              drillArea === row.area
                ? 'border-[#203B5B] bg-[#F3F5F7] dark:bg-slate-800'
                : 'border-[#E0E5EB] dark:border-slate-800 hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/40'
            "
          >
            <div class="flex items-center justify-between gap-2">
              <div>
                <p class="text-xs font-bold text-[#263445] dark:text-white">{{ row.staff }}</p>
                <p class="text-[11px] text-[#64748B]">{{ row.branchesCount }} cabang · Target 2027: {{ row.totalEvent }} event</p>
              </div>
              <span class="text-xs font-semibold text-[#203B5B] dark:text-slate-200 tabular-nums">
                {{ row.executed }}/{{ row.scheduled }} event
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-[#E0E5EB] dark:border-slate-800 text-[11px]">
              <div>
                <span class="text-[#64748B] block">Peserta</span>
                <strong class="text-[#263445] dark:text-white tabular-nums">{{ row.participants }}</strong>
                <span class="text-[#64748B]"> / {{ row.peserta.toLocaleString('id-ID') }}</span>
              </div>
              <div>
                <span class="text-[#64748B] block">Leads</span>
                <strong class="text-[#263445] dark:text-white tabular-nums">{{ row.leads }}</strong>
                <span class="text-[#64748B]"> / {{ row.leads.toLocaleString('id-ID') }}</span>
              </div>
              <div>
                <span class="text-[#64748B] block">Omzet 30h</span>
                <strong class="text-[#263445] dark:text-white tabular-nums">{{ formatRupiahCompact(row.revenue30d) }}</strong>
                <span class="text-[#64748B]"> ({{ row.ratio }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 4. MONITORING STATUS EVENT & 5. CAPAIAN KPI TIER A/B/C -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Status Monitoring -->
      <div class="lg:col-span-5 corp-surface">
        <div class="corp-panel-header">
          <div>
            <h2 class="text-sm font-bold text-[#263445] dark:text-white">Monitoring Status Event</h2>
            <p class="text-[11px] text-[#64748B] mt-0.5">Klik status untuk menyaring daftar event.</p>
          </div>
          <button
            v-if="statusFilter"
            @click="statusFilter = ''"
            class="text-[11px] font-semibold text-[#E05A1E] hover:underline cursor-pointer"
          >
            Reset
          </button>
        </div>
        <div class="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <button
            v-for="item in statusCounts"
            :key="item.status"
            @click="statusFilter = statusFilter === item.status ? '' : item.status"
            class="p-3 rounded-md border text-left transition-colors cursor-pointer"
            :class="
              statusFilter === item.status
                ? 'border-[#203B5B] bg-[#F3F5F7] dark:bg-slate-800'
                : 'border-[#E0E5EB] dark:border-slate-800 hover:bg-[#F3F5F7]/60'
            "
          >
            <CorpStatusBadge :label="item.status" :variant="item.variant" />
            <p class="text-xl font-bold text-[#263445] dark:text-white mt-2 tabular-nums">{{ item.count }}</p>
            <p class="text-[11px] text-[#64748B]">event</p>
          </button>
        </div>
      </div>

      <!-- Capaian KPI Tier A / B / C -->
      <div class="lg:col-span-7 corp-surface overflow-hidden">
        <div class="corp-panel-header">
          <div>
            <h2 class="text-sm font-bold text-[#263445] dark:text-white">Capaian KPI vs Target Tier (Lampiran B)</h2>
            <p class="text-[11px] text-[#64748B] mt-0.5">Rata-rata realisasi event terlaksana dibandingkan standar per Tier.</p>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-left">
            <thead class="corp-table-head">
              <tr>
                <th class="px-4 py-2.5">Tier</th>
                <th class="px-4 py-2.5 text-right">Event Selesai</th>
                <th class="px-4 py-2.5 text-right">Rata-rata Peserta / Target</th>
                <th class="px-4 py-2.5 text-right">Rata-rata Leads / Target</th>
                <th class="px-4 py-2.5 text-right">SP 30h / Target</th>
                <th class="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
              <tr v-for="t in tierPerformance" :key="t.tier" class="hover:bg-[#F3F5F7]/50 dark:hover:bg-slate-800/40">
                <td class="px-4 py-3 font-semibold text-[#263445] dark:text-white">{{ t.label }}</td>
                <td class="px-4 py-3 text-right tabular-nums">{{ t.executedCount }}</td>
                <td class="px-4 py-3 text-right tabular-nums">
                  <strong>{{ t.avgParticipants }}</strong>
                  <span class="text-[#64748B]"> / {{ t.targetParticipants }}</span>
                </td>
                <td class="px-4 py-3 text-right tabular-nums">
                  <strong>{{ t.avgLeads }}</strong>
                  <span class="text-[#64748B]"> / {{ t.targetLeads }}</span>
                </td>
                <td class="px-4 py-3 text-right tabular-nums">
                  <strong>{{ t.avgOrders30 }}</strong>
                  <span class="text-[#64748B]"> / {{ t.targetOrders30 }}</span>
                </td>
                <td class="px-4 py-3">
                  <CorpStatusBadge :label="t.badgeLabel" :variant="t.badgeVariant" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 6. RINGKASAN ANGGARAN & 7. RINGKASAN HASIL EVENT -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Ringkasan Anggaran -->
      <div class="lg:col-span-5 corp-surface p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-[#E0E5EB] dark:border-slate-800 pb-3">
          <div>
            <h2 class="text-sm font-bold text-[#263445] dark:text-white">Ringkasan Anggaran</h2>
            <p class="text-[11px] text-[#64748B]">Perbandingan diajukan, disetujui, dan realisasi.</p>
          </div>
          <router-link to="/events-v2/budget" class="text-[11px] font-semibold text-[#203B5B] hover:text-[#E05A1E]">
            Detail Anggaran →
          </router-link>
        </div>

        <div class="space-y-2.5 text-xs">
          <div class="flex justify-between">
            <span class="text-[#64748B]">Anggaran Diajukan</span>
            <span class="font-semibold tabular-nums">{{ formatRupiahId(kpiStats.totalProposed) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-[#64748B]">Anggaran Disetujui</span>
            <span class="font-semibold text-[#203B5B] dark:text-slate-200 tabular-nums">{{ formatRupiahId(kpiStats.totalApproved) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-[#64748B]">Realisasi Anggaran</span>
            <span class="font-bold tabular-nums">{{ formatRupiahId(kpiStats.totalActual) }}</span>
          </div>
        </div>

        <div class="pt-2">
          <div class="flex justify-between text-[11px] mb-1.5">
            <span class="font-semibold text-[#64748B]">Budget Utilization</span>
            <span class="font-bold tabular-nums" :class="kpiStats.utilization > 100 ? 'text-red-600' : 'text-[#203B5B] dark:text-white'">
              {{ kpiStats.utilization }}%
            </span>
          </div>
          <div class="h-2 w-full bg-[#F3F5F7] dark:bg-slate-800 rounded overflow-hidden border border-[#E0E5EB] dark:border-slate-700">
            <div
              class="h-full transition-all"
              :class="kpiStats.utilization > 100 ? 'bg-red-600' : 'bg-[#203B5B]'"
              :style="{ width: `${Math.min(100, kpiStats.utilization)}%` }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Ringkasan Hasil Event -->
      <div class="lg:col-span-7 corp-surface p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-[#E0E5EB] dark:border-slate-800 pb-3">
          <div>
            <h2 class="text-sm font-bold text-[#263445] dark:text-white">Ringkasan Hasil Event &amp; Konversi</h2>
            <p class="text-[11px] text-[#64748B]">Akumulasi peserta, leads, transaksi 30 hari, sales contribution, dan QR Survey.</p>
          </div>
          <span class="text-[11px] font-semibold text-[#64748B]">Rasio Omzet:Biaya {{ outcomeStats.omzetBiaya }}</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Peserta Hadir</span>
            <strong class="text-base font-bold tabular-nums">{{ outcomeStats.participants }} orang</strong>
            <span class="text-[11px] text-[#64748B] block">Baru: {{ outcomeStats.newParticipants }}</span>
          </div>
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Total Leads</span>
            <strong class="text-base font-bold tabular-nums">{{ outcomeStats.leads }}</strong>
            <span class="text-[11px] text-[#64748B] block">Qualified: {{ outcomeStats.qualifiedLeads }} · Hot: {{ outcomeStats.hotLeads }}</span>
          </div>
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Transaksi (SP 30h)</span>
            <strong class="text-base font-bold tabular-nums">{{ outcomeStats.transactions }} SP</strong>
            <span class="text-[11px] text-[#64748B] block">Order Hari H: {{ outcomeStats.dayHOrders }}</span>
          </div>
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Conversion Rate</span>
            <strong class="text-base font-bold tabular-nums">{{ outcomeStats.conversionRate }}</strong>
            <span class="text-[11px] text-[#64748B] block">SP 30h / Total Leads</span>
          </div>
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Sales Contribution</span>
            <strong class="text-base font-bold tabular-nums text-[#203B5B] dark:text-white">{{ formatRupiahCompact(outcomeStats.salesContribution) }}</strong>
            <span class="text-[11px] text-[#64748B] block">Omzet 30 hari pasca-event</span>
          </div>
          <div class="p-3 rounded-md bg-[#F3F5F7] dark:bg-slate-800/60 border border-[#E0E5EB] dark:border-slate-800">
            <span class="text-[11px] text-[#64748B] block">Responden QR Survey</span>
            <strong class="text-base font-bold tabular-nums">{{ outcomeStats.surveyResponses }}</strong>
            <span class="text-[11px] text-[#64748B] block">Terkumpul dari tautan QR</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 8. TABEL EVENT MEMBUTUHKAN PERHATIAN & 9. DRILL-DOWN MONITORING -->
    <div v-if="attentionList.length > 0" class="corp-surface">
      <div class="corp-panel-header">
        <div class="flex items-center gap-2">
          <AlertTriangle class="w-4 h-4 text-[#E05A1E]" />
          <h2 class="text-sm font-bold text-[#263445] dark:text-white">Event Membutuhkan Perhatian ({{ attentionList.length }})</h2>
        </div>
        <span class="text-[11px] text-[#64748B]">Menunggu review, bentrok jadwal area, checklist terlambat, atau overbudget</span>
      </div>
      <div class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
        <div
          v-for="evt in attentionList"
          :key="evt.id"
          @click="openDetail(evt)"
          class="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/40 cursor-pointer text-xs"
        >
          <div>
            <span class="font-mono font-semibold text-[#203B5B] dark:text-slate-300 mr-2">{{ evt.code }}</span>
            <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
            <span class="text-[#64748B] ml-2">({{ evt.branchName }} · {{ evt.date }})</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <CorpStatusBadge v-if="store.hasAreaScheduleConflict(evt)" label="Bentrok Jadwal Area" variant="warning" />
            <CorpStatusBadge v-if="sumBudgetApproved(evt.budgets) > 0 && sumBudgetActual(evt.budgets) > sumBudgetApproved(evt.budgets)" label="Overbudget" variant="danger" />
            <CorpStatusBadge v-if="evt.checklist.some(c => c.status === 'Delayed')" label="Checklist Delayed" variant="warning" />
            <CorpStatusBadge :label="evt.status" :variant="statusBadgeVariant(evt.status)" />
          </div>
        </div>
      </div>
    </div>

    <!-- DRILL-DOWN: Nasional > Area > Cabang > Detail Event -->
    <div class="corp-surface overflow-hidden">
      <div class="corp-panel-header flex-wrap">
        <div class="flex items-center gap-1.5 text-xs">
          <button @click="resetDrilldown" class="font-semibold hover:text-[#E05A1E] cursor-pointer" :class="!drillArea ? 'text-[#203B5B] dark:text-white' : 'text-[#64748B]'">
            Nasional ({{ BRANCHES_V2.length }} Cabang)
          </button>
          <template v-if="drillArea">
            <ChevronRight class="w-3.5 h-3.5 text-[#64748B]" />
            <button @click="drillBranch = ''" class="font-semibold hover:text-[#E05A1E] cursor-pointer" :class="!drillBranch ? 'text-[#203B5B] dark:text-white' : 'text-[#64748B]'">
              {{ drillArea }}
            </button>
          </template>
          <template v-if="drillBranch">
            <ChevronRight class="w-3.5 h-3.5 text-[#64748B]" />
            <span class="font-bold text-[#E05A1E]">{{ drillBranch }}</span>
          </template>
        </div>

        <div class="relative w-full sm:w-64">
          <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
          <input v-model="tableSearch" type="text" placeholder="Cari kode, event, atau cabang..." class="corp-input pl-8" />
        </div>
      </div>

      <CorpEmptyState
        v-if="tableEvents.length === 0"
        title="Tidak ada event pada filter terpilih"
        description="Sesuaikan filter periode, status, atau drill-down area/cabang untuk menampilkan data."
      >
        <template #action>
          <button @click="resetDrilldown(); tableSearch = ''" class="corp-btn-secondary">Reset Filter</button>
        </template>
      </CorpEmptyState>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-3">Kode &amp; Nama Event</th>
              <th class="px-4 py-3">Area &amp; Cabang</th>
              <th class="px-4 py-3">Tanggal &amp; Format</th>
              <th class="px-4 py-3 text-right">Disetujui / Realisasi</th>
              <th class="px-4 py-3 text-right">Peserta / Leads</th>
              <th class="px-4 py-3">Capaian &amp; QR</th>
              <th class="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr
              v-for="evt in tableEvents"
              :key="evt.id"
              @click="openDetail(evt)"
              class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
            >
              <td class="px-4 py-3">
                <span class="font-mono text-[11px] text-[#64748B] block">{{ evt.code }}</span>
                <span class="font-semibold text-[#263445] dark:text-white">{{ evt.name }}</span>
                <span class="text-[11px] text-[#64748B] block">{{ evt.eventType }}</span>
              </td>
              <td class="px-4 py-3">
                <button
                  @click.stop="drillArea = evt.area; drillBranch = evt.branchName"
                  class="font-semibold text-[#203B5B] dark:text-slate-200 hover:text-[#E05A1E] cursor-pointer"
                >
                  {{ evt.branchName }}
                </button>
                <span class="text-[11px] text-[#64748B] block">{{ evt.staffSlot }} · Tier {{ evt.branchTier }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block tabular-nums">{{ evt.date }}</span>
                <span class="text-[11px] text-[#64748B]">{{ evt.format }} (KPI Tier {{ evt.effectiveKpiTier }})</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <span class="font-medium block">{{ formatRupiahCompact(sumBudgetApproved(evt.budgets) || sumBudgetProposed(evt.budgets)) }}</span>
                <span class="text-[11px] text-[#64748B]">Real: {{ formatRupiahCompact(sumBudgetActual(evt.budgets)) }}</span>
              </td>
              <td class="px-4 py-3 text-right tabular-nums">
                <span class="font-medium block">{{ evt.execution.actualParticipants }} / {{ evt.targetParticipants }}</span>
                <span class="text-[11px] text-[#64748B]">Leads: {{ evt.execution.totalLeads }} / {{ evt.targetLeads }}</span>
              </td>
              <td class="px-4 py-3">
                <span class="font-medium block">{{ computeKpiAchievementStatus(evt).statusLabel }}</span>
                <span class="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                  <QrCode class="w-3 h-3" /> {{ evt.survey.responses.length }} respon
                </span>
              </td>
              <td class="px-4 py-3">
                <CorpStatusBadge :label="evt.status" :variant="statusBadgeVariant(evt.status)" />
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

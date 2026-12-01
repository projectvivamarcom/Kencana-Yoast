<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import Skeleton from 'primevue/skeleton'
import { nmccService, type NmccDashboardData } from '../../services/nmccService'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const dashboardData = ref<NmccDashboardData | null>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])
const provinces = ref<string[]>([])

// Minimum P0 Filters (BRD v1.3 Bagian 4.8)
const selectedYear = ref<number>(new Date().getFullYear())
const selectedMonth = ref<number | null>(null)
const selectedMediaType = ref<string>('all')
const selectedProvince = ref<string>('all')
const selectedBranchId = ref<number | null>(null)
const selectedVendorId = ref<number | null>(null)
const selectedCampaignId = ref<number | null>(null)

const yearOptions = [
  { label: 'Tahun 2024', value: 2024 },
  { label: 'Tahun 2025', value: 2025 },
  { label: 'Tahun 2026', value: 2026 },
  { label: 'Tahun 2027', value: 2027 }
]

const monthOptions = [
  { label: 'Semua Bulan (YTD)', value: null },
  { label: 'Januari', value: 1 },
  { label: 'Februari', value: 2 },
  { label: 'Maret', value: 3 },
  { label: 'April', value: 4 },
  { label: 'Mei', value: 5 },
  { label: 'Juni', value: 6 },
  { label: 'Juli', value: 7 },
  { label: 'Agustus', value: 8 },
  { label: 'September', value: 9 },
  { label: 'Oktober', value: 10 },
  { label: 'November', value: 11 },
  { label: 'Desember', value: 12 }
]

const mediaTypeOptions = [
  { label: 'Semua Jenis Media', value: 'all' },
  { label: 'OOH - Billboard', value: 'ooh_billboard' },
  { label: 'OOH - Shop Sign', value: 'ooh_shop_sign' },
  { label: 'OOH - PNT', value: 'ooh_pnt' },
  { label: 'TV Broadcast', value: 'tv' },
  { label: 'Radio Siaran', value: 'radio' },
  { label: 'Portal Online (Berbayar)', value: 'portal' }
]

const provinceOptions = computed(() => [
  { label: 'Semua Provinsi', value: 'all' },
  ...provinces.value.map((p) => ({ label: p, value: p }))
])

const branchOptions = computed(() => [
  { label: 'Semua Cabang (Nasional)', value: null },
  ...branches.value.map((b) => ({ label: `${b.name} (${b.code})`, value: b.id }))
])

const vendorOptions = computed(() => [
  { label: 'Semua Vendor', value: null },
  ...vendors.value.map((v) => ({ label: `${v.name} (${v.code})`, value: v.id }))
])

const campaignOptions = computed(() => [
  { label: 'Semua Campaign', value: null },
  ...campaigns.value.map((c) => ({ label: `${c.name} (${c.code})`, value: c.id }))
])

const showAuditModal = ref(false)
const auditLogs = ref<any[]>([])
const loadingAudit = ref(false)

async function openAuditTrail() {
  showAuditModal.value = true
  loadingAudit.value = true
  try {
    const res = await nmccService.getAuditLogs({ per_page: 25 })
    auditLogs.value = res.data || []
  } catch (err) {
    console.error('Failed to load audit logs:', err)
  } finally {
    loadingAudit.value = false
  }
}

async function loadFilterOptions() {
  try {
    const [b, v, c, opts] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getVendors(),
      nmccService.getCampaigns(),
      nmccService.getMasterOptions()
    ])
    branches.value = Array.isArray(b) ? b : b.data || []
    vendors.value = Array.isArray(v) ? v : []
    campaigns.value = Array.isArray(c) ? c : []
    provinces.value = opts?.provinces || []
  } catch (err) {
    console.error('Failed to load filter options:', err)
  }
}

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await nmccService.getDashboard({
      year: selectedYear.value,
      month: selectedMonth.value ?? undefined,
      media_type: selectedMediaType.value,
      province: selectedProvince.value,
      branch_id: selectedBranchId.value ?? undefined,
      vendor_id: selectedVendorId.value ?? undefined,
      campaign_id: selectedCampaignId.value ?? undefined
    })
    dashboardData.value = data
  } catch (err) {
    console.error('Failed to load NMCC dashboard:', err)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  selectedMonth.value = null
  selectedMediaType.value = 'all'
  selectedProvince.value = 'all'
  selectedBranchId.value = null
  selectedVendorId.value = null
  selectedCampaignId.value = null
  fetchDashboard()
}

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (Math.abs(num) >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(2) + ' M'
  if (Math.abs(num) >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(1) + ' Jt'
  return formatRupiah(num)
}

const formatTon = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '0 ton'
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(val) + ' ton'
}

onMounted(async () => {
  await Promise.all([loadFilterOptions(), fetchDashboard()])
})
</script>

<template>
  <div class="space-y-5 pb-10">
    <!-- Top Page Header -->
    <PageHeader
      title="Executive Dashboard — National Media Control Center"
      subtitle="Monitoring media nasional (P0), kontrol budget, kualitas bukti, dan perbandingan Spend vs Sales Result"
    >
      <template #actions>
        <Tag
          v-if="authStore.isNmccManagement"
          value="Mode Management (Read-Only)"
          severity="warn"
          class="!text-[11px]"
        />
        <Tag
          v-else-if="authStore.isNmccSuperAdmin"
          value="Super Admin IT (Non-Operasional)"
          severity="info"
          class="!text-[11px]"
        />
        <Button
          label="Peta Persebaran"
          icon="pi pi-map-marker"
          size="small"
          @click="router.push('/nmcc/mapping')"
        />
        <Button
          label="Sales Result"
          icon="pi pi-chart-bar"
          severity="secondary"
          outlined
          size="small"
          @click="router.push('/nmcc/sales-results')"
        />
      </template>

      <template #right>
        <Button
          label="Audit Log"
          icon="pi pi-history"
          severity="secondary"
          outlined
          size="small"
          @click="openAuditTrail"
        />
        <Button
          label="Segarkan"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="loading"
          @click="fetchDashboard"
        />
      </template>
    </PageHeader>

    <!-- MINIMUM P0 FILTER BAR (BRD v1.3 Bagian 4.8: tahun, bulan, jenis media, provinsi, cabang, vendor, campaign) -->
    <Card>
      <template #content>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5 items-end">
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Tahun</label>
            <Select v-model="selectedYear" :options="yearOptions" optionLabel="label" optionValue="value" size="small" class="w-full" @change="fetchDashboard" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Bulan</label>
            <Select v-model="selectedMonth" :options="monthOptions" optionLabel="label" optionValue="value" size="small" class="w-full" @change="fetchDashboard" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Jenis Media</label>
            <Select v-model="selectedMediaType" :options="mediaTypeOptions" optionLabel="label" optionValue="value" size="small" class="w-full" @change="fetchDashboard" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Provinsi</label>
            <Select v-model="selectedProvince" :options="provinceOptions" optionLabel="label" optionValue="value" size="small" class="w-full" filter @change="fetchDashboard" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Cabang</label>
            <Select v-model="selectedBranchId" :options="branchOptions" optionLabel="label" optionValue="value" size="small" class="w-full" filter @change="fetchDashboard" />
          </div>
          <div>
            <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Vendor</label>
            <Select v-model="selectedVendorId" :options="vendorOptions" optionLabel="label" optionValue="value" size="small" class="w-full" filter @change="fetchDashboard" />
          </div>
          <div class="flex gap-1.5">
            <div class="flex-1 min-w-0">
              <label class="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Campaign</label>
              <Select v-model="selectedCampaignId" :options="campaignOptions" optionLabel="label" optionValue="value" size="small" class="w-full" filter @change="fetchDashboard" />
            </div>
            <Button icon="pi pi-filter-slash" severity="secondary" outlined size="small" title="Reset Filter" @click="resetFilters" />
          </div>
        </div>
      </template>
    </Card>

    <!-- LOADING STATE -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="7rem" />
    </div>

    <template v-else-if="dashboardData">
      <!-- OPERATIONAL ALERTS BAR (P0) -->
      <Card v-if="dashboardData.alerts && dashboardData.alerts.length > 0">
        <template #title>
          <div class="flex items-center gap-2">
            <i class="pi pi-exclamation-triangle text-amber-600 text-sm" />
            <span class="text-sm font-semibold text-slate-900 dark:text-white">Alerts Operasional, Kontrak, Izin Reklame &amp; Kepatuhan (P0)</span>
            <Tag :value="`${dashboardData.alerts.length} item`" severity="warn" class="!text-[10px]" />
          </div>
        </template>
        <template #content>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div
              v-for="(alert, idx) in dashboardData.alerts"
              :key="idx"
              @click="router.push(alert.link)"
              class="p-3 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 transition cursor-pointer flex items-start gap-2.5"
            >
              <span
                class="w-2 h-2 rounded-full shrink-0 mt-1"
                :class="alert.severity === 'danger' ? 'bg-[#C8102E]' : 'bg-amber-500'"
              ></span>
              <div class="flex-1 min-w-0">
                <div class="text-xs font-medium text-slate-900 dark:text-white truncate">{{ alert.title }}</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{{ alert.message }}</div>
              </div>
              <i class="pi pi-chevron-right text-[10px] text-slate-400 mt-1" />
            </div>
          </div>
        </template>
      </Card>

      <!-- 4 EXECUTIVE KEY PERFORMANCE INDICATORS (P0) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- 1. Active Media (P0) -->
        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Active Media (P0)</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.active_media.total }}
                    <span class="text-xs font-normal text-slate-400">Unit</span>
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-clone text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap dark:text-slate-400">
                <span>Billboard: <b class="text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.ooh_billboard ?? dashboardData.active_media.ooh }}</b></span>
                <span>&bull;</span>
                <span>Shop Sign: <b class="text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.ooh_shop_sign ?? 0 }}</b></span>
                <span>&bull;</span>
                <span>PNT: <b class="text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.pnt }}</b></span>
              </div>
            </div>
          </template>
        </Card>

        <!-- 2. Area Coverage (P0) -->
        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Area Coverage Cabang</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.coverage.coverage_rate }}%
                    <span class="text-xs font-normal text-slate-400">({{ dashboardData.coverage.covered_branches }}/{{ dashboardData.coverage.total_branches }})</span>
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-map-marker text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] flex items-center justify-between">
                <span class="text-amber-600 font-medium">No Coverage: {{ dashboardData.coverage.uncovered_branches }}</span>
                <span class="text-slate-500 font-medium">Not Mapped: {{ dashboardData.coverage.not_mapped_branches ?? 0 }}</span>
              </div>
            </div>
          </template>
        </Card>

        <!-- 3. Budget Overview Summary (P0) -->
        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Actual Media &amp; Utilization</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ formatRupiahShort(dashboardData.budget.actual) }}
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-wallet text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                <span>Approved: {{ formatRupiahShort(dashboardData.budget.approved) }}</span>
                <span>&bull;</span>
                <span class="font-medium text-slate-700 dark:text-slate-300">{{ dashboardData.budget.utilization }}% Util</span>
              </div>
            </div>
          </template>
        </Card>

        <!-- 4. Spend vs Sales Result Summary (P0 - Bagian 4.12) -->
        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Media-to-Sales Ratio (P0)</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.spend_vs_sales?.national?.media_to_sales_ratio_label ?? 'tidak dapat dihitung' }}
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-chart-line text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between dark:text-slate-400">
                <span>Cost/Ton: <b class="text-slate-800 dark:text-slate-200">{{ dashboardData.spend_vs_sales?.national?.cost_per_ton !== null && dashboardData.spend_vs_sales?.national?.cost_per_ton !== undefined ? formatRupiahShort(dashboardData.spend_vs_sales.national.cost_per_ton) : 'tidak dapat dihitung' }}</b></span>
                <span>{{ formatTon(dashboardData.spend_vs_sales?.national?.tonnage_ton) }}</span>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <!-- DATA QUALITY (Matriks Bukti Wajib 4.9 & Kesegaran Data) -->
      <Card v-if="dashboardData.data_quality">
        <template #content>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Kelengkapan Bukti Wajib (Matriks 4.9)</span>
              <div class="flex items-baseline gap-2 mt-1 mb-2">
                <span class="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ dashboardData.data_quality.evidence_completeness_pct }}%
                </span>
                <span class="text-xs text-slate-500 dark:text-slate-400">
                  ({{ dashboardData.data_quality.records_with_evidence }}/{{ dashboardData.data_quality.total_active_records }} record lengkap)
                </span>
              </div>
              <ProgressBar :value="dashboardData.data_quality.evidence_completeness_pct" :showValue="false" style="height: 6px" />
            </div>

            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Kesegaran Data Operasional</span>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-lg font-semibold tabular-nums" :class="dashboardData.data_quality.stale_records_count > 0 ? 'text-amber-600' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.data_quality.stale_records_count }} rekaman
                </span>
                <span class="text-xs text-slate-500 dark:text-slate-400">&gt; {{ dashboardData.data_quality.freshness_threshold_days }} hari tanpa update</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-2 dark:text-slate-400">
                Status:
                <Tag
                  :value="dashboardData.data_quality.stale_records_count > 0 ? 'Perlu Pembaruan' : 'Terjaga'"
                  :severity="dashboardData.data_quality.stale_records_count > 0 ? 'warn' : 'success'"
                  class="!text-[10px] ml-1"
                />
              </div>
            </div>

            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Commitment Rate (Peringatan Dini)</span>
              <div class="flex items-baseline gap-2 mt-1 mb-2">
                <span class="text-lg font-semibold tabular-nums" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#C8102E]' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.budget.commitment_rate }}%
                </span>
                <span class="text-xs" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#C8102E] font-medium' : 'text-slate-500'">
                  {{ dashboardData.budget.is_commitment_rate_warning ? `Melewati batas (${dashboardData.budget.commitment_threshold ?? 90}%)` : 'Batas Normal' }}
                </span>
              </div>
              <ProgressBar :value="Math.min(dashboardData.budget.commitment_rate, 100)" :showValue="false" style="height: 6px" />
            </div>
          </div>
        </template>
      </Card>

      <!-- SPEND VS SALES RESULT SECTION (P0 - BRD v1.3 Bagian 4.8 & 4.12) -->
      <Card v-if="dashboardData.spend_vs_sales">
        <template #title>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="text-sm font-semibold text-slate-900 dark:text-white">Spend vs Sales Result (P0 — Nasional &amp; Per Cabang)</span>
              <p class="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                Perbandingan actual media (Rp) terhadap tonase (ton) dan nilai penjualan (Rp)
              </p>
            </div>
            <Button label="Kelola &amp; Import Sales Result" icon="pi pi-upload" size="small" outlined @click="router.push('/nmcc/sales-results')" />
          </div>
        </template>
        <template #content>
          <div class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-[10px] font-semibold uppercase text-slate-400 block">Actual Media Nasional</span>
                <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.spend_vs_sales.national.actual_media_rp) }}</span>
              </div>
              <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-[10px] font-semibold uppercase text-slate-400 block">Total Tonase Penjualan</span>
                <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatTon(dashboardData.spend_vs_sales.national.tonnage_ton) }}</span>
              </div>
              <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-[10px] font-semibold uppercase text-slate-400 block">Total Nilai Penjualan</span>
                <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.spend_vs_sales.national.sales_amount_rp) }}</span>
              </div>
              <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-[10px] font-semibold uppercase text-slate-400 block">Cost per Ton</span>
                <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ dashboardData.spend_vs_sales.national.cost_per_ton !== null ? formatRupiah(dashboardData.spend_vs_sales.national.cost_per_ton) : 'tidak dapat dihitung' }}
                </span>
              </div>
              <div class="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-[10px] font-semibold uppercase text-slate-400 block">Media-to-Sales Ratio</span>
                <span class="text-base font-semibold text-[#C8102E] tabular-nums">
                  {{ dashboardData.spend_vs_sales.national.media_to_sales_ratio_label }}
                </span>
              </div>
            </div>

            <div class="text-[11px] text-slate-500 dark:text-slate-400 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 rounded-md px-3 py-2">
              <strong>Catatan Interpretasi (BRD 4.11 &amp; 4.12):</strong> {{ dashboardData.spend_vs_sales.disclaimer }}
              Media nasional tanpa alokasi cabang ({{ formatRupiah(dashboardData.spend_vs_sales.national_unallocated_group.actual_media_rp) }}) dikelompokkan sebagai "Nasional" dan tidak dibebankan ke cabang individual.
            </div>
          </div>
        </template>
      </Card>

      <!-- MAIN OPERATIONAL WORKSPACE (P0) -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 space-y-5">
          <!-- Active Media & PNT Overview (P0) -->
          <Card>
            <template #title>
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold text-slate-900 dark:text-white">Active Media &amp; PNT Overview (P0)</span>
                <Tag :value="`Tahun ${selectedYear}`" severity="secondary" class="!text-[11px]" />
              </div>
            </template>
            <template #content>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div @click="router.push('/nmcc/ooh')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">OOH &amp; Shop Sign</span>
                    <i class="pi pi-images text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.ooh }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">
                    Billboard: {{ dashboardData.active_media.ooh_billboard ?? 0 }} &bull; Shop Sign: {{ dashboardData.active_media.ooh_shop_sign ?? 0 }}
                  </div>
                </div>

                <div @click="router.push('/nmcc/pnt')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">PNT (Papan Nama Toko)</span>
                    <i class="pi pi-shop text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.pnt_overview.qc_passed }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">
                    Eligible: {{ dashboardData.pnt_overview.eligible ?? 0 }} &bull; Ditawari: {{ dashboardData.pnt_overview.offered ?? 0 }} &bull; Setuju: {{ dashboardData.pnt_overview.agreed ?? 0 }}
                  </div>
                </div>

                <div @click="router.push('/nmcc/tv')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Televisi</span>
                    <i class="pi pi-desktop text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.tv }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Kontrak TV aktif</div>
                </div>

                <div @click="router.push('/nmcc/radio')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Radio Siaran</span>
                    <i class="pi pi-volume-up text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.radio }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Stasiun radio aktif</div>
                </div>

                <div @click="router.push('/nmcc/portal')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Portal Online (Paid)</span>
                    <i class="pi pi-globe text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.portal }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Publikasi berbayar/berkontrak</div>
                </div>

                <div @click="router.push('/nmcc/documents')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Document Management</span>
                    <i class="pi pi-folder-open text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.data_quality?.evidence_completeness_pct ?? 100 }}%</div>
                  <div class="text-[11px] text-slate-400 mt-1">Kelengkapan Matriks Bukti Wajib</div>
                </div>
              </div>
            </template>
          </Card>

          <!-- Sebaran Media Regional Table -->
          <Card>
            <template #title>
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold text-slate-900 dark:text-white">Pemerataan Media Per Wilayah Operasional</span>
                <span class="text-xs font-normal text-slate-500 dark:text-slate-400">Agregasi OOH &amp; PNT</span>
              </div>
            </template>
            <template #content>
              <DataTable :value="dashboardData.regional_distribution" size="small" stripedRows class="text-xs">
                <Column field="region" header="Wilayah">
                  <template #body="{ data }">
                    <span class="font-medium text-slate-900 dark:text-white">{{ data.region }}</span>
                  </template>
                </Column>
                <Column header="Cabang" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
                  <template #body="{ data }">{{ data.branch_count ?? '-' }} Cabang</template>
                </Column>
                <Column field="ooh_count" header="Titik OOH" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums" />
                <Column field="pnt_count" header="Toko PNT" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums" />
                <Column field="total" header="Total Unit" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right tabular-nums">
                  <template #body="{ data }">
                    <span class="font-medium text-slate-900 dark:text-white">{{ data.total }}</span>
                  </template>
                </Column>
              </DataTable>
            </template>
          </Card>
        </div>

        <!-- Right Column: Budget Overview (P0) & P1 Phase Gate -->
        <div class="space-y-5">
          <Card>
            <template #title>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Budget Overview (P0 — BRD v1.3)</div>
            </template>
            <template #content>
              <div class="space-y-2.5 text-xs">
                <div class="flex justify-between items-center py-1">
                  <span class="text-slate-500 dark:text-slate-400">Approved Budget</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.budget.approved) }}</span>
                </div>
                <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                  <span class="text-slate-500 dark:text-slate-400">Committed (Kontrak/PO belum invoice)</span>
                  <span class="font-medium text-amber-600 dark:text-amber-400 tabular-nums">{{ formatRupiah(dashboardData.budget.committed) }}</span>
                </div>
                <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                  <span class="text-slate-500 dark:text-slate-400">Actual (Invoice terealisasi)</span>
                  <span class="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{{ formatRupiah(dashboardData.budget.actual) }}</span>
                </div>
                <div class="flex justify-between items-center py-2 bg-emerald-50/70 dark:bg-emerald-950/20 px-2.5 rounded border border-emerald-200/60 dark:border-emerald-900/50">
                  <div>
                    <span class="font-semibold text-emerald-800 dark:text-emerald-300 block">Remaining</span>
                    <span class="text-[10px] text-emerald-600 dark:text-emerald-400">Keputusan tambah aktivitas</span>
                  </div>
                  <span class="font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">{{ formatRupiah(dashboardData.budget.remaining) }}</span>
                </div>
                <div class="flex justify-between items-center py-2 bg-slate-50 dark:bg-slate-800/50 px-2.5 rounded border border-slate-200/70 dark:border-slate-700">
                  <div>
                    <span class="font-semibold text-slate-700 dark:text-slate-200 block">Budget Variance</span>
                    <span class="text-[10px] text-slate-500 dark:text-slate-400">Rekonsiliasi Finance (Approved - Actual)</span>
                  </div>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.budget.variance) }}</span>
                </div>

                <div class="pt-1 space-y-1">
                  <div class="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Budget Utilization (Actual / Approved)</span>
                    <span class="font-medium text-slate-700 dark:text-slate-300">{{ dashboardData.budget.utilization }}%</span>
                  </div>
                  <ProgressBar :value="Math.min(100, dashboardData.budget.utilization)" :showValue="false" style="height: 6px" />
                </div>

                <Button
                  label="Kelola Budget &amp; Kontrak"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  severity="secondary"
                  outlined
                  size="small"
                  class="w-full mt-2"
                  @click="router.push('/nmcc/budget')"
                />
              </div>
            </template>
          </Card>

          <!-- GATED P1 COMPONENTS (BRD v1.3: Jangan tampilkan data P1 sebagai fitur aktif jika modul sumbernya belum dirilis) -->
          <Card>
            <template #title>
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold text-slate-900 dark:text-white">Komponen Fase Lanjutan</span>
                <Tag value="Fase P1" severity="secondary" class="!text-[10px]" />
              </div>
            </template>
            <template #content>
              <div class="space-y-2 text-xs">
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Sesuai BRD v1.3 Bagian 2 &amp; 4.8, komponen berikut tidak diaktifkan sebagai KPI aktif di fase MVP (P0) sampai modul sumbernya resmi dirilis:
                </p>
                <div
                  v-for="comp in (dashboardData.p1_modules?.components || [])"
                  :key="comp.key"
                  class="p-2.5 rounded-md border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 flex items-start justify-between gap-2"
                >
                  <div>
                    <div class="font-semibold text-slate-700 dark:text-slate-200">{{ comp.label }}</div>
                    <div class="text-[11px] text-slate-400 mt-0.5">{{ comp.description }}</div>
                  </div>
                  <Tag value="P1" severity="secondary" class="!text-[9px] shrink-0" />
                </div>
              </div>
            </template>
          </Card>
        </div>
      </div>
    </template>

    <!-- MODAL AUDIT TRAIL LOG -->
    <Dialog
      v-model:visible="showAuditModal"
      modal
      header="Audit Trail Aktivitas Sistem"
      :style="{ width: '48rem', maxWidth: '95vw' }"
    >
      <div class="space-y-3">
        <div class="text-xs text-slate-500 dark:text-slate-400">
          Riwayat perubahan data, penguncian periode, import Sales Result, dan persetujuan operasional.
        </div>

        <div v-if="loadingAudit" class="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Memuat log audit...
        </div>
        <div v-else-if="auditLogs.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada riwayat aktivitas yang tercatat.
        </div>
        <div v-else class="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="log in auditLogs"
            :key="log.id"
            class="py-2.5 text-xs flex items-start justify-between gap-3"
          >
            <div class="space-y-0.5">
              <div class="flex items-center gap-2">
                <span class="font-medium text-slate-900 dark:text-white">{{ log.user_name || 'System' }}</span>
                <Tag :value="log.module" severity="secondary" class="!text-[10px] uppercase" />
                <span class="text-[10px] text-slate-400">{{ log.action }}</span>
              </div>
              <div class="text-slate-600 dark:text-slate-300">{{ log.description }}</div>
            </div>
            <span class="text-[10px] text-slate-400 shrink-0 tabular-nums">
              {{ log.created_at ? new Date(log.created_at).toLocaleString('id-ID') : '' }}
            </span>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

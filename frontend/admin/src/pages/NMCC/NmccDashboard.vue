<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
import PageHeader from '../../components/common/PageHeader.vue'

const router = useRouter()

const loading = ref(true)
const dashboardData = ref<NmccDashboardData | null>(null)
const selectedYear = ref<number>(new Date().getFullYear())
const yearOptions = [
  { label: 'Tahun 2024', value: 2024 },
  { label: 'Tahun 2025', value: 2025 },
  { label: 'Tahun 2026', value: 2026 },
  { label: 'Tahun 2027', value: 2027 }
]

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

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await nmccService.getDashboard({ year: selectedYear.value })
    dashboardData.value = data
  } catch (err) {
    console.error('Failed to load NMCC dashboard:', err)
  } finally {
    loading.value = false
  }
}

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (num >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(1) + ' Miliar'
  if (num >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(0) + ' Juta'
  return formatRupiah(num)
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-5 pb-10">
    <!-- Top Page Header -->
    <PageHeader
      title="National Media Control Center"
      subtitle="Monitoring persebaran media nasional, realisasi budget kontrak, dan kepatuhan penayangan"
    >
      <template #actions>
        <Button
          label="Peta Persebaran"
          icon="pi pi-map-marker"
          size="small"
          @click="router.push('/nmcc/mapping')"
        />
      </template>

      <template #right>
        <Select
          v-model="selectedYear"
          :options="yearOptions"
          optionLabel="label"
          optionValue="value"
          size="small"
          class="w-full sm:w-36 text-slate-800 dark:text-slate-100"
          @change="fetchDashboard"
        />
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

    <!-- LOADING STATE -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="7rem" />
    </div>

    <template v-else-if="dashboardData">
      <!-- OPERATIONAL ALERTS BAR -->
      <Card v-if="dashboardData.alerts && dashboardData.alerts.length > 0">
        <template #title>
          <div class="flex items-center gap-2">
            <i class="pi pi-exclamation-triangle text-amber-600 text-sm" />
            <span class="text-sm font-semibold text-slate-900 dark:text-white">Perhatian Operasional &amp; Kepatuhan</span>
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

      <!-- 4 EXECUTIVE KEY PERFORMANCE INDICATORS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Total Media Aktif</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.active_media.total }}
                    <span class="text-xs font-normal text-slate-400">Unit</span>
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-layers text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap dark:text-slate-400">
                <span>OOH: <span class="font-medium text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.ooh }}</span></span>
                <span>&bull;</span>
                <span>PNT: <span class="font-medium text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.pnt }}</span></span>
                <span>&bull;</span>
                <span>Broadcast: <span class="font-medium text-slate-800 dark:text-slate-200">{{ dashboardData.active_media.tv + dashboardData.active_media.radio }}</span></span>
              </div>
            </div>
          </template>
        </Card>

        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Cakupan Cabang</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.coverage.coverage_rate }}%
                    <span class="text-xs font-normal text-slate-400">({{ dashboardData.coverage.covered_branches }}/{{ dashboardData.coverage.total_branches }})</span>
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-map-marker text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                <span v-if="dashboardData.coverage.uncovered_branches > 0" class="text-amber-600 font-medium">
                  {{ dashboardData.coverage.uncovered_branches }} cabang tanpa media
                </span>
                <span v-else class="text-emerald-600 font-medium">100% Cabang Ter-cover</span>
              </div>
            </div>
          </template>
        </Card>

        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Realisasi Kontrak</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ formatRupiahShort(dashboardData.budget.actual) }}
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-wallet text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                <span>Pagu: {{ formatRupiahShort(dashboardData.budget.approved) }}</span>
                <span>&bull;</span>
                <span class="font-medium text-slate-700 dark:text-slate-300">{{ dashboardData.budget.utilization }}% Serap</span>
              </div>
            </div>
          </template>
        </Card>

        <Card class="h-full">
          <template #content>
            <div class="flex flex-col justify-between h-full gap-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Kepatuhan Broadcast</span>
                  <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {{ dashboardData.compliance.tv_delivery_rate }}%
                    <span class="text-xs font-normal text-slate-400">TV</span>
                  </div>
                </div>
                <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                  <i class="pi pi-shield text-slate-600 dark:text-slate-300 text-sm" />
                </div>
              </div>
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                <span>Radio: <span class="font-medium text-slate-800 dark:text-slate-200">{{ dashboardData.compliance.radio_delivery_rate }}%</span></span>
                <span>&bull;</span>
                <span class="text-emerald-600 font-medium">Tervalidasi BAP</span>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <!-- DATA INTEGRITY & SYSTEM COMPLIANCE STRIP -->
      <Card v-if="dashboardData.data_quality">
        <template #content>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Kelengkapan Bukti Fisik</span>
              <div class="flex items-baseline gap-2 mt-1 mb-2">
                <span class="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ dashboardData.data_quality.evidence_completeness_pct }}%
                </span>
                <span class="text-xs text-slate-500 dark:text-slate-400">
                  ({{ dashboardData.data_quality.records_with_evidence }}/{{ dashboardData.data_quality.total_active_records }} berkas)
                </span>
              </div>
              <ProgressBar :value="dashboardData.data_quality.evidence_completeness_pct" :showValue="false" style="height: 6px" />
            </div>

            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Kesegaran Data Lapangan</span>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-lg font-semibold tabular-nums" :class="dashboardData.data_quality.stale_records_count > 0 ? 'text-amber-600' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.data_quality.stale_records_count }} rekaman
                </span>
                <span class="text-xs text-slate-500 dark:text-slate-400">&gt; {{ dashboardData.data_quality.freshness_threshold_days }} hari tanpa update</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-2 dark:text-slate-400">
                Status:
                <Tag
                  :value="dashboardData.data_quality.stale_records_count > 0 ? 'Perlu Pembaruan' : 'Terverifikasi'"
                  :severity="dashboardData.data_quality.stale_records_count > 0 ? 'warn' : 'success'"
                  class="!text-[10px] ml-1"
                />
              </div>
            </div>

            <div>
              <span class="text-[11px] font-medium text-slate-500 uppercase tracking-wider block dark:text-slate-400">Tingkat Komitmen Anggaran</span>
              <div class="flex items-baseline gap-2 mt-1 mb-2">
                <span class="text-lg font-semibold tabular-nums" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#C8102E]' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.budget.commitment_rate }}%
                </span>
                <span class="text-xs" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#C8102E] font-medium' : 'text-slate-500'">
                  {{ dashboardData.budget.is_commitment_rate_warning ? 'Peringatan Overspend (>90%)' : 'Ambang Batas Normal' }}
                </span>
              </div>
              <ProgressBar :value="Math.min(dashboardData.budget.commitment_rate, 100)" :showValue="false" style="height: 6px" />
            </div>
          </div>
        </template>
      </Card>

      <!-- STRATEGIC EVALUATION LINK -->
      <Card class="cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors" @click="router.push('/nmcc/evaluation')">
        <template #content>
          <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <i class="pi pi-chart-line text-slate-700 dark:text-slate-300" />
              </div>
              <div class="min-w-0">
                <div class="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                  Matriks Pertumbuhan Cabang &amp; Scorecard Dampak Media
                </div>
                <div class="text-xs text-slate-500 mt-0.5 truncate dark:text-slate-400">
                  Analisis korelasi investasi media terhadap pertumbuhan omzet 60 Cabang Kencana &amp; 4-Level Program Scorecard.
                </div>
              </div>
            </div>
            <Button label="Buka Analisis" icon="pi pi-arrow-right" iconPos="right" size="small" text class="shrink-0" />
          </div>
        </template>
      </Card>

      <!-- MAIN OPERATIONAL WORKSPACE -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 space-y-5">
          <!-- Channel Overview -->
          <Card>
            <template #title>
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-semibold text-slate-900 dark:text-white">Distribusi &amp; Status Per Kanal Media</span>
                <Tag :value="`Tahun ${selectedYear}`" severity="secondary" class="!text-[11px]" />
              </div>
            </template>
            <template #content>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div @click="router.push('/nmcc/ooh')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">OOH &amp; Baliho</span>
                    <i class="pi pi-layers text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.ooh }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Titik aktif terpasang</div>
                </div>

                <div @click="router.push('/nmcc/pnt')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Papan Nama Toko</span>
                    <i class="pi pi-shop text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.pnt_overview.qc_passed }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">{{ dashboardData.pnt_overview.in_production }} diproduksi &bull; {{ dashboardData.pnt_overview.defect }} defek</div>
                </div>

                <div @click="router.push('/nmcc/tv')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Televisi</span>
                    <i class="pi pi-desktop text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.tv }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Delivery: {{ dashboardData.compliance.tv_delivery_rate }}%</div>
                </div>

                <div @click="router.push('/nmcc/radio')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Radio Siaran</span>
                    <i class="pi pi-volume-up text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.radio }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Delivery: {{ dashboardData.compliance.radio_delivery_rate }}%</div>
                </div>

                <div @click="router.push('/nmcc/portal')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Portal &amp; PR</span>
                    <i class="pi pi-globe text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.pr_overview.total }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">{{ dashboardData.pr_overview.with_backlink }} ada backlink</div>
                </div>

                <div @click="router.push('/nmcc/hijacking')" class="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Hijacking / Taktis</span>
                    <i class="pi pi-bolt text-slate-400 text-xs" />
                  </div>
                  <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.hijacking }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">Aktivitas live berjalan</div>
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
                  <template #body="{ data }">{{ data.branch_count ?? '-' }} Titik</template>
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

        <!-- Right Column -->
        <div class="space-y-5">
          <Card>
            <template #title>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Tata Kelola Anggaran Media</div>
            </template>
            <template #content>
              <div class="space-y-3 text-xs">
                <div class="flex justify-between items-center py-1">
                  <span class="text-slate-500 dark:text-slate-400">Pagu Disetujui (Approved)</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.budget.approved) }}</span>
                </div>
                <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                  <span class="text-slate-500 dark:text-slate-400">Terikat Kontrak (Committed)</span>
                  <span class="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{{ formatRupiah(dashboardData.budget.committed) }}</span>
                </div>
                <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                  <span class="text-slate-500 dark:text-slate-400">Realisasi Kas (Actual)</span>
                  <span class="font-medium text-slate-700 dark:text-slate-300 tabular-nums">{{ formatRupiah(dashboardData.budget.actual) }}</span>
                </div>
                <div class="flex justify-between items-center py-2 bg-slate-50 dark:bg-slate-800/50 px-2.5 rounded">
                  <span class="font-medium text-slate-700 dark:text-slate-300">Sisa Anggaran</span>
                  <span class="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{{ formatRupiah(dashboardData.budget.remaining) }}</span>
                </div>

                <div class="pt-1 space-y-1">
                  <div class="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Tingkat Utilisasi Pagu</span>
                    <span class="font-medium text-slate-700 dark:text-slate-300">{{ dashboardData.budget.utilization }}%</span>
                  </div>
                  <ProgressBar :value="Math.min(100, dashboardData.budget.utilization)" :showValue="false" style="height: 7px" />
                </div>

                <Button
                  label="Kelola Anggaran & Kontrak"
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

          <Card>
            <template #title>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Pipeline Program Taktikal</div>
            </template>
            <template #content>
              <div class="space-y-2 text-xs">
                <div class="flex justify-between items-center py-2 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <span class="text-slate-600 dark:text-slate-400">1. Ide &amp; Asesmen Risiko</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.idea + dashboardData.hijacking_pipeline.assessment }}</span>
                </div>
                <div class="flex justify-between items-center py-2 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <span class="text-slate-600 dark:text-slate-400">2. Proposal &amp; Persetujuan</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.proposal + dashboardData.hijacking_pipeline.approval }}</span>
                </div>
                <div class="flex justify-between items-center py-2 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <span class="text-slate-600 dark:text-slate-400">3. Eksekusi Lapangan (Live)</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.execution }}</span>
                </div>
                <div class="flex justify-between items-center py-2 px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <span class="text-slate-600 dark:text-slate-400">4. Evaluasi &amp; Penutupan</span>
                  <span class="font-semibold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.evaluation + dashboardData.hijacking_pipeline.closed }}</span>
                </div>

                <Button
                  label="Buka Program Hijacking"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  severity="secondary"
                  outlined
                  size="small"
                  class="w-full mt-2"
                  @click="router.push('/nmcc/hijacking')"
                />
              </div>
            </template>
          </Card>
        </div>
      </div>
    </template>

    <!-- MODAL AUDIT TRAIL LOG (PrimeVue Dialog) -->
    <Dialog
      v-model:visible="showAuditModal"
      modal
      header="Audit Trail Aktivitas Sistem"
      :style="{ width: '48rem', maxWidth: '95vw' }"
    >
      <div class="space-y-3">
        <div class="text-xs text-slate-500 dark:text-slate-400">
          Riwayat perubahan data, penguncian periode, dan persetujuan operasional.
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
              {{ new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) }}
            </span>
          </div>
        </div>
      </div>
      <template #footer>
        <Button label="Tutup" severity="secondary" outlined size="small" @click="showAuditModal = false" />
      </template>
    </Dialog>
  </div>
</template>

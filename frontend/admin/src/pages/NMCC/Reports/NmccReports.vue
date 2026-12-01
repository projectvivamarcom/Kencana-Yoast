<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  FileSpreadsheet,
  Download,
  RotateCcw,
  AlertCircle,
  Layers
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'

const p0Reports = [
  { id: 'national-performance', phase: 'P0', name: '1. National Media Performance Report', desc: 'Konsolidasi performa media aktif P0 nasional (OOH, PNT, TV, Radio, Portal berbayar)' },
  { id: 'budget-realization', phase: 'P0', name: '2. Media Budget Realization Report', desc: 'Approved, Committed, Actual, Remaining, Utilization %, Commitment %, & Budget Variance' },
  { id: 'spend-vs-sales', phase: 'P0', name: '3. Media Spend vs Sales Result Report', desc: 'Perbandingan biaya media aktual terhadap tonase (ton) & penjualan (Rp), Cost per Ton, & Ratio' },
  { id: 'contract-expiry', phase: 'P0', name: '4. Media Contract & Expiry Report', desc: 'Daftar kontrak sewa media mendekati jatuh tempo dan jadwal perpanjangan' },
  { id: 'ooh-placement', phase: 'P0', name: '5. OOH Placement Report (Billboard & Shop Sign)', desc: 'Inventaris titik billboard & shop sign beserta izin reklame, pajak, dan masa kontrak' },
  { id: 'tv-radio-airing', phase: 'P0', name: '6. TV & Radio Airing Report', desc: 'Laporan kepatuhan spot tayang siaran TV dan radio vs kontrak' },
  { id: 'portal-publication', phase: 'P0', name: '7. Portal Publication Report (Berbayar)', desc: 'Publikasi portal berita berbayar, URL, backlink, dan nilai DA/DR' },
  { id: 'pnt-installation', phase: 'P0', name: '8. PNT Installation Report (Proteksi UU PDP)', desc: 'Pemasangan Papan Nama Toko mitra, progres produksi, QC, garansi, & status pasca pasang' },
  { id: 'area-coverage', phase: 'P0', name: '9. National Area Coverage Report', desc: 'Pemetaan cakupan cabang Kencana beserta wilayah administrasi' },
]

const p1Reports = [
  { id: 'pr-coverage', phase: 'P1', name: '10. PR Coverage & Gap Report (Fase P1)', desc: 'Aktivitas siaran pers earned & kontak jurnalis (aktif penuh saat modul PR Management dirilis)' },
  { id: 'hijacking-activity', phase: 'P1', name: '11. Hijacking Activity Report (Fase P1)', desc: 'Aktivasi momentum taktikal (aktif penuh saat modul Hijacking dirilis)' },
  { id: 'compliance', phase: 'P1', name: '12. Media Compliance Report (Fase P1)', desc: 'Audit kepatuhan & skor SLA vendor (P1)' },
  { id: 'effectiveness', phase: 'P1', name: '13. Media Effectiveness Report (Fase P1)', desc: 'Evaluasi berkala Maintain / Optimize / Expand / Stop (P1)' },
  { id: 'branch-growth', phase: 'P1', name: '14. Branch Sales Growth Matrix (Fase P1)', desc: 'Pemeringkatan pertumbuhan antar cabang terhadap baseline (P1)' },
  { id: 'investment-vs-growth', phase: 'P1', name: '15. Investment vs Growth Report (Fase P1)', desc: 'Matriks korelasi investasi media terhadap pertumbuhan cabang (P1)' },
  { id: 'program-impact', phase: 'P1', name: '16. 4-Level Program Impact Report (Fase P1)', desc: 'Scorecard 4 level: Delivery, Exposure, Response, Business (P1)' },
]

const allReports = [...p0Reports, ...p1Reports]

const monthOptions = [
  { value: 1, label: 'Januari' }, { value: 2, label: 'Februari' }, { value: 3, label: 'Maret' },
  { value: 4, label: 'April' }, { value: 5, label: 'Mei' }, { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' }, { value: 8, label: 'Agustus' }, { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' }, { value: 11, label: 'November' }, { value: 12, label: 'Desember' },
]

const selectedReport = ref('national-performance')
const selectedYear = ref(new Date().getFullYear())
const selectedMonth = ref<number | undefined>(undefined)
const selectedBranch = ref('')
const selectedProvince = ref('')
const selectedMediaType = ref('')
const loading = ref(false)
const reportResponse = ref<any>(null)
const branches = ref<any[]>([])
const provinces = ref<string[]>([])

const activeReportMeta = computed(() => allReports.find((r) => r.id === selectedReport.value))
const rawData = computed(() => reportResponse.value?.data ?? null)
const reportMeta = computed(() => reportResponse.value?.meta ?? null)
const reportPhase = computed(() => reportResponse.value?.phase ?? activeReportMeta.value?.phase ?? 'P0')

onMounted(async () => {
  await Promise.all([loadOptions(), generateReport()])
})

async function loadOptions() {
  try {
    const [bRes, opts] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getMasterOptions(),
    ])
    branches.value = Array.isArray(bRes) ? bRes : bRes?.data || []
    provinces.value = opts?.provinces || []
  } catch (err) {
    console.error('Failed to load report filter options', err)
  }
}

async function generateReport() {
  loading.value = true
  try {
    reportResponse.value = await nmccService.getReport(selectedReport.value, {
      year: selectedYear.value,
      month: selectedMonth.value,
      branch_id: selectedBranch.value || undefined,
      province: selectedProvince.value || undefined,
      media_type: selectedMediaType.value || undefined,
    })
  } catch (err) {
    console.error('Failed to generate report', err)
    reportResponse.value = null
  } finally {
    loading.value = false
  }
}

function handleExportExcel() {
  if (!rawData.value) return
  let exportRows: any[] = []

  if (Array.isArray(rawData.value)) {
    exportRows = rawData.value.map(item => flattenObject(item))
  } else if (typeof rawData.value === 'object') {
    const keys = Object.keys(rawData.value)
    keys.forEach(k => {
      if (Array.isArray(rawData.value[k])) {
        rawData.value[k].forEach((it: any) => {
          exportRows.push({
            kategori: k.toUpperCase(),
            ...flattenObject(it)
          })
        })
      }
    })
  }

  if (exportRows.length === 0) {
    alert('Tidak ada data untuk diekspor pada filter periode ini.')
    return
  }

  const filename = `Laporan_NMCC_${selectedReport.value}_${selectedYear.value}`
  nmccService.exportToExcel(filename, exportRows)
}

function flattenObject(obj: any, prefix = ''): Record<string, any> {
  const result: Record<string, any> = {}
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue
    const val = obj[key]
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      const nested = flattenObject(val, `${prefix}${key}_`)
      for (const nKey in nested) {
        result[nKey] = nested[nKey]
      }
    } else if (Array.isArray(val)) {
      result[`${prefix}${key}_count`] = val.length
    } else {
      result[`${prefix}${key}`] = val
    }
  }
  return result
}

function formatCurrency(val: number | null | undefined) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val || 0))
}
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <PageHeader
      title="Pusat Laporan Eksekutif NMCC (9 Laporan P0 + 7 Laporan P1)"
      subtitle="Pelaporan nasional sesuai BRD v1.3 Bagian 5.5, dengan proteksi data pribadi UU PDP & pemisahan fase P0/P1"
      :totalCount="16"
      totalLabel="Total Laporan"
    >
      <template #actions>
        <button
          @click="handleExportExcel"
          :disabled="!rawData || loading"
          class="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Download class="w-4 h-4" />
          <span>Export ke Excel (.xlsx)</span>
        </button>
      </template>
      <template #right>
        <button
          @click="generateReport"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-xs cursor-pointer dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500" />
          <span>Segarkan Data</span>
        </button>
      </template>
    </PageHeader>

    <!-- Selector & Filter Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pilih Jenis Laporan</label>
          <span
            class="px-2 py-0.5 text-[10px] font-bold rounded uppercase"
            :class="reportPhase === 'P1' ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'"
          >
            {{ reportPhase === 'P1' ? 'Fase P1 (Bertahap)' : 'Fase P0 (MVP Aktif)' }}
          </span>
        </div>
        <select
          v-model="selectedReport"
          @change="generateReport"
          class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-900 font-semibold cursor-pointer dark:bg-slate-800/60 dark:border-slate-700 dark:text-white"
        >
          <optgroup label="Laporan P0 MVP (Aktif Penuh)">
            <option v-for="r in p0Reports" :key="r.id" :value="r.id">{{ r.name }}</option>
          </optgroup>
          <optgroup label="Laporan P1 (Aktif Setelah Modul Sumber Rilis)">
            <option v-for="r in p1Reports" :key="r.id" :value="r.id">{{ r.name }}</option>
          </optgroup>
        </select>
        <p class="text-xs text-slate-500 mt-1.5 dark:text-slate-400">{{ activeReportMeta?.desc }}</p>
      </div>

      <!-- 5 Filters (BRD 5.5) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
        <select v-model="selectedYear" @change="generateReport" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <option :value="2024">Tahun 2024</option>
          <option :value="2025">Tahun 2025</option>
          <option :value="2026">Tahun 2026</option>
          <option :value="2027">Tahun 2027</option>
        </select>
        <select v-model="selectedMonth" @change="generateReport" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <option :value="undefined">Semua Bulan (YTD)</option>
          <option v-for="m in monthOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select v-model="selectedMediaType" @change="generateReport" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <option value="">Semua Jenis Media</option>
          <option value="ooh">OOH (Billboard &amp; Shop Sign)</option>
          <option value="pnt">PNT</option>
          <option value="tv">TV</option>
          <option value="radio">Radio</option>
          <option value="portal">Portal Online</option>
        </select>
        <select v-model="selectedProvince" @change="generateReport" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <option value="">Semua Provinsi</option>
          <option v-for="p in provinces" :key="p" :value="p">{{ p }}</option>
        </select>
        <select v-model="selectedBranch" @change="generateReport" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <option value="">Semua Cabang</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
        </select>
        <button @click="generateReport" class="px-3.5 py-1.5 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer">
          Tampilkan Data
        </button>
      </div>
    </div>

    <!-- P1 Notice Banner when P1 Report Selected -->
    <div v-if="reportPhase === 'P1'" class="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 flex items-start gap-3 text-xs">
      <Layers class="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5" />
      <div>
        <p class="font-semibold">Laporan Fase P1 (Pratinjau / Modul Sumber Bertahap)</p>
        <p class="text-slate-600 dark:text-slate-400 mt-0.5">Laporan ini bergantung pada modul P1 (PR Management / Hijacking / Evaluasi Growth) sesuai BRD v1.3 Bagian 2 &amp; 5.5.</p>
      </div>
    </div>

    <!-- Spend vs Sales Summary Strip & Disclaimer -->
    <div v-if="selectedReport === 'spend-vs-sales' && reportMeta" class="space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div class="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <div class="text-slate-500 uppercase text-[10px] font-semibold">Actual Media Nasional</div>
          <div class="text-base font-bold mt-0.5">{{ formatCurrency(reportMeta.national?.actual_media_rp) }}</div>
        </div>
        <div class="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <div class="text-slate-500 uppercase text-[10px] font-semibold">Total Tonase</div>
          <div class="text-base font-bold mt-0.5">{{ reportMeta.national?.tonnage_ton ?? 0 }} ton</div>
        </div>
        <div class="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <div class="text-slate-500 uppercase text-[10px] font-semibold">Total Nilai Penjualan</div>
          <div class="text-base font-bold text-emerald-600 mt-0.5">{{ formatCurrency(reportMeta.national?.sales_amount_rp) }}</div>
        </div>
        <div class="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <div class="text-slate-500 uppercase text-[10px] font-semibold">Cost per Ton</div>
          <div class="text-base font-bold mt-0.5">{{ reportMeta.national?.cost_per_ton != null ? formatCurrency(reportMeta.national.cost_per_ton) : 'tidak dapat dihitung' }}</div>
        </div>
        <div class="p-3.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <div class="text-slate-500 uppercase text-[10px] font-semibold">Media-to-Sales Ratio</div>
          <div class="text-base font-bold text-blue-600 mt-0.5">{{ reportMeta.national?.media_to_sales_ratio_pct != null ? `${reportMeta.national.media_to_sales_ratio_pct}%` : 'tidak dapat dihitung' }}</div>
        </div>
      </div>

      <div v-if="reportMeta.disclaimer" class="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
        <AlertCircle class="w-4 h-4 shrink-0" />
        <span>{{ reportMeta.disclaimer }}</span>
      </div>
    </div>

    <!-- Preview Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <FileSpreadsheet class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Pratinjau Data Laporan</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Data terintegrasi sistem &amp; siap ekspor Excel</p>
          </div>
        </div>
        <span class="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
          {{ Array.isArray(rawData) ? `${rawData.length} Baris Data` : rawData ? 'Dataset Multi-Kategori' : 'Tidak ada data' }}
        </span>
      </div>

      <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">Menyiapkan dan mengolah data laporan...</div>
      <div v-else-if="!rawData" class="p-8 text-center text-slate-400 text-xs">Pilih jenis laporan dan klik "Tampilkan Data" untuk memuat pratinjau.</div>
      <div v-else class="p-4">
        <div v-if="Array.isArray(rawData) && rawData.length > 0" class="overflow-x-auto max-h-[500px]">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800 sticky top-0">
              <tr>
                <th v-for="key in Object.keys(flattenObject(rawData[0])).slice(0, 9)" :key="key" class="px-3 py-2.5">
                  {{ key.replace(/_/g, ' ') }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="(row, idx) in rawData.slice(0, 25)" :key="idx" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td v-for="key in Object.keys(flattenObject(rawData[0])).slice(0, 9)" :key="key" class="px-3 py-2.5">
                  {{ flattenObject(row)[key] ?? '-' }}
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="rawData.length > 25" class="text-center py-2 text-xs text-slate-400 italic">
            Menampilkan 25 baris pertama dari total {{ rawData.length }} baris. Gunakan Export Excel untuk seluruh data.
          </div>
        </div>

        <div v-else-if="typeof rawData === 'object' && !Array.isArray(rawData)" class="space-y-3">
          <div v-for="(group, gKey) in rawData" :key="gKey" class="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">
            <div class="font-semibold text-xs uppercase text-[#C8102E] mb-1">
              Kanal: {{ gKey }} ({{ Array.isArray(group) ? `${group.length} Rekord Aktif` : 'Data' }})
            </div>
            <div v-if="Array.isArray(group) && group.length > 0" class="text-xs text-slate-600 dark:text-slate-300">
              Contoh item: {{ group[0].location_name || group[0].station_name || group[0].store_name || group[0].momentum_name || group[0].title || 'Data rekord' }}
            </div>
          </div>
        </div>

        <div v-else class="text-center py-8 text-slate-400 text-xs">
          Data kosong untuk parameter yang dipilih.
        </div>
      </div>
    </div>
  </div>
</template>

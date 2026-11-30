<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  FileSpreadsheet,
  Download,
  Filter,
  Search,
  Calendar,
  Building,
  CheckCircle,
  Layers,
  FileText,
  RotateCcw
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'

const reportTypes = [
  { id: 'national-performance', name: '1. National Media Performance Report', desc: 'Konsolidasi performa media aktif nasional (OOH, TV, Radio, Portal, PNT, Hijacking)' },
  { id: 'budget-realization', name: '2. Media Budget Realization Report', desc: 'Realisasi anggaran per kanal media, alokasi pagu vs serapan kontrak' },
  { id: 'contract-expiry', name: '3. Media Contract & Expiry Report', desc: 'Daftar kontrak sewa media mendekati jatuh tempo dan jadwal perpanjangan' },
  { id: 'ooh-placement', name: '4. OOH Placement Report', desc: 'Inventaris titik baliho, billboard, LED videotron beserta foto instalasi dan izin' },
  { id: 'tv-radio-airing', name: '5. TV & Radio Airing Report', desc: 'Laporan kepatuhan spot tayang siaran TV dan radio vs kontrak' },
  { id: 'portal-publication', name: '6. Portal Publication Report', desc: 'Publikasi artikel media online, URL berita, backlink, dan nilai DA/DR' },
  { id: 'pnt-installation', name: '7. PNT Installation Report', desc: 'Pemasangan plang toko mitra, progres produksi, lolos QC, dan status garansi' },
  { id: 'area-coverage', name: '8. National Area Coverage Report', desc: 'Pemetaan cakupan 60 cabang Kencana dan analisis gap penetrasi media' },
  { id: 'pr-coverage', name: '9. PR Coverage & Gap Report', desc: 'Aktivitas jangkauan siaran pers, relasi jurnalis, dan sebaran publikasi' },
  { id: 'hijacking-activity', name: '10. Hijacking Activity Report', desc: 'Aktivasi momentum taktikal, pemanfaatan momentum viral, dan evaluasi hasil' },
  { id: 'compliance', name: '11. Media Compliance Report', desc: 'Kepatuhan pemasangan, kelengkapan bukti dokumentasi, dan SLA vendor' },
  { id: 'effectiveness', name: '12. Media Effectiveness Report', desc: 'Evaluasi berkala dan rekomendasi strategis: Maintain, Optimize, Expand, Stop' }
]

const selectedReport = ref('national-performance')
const selectedYear = ref(new Date().getFullYear())
const selectedBranch = ref('')
const loading = ref(false)
const rawData = ref<any>(null)
const branches = ref<any[]>([])

onMounted(async () => {
  await Promise.all([loadBranches(), generateReport()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) {
    console.error('Failed to load branches', err)
  }
}

async function generateReport() {
  loading.value = true
  try {
    rawData.value = await nmccService.getReport(selectedReport.value, {
      year: selectedYear.value,
      branch_id: selectedBranch.value || undefined
    })
  } catch (err) {
    console.error('Failed to generate report', err)
    rawData.value = null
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
    // Nested object like national-performance or tv-radio-airing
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
    alert('Tidak ada data untuk diekspor')
    return
  }

  const filename = `Laporan_NMCC_${selectedReport.value}`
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
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header PageHeader -->
    <PageHeader
      title="Pusat Unduhan & 12 Laporan Eksekutif Nasional"
      subtitle="Pusat unduhan dan tinjauan 12 dokumen pelaporan komprehensif National Media Control Center dalam format Excel (.xlsx)"
      :totalCount="12"
      totalLabel="Total Jenis Laporan"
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
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Segarkan Data</span>
        </button>
      </template>
    </PageHeader>

    <!-- Filter & Report Selection Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
      <div>
        <label class="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">PILIH JENIS LAPORAN EKSEKUTIF</label>
        <select
          v-model="selectedReport"
          @change="generateReport"
          class="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-900 font-semibold cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 transition dark:bg-slate-800/60 dark:border-slate-700 dark:text-white"
        >
          <option v-for="r in reportTypes" :key="r.id" :value="r.id">
            {{ r.name }}
          </option>
        </select>
        <p class="text-xs text-slate-500 mt-1.5 dark:text-slate-400">
          {{ reportTypes.find(r => r.id === selectedReport)?.desc }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FILTER:</span>
          <select
            v-model="selectedYear"
            @change="generateReport"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option :value="2024">Tahun 2024</option>
            <option :value="2025">Tahun 2025</option>
            <option :value="2026">Tahun 2026</option>
            <option :value="2027">Tahun 2027</option>
          </select>

          <select
            v-model="selectedBranch"
            @change="generateReport"
            class="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-red-600 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
          >
            <option value="">Semua Cabang (Nasional)</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
          </select>

          <button
            @click="generateReport"
            class="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            Tampilkan Data
          </button>
        </div>

        <div class="flex items-center gap-2">
          <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Siap Unduh
          </span>
        </div>
      </div>
    </div>

    <!-- Preview Table Data -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <FileSpreadsheet class="w-4 h-4" />
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Pratinjau Data Laporan</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Struktur kolom dan data tabular yang akan diekspor</p>
          </div>
        </div>
        <span class="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 tabular-nums dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-400">
          {{ Array.isArray(rawData) ? `${rawData.length} Baris Data` : rawData ? 'Dataset Multi-Kategori' : 'Tidak ada data' }}
        </span>
      </div>

      <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">
        Menyiapkan dan mengolah data laporan...
      </div>
      <div v-else-if="!rawData" class="p-8 text-center text-slate-400 text-xs">
        Pilih jenis laporan dan klik "Tampilkan Data" untuk memuat pratinjau.
      </div>
      <div v-else class="p-4">
        <!-- If array of records -->
        <div v-if="Array.isArray(rawData) && rawData.length > 0" class="overflow-x-auto max-h-[500px]">
          <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead class="bg-slate-50 dark:bg-slate-800/60 uppercase text-[11px] font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800 sticky top-0 tracking-wider dark:text-slate-400">
              <tr>
                <th v-for="key in Object.keys(flattenObject(rawData[0])).slice(0, 8)" :key="key" class="px-3 py-2.5">
                  {{ key.replace(/_/g, ' ') }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="(row, idx) in rawData.slice(0, 20)" :key="idx" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                <td v-for="key in Object.keys(flattenObject(rawData[0])).slice(0, 8)" :key="key" class="px-3 py-2.5">
                  {{ flattenObject(row)[key] ?? '-' }}
                </td>
              </tr>
            </tbody>
          </table>
          <div v-if="rawData.length > 20" class="text-center py-2 text-xs text-slate-400 italic">
            Menampilkan 20 baris pertama dari total {{ rawData.length }} baris. Gunakan Export Excel untuk seluruh data.
          </div>
        </div>

        <!-- If object of multi-categories -->
        <div v-else-if="typeof rawData === 'object'" class="space-y-3">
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

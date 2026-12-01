<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, AlertCircle } from 'lucide-vue-next'
import {
  ANNUAL_STAFF_TARGETS_2027,
  BRANCHES_V2,
  TIER_KPI_TARGETS,
  type BranchTier,
  type EventArea,
} from '../../data/eventsV2Mock'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpPagination from '../../components/corporate/CorpPagination.vue'

const search = ref('')
const filterArea = ref<'' | EventArea>('')
const filterTier = ref<'' | BranchTier>('')
const filterCluster = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

watch([search, filterArea, filterTier, filterCluster, pageSize], () => {
  currentPage.value = 1
})

const clusters = computed(() => {
  const list = BRANCHES_V2.filter((b) => !filterArea.value || b.area === filterArea.value)
  return Array.from(new Set(list.map((b) => b.cluster)))
})

const filteredBranches = computed(() => {
  const q = search.value.trim().toLowerCase()
  return BRANCHES_V2.filter((b) => {
    if (filterArea.value && b.area !== filterArea.value) return false
    if (filterTier.value && b.tier !== filterTier.value) return false
    if (filterCluster.value && b.cluster !== filterCluster.value) return false
    if (q) {
      return (
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.cluster.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const paginatedBranches = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredBranches.value.slice(start, start + pageSize.value)
})

const roleMatrix = [
  { role: 'Cabang', responsibility: 'Mengajukan event, mengisi rencana, anggaran, progres, realisasi, dokumentasi, dan laporan.', access: 'Data event milik cabangnya' },
  { role: 'Staff Event 1 (Barat) / 2 (Timur)', responsibility: 'Pelaksana event di areanya; verifikasi awal pengajuan & laporan; memantau persiapan s.d. follow-up.', access: 'Data cabang di areanya, termasuk peserta & leads' },
  { role: 'Supervisor Marketing', responsibility: 'Review, monitoring, validasi laporan, dan evaluasi nasional.', access: 'Seluruh cabang, tanpa data pribadi peserta/leads' },
  { role: 'Manager Marketing', responsibility: 'Approval tahap 1, pembatalan event, pengendalian anggaran & performa.', access: 'Seluruh cabang, termasuk data peserta & leads' },
  { role: 'Direktur', responsibility: 'Approval tahap 2 (final) dan penetapan anggaran.', access: 'Dashboard, laporan, dan approval' },
  { role: 'Management', responsibility: 'Memantau dashboard dan laporan.', access: 'Baca saja (read-only)' },
]
</script>

<template>
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <CorpPageHeader
      eyebrow="Master Data · BRD v1.3 Lampiran A & B"
      title="Master Data & User Management"
      description="Daftar 59 cabang (Barat: 30, Timur: 29), pembagian Staff Event 1 & 2, standar target KPI per Tier, serta matriks peran & hak akses."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events-v2/dashboard' },
        { label: 'Master Data & User' },
      ]"
    />

    <!-- Sync Alert -->
    <div class="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
      <AlertCircle class="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
      <div>
        <strong>Catatan Sinkronisasi Master Cabang (BRD Bagian 12 #1 vs DB Lama):</strong>
        Daftar resmi di dokumen berjumlah <strong>59 cabang</strong> (BRD menyebut 60). Dibandingkan <code>branches_source.json</code>: <strong>NGAWI</strong> belum terdaftar di DB lama, <strong>MOJOKERTO</strong> di DB lama terpecah dua (Cabang DC &amp; By Pass), serta <strong>Demak &amp; Pasuruan</strong> belum tercantum di daftar 59 cabang.
      </div>
    </div>

    <!-- Target KPI Per Tier (Lampiran B) -->
    <div class="corp-surface overflow-hidden">
      <div class="corp-panel-header">
        <h2 class="text-sm font-semibold text-[#263445] dark:text-white">Target KPI per Event &amp; per Tier (Lampiran B)</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-2.5">Tier</th>
              <th class="px-4 py-2.5">Kunjungan Staff</th>
              <th class="px-4 py-2.5 text-right">Peserta Hadir</th>
              <th class="px-4 py-2.5 text-right">Leads Valid</th>
              <th class="px-4 py-2.5 text-right">Leads Hot</th>
              <th class="px-4 py-2.5 text-right">Peserta Baru</th>
              <th class="px-4 py-2.5 text-right">Order Hari H</th>
              <th class="px-4 py-2.5 text-right">Transaksi 30h</th>
              <th class="px-4 py-2.5 text-right">Omzet : Biaya</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="t in Object.values(TIER_KPI_TARGETS)" :key="t.tier">
              <td class="px-4 py-3">
                <span class="font-semibold block">{{ t.label }}</span>
                <span class="text-[11px] text-[#64748B]">{{ t.formatDescription }}</span>
              </td>
              <td class="px-4 py-3 font-medium">{{ t.staffVisitsPerYear }}</td>
              <td class="px-4 py-3 text-right font-semibold tabular-nums">{{ t.pesertaHadir }}</td>
              <td class="px-4 py-3 text-right font-semibold tabular-nums">{{ t.leadsValid }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ t.leadsHot }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ t.pesertaBaru }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ t.orderHariH }}</td>
              <td class="px-4 py-3 text-right tabular-nums">{{ t.transaksi30Hari }}</td>
              <td class="px-4 py-3 text-right font-semibold text-[#203B5B] dark:text-white tabular-nums">{{ t.omzetBiayaRatio }}x</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Target Tahunan 2027 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="s in ANNUAL_STAFF_TARGETS_2027" :key="s.staff" class="corp-surface p-4 text-xs">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-semibold text-sm text-[#263445] dark:text-white">{{ s.staff }}</h3>
          <CorpStatusBadge :label="`${s.branchesCount} Cabang`" variant="navy" />
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 tabular-nums">
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">Event</span><strong>{{ s.totalEvent }}</strong></div>
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">Peserta</span><strong>{{ s.peserta.toLocaleString('id-ID') }}</strong></div>
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">Leads</span><strong>{{ s.leads.toLocaleString('id-ID') }}</strong></div>
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">Hot</span><strong>{{ s.leadsHot }}</strong></div>
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">Order H</span><strong>{{ s.orderHariH }}</strong></div>
          <div class="p-2 rounded bg-[#F3F5F7] dark:bg-slate-800"><span class="text-[#64748B] block text-[10px]">SP 30h</span><strong>{{ s.transaksi30Hari }}</strong></div>
        </div>
      </div>
    </div>

    <!-- 59 Branches Table -->
    <div class="corp-surface overflow-hidden">
      <div class="p-4 border-b border-[#E0E5EB] dark:border-slate-800 flex flex-wrap gap-2.5 text-xs">
        <div class="relative flex-1 min-w-[200px]">
          <Search class="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
          <input v-model="search" type="text" placeholder="Cari nama cabang, kode, atau klaster..." class="corp-input pl-8 text-slate-800 dark:text-slate-100" />
        </div>
        <select v-model="filterArea" @change="filterCluster = ''" class="corp-select text-slate-800 dark:text-slate-100">
          <option value="">Semua Area (59)</option>
          <option value="Indonesia Barat">Staff Event 1 – Barat (30)</option>
          <option value="Indonesia Timur">Staff Event 2 – Timur (29)</option>
        </select>
        <select v-model="filterCluster" class="corp-select text-slate-800 dark:text-slate-100">
          <option value="">Semua Klaster</option>
          <option v-for="c in clusters" :key="c" :value="c">{{ c }}</option>
        </select>
        <select v-model="filterTier" class="corp-select text-slate-800 dark:text-slate-100">
          <option value="">Semua Tier</option>
          <option value="A">Tier A</option>
          <option value="B">Tier B</option>
          <option value="C">Tier C</option>
        </select>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-2.5">No</th>
              <th class="px-4 py-2.5">Staff Event</th>
              <th class="px-4 py-2.5">Klaster</th>
              <th class="px-4 py-2.5">Cabang</th>
              <th class="px-4 py-2.5">Tier</th>
              <th class="px-4 py-2.5">Target Peserta / Leads</th>
              <th class="px-4 py-2.5">Sinkronisasi DB Lama</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="b in paginatedBranches" :key="b.no" class="hover:bg-[#F3F5F7]/60 dark:hover:bg-slate-800/40">
              <td class="px-4 py-2 font-mono text-[#64748B]">{{ b.no }}</td>
              <td class="px-4 py-2">
                <CorpStatusBadge
                  :label="`${b.staffSlot} – ${b.area === 'Indonesia Barat' ? 'BARAT' : 'TIMUR'}`"
                  :variant="b.area === 'Indonesia Barat' ? 'navy' : 'warning'"
                />
              </td>
              <td class="px-4 py-2">{{ b.cluster }}</td>
              <td class="px-4 py-2 font-semibold text-[#263445] dark:text-white">
                {{ b.name }}
                <span class="text-[11px] font-mono font-normal text-[#64748B] ml-1">({{ b.code }})</span>
              </td>
              <td class="px-4 py-2">
                <CorpStatusBadge :label="`Tier ${b.tier}`" :variant="b.tier === 'A' ? 'success' : b.tier === 'B' ? 'warning' : 'neutral'" />
              </td>
              <td class="px-4 py-2 tabular-nums">
                {{ TIER_KPI_TARGETS[b.tier].pesertaHadir }} peserta · {{ TIER_KPI_TARGETS[b.tier].leadsValid }} leads
              </td>
              <td class="px-4 py-2">
                <span v-if="!b.inCurrentDb" class="text-red-600 font-semibold">{{ b.dbNote }}</span>
                <span v-else-if="b.dbNote" class="text-amber-700 dark:text-amber-300">{{ b.dbNote }}</span>
                <span v-else class="text-emerald-700 dark:text-emerald-300">Tersedia di DB</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <CorpPagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-items="filteredBranches.length"
      />
    </div>

    <!-- Role & Access Matrix (BRD 4.3) -->
    <div class="corp-surface overflow-hidden">
      <div class="corp-panel-header">
        <h2 class="text-sm font-semibold text-[#263445] dark:text-white">Matriks Peran &amp; Hak Akses (BRD Bagian 4.3)</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left">
          <thead class="corp-table-head">
            <tr>
              <th class="px-4 py-2.5">Peran</th>
              <th class="px-4 py-2.5">Tanggung Jawab</th>
              <th class="px-4 py-2.5">Hak Akses</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="r in roleMatrix" :key="r.role">
              <td class="px-4 py-2.5 font-semibold text-[#203B5B] dark:text-white whitespace-nowrap">{{ r.role }}</td>
              <td class="px-4 py-2.5 text-[#263445] dark:text-slate-300">{{ r.responsibility }}</td>
              <td class="px-4 py-2.5 text-[#64748B]">{{ r.access }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

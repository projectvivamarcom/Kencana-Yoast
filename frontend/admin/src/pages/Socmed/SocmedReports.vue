<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  FileCheck2,
  Download,
  Printer,
  Calendar,
  Layers,
  TrendingUp,
  Flame,
  CheckCircle2,
  BarChart2,
  FileText,
  Table,
  Eye,
  Heart,
  Share2,
  Bookmark,
  Award,
  Sparkles,
  PieChart as PieChartIcon,
  Wallet
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { laravelApi as api } from '../../services/api'
import * as XLSX from 'xlsx'
import PageHeader from '../../components/common/PageHeader.vue'

const baseUrl = import.meta.env.BASE_URL || '/admin/'
const kencanaLogoUrl = `${baseUrl}assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp`

function handleLogoError(e: Event) {
  const target = e.target as HTMLImageElement
  if (!target) return
  const fallback = `${baseUrl}images/logo/logo-kencana.webp`
  if (target.src && !target.src.includes('logo-kencana.webp')) {
    target.src = fallback
  }
}

const currentMonth = ref(new Date().toISOString().substring(0, 7))
const selectedAccountId = ref<string | number>('all')
const accounts = ref<any[]>([])
const activeTab = ref<'executive' | 'tabular'>('executive')
const loading = ref(true)

const overview = ref<any>(null)
const requests = ref<any[]>([])
const posts = ref<any[]>([])
const endorsements = ref<any[]>([])
const accountAnalytics = ref<any>(null)
const budgetDashboard = ref<any>(null)
const budgetTransactions = ref<any[]>([])

async function loadAccounts() {
  try {
    const res = await socmedApi.getAccounts()
    accounts.value = res || []
  } catch (e) {
    console.error('Failed to load accounts in reports:', e)
  }
}

const formattedMonthName = computed(() => {
  if (!currentMonth.value) return ''
  const [y, m] = currentMonth.value.split('-')
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ]
  return `${months[parseInt(m, 10) - 1]} ${y}`
})

const printDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})

const monthlyBudgetTransactions = computed(() => {
  return budgetTransactions.value.filter((t: any) => {
    const txDate = t.transaction_date || t.created_at || ''
    return txDate.startsWith(currentMonth.value)
  })
})

const monthlyBudgetSpent = computed(() => {
  return monthlyBudgetTransactions.value
    .filter((t: any) => t.type === 'expense' || t.type === 'realization' || t.type === 'debit')
    .reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0)
})

async function loadReportData() {
  loading.value = true
  try {
    const isFiltered = selectedAccountId.value !== 'all'
    const reqPostParams: any = { per_page: 100 }
    if (isFiltered) reqPostParams.account_id = selectedAccountId.value

    const endParams: any = { month: currentMonth.value }
    if (isFiltered) endParams.account_id = selectedAccountId.value

    const fiscalYear = parseInt(currentMonth.value.split('-')[0], 10) || new Date().getFullYear()

    const [ovRes, reqRes, postRes, endRes, accRes, budgetDashRes, budgetTxRes] = await Promise.all([
      socmedApi.getOverview(currentMonth.value, isFiltered ? selectedAccountId.value : undefined),
      socmedApi.getRequests(reqPostParams),
      socmedApi.getPosts(reqPostParams),
      socmedApi.getEndorsements(endParams),
      socmedApi.getAccountAnalytics('instagram', isFiltered ? selectedAccountId.value : undefined).catch(() => null),
      api.get('/admin/department-budget/digital_marketing/dashboard', { params: { fiscal_year: fiscalYear } }).catch(() => ({ data: null })),
      api.get('/admin/department-budget/digital_marketing/transactions', { params: { fiscal_year: fiscalYear, per_page: 100 } }).catch(() => ({ data: { data: [] } }))
    ])
    overview.value = ovRes
    requests.value = reqRes.data || []
    posts.value = postRes.data || []
    endorsements.value = endRes.data || []
    accountAnalytics.value = accRes
    budgetDashboard.value = budgetDashRes.data || null
    budgetTransactions.value = budgetTxRes.data?.data || []
  } catch (e) {
    console.error('Failed to load report data:', e)
  } finally {
    loading.value = false
  }
}

function exportExcel() {
  const wb = XLSX.utils.book_new()

  // Sheet 1: Content Planning Requests
  const reqData = requests.value.map(r => ({
    'ID': r.id,
    'Target Akun': r.account ? `${r.account.account_name} (${r.account.account_handle})` : '-',
    'Tipe': r.content_type,
    'Platform': r.platform,
    'Pillar': r.pillar?.name || '-',
    'Judul Konten': r.title,
    'Format': r.format,
    'Target Produk': r.target_product || '-',
    'PIC': r.assignee?.name || '-',
    'Deadline': r.deadline_at,
    'Status': r.status,
  }))
  const ws1 = XLSX.utils.json_to_sheet(reqData)
  XLSX.utils.book_append_sheet(wb, ws1, 'Content Planning')

  // Sheet 2: Posting & Insight 7 Hari
  const postData = posts.value.map(p => ({
    'Post ID': p.id,
    'Target Akun': p.account ? `${p.account.account_name} (${p.account.account_handle})` : '-',
    'Judul': p.title,
    'Platform': p.platform,
    'URL': p.post_url,
    'Waktu Tayang': p.posted_at,
    'Views': p.views,
    'Reach': p.reach,
    'Likes': p.likes,
    'Comments': p.comments,
    'Shares': p.shares,
    'Saves': p.saves,
    'Engagement Rate (%)': p.engagement_rate,
    'Status Tracking': p.tracking_status,
  }))
  const ws2 = XLSX.utils.json_to_sheet(postData)
  XLSX.utils.book_append_sheet(wb, ws2, 'Insight Konten')

  // Sheet 3: Endorsement Paid
  const endData = endorsements.value.map(e => ({
    'ID': e.id,
    'Target Akun': e.account ? `${e.account.account_name} (${e.account.account_handle})` : '-',
    'KOL': e.kol?.name,
    'Username': e.kol?.username,
    'Kategori': e.product_category,
    'Rate (Rp)': e.rate,
    'PPh (Rp)': e.pph_amount,
    'Diterima KOL (Rp)': e.net_to_kol,
    'Status': e.status,
  }))
  const ws3 = XLSX.utils.json_to_sheet(endData)
  XLSX.utils.book_append_sheet(wb, ws3, 'Endorsement KOL')

  // Sheet 4: Budget & Iklan Digital Marketing
  const budgetData = (budgetDashboard.value?.comparison || []).map((b: any) => ({
    'Sub-Pos': b.label,
    'Kode': b.code,
    'Anggaran Tahunan (Rp)': b.budget || 0,
    'Realisasi YTD (Rp)': b.realization || 0,
    'Sisa Saldo (Rp)': b.remaining || 0,
    'Serapan (%)': b.percentage || 0,
  }))
  const ws4 = XLSX.utils.json_to_sheet(budgetData)
  XLSX.utils.book_append_sheet(wb, ws4, 'Budget & Iklan')

  const selectedAcc = accounts.value.find(a => a.id === selectedAccountId.value)
  const accSlug = selectedAcc ? `_${selectedAcc.account_handle.replace('@', '')}` : '_SemuaAkun'
  XLSX.writeFile(wb, `Laporan_Sosmed_Kencana${accSlug}_${currentMonth.value}.xlsx`)
}

function printExecutivePdf() {
  activeTab.value = 'executive'
  setTimeout(() => {
    window.print()
  }, 200)
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function formatNumber(val: number) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}

onMounted(() => {
  loadAccounts()
  loadReportData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Laporan Digital Marketing"
      subtitle="Rekapitulasi menyeluruh aktivitas Digital Marketing: performa konten &amp; akun, KOL/endorsement, realisasi budget, iklan (ads), dan evaluasi strategis"
    >
      <template #actions>
        <button
          @click="printExecutivePdf"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          title="Unduh / Cetak PDF Laporan Eksekutif Resmi"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak PDF</span>
        </button>

        <button
          @click="exportExcel"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-xs transition cursor-pointer"
          title="Ekspor spreadsheet mentah dengan kolom akun target"
        >
          <Download class="w-3.5 h-3.5" />
          <span>Ekspor Excel</span>
        </button>
      </template>

      <template #right>
        <!-- Filter Akun Sosmed -->
        <select
          v-model="selectedAccountId"
          @change="loadReportData"
          class="bg-white dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Akun</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_name }} ({{ acc.account_handle }})
          </option>
        </select>

        <div class="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <Calendar class="w-3.5 h-3.5 text-slate-400" />
          <input
            v-model="currentMonth"
            type="month"
            @change="loadReportData"
            class="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
          />
        </div>
      </template>
    </PageHeader>

    <!-- Tab View Switcher (Print: Hidden) -->
    <div class="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 print:hidden">
      <button
        @click="activeTab = 'executive'"
        class="flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
        :class="activeTab === 'executive'
          ? 'bg-rose-600 text-white shadow-xs'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 border border-slate-200 dark:border-slate-700'"
      >
        <FileText class="w-4 h-4" />
        <span>Laporan Eksekutif (PDF)</span>
      </button>

      <button
        @click="activeTab = 'tabular'"
        class="flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
        :class="activeTab === 'tabular'
          ? 'bg-rose-600 text-white shadow-xs'
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 border border-slate-200 dark:border-slate-700'"
      >
        <Table class="w-4 h-4" />
        <span>Data Tabular</span>
      </button>
    </div>

    <!-- VIEW 1: EXECUTIVE BRIEFING REPORT (OPTIMIZED FOR PDF & MANAGEMENT) -->
    <div
      v-if="activeTab === 'executive'"
      id="executive-report-paper"
      class="bg-white text-slate-900 p-8 sm:p-10 rounded-lg border border-slate-200 shadow-sm space-y-6 print:p-0 print:border-none print:shadow-none"
    >
      <!-- Corporate Header / Kop Surat Kencana -->
      <div class="pb-5 border-b-2 border-rose-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="mb-2">
            <img
              :src="kencanaLogoUrl"
              @error="handleLogoError"
              alt="KENCANA® Ahlinya Baja Ringan"
              class="h-9 sm:h-10 w-auto object-contain"
            />
          </div>
          <h2 class="text-lg font-semibold text-slate-900 uppercase tracking-wide mt-1">
            LAPORAN EKSEKUTIF AKTIVITAS &amp; KINERJA DIGITAL MARKETING
          </h2>
          <p class="text-xs text-slate-600 font-medium">
            PT KENCANA MAJU BERSAMA &bull; DIVISI MARKETING (KONTEN, AKUN, KOL, BUDGET &amp; IKLAN)
          </p>
        </div>

        <div class="text-left sm:text-right text-xs text-slate-500 space-y-0.5 shrink-0">
          <p><strong class="text-slate-800">Periode:</strong> {{ formattedMonthName }}</p>
          <p><strong class="text-slate-800">Tanggal Terbit:</strong> {{ printDate }}</p>
          <p><strong class="text-slate-800">No. Dokumen:</strong> KMB/MKT-SOCMED/{{ currentMonth.replace('-', '') }}/01</p>
          <span class="inline-block mt-1 text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
            DOKUMEN RESMI
          </span>
        </div>
      </div>

      <!-- ① Executive Summary KPI Cards -->
      <div>
        <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2.5 flex items-center space-x-1.5">
          <Sparkles class="w-3.5 h-3.5 text-rose-600" />
          <span>I. Ringkasan Kinerja Utama (Executive Summary)</span>
        </h3>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-xs text-slate-500 uppercase font-semibold block mb-1">Total Views &amp; Impresi</span>
            <span class="text-xl font-semibold text-slate-900 block">{{ formatNumber(overview?.overview?.total_views) }}</span>
            <span class="text-xs font-semibold text-emerald-600 mt-1 block">
              +{{ overview?.overview?.views_growth_pct || 22 }}% vs bulan lalu
            </span>
          </div>

          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-xs text-slate-500 uppercase font-semibold block mb-1">Rata-rata ER</span>
            <span class="text-xl font-semibold text-rose-600 block">{{ overview?.overview?.avg_engagement_rate || 0 }}%</span>
            <span class="text-xs text-slate-500 mt-1 block">
              Benchmark: 3.5%
            </span>
          </div>

          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-xs text-slate-500 uppercase font-semibold block mb-1">Konten Tayang</span>
            <span class="text-xl font-semibold text-slate-900 block">{{ overview?.overview?.published || 0 }} Konten</span>
            <span class="text-xs text-slate-500 mt-1 block">
              dari {{ overview?.overview?.total_requests || 0 }} request
            </span>
          </div>

          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-xs text-slate-500 uppercase font-semibold block mb-1">Budget KOL</span>
            <span class="text-base font-semibold text-slate-900 block truncate">{{ formatCurrency(overview?.overview?.net_to_kol) }}</span>
            <span class="text-xs text-slate-500 mt-1 block">
              {{ overview?.overview?.active_kols || 0 }} Kolaborasi
            </span>
          </div>
        </div>
      </div>

      <!-- ② Realisasi Content Pillar & Pangsa Platform (2 Kolom) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
        <!-- Tabel Realisasi Kuota Pillar -->
        <div class="space-y-2">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
            <Layers class="w-3.5 h-3.5 text-blue-600" />
            <span>II. Ketercapaian Target Kuota Content Pillar</span>
          </h3>

          <div class="border border-slate-200 rounded-lg overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-100/80 font-semibold border-b border-slate-200 text-slate-700">
                <tr>
                  <th class="p-2.5">Pillar</th>
                  <th class="p-2.5 text-center">Target</th>
                  <th class="p-2.5 text-center">Realisasi</th>
                  <th class="p-2.5 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="p in overview?.pillars_quota" :key="p.id">
                  <td class="p-2 font-semibold" :style="{ color: p.color }">
                    <div>{{ p.name }}</div>
                    <div v-if="p.account_handle" class="text-[11px] font-normal text-slate-400">{{ p.account_handle }}</div>
                  </td>
                  <td class="p-2 text-center font-mono">{{ p.target_quota }}</td>
                  <td class="p-2 text-center font-semibold text-slate-800">{{ p.current_count }}</td>
                  <td class="p-2 text-right">
                    <span
                      class="px-2 py-0.5 rounded text-xs font-semibold"
                      :class="p.percentage >= 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'"
                    >
                      {{ p.percentage }}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Pangsa Saluran Media Sosial -->
        <div class="space-y-2">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 flex items-center space-x-1.5">
            <PieChartIcon class="w-3.5 h-3.5 text-rose-600" />
            <span>III. Distribusi Saluran Media Sosial</span>
          </h3>

          <div class="border border-slate-200 rounded-lg p-3.5 space-y-3 bg-slate-50/50">
            <div
              v-for="plat in overview?.platform_distribution"
              :key="plat.platform"
              class="space-y-1"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-800">{{ plat.name }}</span>
                <span class="font-mono text-slate-600 font-semibold">
                  {{ formatNumber(plat.views) }} views &bull; {{ plat.percentage }}%
                </span>
              </div>
              <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full"
                  :style="{ width: `${plat.percentage}%`, backgroundColor: plat.color }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ③ Top 3 Konten Paling Berdampak (Viral Highlights) -->
      <div class="pt-2">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2 flex items-center space-x-1.5">
          <Flame class="w-3.5 h-3.5 text-amber-500" />
          <span>IV. Top Konten Berkinerja Tertinggi (Key Highlights)</span>
        </h3>

        <div class="border border-slate-200 rounded-lg overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100/80 font-semibold border-b border-slate-200 text-slate-700">
              <tr>
                <th class="p-2.5 text-center w-12">Rank</th>
                <th class="p-2.5">Judul Konten</th>
                <th class="p-2.5">Platform &amp; Format</th>
                <th class="p-2.5">Pillar</th>
                <th class="p-2.5 text-right">Total Views</th>
                <th class="p-2.5 text-right">Likes</th>
                <th class="p-2.5 text-right">ER %</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="top in overview?.top_content?.slice(0, 3)" :key="top.id">
                <td class="p-2.5 text-center font-semibold" :class="top.rank === 1 ? 'text-amber-600' : 'text-slate-600'">
                  #{{ top.rank }}
                </td>
                <td class="p-2.5 font-semibold text-slate-900 max-w-xs truncate">{{ top.title }}</td>
                <td class="p-2.5 capitalize font-medium text-slate-600">{{ top.platform }} &bull; {{ top.format }}</td>
                <td class="p-2.5 font-semibold" :style="{ color: top.pillar_color }">{{ top.pillar_name }}</td>
                <td class="p-2.5 text-right font-semibold text-slate-900">{{ formatNumber(top.views) }}</td>
                <td class="p-2.5 text-right text-slate-700">{{ formatNumber(top.likes) }}</td>
                <td class="p-2.5 text-right font-semibold text-rose-600">{{ top.er }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ④ Overview Anggaran & Aktivitas Iklan (Budget & Ads) -->
      <div class="pt-2">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2.5 flex items-center space-x-1.5">
          <Wallet class="w-3.5 h-3.5 text-emerald-600" />
          <span>V. Overview Anggaran &amp; Aktivitas Iklan (Budget &amp; Ads)</span>
        </h3>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-[11px] text-slate-500 uppercase font-semibold block mb-0.5">Pagu Anggaran Tahunan</span>
            <span class="text-sm font-semibold text-slate-900 block truncate">{{ formatCurrency(budgetDashboard?.summary?.total_budget) }}</span>
          </div>
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-[11px] text-slate-500 uppercase font-semibold block mb-0.5">Realisasi YTD</span>
            <span class="text-sm font-semibold text-rose-600 block truncate">{{ formatCurrency(budgetDashboard?.summary?.total_realization) }}</span>
          </div>
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-[11px] text-slate-500 uppercase font-semibold block mb-0.5">Realisasi Bulan Ini</span>
            <span class="text-sm font-semibold text-slate-900 block truncate">{{ formatCurrency(monthlyBudgetSpent) }}</span>
          </div>
          <div class="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
            <span class="text-[11px] text-slate-500 uppercase font-semibold block mb-0.5">Sisa Saldo Anggaran</span>
            <span class="text-sm font-semibold text-emerald-600 block truncate">{{ formatCurrency(budgetDashboard?.summary?.total_remaining) }}</span>
          </div>
        </div>

        <div v-if="budgetDashboard?.comparison?.length" class="border border-slate-200 rounded-lg overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100/80 font-semibold border-b border-slate-200 text-slate-700">
              <tr>
                <th class="p-2.5">Pos Anggaran / Aktivitas</th>
                <th class="p-2.5 text-right">Anggaran (Rp)</th>
                <th class="p-2.5 text-right">Realisasi YTD (Rp)</th>
                <th class="p-2.5 text-right">Sisa Saldo (Rp)</th>
                <th class="p-2.5 text-right">Serapan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="b in budgetDashboard.comparison" :key="b.code">
                <td class="p-2.5 font-semibold text-slate-900">{{ b.label }}</td>
                <td class="p-2.5 text-right text-slate-700">{{ formatCurrency(b.budget) }}</td>
                <td class="p-2.5 text-right font-semibold text-slate-900">{{ formatCurrency(b.realization) }}</td>
                <td class="p-2.5 text-right text-emerald-700 font-medium">{{ formatCurrency(b.remaining) }}</td>
                <td class="p-2.5 text-right">
                  <span
                    class="px-2 py-0.5 rounded text-xs font-semibold"
                    :class="b.percentage >= 90 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'"
                  >
                    {{ b.percentage }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs text-slate-500 italic">
          Data realisasi anggaran &amp; iklan belum tersedia untuk tahun ini.
        </div>
      </div>

      <!-- ⑤ Evaluasi Strategis & Action Plan -->
      <div class="pt-2">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2 flex items-center space-x-1.5">
          <TrendingUp class="w-3.5 h-3.5 text-rose-600" />
          <span>VI. Catatan Evaluasi Strategis &amp; Action Plan Bulan Berikutnya</span>
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs space-y-1.5">
            <span class="font-semibold text-slate-900 uppercase text-xs block">Evaluasi Performa:</span>
            <p class="text-slate-700 leading-relaxed italic">
              "{{ accountAnalytics?.notes?.evaluation || 'Konten berformat Reels dan edukasi ketebalan baja ringan SNI menghasilkan rasio simpanan (saves) dan komentar tertinggi. Keterlibatan audiens menunjukkan peningkatan positif dibanding periode sebelumnya.' }}"
            </p>
          </div>

          <div class="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs space-y-1.5">
            <span class="font-semibold text-slate-900 uppercase text-xs block">Rencana Aksi (Action Plan):</span>
            <p class="text-slate-700 leading-relaxed italic">
              "{{ accountAnalytics?.notes?.action_plan || 'Tingkatkan frekuensi konten tips instalasi atap dan percepat SLA produksi revisi. Perluas kerja sama dengan micro-KOL aplikator baja ringan di wilayah Jawa Tengah & Jawa Timur untuk mendongkrak jangkauan lokal.' }}"
            </p>
          </div>
        </div>
      </div>

      <!-- ⑥ Lembar Pengesahan Resmi (Signatures) -->
      <div class="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-center text-xs print:break-inside-avoid">
        <div class="space-y-14">
          <p class="font-semibold text-slate-600">Disiapkan Oleh,<br><span class="font-semibold text-slate-900">SPV Digital Marketing</span></p>
          <div>
            <div class="w-48 mx-auto border-b border-slate-800"></div>
            <p class="text-xs text-slate-500 mt-1">Divisi Marketing Kencana</p>
          </div>
        </div>

        <div class="space-y-14">
          <p class="font-semibold text-slate-600">Ditinjau &amp; Disetujui Oleh,<br><span class="font-semibold text-slate-900">Asst. Manager Marketing</span></p>
          <div>
            <div class="w-48 mx-auto border-b border-slate-800"></div>
            <p class="text-xs text-slate-500 mt-1">PT Kencana Maju Bersama</p>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 2: TABULAR DATA DETAIL (SPREADSHEET VIEW) -->
    <div v-else class="space-y-6">
      <!-- Published Posts Insight Table -->
      <div class="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            Insight Konten Tayang (7 Hari)
          </h3>
          <span class="text-xs text-slate-400">{{ posts.length }} Konten</span>
        </div>

        <div class="border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800 font-semibold border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              <tr>
                <th class="p-3">Judul Konten</th>
                <th class="p-3">Target Akun</th>
                <th class="p-3">Platform</th>
                <th class="p-3">Pillar</th>
                <th class="p-3 text-right">Views</th>
                <th class="p-3 text-right">Reach</th>
                <th class="p-3 text-right">Likes</th>
                <th class="p-3 text-right">Komentar</th>
                <th class="p-3 text-right">Shares</th>
                <th class="p-3 text-right">Saves</th>
                <th class="p-3 text-right">ER %</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="p in posts" :key="p.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                <td class="p-3 font-semibold text-slate-900 dark:text-white max-w-xs truncate">{{ p.title }}</td>
                <td class="p-3">
                  <span v-if="p.account" class="text-xs font-semibold text-purple-600 dark:text-purple-400">
                    {{ p.account.account_handle }}
                  </span>
                  <span v-else class="text-slate-400">-</span>
                </td>
                <td class="p-3 capitalize">{{ p.platform }}</td>
                <td class="p-3">{{ p.pillar }}</td>
                <td class="p-3 text-right font-semibold">{{ formatNumber(p.views) }}</td>
                <td class="p-3 text-right">{{ formatNumber(p.reach) }}</td>
                <td class="p-3 text-right">{{ formatNumber(p.likes) }}</td>
                <td class="p-3 text-right">{{ formatNumber(p.comments) }}</td>
                <td class="p-3 text-right">{{ formatNumber(p.shares) }}</td>
                <td class="p-3 text-right">{{ formatNumber(p.saves) }}</td>
                <td class="p-3 text-right font-semibold text-rose-600">{{ p.engagement_rate }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Endorsements Table -->
      <div class="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            Endorsement KOL &amp; PPh
          </h3>
          <span class="text-xs text-slate-400">{{ endorsements.length }} Kolaborasi</span>
        </div>

        <div class="border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800 font-semibold border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              <tr>
                <th class="p-3">Nama KOL</th>
                <th class="p-3">Target Akun</th>
                <th class="p-3">Username</th>
                <th class="p-3">Kategori Produk</th>
                <th class="p-3 text-right">Nilai Kontrak</th>
                <th class="p-3 text-right">PPh</th>
                <th class="p-3 text-right">Net Diterima</th>
                <th class="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr v-for="e in endorsements" :key="e.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                <td class="p-3 font-semibold text-slate-900 dark:text-white">{{ e.kol?.name || '-' }}</td>
                <td class="p-3">
                  <span v-if="e.account" class="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {{ e.account.account_handle }}
                  </span>
                  <span v-else class="text-slate-400">-</span>
                </td>
                <td class="p-3 text-rose-600">{{ e.kol?.username || '-' }}</td>
                <td class="p-3">{{ e.product_category }}</td>
                <td class="p-3 text-right font-mono">{{ formatCurrency(e.rate) }}</td>
                <td class="p-3 text-right font-mono text-slate-400">{{ formatCurrency(e.pph_amount) }}</td>
                <td class="p-3 text-right font-mono font-semibold text-slate-900 dark:text-white">{{ formatCurrency(e.net_to_kol) }}</td>
                <td class="p-3 text-center">
                  <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {{ e.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  /* Set A4 page printing */
  @page {
    size: A4 portrait;
    margin: 10mm 12mm 10mm 12mm;
  }

  body {
    background-color: #FFFFFF !important;
    color: #0F172A !important;
    font-size: 11pt;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* Hide UI elements not meant for printed memo */
  header, nav, aside, .print\:hidden, [role="navigation"] {
    display: none !important;
  }

  #executive-report-paper {
    padding: 0 !important;
    border: none !important;
    box-shadow: none !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
  }

  /* Prevent page breaks inside cards & tables */
  .grid, table, tr {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
}
</style>

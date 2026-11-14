<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  FileCheck2,
  Download,
  Printer,
  Calendar,
  Layers,
  TrendingUp,
  Flame,
  CheckCircle2,
  BarChart2
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import * as XLSX from 'xlsx'

const currentMonth = ref(new Date().toISOString().substring(0, 7))
const loading = ref(true)
const overview = ref<any>(null)
const requests = ref<any[]>([])
const posts = ref<any[]>([])
const endorsements = ref<any[]>([])

async function loadReportData() {
  loading.value = true
  try {
    const [ovRes, reqRes, postRes, endRes] = await Promise.all([
      socmedApi.getOverview(currentMonth.value),
      socmedApi.getRequests({ per_page: 100 }),
      socmedApi.getPosts({ per_page: 100 }),
      socmedApi.getEndorsements({ month: currentMonth.value })
    ])
    overview.value = ovRes
    requests.value = reqRes.data
    posts.value = postRes.data
    endorsements.value = endRes.data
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

  XLSX.writeFile(wb, `Laporan_Sosmed_Kencana_${currentMonth.value}.xlsx`)
}

function printReport() {
  window.print()
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function formatNumber(val: number) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}

onMounted(() => {
  loadReportData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
            <FileCheck2 class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Laporan Eksekutif Sosial Media &amp; Endorsement
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Rekapitulasi performa bulanan, kuota pillar, efektivitas konten, dan budget endorsement untuk manajemen
            </p>
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-3">
        <input
          v-model="currentMonth"
          type="month"
          @change="loadReportData"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
        />

        <button
          @click="exportExcel"
          class="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs"
        >
          <Download class="w-4 h-4" />
          <span>Export Excel</span>
        </button>

        <button
          @click="printReport"
          class="flex items-center space-x-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs"
        >
          <Printer class="w-4 h-4" />
          <span>Cetak PDF</span>
        </button>
      </div>
    </div>

    <!-- Printable Report View -->
    <div class="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
      <div class="text-center pb-4 border-b border-slate-200">
        <h2 class="text-lg font-black text-slate-900 uppercase tracking-wider">
          LAPORAN CONTENT PLANNING &amp; ANALYTICS SOSIAL MEDIA
        </h2>
        <p class="text-xs text-slate-600 font-medium">PT KENCANA MAJU BERSAMA &bull; DIVISI MARKETING</p>
        <p class="text-[11px] text-slate-400">Periode: {{ currentMonth }}</p>
      </div>

      <!-- Overview Cards in Report -->
      <div class="grid grid-cols-4 gap-4 text-center">
        <div class="p-4 rounded-xl bg-slate-50 border">
          <span class="text-[10px] text-slate-500 block uppercase font-bold">Total Request</span>
          <span class="text-xl font-bold text-slate-900">{{ overview?.overview?.total_requests || 0 }}</span>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border">
          <span class="text-[10px] text-slate-500 block uppercase font-bold">Views Dilacak</span>
          <span class="text-xl font-bold text-slate-900">{{ formatNumber(overview?.overview?.total_views) }}</span>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border">
          <span class="text-[10px] text-slate-500 block uppercase font-bold">Rata-rata ER</span>
          <span class="text-xl font-bold text-rose-600">{{ overview?.overview?.avg_engagement_rate || 0 }}%</span>
        </div>
        <div class="p-4 rounded-xl bg-slate-50 border">
          <span class="text-[10px] text-slate-500 block uppercase font-bold">Budget Endorsement</span>
          <span class="text-lg font-bold text-slate-900">{{ formatCurrency(overview?.overview?.endorsement_budget) }}</span>
        </div>
      </div>

      <!-- Pillar Realization Table in Report -->
      <div>
        <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Realisasi Kuota Content Pillar</h3>
        <div class="border rounded-xl overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 font-semibold border-b">
              <tr>
                <th class="p-2.5">Content Pillar</th>
                <th class="p-2.5 text-center">Target Kuota</th>
                <th class="p-2.5 text-center">Realisasi Konten</th>
                <th class="p-2.5 text-right">Persentase Capaian</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="p in overview?.pillars_quota" :key="p.id">
                <td class="p-2.5 font-bold" :style="{ color: p.color }">{{ p.name }}</td>
                <td class="p-2.5 text-center font-mono">{{ p.target_quota }}</td>
                <td class="p-2.5 text-center font-bold">{{ p.current_count }}</td>
                <td class="p-2.5 text-right font-bold">{{ p.percentage }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Published Posts Insight Table -->
      <div>
        <h3 class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Rekap Insight Konten yang Tayang</h3>
        <div class="border rounded-xl overflow-hidden">
          <table class="w-full text-left text-[11px]">
            <thead class="bg-slate-50 font-semibold border-b">
              <tr>
                <th class="p-2.5">Judul Konten</th>
                <th class="p-2.5">Platform</th>
                <th class="p-2.5">Pillar</th>
                <th class="p-2.5 text-right">Views</th>
                <th class="p-2.5 text-right">Likes</th>
                <th class="p-2.5 text-right">Komentar</th>
                <th class="p-2.5 text-right">Shares</th>
                <th class="p-2.5 text-right">Saves</th>
                <th class="p-2.5 text-right">ER %</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-for="p in posts" :key="p.id">
                <td class="p-2.5 font-semibold text-slate-800">{{ p.title }}</td>
                <td class="p-2.5 capitalize">{{ p.platform }}</td>
                <td class="p-2.5">{{ p.pillar }}</td>
                <td class="p-2.5 text-right font-bold">{{ formatNumber(p.views) }}</td>
                <td class="p-2.5 text-right">{{ formatNumber(p.likes) }}</td>
                <td class="p-2.5 text-right">{{ formatNumber(p.comments) }}</td>
                <td class="p-2.5 text-right">{{ formatNumber(p.shares) }}</td>
                <td class="p-2.5 text-right">{{ formatNumber(p.saves) }}</td>
                <td class="p-2.5 text-right font-bold text-rose-600">{{ p.engagement_rate }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

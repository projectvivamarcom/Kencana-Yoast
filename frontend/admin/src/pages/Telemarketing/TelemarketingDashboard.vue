<template>
  <div class="p-4 md:p-6 space-y-5 bg-slate-50 min-h-screen">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <PhoneCall class="w-6 h-6 text-blue-700" />
          CRM &amp; Sales Performance Telemarketing
        </h1>
        <p class="text-xs text-slate-500 mt-0.5">
          Monitoring KPI, tren omset, target sales, dan jadwal follow-up siklus 3 bulan
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 print:hidden">
        <span v-if="loading" class="text-xs text-slate-500 flex items-center gap-1.5 mr-2">
          <Loader2 class="w-4 h-4 animate-spin text-blue-600" /> Memuat data...
        </span>
        <button
          @click="exportCSV"
          class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 flex items-center gap-1.5"
        >
          <Download class="w-3.5 h-3.5" /> Ekspor CSV
        </button>
        <button
          @click="printDashboard"
          class="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 flex items-center gap-1.5"
        >
          <Printer class="w-3.5 h-3.5" /> Cetak / PDF
        </button>
      </div>
    </div>

    <!-- Error Banner -->
    <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs">
      {{ errorMsg }}
    </div>

    <!-- Main Grid -->
    <div class="grid grid-cols-1 xl:grid-cols-4 gap-5">
      <!-- Left: KPI + Charts -->
      <div class="xl:col-span-3 space-y-5">
        <!-- 5 KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 border-l-4 border-l-blue-600">
            <div class="text-[11px] uppercase font-semibold tracking-wider text-slate-400">Total Omset Sales</div>
            <div class="text-lg font-bold text-slate-900 mt-1.5 truncate tabular-nums">{{ formatRupiah(dashboardData.kpi.totalSales) }}</div>
          </div>
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 border-l-4 border-l-cyan-500">
            <div class="text-[11px] uppercase font-semibold tracking-wider text-slate-400">Total Leads</div>
            <div class="text-lg font-bold text-slate-900 mt-1.5 tabular-nums">{{ dashboardData.kpi.totalLeads.toLocaleString('id-ID') }}</div>
          </div>
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 border-l-4 border-l-emerald-500">
            <div class="text-[11px] uppercase font-semibold tracking-wider text-slate-400">Leads Closing</div>
            <div class="text-lg font-bold text-emerald-700 mt-1.5 tabular-nums">{{ dashboardData.kpi.leadsClosing.toLocaleString('id-ID') }}</div>
          </div>
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 border-l-4 border-l-indigo-500">
            <div class="text-[11px] uppercase font-semibold tracking-wider text-slate-400">Win Rate</div>
            <div class="text-lg font-bold text-indigo-700 mt-1.5 tabular-nums">{{ dashboardData.kpi.winRate }}%</div>
          </div>
          <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 border-l-4 border-l-slate-600 col-span-2 sm:col-span-1">
            <div class="text-[11px] uppercase font-semibold tracking-wider text-slate-400">Total Transaksi</div>
            <div class="text-lg font-bold text-slate-900 mt-1.5 tabular-nums">{{ dashboardData.kpi.totalTransactions.toLocaleString('id-ID') }}</div>
          </div>
        </div>

        <!-- 4 Charts -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <h3 class="text-sm font-semibold text-slate-600 mb-3">Tren Performa Omset Bulanan</h3>
            <div class="relative h-60"><canvas ref="trendCanvas"></canvas></div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <h3 class="text-sm font-semibold text-slate-600 mb-3">Tren Jumlah Transaksi Order Bulanan</h3>
            <div class="relative h-60"><canvas ref="transactionCanvas"></canvas></div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <h3 class="text-sm font-semibold text-slate-600 mb-3">Status Transaksi (Order vs Belum Order)</h3>
            <div class="relative h-60"><canvas ref="pipelineCanvas"></canvas></div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <h3 class="text-sm font-semibold text-slate-600 mb-3">Sumber Prospek Type (Lead Unik)</h3>
            <div class="relative h-60"><canvas ref="prospekCanvas"></canvas></div>
          </div>
        </div>
      </div>

      <!-- Right Sidebar: Filters + Omset & Target Sales -->
      <div class="bg-white rounded-xl p-4 shadow-sm border border-slate-100 space-y-4 print:hidden">
        <h3 class="text-sm font-bold text-blue-900 border-b border-slate-100 pb-2">Filter Data</h3>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Tahun</label>
          <select v-model="filters.year" @change="loadData" class="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Tahun</option>
            <option v-for="y in yearOptions" :key="y" :value="String(y)">{{ y }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Dasar Tanggal</label>
          <select v-model="filters.dateBasis" @change="loadData" class="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="lead">Tanggal Lead</option>
            <option value="order">Tanggal Order</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Rentang Tanggal</label>
          <input type="date" v-model="filters.startDate" @change="loadData" class="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
          <input type="date" v-model="filters.endDate" @change="loadData" class="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
        </div>

        <div v-if="!isTelemarketingOnly" class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Deal Owner / PIC</label>
          <select v-model="filters.owner" @change="loadData" class="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Sales (All)</option>
            <option v-for="owner in dashboardData.owners" :key="owner" :value="owner">{{ owner }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Prospek Type</label>
          <select v-model="filters.prospekType" @change="loadData" class="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Prospek Type</option>
            <option v-for="pt in dashboardData.prospekTypes" :key="pt" :value="pt">{{ pt }}</option>
          </select>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-500">Status / Stage</label>
          <select v-model="filters.stage" @change="loadData" class="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Stage</option>
            <option value="Order">Order / Closed</option>
            <option value="Follow Up">Follow Up</option>
          </select>
        </div>

        <!-- Omset & Target Sales -->
        <div class="border-t border-slate-100 pt-3 space-y-2">
          <h3 class="text-sm font-bold text-blue-900">Omset &amp; Target Sales</h3>
          <div class="relative h-44"><canvas ref="salesOmsetCanvas"></canvas></div>
          <div class="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            <div v-if="!dashboardData.omsetBySales.labels.length" class="text-xs text-slate-400">
              Belum ada omset pada filter ini.
            </div>
            <div v-for="(name, i) in dashboardData.omsetBySales.labels" :key="name" class="space-y-1">
              <div class="flex items-center justify-between text-xs gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: SALES_COLORS[i % SALES_COLORS.length] }"></span>
                  <span class="truncate text-slate-700" :title="name">{{ name }}</span>
                </div>
                <span class="font-bold text-blue-900 shrink-0">{{ formatRupiah(dashboardData.omsetBySales.values[i]) }}</span>
              </div>
              <template v-if="dashboardData.omsetBySales.targets && dashboardData.omsetBySales.targets[i] > 0">
                <div class="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-teal-600 rounded-full"
                    :style="{ width: Math.min(100, (dashboardData.omsetBySales.values[i] / dashboardData.omsetBySales.targets[i]) * 100) + '%' }"
                  ></div>
                </div>
                <div class="flex justify-between text-[10px] text-slate-500">
                  <span>Target: {{ formatRupiah(dashboardData.omsetBySales.targets[i]) }}</span>
                  <span>{{ ((dashboardData.omsetBySales.values[i] / dashboardData.omsetBySales.targets[i]) * 100).toFixed(1) }}%</span>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail Performance Table (Breakdown Bulanan per Sumber per PIC) -->
    <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-blue-900">Detail Performance (Per Sumber &amp; PIC)</h3>
          <p class="text-xs text-slate-500">
            Rekap bulanan lead &amp; closing order per PIC berdasarkan 3 sumber: Database Kencana, Digital Marketing, dan Event Marketing.
          </p>
        </div>
        <div class="flex items-center gap-2 print:hidden">
          <select v-model="detailMonthFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Bulan</option>
            <option v-for="m in detailMonthOptions" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left border-collapse min-w-[780px]">
          <thead>
            <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
              <th class="p-2.5">Bulan</th>
              <th class="p-2.5">PIC</th>
              <th class="p-2.5 text-center">Database Kencana</th>
              <th class="p-2.5 text-center">Digital Marketing</th>
              <th class="p-2.5 text-center">Event Marketing</th>
              <th class="p-2.5 text-center">Total Lead</th>
              <th class="p-2.5 text-center">Total Order</th>
              <th class="p-2.5 text-center">Konversi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!filteredDetailPerformance.length">
              <td colspan="8" class="text-center py-6 text-slate-400">Belum ada data performance pada periode ini.</td>
            </tr>
            <tr
              v-for="row in filteredDetailPerformance"
              :key="row.key"
              class="border-b border-slate-100 hover:bg-slate-50"
            >
              <td class="p-2.5 font-medium text-slate-700">{{ row.month }}</td>
              <td class="p-2.5 font-semibold text-slate-900">{{ row.pic }}</td>
              <td class="p-2.5 text-center tabular-nums">
                <span class="font-semibold text-slate-800">{{ row.dbKencana.leads }}</span>
                <span class="text-[11px] text-emerald-600 ml-1">({{ row.dbKencana.orders }} order)</span>
              </td>
              <td class="p-2.5 text-center tabular-nums">
                <span class="font-semibold text-slate-800">{{ row.digital.leads }}</span>
                <span class="text-[11px] text-emerald-600 ml-1">({{ row.digital.orders }} order)</span>
              </td>
              <td class="p-2.5 text-center tabular-nums">
                <span class="font-semibold text-slate-800">{{ row.event.leads }}</span>
                <span class="text-[11px] text-emerald-600 ml-1">({{ row.event.orders }} order)</span>
              </td>
              <td class="p-2.5 text-center font-bold text-slate-900 tabular-nums">{{ row.totalLeads }}</td>
              <td class="p-2.5 text-center font-bold text-emerald-700 tabular-nums">{{ row.totalOrders }}</td>
              <td class="p-2.5 text-center tabular-nums">
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                  {{ row.totalLeads > 0 ? ((row.totalOrders / row.totalLeads) * 100).toFixed(1) : '0.0' }}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Follow-up Table Panel -->
    <div class="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-slate-100 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-blue-900">📅 Jadwal Follow-up Berikutnya</h3>
          <p class="text-xs text-slate-500">
            Hanya leads berstatus Follow Up yang belum order (siklus +3 bulan dari follow-up terakhir).
          </p>
        </div>
        <div class="flex flex-wrap gap-2 print:hidden">
          <input
            v-model="fuSearch"
            type="search"
            placeholder="Cari nama / kontak..."
            class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
          />
          <select v-model="fuProspekFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Prospek Type</option>
            <option v-for="pt in fuProspekOptions" :key="pt" :value="pt">{{ pt }}</option>
          </select>
          <select v-model="fuDueFilter" class="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg">
            <option value="ALL">Semua Jadwal</option>
            <option value="Terlambat">Terlambat</option>
            <option value="Hari ini">Hari ini</option>
            <option value="Terjadwal">Terjadwal</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-left border-collapse min-w-[850px]">
          <thead>
            <tr class="bg-slate-50 text-slate-600 border-b border-slate-200">
              <th class="p-2.5">Nama Customer</th>
              <th class="p-2.5">Prospek Type</th>
              <th class="p-2.5">Event Type</th>
              <th class="p-2.5">Kontak</th>
              <th class="p-2.5">Lokasi</th>
              <th class="p-2.5">PIC</th>
              <th class="p-2.5">FU Terakhir</th>
              <th class="p-2.5">Jadwal Berikutnya</th>
              <th class="p-2.5">Status Jadwal</th>
              <th class="p-2.5 print:hidden">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!filteredFollowUps.length">
              <td colspan="10" class="text-center py-6 text-slate-400">Tidak ada jadwal follow-up yang cocok.</td>
            </tr>
            <tr v-for="item in filteredFollowUps" :key="item.rowNumber" class="border-b border-slate-100 hover:bg-slate-50">
              <td class="p-2.5">
                <div class="font-semibold text-slate-800">{{ item.name }}</div>
                <div class="text-[11px] text-slate-400">{{ item.status }}</div>
              </td>
              <td class="p-2.5">{{ item.prospekType || '-' }}</td>
              <td class="p-2.5">{{ item.eventType || '-' }}</td>
              <td class="p-2.5">{{ item.contact || '-' }}</td>
              <td class="p-2.5">{{ item.location || '-' }}</td>
              <td class="p-2.5">{{ item.owner || '-' }}</td>
              <td class="p-2.5">{{ formatDateID(item.lastFollowUp) }}</td>
              <td class="p-2.5 font-semibold">{{ formatDateID(item.nextFollowUp) }}</td>
              <td class="p-2.5">
                <span
                  class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  :class="{
                    'bg-red-100 text-red-700': item.dueState === 'Terlambat',
                    'bg-amber-100 text-amber-800': item.dueState === 'Hari ini',
                    'bg-green-100 text-green-700': item.dueState === 'Terjadwal'
                  }"
                >
                  {{ item.dueState }}
                </span>
              </td>
              <td class="p-2.5 print:hidden">
                <button
                  @click="openFUModal(item)"
                  class="px-2.5 py-1 rounded-md bg-blue-900 text-white hover:bg-blue-800 text-[11px] font-medium"
                >
                  Catat FU
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Catat Follow-up -->
    <div v-if="fuModal.open" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-md w-full p-5 shadow-xl space-y-4">
        <h3 class="text-base font-bold text-blue-900">Catat Follow-up: {{ fuModal.name }}</h3>
        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-600">Tanggal Follow-up</label>
          <input type="date" v-model="fuModal.date" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-semibold text-slate-600">Catatan Hasil Follow-up (Opsional)</label>
          <textarea
            v-model="fuModal.notes"
            rows="3"
            placeholder="Contoh: Customer minta dikirim penawaran ulang..."
            class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          ></textarea>
        </div>
        <div v-if="fuModal.error" class="text-xs text-red-600">{{ fuModal.error }}</div>
        <div class="flex justify-end gap-2">
          <button @click="fuModal.open = false" class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg">Batal</button>
          <button
            @click="submitFUModal"
            :disabled="fuModal.saving"
            class="px-3 py-1.5 text-xs bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50"
          >
            {{ fuModal.saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Konfigurasi GAS URL -->
    <div v-if="showConfigModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl space-y-4">
        <h3 class="text-base font-bold text-blue-900">Konfigurasi Sumber Data (Google Apps Script)</h3>
        <p class="text-xs text-slate-500">
          Masukkan URL Web App (<code>/exec</code>) dari Google Apps Script yang terhubung ke sheet <b>DATABASE CALL &amp; ORDER</b>.
        </p>
        <input
          v-model="gasUrlInput"
          type="url"
          placeholder="https://script.google.com/macros/s/.../exec"
          class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
        />
        <div class="flex justify-end gap-2">
          <button @click="showConfigModal = false" class="px-3 py-1.5 text-xs border border-slate-300 rounded-lg">Tutup</button>
          <button @click="saveGasUrl" class="px-3 py-1.5 text-xs bg-blue-700 text-white rounded-lg hover:bg-blue-800">
            Simpan &amp; Muat Ulang
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div
      v-if="toastMsg"
      class="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-lg shadow-lg"
    >
      {{ toastMsg }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { crmFetch } from '@/services/crmApi'
import { useAuthStore } from '@/stores/authStore'
import Chart from 'chart.js/auto'
import { PhoneCall, Loader2, Settings, Download, Printer } from 'lucide-vue-next'

interface FollowUpItem {
  rowNumber: number
  prospekType: string
  eventType: string
  name: string
  contact: string
  location: string
  owner: string
  status: string
  lastFollowUp: string
  nextFollowUp: string
  dueState: 'Terlambat' | 'Hari ini' | 'Terjadwal'
}

interface DashboardData {
  kpi: { totalSales: number; totalTransactions: number; totalLeads: number; leadsClosing: number; winRate: string }
  pipeline: Record<string, number>
  prospekType: Record<string, number>
  omsetBySales: { labels: string[]; values: number[]; targets?: number[] }
  trend: { labels: string[]; omset: number[]; transactions: number[] }
  followUps: FollowUpItem[]
  owners: string[]
  prospekTypes: string[]
}

const SALES_COLORS = ['#1e40af', '#0284c7', '#0d9488', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316', '#64748b']
const STORAGE_KEY = 'telemarketing_gas_url'

const gasUrl = ref<string>(localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_TELEMARKETING_GAS_URL || '')
const gasUrlInput = ref<string>(gasUrl.value)
const showConfigModal = ref(false)
const authStore = useAuthStore()
const isTelemarketingOnly = computed(() => authStore.role === 'telemarketing')
const loading = ref(false)
const errorMsg = ref('')
const toastMsg = ref('')

const currentYear = new Date().getFullYear()
const yearOptions = [currentYear + 1, currentYear, currentYear - 1, currentYear - 2]

const filters = reactive({
  year: String(currentYear),
  dateBasis: 'lead',
  startDate: '',
  endDate: '',
  owner: 'ALL',
  prospekType: 'ALL',
  stage: 'ALL'
})

const fuSearch = ref('')
const fuProspekFilter = ref('ALL')
const fuDueFilter = ref('ALL')

const fuModal = reactive({
  open: false,
  rowNumber: 0,
  name: '',
  date: '',
  notes: '',
  saving: false,
  error: ''
})

const dashboardData = ref<DashboardData>({
  kpi: { totalSales: 0, totalTransactions: 0, totalLeads: 0, leadsClosing: 0, winRate: '0.00' },
  pipeline: { Order: 0, 'Belum Order': 0 },
  prospekType: {},
  omsetBySales: { labels: [], values: [], targets: [] },
  trend: { labels: [], omset: [], transactions: [] },
  followUps: [],
  owners: [],
  prospekTypes: []
})

const trendCanvas = ref<HTMLCanvasElement | null>(null)
const transactionCanvas = ref<HTMLCanvasElement | null>(null)
const pipelineCanvas = ref<HTMLCanvasElement | null>(null)
const prospekCanvas = ref<HTMLCanvasElement | null>(null)
const salesOmsetCanvas = ref<HTMLCanvasElement | null>(null)

let trendChart: Chart | null = null
let transactionChart: Chart | null = null
let pipelineChart: Chart | null = null
let prospekChart: Chart | null = null
let salesOmsetChart: Chart | null = null

const detailMonthFilter = ref('ALL')
const detailPerformanceRows = ref<Array<{
  key: string
  month: string
  pic: string
  dbKencana: { leads: number; orders: number }
  digital: { leads: number; orders: number }
  event: { leads: number; orders: number }
  totalLeads: number
  totalOrders: number
}>>([])

const detailMonthOptions = computed(() => {
  return Array.from(new Set(detailPerformanceRows.value.map(r => r.month)))
})

const filteredDetailPerformance = computed(() => {
  if (detailMonthFilter.value === 'ALL') return detailPerformanceRows.value
  return detailPerformanceRows.value.filter(r => r.month === detailMonthFilter.value)
})

function classifySourceBucket(sourceName: string): 'dbKencana' | 'digital' | 'event' {
  const s = (sourceName || '').toLowerCase()
  if (s.includes('event') || s.includes('pameran')) return 'event'
  if (s.includes('digital') || s.includes('instagram') || s.includes('facebook') || s.includes('tiktok') || s.includes('ads') || s.includes('meta') || s.includes('google')) return 'digital'
  return 'dbKencana'
}

const fuProspekOptions = computed(() => {
  const set = new Set(dashboardData.value.followUps.map(i => i.prospekType || 'Unspecified'))
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'))
})

const filteredFollowUps = computed(() => {
  const q = fuSearch.value.toLowerCase().trim()
  return dashboardData.value.followUps.filter(item => {
    const hay = [item.name, item.prospekType, item.eventType, item.contact, item.location, item.owner].join(' ').toLowerCase()
    const matchQ = !q || hay.includes(q)
    const matchDue = fuDueFilter.value === 'ALL' || item.dueState === fuDueFilter.value
    const matchProspek = fuProspekFilter.value === 'ALL' || (item.prospekType || 'Unspecified') === fuProspekFilter.value
    return matchQ && matchDue && matchProspek
  })
})

function showToast(msg: string) {
  toastMsg.value = msg
  setTimeout(() => { toastMsg.value = '' }, 3500)
}

function formatRupiah(num: number) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID')
}

function formatDateID(val: string) {
  if (!val) return '-'
  const d = new Date(val + 'T00:00:00')
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function saveGasUrl() {
  gasUrl.value = gasUrlInput.value.trim()
  if (gasUrl.value) localStorage.setItem(STORAGE_KEY, gasUrl.value)
  else localStorage.removeItem(STORAGE_KEY)
  showConfigModal.value = false
  loadData()
}

function getDemoData(): DashboardData {
  return {
    kpi: { totalSales: 485000000, totalTransactions: 18, totalLeads: 64, leadsClosing: 15, winRate: '23.44' },
    pipeline: { Order: 18, 'Belum Order': 46 },
    prospekType: { 'WhatsApp': 28, 'Instagram': 18, 'Website': 12, 'Referensi': 6 },
    omsetBySales: {
      labels: ['Andi', 'Budi', 'Citra'],
      values: [210000000, 165000000, 110000000],
      targets: [250000000, 200000000, 150000000]
    },
    trend: {
      labels: ['Sep 2026', 'Okt 2026', 'Nov 2026', 'Des 2026'],
      omset: [95000000, 120000000, 145000000, 125000000],
      transactions: [4, 5, 5, 4]
    },
    followUps: [
      {
        rowNumber: 2,
        prospekType: 'WhatsApp',
        eventType: 'Pameran',
        name: 'PT Maju Jaya',
        contact: '081234567890',
        location: 'Surabaya',
        owner: 'Andi',
        status: 'Follow Up',
        lastFollowUp: '2026-09-01',
        nextFollowUp: '2026-12-01',
        dueState: 'Terlambat'
      },
      {
        rowNumber: 3,
        prospekType: 'Website',
        eventType: '-',
        name: 'CV Karya Mandiri',
        contact: '081987654321',
        location: 'Sidoarjo',
        owner: 'Budi',
        status: 'Follow Up',
        lastFollowUp: '2026-09-08',
        nextFollowUp: '2026-12-08',
        dueState: 'Hari ini'
      }
    ],
    owners: ['Andi', 'Budi', 'Citra'],
    prospekTypes: ['WhatsApp', 'Instagram', 'Website', 'Referensi']
  }
}

async function loadData() {
  errorMsg.value = ''
  if (!gasUrl.value) {
    loading.value = true
    try {
      const kpiYearParam = filters.year !== 'ALL' ? `?year=${encodeURIComponent(filters.year)}` : ''
      const [leadsRes, kpiRes] = await Promise.all([
        crmFetch<{ leads: any[] }>('/leads?page=1&pageSize=500'),
        crmFetch<{ rows: any[]; importedRows?: any[] }>(`/kpi${kpiYearParam}`),
      ])
      const rows = leadsRes.ok && Array.isArray(leadsRes.data?.leads) ? leadsRes.data.leads : []
      const kpiRows = kpiRes.ok && Array.isArray(kpiRes.data?.rows) ? kpiRes.data.rows : []
      const importedKpiRows = kpiRes.ok && Array.isArray(kpiRes.data?.importedRows) ? kpiRes.data.importedRows : []

      const filteredRows = rows.filter((l: any) => {
        const entryDate = String(l.entryDate || l.createdAt || '').slice(0, 10)
        if (filters.year !== 'ALL' && entryDate && !entryDate.startsWith(filters.year)) return false
        if (filters.startDate && entryDate && entryDate < filters.startDate) return false
        if (filters.endDate && entryDate && entryDate > filters.endDate) return false
        if (filters.owner !== 'ALL' && (l.pic?.name || '') !== filters.owner) return false
        if (filters.prospekType !== 'ALL' && (l.source?.name || '') !== filters.prospekType) return false
        if (filters.stage !== 'ALL' && (l.isFinished ? 'Selesai' : l.status) !== filters.stage) return false
        return true
      })

      const totalLeads = filteredRows.length
      const orderLeads = filteredRows.filter((l: any) => l.status === 'Order' || l.orderCount > 0 || l.isFinished).length
      const totalOrders = filteredRows.reduce((s: number, l: any) => s + Number(l.orderCount || 0), 0)
      const liveOmset = kpiRows.reduce((s: number, r: any) => s + Number(r.salesRealization || 0), 0)
      const importedOmset = importedKpiRows.reduce((s: number, r: any) => s + Number(r.salesRealization || 0), 0)
      const totalOmset = liveOmset > 0 ? liveOmset : importedOmset

      const prospekMap: Record<string, number> = {}
      const monthMap: Record<string, { omset: number; transactions: number }> = {}
      const ownerSet = new Set<string>()
      const sourceSet = new Set<string>()

      for (const l of rows) {
        if (l.pic?.name) ownerSet.add(l.pic.name)
        if (l.source?.name) sourceSet.add(l.source.name)
      }

      const detailMap: Record<string, {
        key: string
        month: string
        pic: string
        dbKencana: { leads: number; orders: number }
        digital: { leads: number; orders: number }
        event: { leads: number; orders: number }
        totalLeads: number
        totalOrders: number
      }> = {}

      for (const l of filteredRows) {
        const src = l.source?.name || 'Lainnya'
        prospekMap[src] = (prospekMap[src] || 0) + 1
        const dt = l.createdAt || l.created_at
        const label = dt
          ? new Date(dt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
          : 'Lainnya'
        if (!monthMap[label]) monthMap[label] = { omset: 0, transactions: 0 }
        monthMap[label].transactions += Number(l.orderCount || 0)

        const picName = l.pic?.name || 'Belum Diklaim'
        const dKey = `${label}__${picName}`
        if (!detailMap[dKey]) {
          detailMap[dKey] = {
            key: dKey,
            month: label,
            pic: picName,
            dbKencana: { leads: 0, orders: 0 },
            digital: { leads: 0, orders: 0 },
            event: { leads: 0, orders: 0 },
            totalLeads: 0,
            totalOrders: 0,
          }
        }
        const bucket = classifySourceBucket(src)
        const orders = Number(l.orderCount || 0) > 0 ? Number(l.orderCount) : (l.status === 'Order' || l.isFinished ? 1 : 0)
        detailMap[dKey][bucket].leads += 1
        detailMap[dKey][bucket].orders += orders
        detailMap[dKey].totalLeads += 1
        detailMap[dKey].totalOrders += orders
      }
      detailPerformanceRows.value = Object.values(detailMap)

      const monthLabels = Object.keys(monthMap)
      const followUps = filteredRows
        .filter((l: any) => (l.status || '') === 'Follow Up')
        .slice(0, 20)
        .map((l: any, idx: number) => ({
          rowNumber: idx + 1,
          prospekType: l.source?.name || '-',
          eventType: '-',
          name: l.name || '-',
          contact: l.phoneNormalized || '-',
          location: l.location || '-',
          owner: l.pic?.name || '-',
          status: l.status || 'Follow Up',
          lastFollowUp: l.lastFollowUpAt ? String(l.lastFollowUpAt).slice(0, 10) : '-',
          nextFollowUp: l.nextFollowUpAt ? String(l.nextFollowUpAt).slice(0, 10) : '-',
          dueState: 'Terjadwal' as const,
        }))

      dashboardData.value = {
        kpi: {
          totalSales: totalOmset,
          totalTransactions: totalOrders,
          totalLeads,
          leadsClosing: orderLeads,
          winRate: String(totalLeads > 0 ? Math.round((orderLeads / totalLeads) * 1000) / 10 : 0),
        },
        pipeline: {
          Order: orderLeads,
          'Belum Order': Math.max(0, totalLeads - orderLeads),
        },
        prospekType: Object.keys(prospekMap).length ? prospekMap : { 'Belum ada data': 0 },
        omsetBySales: {
          labels: kpiRows.map((r: any) => r.picName),
          values: kpiRows.map((r: any) => Number(r.salesRealization || 0)),
          targets: kpiRows.map((r: any) => Number(r.salesTarget || 150000000)),
        },
        trend: {
          labels: monthLabels.length ? monthLabels : ['-'],
          omset: monthLabels.length ? monthLabels.map((m) => monthMap[m].omset) : [0],
          transactions: monthLabels.length ? monthLabels.map((m) => monthMap[m].transactions) : [0],
        },
        followUps,
        owners: Array.from(ownerSet),
        prospekTypes: Array.from(sourceSet),
      }
    } catch {
      dashboardData.value = getDemoData()
    } finally {
      loading.value = false
    }
    await nextTick()
    renderCharts()
    return
  }

  loading.value = true
  try {
    const params = new URLSearchParams({
      action: 'getDashboardData',
      dateBasis: filters.dateBasis,
      startDate: filters.startDate,
      endDate: filters.endDate,
      owner: filters.owner,
      prospekType: filters.prospekType,
      stage: filters.stage
    })
    const res = await fetch(`${gasUrl.value}?${params.toString()}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    dashboardData.value = data
    await nextTick()
    renderCharts()
  } catch (err: any) {
    errorMsg.value = 'Gagal memuat data dari Google Apps Script: ' + (err?.message || err)
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  const d = dashboardData.value
  if (trendCanvas.value) {
    trendChart?.destroy()
    trendChart = new Chart(trendCanvas.value, {
      type: 'line',
      data: {
        labels: d.trend.labels,
        datasets: [{ label: 'Omset (Rp)', data: d.trend.omset, borderColor: '#0284c7', backgroundColor: 'rgba(2,132,199,0.1)', fill: true, tension: 0.3 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    })
  }
  if (transactionCanvas.value) {
    transactionChart?.destroy()
    transactionChart = new Chart(transactionCanvas.value, {
      type: 'bar',
      data: {
        labels: d.trend.labels,
        datasets: [{ label: 'Transaksi', data: d.trend.transactions, backgroundColor: '#0d9488', borderRadius: 5 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
    })
  }
  if (pipelineCanvas.value) {
    pipelineChart?.destroy()
    pipelineChart = new Chart(pipelineCanvas.value, {
      type: 'doughnut',
      data: {
        labels: Object.keys(d.pipeline),
        datasets: [{ data: Object.values(d.pipeline), backgroundColor: ['#1e40af', '#0284c7', '#0d9488', '#f59e0b'] }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    })
  }
  if (prospekCanvas.value) {
    prospekChart?.destroy()
    prospekChart = new Chart(prospekCanvas.value, {
      type: 'pie',
      data: {
        labels: Object.keys(d.prospekType),
        datasets: [{ data: Object.values(d.prospekType), backgroundColor: SALES_COLORS }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    })
  }
  if (salesOmsetCanvas.value) {
    salesOmsetChart?.destroy()
    salesOmsetChart = new Chart(salesOmsetCanvas.value, {
      type: 'pie',
      data: {
        labels: d.omsetBySales.labels,
        datasets: [{ data: d.omsetBySales.values, backgroundColor: SALES_COLORS }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    })
  }
}

function openFUModal(item: FollowUpItem) {
  fuModal.rowNumber = item.rowNumber
  fuModal.name = item.name
  fuModal.date = new Date().toISOString().slice(0, 10)
  fuModal.notes = ''
  fuModal.error = ''
  fuModal.open = true
}

async function submitFUModal() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fuModal.date)) {
    fuModal.error = 'Format tanggal harus valid.'
    return
  }
  if (!gasUrl.value) {
    fuModal.open = false
    showToast('Mode Demo: Follow-up dicatat (hubungkan GAS untuk menyimpan ke Sheet).')
    return
  }
  fuModal.saving = true
  fuModal.error = ''
  try {
    const res = await fetch(gasUrl.value, {
      method: 'POST',
      body: JSON.stringify({
        action: 'saveFollowUp',
        rowNumber: fuModal.rowNumber,
        followUpDate: fuModal.date,
        notes: fuModal.notes
      })
    })
    const result = await res.json()
    if (!result.ok) throw new Error(result.error || 'Gagal menyimpan')
    fuModal.open = false
    showToast('Follow-up tersimpan. Jadwal berikutnya: ' + formatDateID(result.nextFollowUp))
    loadData()
  } catch (err: any) {
    fuModal.error = err?.message || 'Gagal menyimpan follow-up.'
  } finally {
    fuModal.saving = false
  }
}

function printDashboard() {
  window.print()
}

function exportCSV() {
  const csvEsc = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  const d = dashboardData.value
  const lines: unknown[][] = [
    ['RINGKASAN KPI'],
    ['Total Omset', d.kpi.totalSales],
    ['Total Leads', d.kpi.totalLeads],
    ['Leads Closing', d.kpi.leadsClosing],
    ['Win Rate (%)', d.kpi.winRate],
    ['Total Transaksi Order', d.kpi.totalTransactions],
    [],
    ['JADWAL FOLLOW-UP'],
    ['Nama Customer', 'Prospek Type', 'Event Type', 'Kontak', 'Lokasi', 'PIC', 'FU Terakhir', 'Jadwal Berikutnya', 'Status Jadwal']
  ]
  filteredFollowUps.value.forEach(r => {
    lines.push([r.name, r.prospekType, r.eventType, r.contact, r.location, r.owner, r.lastFollowUp, r.nextFollowUp, r.dueState])
  })
  const csv = '\uFEFF' + lines.map(row => row.map(csvEsc).join(',')).join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'laporan-telemarketing-' + new Date().toISOString().slice(0, 10) + '.csv'
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(() => {
  loadData()
})
</script>

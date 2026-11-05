<script setup lang="ts">
import { ref, computed } from 'vue'
import { 
  X, 
  FileSpreadsheet, 
  Calendar, 
  CheckSquare, 
  Square, 
  Globe, 
  Calculator, 
  Briefcase, 
  BarChart2, 
  Bot, 
  Layers, 
  Compass, 
  CheckCircle2,
  RefreshCw,
  Sparkles
} from 'lucide-vue-next'

const props = defineProps<{
  isOpen: boolean
  isExporting?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'export', config: {
    period: '1d' | '7d' | '30d' | '1y' | 'custom'
    startDate?: string
    endDate?: string
    selectedSheets: string[]
  }): void
}>()

// Period selection state
const selectedPeriod = ref<'1d' | '7d' | '30d' | '1y' | 'custom'>('30d')

// Custom date range state
const todayStr = new Date().toISOString().slice(0, 10)
const lastMonthStr = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
const customStartDate = ref(lastMonthStr)
const customEndDate = ref(todayStr)

// Available sheets list
const availableSheets = [
  {
    id: 'summary',
    name: 'Ringkasan Eksekutif',
    desc: 'Indikator performa operasional seluruh modul (KPI Utama)',
    icon: Layers,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/60'
  },
  {
    id: 'traffic',
    name: 'Trafik Harian Website',
    desc: 'Tren tayangan halaman (pageviews), pengguna unik, & sesi',
    icon: Globe,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-900/60'
  },
  {
    id: 'top_pages',
    name: 'Top Halaman Populer',
    desc: 'Daftar URL halaman web yang paling sering diakses publik',
    icon: BarChart2,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900/60'
  },
  {
    id: 'channels',
    name: 'Saluran & Perangkat',
    desc: 'Distribusi Mobile vs Desktop, saluran marketing, & kota pengunjung',
    icon: Compass,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900/60'
  },
  {
    id: 'leads',
    name: 'Leads & Estimasi Proyek',
    desc: 'Data simulasi kalkulator atap, closing order SP, & follow-up CS',
    icon: Calculator,
    color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50 border-cyan-200 dark:border-cyan-900/60'
  },
  {
    id: 'hr',
    name: 'HR & Rekrutmen Pelamar',
    desc: 'Daftar kandidat pelamar karir, tahapan seleksi ATS, & posisi',
    icon: Briefcase,
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-900/60'
  },
  {
    id: 'seo',
    name: 'Konten & Kualitas SEO',
    desc: 'Audit skor Yoast SEO artikel, views pembaca, & status terbit',
    icon: CheckCircle2,
    color: 'text-red-600 bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900/60'
  },
  {
    id: 'mican',
    name: 'Chatbot MiCan AI',
    desc: 'Top 5 topik pertanyaan konsumen & log percakapan AI bot terpisah',
    icon: Bot,
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50 border-teal-200 dark:border-teal-900/60'
  }
]

// Selected sheets state (all selected by default)
const selectedSheets = ref<string[]>(availableSheets.map(s => s.id))

const toggleSheet = (id: string) => {
  if (selectedSheets.value.includes(id)) {
    selectedSheets.value = selectedSheets.value.filter(s => s !== id)
  } else {
    selectedSheets.value.push(id)
  }
}

const selectAllSheets = () => {
  selectedSheets.value = availableSheets.map(s => s.id)
}

const clearAllSheets = () => {
  selectedSheets.value = []
}

const isAllSelected = computed(() => {
  return selectedSheets.value.length === availableSheets.length
})

const periodOptions = [
  { id: '1d' as const, label: 'Hari Ini' },
  { id: '7d' as const, label: '7 Hari (Minggu)' },
  { id: '30d' as const, label: '30 Hari (Bulan)' },
  { id: '1y' as const, label: '1 Tahun' },
  { id: 'custom' as const, label: 'Kustom Tanggal' }
]

const handleExport = () => {
  if (selectedSheets.value.length === 0) return
  emit('export', {
    period: selectedPeriod.value,
    startDate: selectedPeriod.value === 'custom' ? customStartDate.value : undefined,
    endDate: selectedPeriod.value === 'custom' ? customEndDate.value : undefined,
    selectedSheets: selectedSheets.value
  })
}
</script>

<template>
  <div 
    v-if="isOpen"
    class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    @click.self="$emit('close')"
  >
    <div class="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh]">
      <!-- Header -->
      <div class="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
            <FileSpreadsheet class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Ekspor Laporan Dashboard ke Excel (.xlsx)
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Sesuaikan rentang waktu dan pilih sheet lembar kerja yang ingin diunduh.
            </p>
          </div>
        </div>

        <button
          @click="$emit('close')"
          class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Modal Body (Scrollable) -->
      <div class="p-4 sm:p-5 space-y-5 overflow-y-auto grow">
        <!-- 1. Pilihan Periode Waktu -->
        <div class="space-y-2.5">
          <label class="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <Calendar class="w-3.5 h-3.5 text-emerald-600" />
            <span>Pilih Rentang Periode Data</span>
          </label>

          <!-- Preset Pills -->
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-xl text-xs font-semibold">
            <button
              v-for="opt in periodOptions"
              :key="opt.id"
              type="button"
              @click="selectedPeriod = opt.id"
              :class="selectedPeriod === opt.id 
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-2xs border border-slate-200/80 dark:border-slate-700 font-bold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"
              class="py-2 px-2 rounded-lg transition-all text-center cursor-pointer"
            >
              {{ opt.label }}
            </button>
          </div>

          <!-- Custom Date Range Form (If 'custom' active) -->
          <div 
            v-if="selectedPeriod === 'custom'"
            class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 rounded-xl mt-2 animate-in fade-in"
          >
            <div>
              <label class="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                Dari Tanggal (Mulai)
              </label>
              <input
                type="date"
                v-model="customStartDate"
                :max="customEndDate"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label class="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                Sampai Tanggal (Selesai)
              </label>
              <input
                type="date"
                v-model="customEndDate"
                :min="customStartDate"
                :max="todayStr"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <!-- 2. Pilihan Sheet yang Ingin Diekspor -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
              <CheckSquare class="w-3.5 h-3.5 text-emerald-600" />
              <span>Pilih Lembar Kerja (Sheets yang Diinginkan)</span>
            </label>

            <!-- Shortcuts -->
            <div class="flex items-center space-x-2 text-[11px]">
              <button
                type="button"
                @click="selectAllSheets"
                class="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
              >
                Pilih Semua
              </button>
              <span class="text-slate-300 dark:text-slate-700">&bull;</span>
              <button
                type="button"
                @click="clearAllSheets"
                class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          <!-- Cards Grid of Available Sheets -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div
              v-for="sheet in availableSheets"
              :key="sheet.id"
              @click="toggleSheet(sheet.id)"
              :class="selectedSheets.includes(sheet.id)
                ? 'border-emerald-500/80 bg-emerald-50/40 dark:bg-emerald-950/30 dark:border-emerald-800 shadow-2xs'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 opacity-60 hover:opacity-100'"
              class="p-2.5 rounded-xl border flex items-start space-x-2.5 cursor-pointer transition-all select-none group"
            >
              <div 
                class="w-4 h-4 mt-0.5 rounded flex items-center justify-center shrink-0 transition-colors"
                :class="selectedSheets.includes(sheet.id) ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-300 dark:text-slate-600'"
              >
                <CheckSquare v-if="selectedSheets.includes(sheet.id)" class="w-4 h-4" />
                <Square v-else class="w-4 h-4" />
              </div>

              <div class="min-w-0 grow">
                <div class="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-1.5">
                  <component :is="sheet.icon" class="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                  <span class="truncate">{{ sheet.name }}</span>
                </div>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-1 leading-relaxed">
                  {{ sheet.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Quality & Formatting Guarantee Badge -->
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-xl flex items-center space-x-2.5 text-xs text-slate-600 dark:text-slate-300">
          <Sparkles class="w-4 h-4 text-amber-500 shrink-0" />
          <span class="text-[11px] leading-relaxed">
            <strong>Format Eksekutif Terstandarisasi:</strong> Setiap sheet dilengkapi kop judul resmi Kencana, header tabel warna charcoal/navy berteks putih, garis sel teratur, pemformatan angka/rupiah otomatis, serta pemisahan tabel yang rapi.
          </span>
        </div>
      </div>

      <!-- Footer Buttons -->
      <div class="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-3">
        <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span :class="selectedSheets.length > 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-500'">
            {{ selectedSheets.length }}
          </span>
          dari {{ availableSheets.length }} sheet dipilih
        </div>

        <div class="flex items-center space-x-2">
          <button
            type="button"
            @click="$emit('close')"
            :disabled="isExporting"
            class="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            @click="handleExport"
            :disabled="isExporting || selectedSheets.length === 0"
            class="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw v-if="isExporting" class="w-3.5 h-3.5 animate-spin" />
            <FileSpreadsheet v-else class="w-3.5 h-3.5" />
            <span>{{ isExporting ? 'Memproses File Excel...' : 'Unduh File Excel (.xlsx)' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

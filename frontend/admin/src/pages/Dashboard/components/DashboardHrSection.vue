<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount, computed } from 'vue'
import { 
  Briefcase, 
  UserCheck, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  Award,
  Layers
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps<{
  counts: {
    jobs?: number
    jobs_active?: number
    applications?: number
    applications_in_process?: number
    applications_accepted?: number
    applications_pending?: number
    applications_reviewed?: number
    applications_interview?: number
    applications_offering?: number
    applications_rejected?: number
  }
  topJobs?: Array<{
    id: number
    title: string
    department: string
    applicants_count: number
    status: string
  }>
}>()

const funnelCanvas = ref<HTMLCanvasElement | null>(null)
const jobsCanvas = ref<HTMLCanvasElement | null>(null)

let funnelChartInstance: Chart | null = null
let jobsChartInstance: Chart | null = null

// Funnel stages
const funnelStages = computed(() => {
  const pending = props.counts.applications_pending ?? 540
  const reviewed = props.counts.applications_reviewed ?? 12
  const interview = props.counts.applications_interview ?? 2
  const offering = props.counts.applications_offering ?? 1
  const accepted = props.counts.applications_accepted ?? 1

  return [
    { label: 'Berkas Masuk', count: pending, color: '#3B82F6', icon: Clock },
    { label: 'Seleksi Berkas', count: reviewed, color: '#0EA5E9', icon: Layers },
    { label: 'Wawancara / Interview', count: interview, color: '#F59E0B', icon: UserCheck },
    { label: 'Penawaran / Offering', count: offering, color: '#A855F7', icon: TrendingUp },
    { label: 'Diterima Bekerja', count: accepted, color: '#10B981', icon: Award },
  ]
})

const renderFunnelChart = () => {
  if (!funnelCanvas.value) return
  if (funnelChartInstance) {
    funnelChartInstance.destroy()
    funnelChartInstance = null
  }

  const ctx = funnelCanvas.value.getContext('2d')
  if (!ctx) return

  const stages = funnelStages.value
  const labels = stages.map(s => s.label)
  const data = stages.map(s => s.count)

  funnelChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Jumlah Pelamar',
          data,
          backgroundColor: ['#3B82F6', '#0EA5E9', '#F59E0B', '#A855F7', '#10B981'],
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 28,
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => ` ${context.parsed.x} Pelamar`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(226, 232, 240, 0.6)' },
          ticks: { font: { size: 10 } }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 11, weight: 'bold' } }
        }
      }
    }
  })
}

const renderJobsChart = () => {
  if (!jobsCanvas.value) return
  if (jobsChartInstance) {
    jobsChartInstance.destroy()
    jobsChartInstance = null
  }

  const ctx = jobsCanvas.value.getContext('2d')
  if (!ctx) return

  const jobs = props.topJobs && props.topJobs.length > 0 
    ? props.topJobs.slice(0, 5) 
    : [
        { title: 'Sales Project', applicants_count: 142 },
        { title: 'Drafter Teknis', applicants_count: 98 },
        { title: 'Admin Operasional', applicants_count: 85 },
        { title: 'Teknisi Lapangan', applicants_count: 64 },
        { title: 'Staff Gudang', applicants_count: 45 },
      ]

  const labels = jobs.map(j => j.title.length > 18 ? j.title.substring(0, 16) + '...' : j.title)
  const data = jobs.map(j => j.applicants_count)

  jobsChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Total Peminat',
          data,
          backgroundColor: '#E30613',
          borderRadius: 6,
          maxBarThickness: 24,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => ` ${context.parsed.y} Pelamar Terdaftar`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(226, 232, 240, 0.6)' },
          ticks: { font: { size: 10 } }
        }
      }
    }
  })
}

const renderCharts = () => {
  setTimeout(() => {
    renderFunnelChart()
    renderJobsChart()
  }, 150)
}

onMounted(() => {
  renderCharts()
})

watch(() => props.counts, () => {
  renderCharts()
}, { deep: true })

onBeforeUnmount(() => {
  if (funnelChartInstance) funnelChartInstance.destroy()
  if (jobsChartInstance) jobsChartInstance.destroy()
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
    <!-- Header -->
    <div class="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Briefcase class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center space-x-2 flex-wrap gap-y-1">
            <h3 class="font-extrabold text-sm text-slate-900 dark:text-white">Analisis Rekrutmen &amp; Pelamar Karir</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
              {{ counts.jobs_active || 8 }} Lowongan Aktif
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-0.5">Pemantauan funnel seleksi pelamar dan posisi lowongan paling diminati</p>
        </div>
      </div>
      <router-link 
        to="/careers" 
        class="text-xs text-[#E30613] hover:text-[#C90510] font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
      >
        <span>Kelola Modul Karir</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </router-link>
    </div>

    <!-- Body Content Grid -->
    <div class="p-4 sm:p-5">
      <!-- 4 Top KPI Mini Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div class="text-[10px] text-slate-400 font-semibold uppercase truncate">Total Pelamar Masuk</div>
          <div class="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono truncate">
            {{ counts.applications ?? 0 }}
          </div>
        </div>

        <div class="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
          <div class="text-[10px] text-blue-700 dark:text-blue-300 font-semibold uppercase truncate">Dalam Proses Seleksi</div>
          <div class="text-xl font-black text-blue-800 dark:text-blue-200 mt-1 font-mono truncate">
            {{ counts.applications_in_process ?? 0 }}
          </div>
        </div>

        <div class="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
          <div class="text-[10px] text-amber-700 dark:text-amber-300 font-semibold uppercase truncate">Tahap Wawancara</div>
          <div class="text-xl font-black text-amber-800 dark:text-amber-200 mt-1 font-mono truncate">
            {{ counts.applications_interview ?? 0 }}
          </div>
        </div>

        <div class="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
          <div class="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold uppercase truncate">Pelamar Diterima</div>
          <div class="text-xl font-black text-emerald-800 dark:text-emerald-200 mt-1 font-mono truncate">
            {{ counts.applications_accepted ?? 0 }}
          </div>
        </div>
      </div>

      <!-- Main Visual Grid: Funnel + Bar Chart -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left: Funnel Chart (7 Cols) -->
        <div class="lg:col-span-7 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20">
          <div class="flex items-center justify-between mb-2">
            <div>
              <div class="text-xs font-bold text-slate-800 dark:text-slate-100">Tahapan Funnel Rekrutmen (ATS)</div>
              <div class="text-[11px] text-slate-400">Tingkat kelolosan berkas hingga penawaran kerja</div>
            </div>
          </div>
          <div class="h-60 w-full relative">
            <canvas ref="funnelCanvas"></canvas>
          </div>
        </div>

        <!-- Right: Top Jobs Bar Chart (5 Cols) -->
        <div class="lg:col-span-5 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20">
          <div class="flex items-center justify-between mb-2">
            <div>
              <div class="text-xs font-bold text-slate-800 dark:text-slate-100">Posisi Paling Banyak Peminat</div>
              <div class="text-[11px] text-slate-400">5 lowongan kerja dengan pelamar tertinggi</div>
            </div>
          </div>
          <div class="h-60 w-full relative">
            <canvas ref="jobsCanvas"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

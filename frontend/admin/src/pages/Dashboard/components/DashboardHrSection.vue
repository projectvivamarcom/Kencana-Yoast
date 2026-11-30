<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import { useTheme } from '../../../composables/useTheme'

const { isDark } = useTheme()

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

const router = useRouter()

const funnelChartData = computed(() => {
  const pending = props.counts.applications_pending ?? 540
  const reviewed = props.counts.applications_reviewed ?? 12
  const interview = props.counts.applications_interview ?? 2
  const offering = props.counts.applications_offering ?? 1
  const accepted = props.counts.applications_accepted ?? 1

  return {
    labels: ['Berkas Masuk', 'Seleksi Berkas', 'Wawancara', 'Offering', 'Diterima'],
    datasets: [
      {
        label: 'Jumlah Pelamar',
        data: [pending, reviewed, interview, offering, accepted],
        backgroundColor: isDark.value
          ? ['#38bdf8', '#818cf8', '#f59e0b', '#fb7185', '#10b981']
          : ['#1E293B', '#334155', '#475569', '#64748B', '#0F766E'],
        borderRadius: 4,
        maxBarThickness: 24
      }
    ]
  }
})

const funnelChartOptions = computed(() => {
  const dark = isDark.value
  return {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        borderColor: dark ? '#334155' : 'transparent',
        borderWidth: dark ? 1 : 0,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { color: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.18)' },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      },
      y: {
        grid: { display: false },
        ticks: { color: dark ? '#cbd5e1' : '#334155', font: { size: 11, weight: '600' } }
      }
    }
  }
})

const jobsChartData = computed(() => {
  const jobs = props.topJobs && props.topJobs.length > 0
    ? props.topJobs.slice(0, 5)
    : [
        { title: 'Sales Project', applicants_count: 142 },
        { title: 'Drafter Teknis', applicants_count: 98 },
        { title: 'Admin Operasional', applicants_count: 85 },
        { title: 'Teknisi Lapangan', applicants_count: 64 },
        { title: 'Staff Gudang', applicants_count: 45 }
      ]

  return {
    labels: jobs.map(j => j.title.length > 18 ? j.title.substring(0, 16) + '...' : j.title),
    datasets: [
      {
        label: 'Total Peminat',
        data: jobs.map(j => j.applicants_count),
        backgroundColor: isDark.value ? '#ef4444' : '#C8102E',
        borderRadius: 4,
        maxBarThickness: 24
      }
    ]
  }
})

const jobsChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        borderColor: dark ? '#334155' : 'transparent',
        borderWidth: dark ? 1 : 0,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      },
      y: {
        beginAtZero: true,
        grid: { color: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.18)' },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      }
    }
  }
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-base font-semibold text-slate-900 dark:text-white m-0">
            Analisis Rekrutmen &amp; Pelamar Karir
          </h2>
          <Tag :value="`${counts.jobs_active || 8} Lowongan Aktif`" severity="warn" class="!text-[11px]" />
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
          Pemantauan funnel seleksi pelamar dan posisi lowongan paling diminati.
        </p>
      </div>
      <Button
        label="Kelola Modul Karir"
        icon="pi pi-arrow-right"
        iconPos="right"
        size="small"
        text
        @click="router.push('/careers')"
      />
    </div>

    <!-- 4 Top KPI Mini Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <Card>
        <template #content>
          <div class="text-xs text-slate-500 dark:text-slate-400">Total Pelamar Masuk</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {{ counts.applications ?? 0 }}
          </div>
        </template>
      </Card>
      <Card>
        <template #content>
          <div class="text-xs text-slate-500 dark:text-slate-400">Dalam Proses Seleksi</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {{ counts.applications_in_process ?? 0 }}
          </div>
        </template>
      </Card>
      <Card>
        <template #content>
          <div class="text-xs text-slate-500 dark:text-slate-400">Tahap Wawancara</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
            {{ counts.applications_interview ?? 0 }}
          </div>
        </template>
      </Card>
      <Card>
        <template #content>
          <div class="text-xs text-slate-500 dark:text-slate-400">Pelamar Diterima</div>
          <div class="text-2xl font-semibold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {{ counts.applications_accepted ?? 0 }}
          </div>
        </template>
      </Card>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card class="lg:col-span-7">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Tahapan Funnel Rekrutmen (ATS)</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Tingkat kelolosan berkas hingga penawaran kerja
          </div>
        </template>
        <template #content>
          <div class="h-60">
            <Chart type="bar" :data="funnelChartData" :options="funnelChartOptions" class="h-full w-full" />
          </div>
        </template>
      </Card>

      <Card class="lg:col-span-5">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Posisi Paling Banyak Peminat</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            5 lowongan kerja dengan pelamar tertinggi
          </div>
        </template>
        <template #content>
          <div class="h-60">
            <Chart type="bar" :data="jobsChartData" :options="jobsChartOptions" class="h-full w-full" />
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>

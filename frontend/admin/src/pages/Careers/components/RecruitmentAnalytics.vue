<script setup lang="ts">
import { computed } from 'vue'
import type { JobPosting, CareerApplication } from '../types/career.types'

const props = defineProps<{
  jobStats: Record<string, any>
  appStats: Record<string, any>
  jobs: JobPosting[]
  applications: CareerApplication[]
}>()

const emit = defineEmits<{
  (e: 'navigate-tab', tab: 'jobs' | 'applicants'): void
  (e: 'filter-status', status: string): void
}>()

// ─── PIPELINE FUNNEL DATA ───────────────────────────────────────────
const totalApplicants = computed(() => {
  return props.appStats?.total || props.applications.length || 0
})

const funnelStages = computed(() => {
  const total = totalApplicants.value || 1
  const pending = props.appStats?.pending || 0
  const reviewed = props.appStats?.reviewed || 0
  const interview = props.appStats?.interview || 0
  const offering = props.appStats?.offering || 0
  const accepted = props.appStats?.accepted || 0
  const rejected = props.appStats?.rejected || 0

  // Funnel progression (cumulative stages reached or current count)
  // Stage 1: Pendaftaran Masuk (Total)
  // Stage 2: Screening & Review (Reviewed + Interview + Offering + Accepted)
  // Stage 3: Wawancara (Interview + Offering + Accepted)
  // Stage 4: Penawaran (Offering + Accepted)
  // Stage 5: Diterima / Hired (Accepted)
  const inReviewOrBeyond = reviewed + interview + offering + accepted
  const inInterviewOrBeyond = interview + offering + accepted
  const inOfferingOrBeyond = offering + accepted

  return [
    {
      id: 'all',
      name: 'Lamaran Masuk',
      count: totalApplicants.value,
      percentage: 100,
      conversionFromPrev: 100,
      color: 'bg-slate-700 dark:bg-slate-300',
      textColor: 'text-slate-800 dark:text-slate-200',
      barColor: '#334155',
      note: 'Total berkas yang masuk'
    },
    {
      id: 'reviewed',
      name: 'Lolos Screening',
      count: inReviewOrBeyond,
      percentage: Math.round((inReviewOrBeyond / total) * 100) || 0,
      conversionFromPrev: totalApplicants.value > 0 ? Math.round((inReviewOrBeyond / totalApplicants.value) * 100) : 0,
      color: 'bg-blue-600',
      textColor: 'text-blue-700 dark:text-blue-400',
      barColor: '#2563eb',
      note: `${reviewed} sedang ditinjau`
    },
    {
      id: 'interview',
      name: 'Wawancara',
      count: inInterviewOrBeyond,
      percentage: Math.round((inInterviewOrBeyond / total) * 100) || 0,
      conversionFromPrev: inReviewOrBeyond > 0 ? Math.round((inInterviewOrBeyond / inReviewOrBeyond) * 100) : 0,
      color: 'bg-violet-600',
      textColor: 'text-violet-700 dark:text-violet-400',
      barColor: '#7c3aed',
      note: `${interview} kandidat aktif wawancara`
    },
    {
      id: 'offering',
      name: 'Offering',
      count: inOfferingOrBeyond,
      percentage: Math.round((inOfferingOrBeyond / total) * 100) || 0,
      conversionFromPrev: inInterviewOrBeyond > 0 ? Math.round((inOfferingOrBeyond / inInterviewOrBeyond) * 100) : 0,
      color: 'bg-amber-600',
      textColor: 'text-amber-700 dark:text-amber-400',
      barColor: '#d97706',
      note: `${offering} tahap negosiasi penawaran`
    },
    {
      id: 'accepted',
      name: 'Diterima (Hired)',
      count: accepted,
      percentage: Math.round((accepted / total) * 100) || 0,
      conversionFromPrev: inOfferingOrBeyond > 0 ? Math.round((accepted / inOfferingOrBeyond) * 100) : 0,
      color: 'bg-emerald-600',
      textColor: 'text-emerald-700 dark:text-emerald-400',
      barColor: '#059669',
      note: `${accepted} resmi bergabung di KMB`
    }
  ]
})

// ─── STATUS BREAKDOWN (PIPELINE DISTRIBUTION) ────────────────────────
const statusDistribution = computed(() => {
  const total = totalApplicants.value || 1
  const list = [
    { key: 'pending', label: 'Menunggu Review', count: props.appStats?.pending || 0, color: 'bg-amber-400', textColor: 'text-amber-700 dark:text-amber-400', borderColor: 'border-amber-300' },
    { key: 'reviewed', label: 'Ditinjau (Screening)', count: props.appStats?.reviewed || 0, color: 'bg-blue-500', textColor: 'text-blue-700 dark:text-blue-400', borderColor: 'border-blue-300' },
    { key: 'interview', label: 'Wawancara (Interview)', count: props.appStats?.interview || 0, color: 'bg-violet-500', textColor: 'text-violet-700 dark:text-violet-400', borderColor: 'border-violet-300' },
    { key: 'offering', label: 'Offering', count: props.appStats?.offering || 0, color: 'bg-indigo-500', textColor: 'text-indigo-700 dark:text-indigo-400', borderColor: 'border-indigo-300' },
    { key: 'accepted', label: 'Diterima (Hired)', count: props.appStats?.accepted || 0, color: 'bg-emerald-500', textColor: 'text-emerald-700 dark:text-emerald-400', borderColor: 'border-emerald-300' },
    { key: 'rejected', label: 'Ditolak / Belum Cocok', count: props.appStats?.rejected || 0, color: 'bg-rose-400', textColor: 'text-rose-700 dark:text-rose-400', borderColor: 'border-rose-300' },
  ]
  return list.map(item => ({
    ...item,
    pct: ((item.count / total) * 100).toFixed(1)
  }))
})

// ─── DEPARTMENT DISTRIBUTION ─────────────────────────────────────────
const departmentDistribution = computed(() => {
  const map: Record<string, { name: string; jobsCount: number; applicantsCount: number }> = {}

  props.jobs.forEach(job => {
    const dept = job.department || 'Umum & Lainnya'
    if (!map[dept]) {
      map[dept] = { name: dept, jobsCount: 0, applicantsCount: 0 }
    }
    map[dept].jobsCount += 1
    map[dept].applicantsCount += (job.applicants_count || 0)
  })

  const arr = Object.values(map)
  arr.sort((a, b) => b.applicantsCount - a.applicantsCount)
  const maxApps = Math.max(...arr.map(d => d.applicantsCount), 1)

  return arr.slice(0, 6).map(d => ({
    ...d,
    barPct: Math.round((d.applicantsCount / maxApps) * 100)
  }))
})

// ─── TOP VACANCIES ───────────────────────────────────────────────────
const topJobs = computed(() => {
  const sorted = [...props.jobs].sort((a, b) => (b.applicants_count || 0) - (a.applicants_count || 0))
  return sorted.slice(0, 5)
})

// ─── SOURCE DISTRIBUTION ─────────────────────────────────────────────
const memberCount = computed(() => props.appStats?.members || 0)
const wpLegacyCount = computed(() => props.appStats?.wp_legacy || 0)
const memberPct = computed(() => {
  const total = totalApplicants.value
  return total > 0 ? Math.round((memberCount.value / total) * 100) : 0
})
</script>

<template>
  <div class="space-y-6">
    
    <!-- ─── RECRUITMENT FUNNEL SECTION ─── -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">Alur Seleksi &amp; Konversi Pelamar</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Pantau tingkat kelolosan kandidat dari pendaftaran awal hingga penempatan kerja (hired).</p>
        </div>
        <div class="text-xs text-slate-400 font-mono">
          Basis Data: <strong class="text-slate-700 dark:text-slate-200">{{ totalApplicants }} Pelamar</strong>
        </div>
      </div>

      <!-- Funnel Horizontal Steps -->
      <div class="pt-5 pb-2">
        <div class="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div 
            v-for="(stage, idx) in funnelStages" 
            :key="stage.id"
            class="relative p-3.5 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-all group"
          >
            <!-- Step Number & Name -->
            <div class="flex items-center justify-between text-xs text-slate-500 mb-1.5 dark:text-slate-400">
              <span class="font-mono text-[10px] text-slate-400 dark:text-slate-500">Tahap 0{{ idx + 1 }}</span>
              <span class="text-[11px] font-semibold" :class="stage.textColor">{{ stage.percentage }}%</span>
            </div>

            <!-- Stage Name -->
            <div class="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2 truncate" :title="stage.name">
              {{ stage.name }}
            </div>

            <!-- Candidate Count -->
            <div class="text-xl font-semibold text-slate-900 dark:text-white tracking-tight font-mono">
              {{ stage.count.toLocaleString('id-ID') }}
            </div>

            <!-- Progress Bar -->
            <div class="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
              <div 
                class="h-full rounded-full transition-all duration-500" 
                :class="stage.color"
                :style="{ width: `${Math.max(stage.percentage, 4)}%` }"
              ></div>
            </div>

            <!-- Note / Subtext -->
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-2 truncate" :title="stage.note">
              {{ stage.note }}
            </div>
          </div>
        </div>
      </div>

      <!-- Funnel Progress Summary Strip -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
        <div class="flex items-center gap-4">
          <span>Tingkat Konversi Penerimaan (Overall): <strong class="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">{{ totalApplicants > 0 ? ((appStats?.accepted || 0) / totalApplicants * 100).toFixed(1) : 0 }}%</strong></span>
          <span class="text-slate-300 dark:text-slate-600">•</span>
          <span>Dalam Proses Seleksi: <strong class="text-slate-800 dark:text-slate-200 font-mono font-semibold">{{ (appStats?.pending || 0) + (appStats?.reviewed || 0) + (appStats?.interview || 0) + (appStats?.offering || 0) }}</strong> kandidat</span>
        </div>
        <button 
          type="button" 
          @click="emit('navigate-tab', 'applicants')"
          class="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium cursor-pointer"
        >
          Lihat Data Pelamar &rarr;
        </button>
      </div>
    </div>

    <!-- ─── GRID: STATUS BREAKDOWN & DEPARTMENT INSIGHTS ─── -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      
      <!-- Box 1: Status Distribution (Multi-Segment Bar) -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-1">
            <h4 class="text-xs font-semibold text-slate-900 dark:text-white tracking-tight">Distribusi Status Pelamar</h4>
            <span class="text-[11px] font-mono text-slate-400">{{ totalApplicants }} total</span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Proporsi kandidat pada setiap tahap proses seleksi.</p>

          <!-- Segmented Multi-Color Bar -->
          <div class="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex shadow-inner mb-4">
            <div 
              v-for="st in statusDistribution" 
              :key="st.key"
              :class="st.color"
              :style="{ width: `${st.pct}%` }"
              class="h-full transition-all duration-300"
              :title="`${st.label}: ${st.count} (${st.pct}%)`"
            ></div>
          </div>

          <!-- Status List Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
            <div 
              v-for="st in statusDistribution" 
              :key="st.key"
              class="p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-800/50"
            >
              <div class="flex items-center gap-1.5 mb-1">
                <span class="w-2 h-2 rounded-full shrink-0" :class="st.color"></span>
                <span class="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">{{ st.label }}</span>
              </div>
              <div class="flex items-baseline justify-between mt-1">
                <span class="text-sm font-semibold font-mono text-slate-900 dark:text-white">{{ st.count }}</span>
                <span class="text-[10px] text-slate-400 font-mono">{{ st.pct }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Verification Source Info Footer -->
        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Kandidat Terverifikasi Member 100%: <strong class="text-slate-800 dark:text-slate-200">{{ memberCount }}</strong> ({{ memberPct }}%)</span>
          <span>Arsip Tamu: <strong class="text-slate-800 dark:text-slate-200">{{ wpLegacyCount }}</strong></span>
        </div>
      </div>

      <!-- Box 2: Department Activity Breakdown -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-1">
            <h4 class="text-xs font-semibold text-slate-900 dark:text-white tracking-tight">Aktivitas Departemen Rekrutmen</h4>
            <span class="text-[11px] font-mono text-slate-400">{{ jobs.length }} posisi dibuka</span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mb-3.5">Departemen dengan minat pelamar terbanyak saat ini.</p>

          <!-- Department Horizontal Bars -->
          <div class="space-y-3">
            <div 
              v-for="dept in departmentDistribution" 
              :key="dept.name"
              class="space-y-1"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px]">{{ dept.name }}</span>
                <div class="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span class="text-slate-400">{{ dept.jobsCount }} lowongan</span>
                  <span class="font-semibold text-slate-900 dark:text-slate-100">{{ dept.applicantsCount }} pelamar</span>
                </div>
              </div>
              <div class="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  class="bg-slate-700 dark:bg-sky-500/85 h-full rounded-full transition-all duration-500" 
                  :style="{ width: `${dept.barPct}%` }"
                ></div>
              </div>
            </div>

            <div v-if="departmentDistribution.length === 0" class="py-8 text-center text-xs text-slate-400">
              Belum ada data departemen
            </div>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span class="text-slate-500 dark:text-slate-400">Rata-rata pelamar per lowongan: <strong class="text-slate-800 dark:text-slate-200 font-mono">{{ jobs.length > 0 ? (totalApplicants / jobs.length).toFixed(1) : 0 }}</strong></span>
          <button 
            type="button" 
            @click="emit('navigate-tab', 'jobs')"
            class="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium cursor-pointer"
          >
            Kelola Lowongan &rarr;
          </button>
        </div>
      </div>

    </div>

    <!-- ─── LOWONGAN DENGAN PELAMAR TERBANYAK ─── -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h4 class="text-xs font-semibold text-slate-900 dark:text-white tracking-tight">Posisi Lowongan Paling Diminati</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400">Top lowongan dengan volume aplikasi tertinggi di sistem.</p>
        </div>
        <button 
          type="button" 
          @click="emit('navigate-tab', 'jobs')"
          class="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium cursor-pointer"
        >
          Lihat Semua ({{ jobs.length }})
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
        <div 
          v-for="(job, i) in topJobs" 
          :key="job.id"
          class="p-3 rounded-lg border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
              <span>#0{{ i + 1 }}</span>
              <span 
                class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                :class="job.status === 'open' ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400'"
              >
                {{ job.status === 'open' ? 'Buka' : 'Tutup' }}
              </span>
            </div>
            <div class="font-semibold text-xs text-slate-900 dark:text-slate-100 line-clamp-2" :title="job.title">
              {{ job.title }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {{ job.location || 'Semua Cabang' }}
            </div>
          </div>

          <div class="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span class="text-slate-400 text-[11px]">Pelamar:</span>
            <span class="font-mono font-semibold text-slate-900 dark:text-white">{{ job.applicants_count || 0 }}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

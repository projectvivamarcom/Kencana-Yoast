<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import { BarChart2, CheckCircle2, AlertTriangle, XCircle, ArrowRight, Eye, Sparkles } from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps<{
  seoStats: {
    good: number
    improvement: number
    poor: number
    goodPercent: number
    improvementPercent: number
    poorPercent: number
    averageScore: number
  }
  topArticles?: Array<{
    id: number
    title: string
    slug: string
    category: string
    views?: number
    seo_score?: number
  }>
}>()

const seoCanvas = ref<HTMLCanvasElement | null>(null)
let seoChartInstance: Chart | null = null

const renderSeoChart = () => {
  if (!seoCanvas.value) return
  if (seoChartInstance) {
    seoChartInstance.destroy()
    seoChartInstance = null
  }

  const ctx = seoCanvas.value.getContext('2d')
  if (!ctx) return

  const good = props.seoStats.good || 0
  const improvement = props.seoStats.improvement || 0
  const poor = props.seoStats.poor || 0

  const hasData = (good + improvement + poor) > 0
  const data = hasData ? [good, improvement, poor] : [70, 20, 10]

  seoChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Bagus (>= 76)', 'Perlu Optimasi (50-75)', 'Kurang (< 50)'],
      datasets: [
        {
          data,
          backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
          borderWidth: 2,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed} artikel`
          }
        }
      }
    }
  })
}

onMounted(() => {
  setTimeout(renderSeoChart, 150)
})

watch(() => props.seoStats, () => {
  setTimeout(renderSeoChart, 150)
}, { deep: true })

onBeforeUnmount(() => {
  if (seoChartInstance) seoChartInstance.destroy()
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
    <!-- Header -->
    <div class="px-4 sm:px-5 py-3.5 sm:py-4 bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
      <div class="flex items-center space-x-2.5 font-bold text-xs text-slate-800 dark:text-white">
        <div class="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 flex items-center justify-center">
          <BarChart2 class="w-4 h-4" />
        </div>
        <div>
          <div class="font-extrabold text-sm text-slate-900 dark:text-white">Kesehatan SEO Artikel Kencana</div>
          <div class="text-[11px] font-normal text-slate-400">Analisis kata kunci dan keterbacaan artikel Yoast</div>
        </div>
      </div>
      <router-link
        to="/seo-audit"
        class="text-xs font-bold bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 px-3 py-1.5 rounded-xl border border-red-100 dark:border-red-900/60 hover:bg-red-100/60 transition-colors flex items-center gap-1 shrink-0"
      >
        <span>Audit SEO</span>
        <ArrowRight class="w-3 h-3" />
      </router-link>
    </div>

    <!-- Body -->
    <div class="p-4 sm:p-5 space-y-5">
      <!-- Main Visual Row: Doughnut Gauge + 3 Metric Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <!-- Donut Chart (5 Cols) -->
        <div class="sm:col-span-5 h-44 w-full relative flex items-center justify-center">
          <canvas ref="seoCanvas"></canvas>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-2xl font-black text-slate-900 dark:text-white font-mono">
              {{ seoStats.averageScore }}
            </span>
            <span class="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Skor Rata-rata</span>
          </div>
        </div>

        <!-- Metric Cards (7 Cols) -->
        <div class="sm:col-span-7 space-y-2.5 text-xs">
          <!-- Good -->
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
            <div class="flex items-center space-x-2">
              <CheckCircle2 class="w-4 h-4 text-emerald-600" />
              <span class="font-bold text-emerald-800 dark:text-emerald-300">Bagus (SEO Optimal)</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-base font-black text-emerald-700 dark:text-emerald-400 font-mono">{{ seoStats.good }}</span>
              <span class="text-[11px] text-emerald-600 font-medium">({{ seoStats.goodPercent }}%)</span>
            </div>
          </div>

          <!-- Needs Improvement -->
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
            <div class="flex items-center space-x-2">
              <AlertTriangle class="w-4 h-4 text-amber-600" />
              <span class="font-bold text-amber-800 dark:text-amber-300">Perlu Optimasi</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-base font-black text-amber-700 dark:text-amber-400 font-mono">{{ seoStats.improvement }}</span>
              <span class="text-[11px] text-amber-600 font-medium">({{ seoStats.improvementPercent }}%)</span>
            </div>
          </div>

          <!-- Poor -->
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
            <div class="flex items-center space-x-2">
              <XCircle class="w-4 h-4 text-rose-600" />
              <span class="font-bold text-rose-800 dark:text-rose-300">Kurang / Belum Dianalisis</span>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-base font-black text-rose-700 dark:text-rose-400 font-mono">{{ seoStats.poor }}</span>
              <span class="text-[11px] text-rose-600 font-medium">({{ seoStats.poorPercent }}%)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Articles Mini List if available -->
      <div v-if="topArticles && topArticles.length > 0" class="pt-3 border-t border-slate-100 dark:border-slate-800">
        <div class="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
          <span class="flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5 text-amber-500" />
            <span>Top Artikel Terpopuler</span>
          </span>
          <router-link to="/posts" class="text-slate-400 hover:text-slate-700 dark:hover:text-white text-[10px]">
            Lihat Semua
          </router-link>
        </div>

        <div class="space-y-1.5">
          <div 
            v-for="art in topArticles.slice(0, 3)" 
            :key="art.id"
            class="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span class="truncate font-medium text-slate-800 dark:text-slate-200 max-w-[150px] sm:max-w-[260px]" :title="art.title">
              {{ art.title }}
            </span>
            <div class="flex items-center space-x-2 shrink-0">
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                SEO {{ art.seo_score ?? 85 }}
              </span>
              <span class="text-[10px] text-slate-400 flex items-center gap-0.5 font-mono">
                <Eye class="w-3 h-3" />
                {{ art.views ?? 0 }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

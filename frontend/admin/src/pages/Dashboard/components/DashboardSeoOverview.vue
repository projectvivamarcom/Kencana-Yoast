<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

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

const router = useRouter()

const seoChartData = computed(() => {
  const good = props.seoStats.good || 0
  const improvement = props.seoStats.improvement || 0
  const poor = props.seoStats.poor || 0
  const hasData = (good + improvement + poor) > 0

  return {
    labels: ['Bagus (>= 76)', 'Perlu Optimasi (50-75)', 'Kurang (< 50)'],
    datasets: [
      {
        data: hasData ? [good, improvement, poor] : [70, 20, 10],
        backgroundColor: ['#059669', '#D97706', '#DC2626'],
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  }
})

const seoChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  plugins: {
    legend: { display: false }
  }
}
</script>

<template>
  <Card class="h-full">
    <template #title>
      <div class="flex items-center justify-between gap-2">
        <div>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Kesehatan SEO Artikel Kencana</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Analisis kata kunci dan keterbacaan artikel Yoast
          </div>
        </div>
        <Button
          label="Audit SEO"
          icon="pi pi-arrow-right"
          iconPos="right"
          size="small"
          outlined
          @click="router.push('/seo-audit')"
        />
      </div>
    </template>

    <template #content>
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div class="sm:col-span-5 h-44 relative flex items-center justify-center">
            <Chart type="doughnut" :data="seoChartData" :options="seoChartOptions" class="h-full w-full" />
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {{ seoStats.averageScore }}
              </span>
              <span class="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Rata-rata</span>
            </div>
          </div>

          <div class="sm:col-span-7 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div class="py-2.5 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="pi pi-check-circle text-emerald-600" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Bagus (SEO Optimal)</span>
              </div>
              <div class="flex items-center gap-1.5 tabular-nums">
                <span class="font-semibold text-slate-900 dark:text-white">{{ seoStats.good }}</span>
                <Tag :value="`${seoStats.goodPercent}%`" severity="success" class="!text-[10px]" />
              </div>
            </div>

            <div class="py-2.5 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="pi pi-exclamation-triangle text-amber-600" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Perlu Optimasi</span>
              </div>
              <div class="flex items-center gap-1.5 tabular-nums">
                <span class="font-semibold text-slate-900 dark:text-white">{{ seoStats.improvement }}</span>
                <Tag :value="`${seoStats.improvementPercent}%`" severity="warn" class="!text-[10px]" />
              </div>
            </div>

            <div class="py-2.5 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="pi pi-times-circle text-red-600" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Kurang / Belum Dianalisis</span>
              </div>
              <div class="flex items-center gap-1.5 tabular-nums">
                <span class="font-semibold text-slate-900 dark:text-white">{{ seoStats.poor }}</span>
                <Tag :value="`${seoStats.poorPercent}%`" severity="danger" class="!text-[10px]" />
              </div>
            </div>
          </div>
        </div>

        <div v-if="topArticles && topArticles.length > 0" class="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div class="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
            <span>Artikel Terpopuler</span>
            <router-link to="/posts" class="text-[11px] text-[#E30613] hover:underline font-medium">
              Lihat Semua
            </router-link>
          </div>
          <div class="divide-y divide-slate-100 dark:divide-slate-800">
            <div
              v-for="art in topArticles.slice(0, 3)"
              :key="art.id"
              class="py-2 flex items-center justify-between gap-3 text-xs"
            >
              <span class="truncate font-medium text-slate-800 dark:text-slate-200" :title="art.title">
                {{ art.title }}
              </span>
              <div class="flex items-center gap-2 shrink-0 tabular-nums">
                <Tag :value="`SEO ${art.seo_score ?? 85}`" severity="success" class="!text-[10px]" />
                <span class="text-[11px] text-slate-400 flex items-center gap-1">
                  <i class="pi pi-eye text-[10px]" />
                  {{ art.views ?? 0 }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>

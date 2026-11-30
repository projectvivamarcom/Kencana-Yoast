<script setup lang="ts">
import { computed } from 'vue'
import {
  FileText, CheckCircle2, AlertTriangle, XCircle,
  TrendingUp, Eye, EyeOff, ImageOff, KeyRound, BarChart2
} from 'lucide-vue-next'
import type { SeoStats } from '../composables/useSeoAudit'
import { useRouter } from 'vue-router'

const props = defineProps<{
  stats: SeoStats | null
  isLoading: boolean
}>()

const router = useRouter()

const scorePercent = computed(() => {
  if (!props.stats) return 0
  const total = props.stats.score_good + props.stats.score_warn + props.stats.score_none
  return total > 0 ? Math.round((props.stats.score_good / total) * 100) : 0
})

const scoreColor = computed(() => {
  const s = props.stats?.avg_score ?? 0
  if (s >= 76) return 'text-emerald-600'
  if (s >= 50) return 'text-amber-600'
  return 'text-rose-600'
})

const distMax = computed(() => {
  if (!props.stats) return 1
  return Math.max(...Object.values(props.stats.distribution), 1)
})

const distBars = computed(() => {
  if (!props.stats) return []
  const entries = Object.entries(props.stats.distribution)
  return entries.map(([label, count]) => ({
    label,
    count,
    pct: Math.round((count / distMax.value) * 100),
    color: label === '86-100' ? 'bg-emerald-500'
      : label === '71-85' ? 'bg-emerald-400'
      : label === '51-70' ? 'bg-amber-400'
      : label === '26-50' ? 'bg-orange-400'
      : 'bg-rose-500'
  }))
})
</script>

<template>
  <div class="space-y-5">
    <!-- Loading skeleton -->
    <div v-if="isLoading" class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div v-for="i in 4" :key="i" class="h-24 bg-gray-100 animate-pulse rounded-lg dark:bg-slate-800" />
    </div>

    <template v-else-if="stats">
      <!-- Top Metric Cards Row -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Total Artikel -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
          <div class="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 shrink-0">
            <FileText class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Total Artikel</div>
            <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.total }}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {{ stats.published }} Published &middot; {{ stats.draft }} Draft
            </div>
          </div>
        </div>

        <!-- Rata-rata SEO Score -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
          <div class="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 shrink-0">
            <BarChart2 class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Rata-rata SEO</div>
            <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.avg_score }}<span class="text-sm font-normal text-slate-400">/100</span></div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {{ stats.score_good }} Good &middot; {{ stats.score_warn }} Warn
            </div>
          </div>
        </div>

        <!-- Perlu Perhatian -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
          <div class="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 shrink-0">
            <AlertTriangle class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Perlu Perhatian</div>
            <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ stats.score_warn + stats.score_none }}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {{ stats.score_warn }} skor rendah &middot; {{ stats.score_none }} belum di-set
            </div>
          </div>
        </div>

        <!-- Masalah Teknis -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
          <div class="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 shrink-0">
            <XCircle class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Masalah Teknis</div>
            <div class="text-2xl font-semibold tabular-nums" :class="(stats.no_keyword + stats.no_image + stats.noindex) > 0 ? 'text-[#C8102E]' : 'text-slate-900 dark:text-white'">{{ stats.no_keyword + stats.no_image + stats.noindex }}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Tanpa keyword / gambar / noindex
            </div>
          </div>
        </div>
      </div>

      <!-- Second Row: Issue Cards + Distribution Chart -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Issue Detail Cards -->
        <div class="lg:col-span-1 grid grid-cols-1 gap-3">
          <!-- No Keyword -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex items-center gap-3">
            <div class="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
              <KeyRound class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-100">Tanpa Focus Keyword</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">Artikel belum punya target kata kunci</div>
            </div>
            <div class="text-base font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">{{ stats.no_keyword }}</div>
          </div>

          <!-- No Image -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex items-center gap-3">
            <div class="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
              <ImageOff class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-100">Tanpa OG Image</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">Tidak muncul thumbnail di social & SERP</div>
            </div>
            <div class="text-base font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">{{ stats.no_image }}</div>
          </div>

          <!-- Noindex -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex items-center gap-3">
            <div class="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
              <EyeOff class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-100">Diblokir Google (Noindex)</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">Artikel tidak muncul di pencarian</div>
            </div>
            <div class="text-base font-semibold tabular-nums shrink-0" :class="stats.noindex > 0 ? 'text-[#C8102E]' : 'text-slate-900 dark:text-white'">{{ stats.noindex }}</div>
          </div>

          <!-- Good SEO -->
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 flex items-center gap-3">
            <div class="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
              <CheckCircle2 class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-medium text-slate-800 dark:text-slate-100">SEO Bagus (≥70)</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ scorePercent }}% artikel siap tampil di Google</div>
            </div>
            <div class="text-base font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">{{ stats.score_good }}</div>
          </div>
        </div>

        <!-- Score Distribution Bar Chart -->
        <div class="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">Distribusi SEO Score</h3>
            <span class="text-[11px] text-slate-500 dark:text-slate-400">Semua {{ stats.total }} artikel</span>
          </div>
          <div class="space-y-3">
            <div v-for="bar in distBars" :key="bar.label" class="flex items-center gap-3">
              <div class="w-14 text-[11px] font-mono text-slate-500 text-right shrink-0 dark:text-slate-400">{{ bar.label }}</div>
              <div class="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-5 overflow-hidden">
                <div
                  class="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                  :class="bar.color"
                  :style="{ width: bar.pct + '%', minWidth: bar.count > 0 ? '24px' : '0' }"
                >
                  <span v-if="bar.count > 0" class="text-[10px] text-white font-semibold">{{ bar.count }}</span>
                </div>
              </div>
              <div class="w-8 text-[11px] text-slate-500 font-medium shrink-0 dark:text-slate-400">{{ bar.count }}</div>
            </div>
          </div>

          <!-- Legend -->
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span> Sangat Baik (86-100)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="w-2.5 h-2.5 rounded bg-emerald-400 inline-block"></span> Baik (71-85)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="w-2.5 h-2.5 rounded bg-amber-400 inline-block"></span> Perlu Perbaikan (51-70)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span> Kritis (0-50)
            </div>
          </div>
        </div>
      </div>

      <!-- Needs Work Table -->
      <div v-if="stats.needs_work?.length" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <TrendingUp class="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <h3 class="text-sm font-semibold text-slate-900 dark:text-slate-100">Artikel Prioritas Perbaikan (Skor Terendah)</h3>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="item in stats.needs_work"
            :key="item.id"
            class="px-5 py-3 flex items-center gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors text-xs"
          >
            <div class="flex-1 min-w-0">
              <router-link
                :to="`/posts/edit/${item.id}`"
                class="font-medium text-slate-900 dark:text-slate-100 hover:text-[#C8102E] dark:hover:text-red-400 hover:underline truncate block transition-colors"
                :title="`Klik untuk mengedit artikel: ${item.title}`"
              >
                {{ item.title }}
              </router-link>
              <div class="text-slate-500 text-[11px] mt-0.5 truncate dark:text-slate-400">
                /{{ item.slug }}/
                <span v-if="!item.focus_keyword" class="text-slate-500 ml-2 dark:text-slate-400">&middot; Tanpa Keyword</span>
                <span v-if="!item.og_image" class="text-slate-500 ml-2 dark:text-slate-400">&middot; Tanpa OG Image</span>
              </div>
            </div>
            <!-- SEO Score Badge -->
            <div class="shrink-0">
              <span
                class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium"
                :class="item.seo_score !== null && item.seo_score >= 76
                  ? 'bg-emerald-50 text-emerald-700'
                  : item.seo_score !== null && item.seo_score >= 50
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-red-50 text-[#C8102E]'"
              >
                SEO {{ item.seo_score ?? '—' }}
              </span>
            </div>
            <!-- Readability Badge -->
            <div class="shrink-0 hidden sm:block">
              <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Read {{ item.readability_score ?? '—' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Empty state -->
    <div v-else class="text-center py-12 text-gray-400 text-sm">
      Tidak ada data statistik tersedia.
    </div>
  </div>
</template>


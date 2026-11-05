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
      <div v-for="i in 4" :key="i" class="h-24 bg-gray-100 animate-pulse rounded-lg" />
    </div>

    <template v-else-if="stats">
      <!-- Top Metric Cards Row -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Total Artikel -->
        <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-sm transition-shadow">
          <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#2271b1] dark:text-blue-400 shrink-0">
            <FileText class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 font-semibold uppercase tracking-wide">Total Artikel</div>
            <div class="text-2xl font-bold text-[#0f172a] dark:text-white">{{ stats.total }}</div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">
              <span class="text-emerald-600 font-medium">{{ stats.published }}</span> Published ·
              <span class="text-amber-600 font-medium">{{ stats.draft }}</span> Draft
            </div>
          </div>
        </div>

        <!-- Rata-rata SEO Score -->
        <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-sm transition-shadow">
          <div class="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 shrink-0">
            <BarChart2 class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 font-semibold uppercase tracking-wide">Rata-rata SEO</div>
            <div class="text-2xl font-bold" :class="scoreColor">{{ stats.avg_score }}<span class="text-sm font-normal text-gray-400">/100</span></div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">
              <span class="text-emerald-600 font-medium">{{ stats.score_good }}</span> Good ·
              <span class="text-amber-600 font-medium">{{ stats.score_warn }}</span> Warn
            </div>
          </div>
        </div>

        <!-- Perlu Perhatian -->
        <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-sm transition-shadow">
          <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0">
            <AlertTriangle class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 font-semibold uppercase tracking-wide">Perlu Perhatian</div>
            <div class="text-2xl font-bold text-amber-600">{{ stats.score_warn + stats.score_none }}</div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">
              {{ stats.score_warn }} skor rendah · {{ stats.score_none }} belum di-set
            </div>
          </div>
        </div>

        <!-- Masalah Teknis -->
        <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-sm transition-shadow">
          <div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shrink-0">
            <XCircle class="w-5 h-5" />
          </div>
          <div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 font-semibold uppercase tracking-wide">Masalah Teknis</div>
            <div class="text-2xl font-bold text-rose-600">{{ stats.no_keyword + stats.no_image + stats.noindex }}</div>
            <div class="text-[11px] text-[#64748b] dark:text-slate-400 mt-0.5">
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
          <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-xs">
            <div class="p-2 rounded-lg bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 shrink-0">
              <KeyRound class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-semibold text-[#1e293b] dark:text-slate-100">Tanpa Focus Keyword</div>
              <div class="text-[11px] text-[#64748b] dark:text-slate-400">Artikel belum punya target kata kunci</div>
            </div>
            <div class="text-lg font-bold text-violet-700 shrink-0">{{ stats.no_keyword }}</div>
          </div>

          <!-- No Image -->
          <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-xs">
            <div class="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 shrink-0">
              <ImageOff class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-semibold text-[#1e293b] dark:text-slate-100">Tanpa OG Image</div>
              <div class="text-[11px] text-[#64748b] dark:text-slate-400">Tidak muncul thumbnail di social & SERP</div>
            </div>
            <div class="text-lg font-bold text-orange-700 shrink-0">{{ stats.no_image }}</div>
          </div>

          <!-- Noindex -->
          <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-xs">
            <div class="p-2 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 shrink-0">
              <EyeOff class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-semibold text-[#1e293b] dark:text-slate-100">Diblokir Google (Noindex)</div>
              <div class="text-[11px] text-[#64748b] dark:text-slate-400">Artikel tidak muncul di pencarian</div>
            </div>
            <div class="text-lg font-bold text-red-700 shrink-0">{{ stats.noindex }}</div>
          </div>

          <!-- Good SEO -->
          <div class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3 shadow-xs">
            <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0">
              <CheckCircle2 class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-semibold text-[#1e293b] dark:text-slate-100">SEO Bagus (≥70)</div>
              <div class="text-[11px] text-[#64748b] dark:text-slate-400">{{ scorePercent }}% artikel siap tampil di Google</div>
            </div>
            <div class="text-lg font-bold text-emerald-700 shrink-0">{{ stats.score_good }}</div>
          </div>
        </div>

        <!-- Score Distribution Bar Chart -->
        <div class="lg:col-span-2 bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl p-5 shadow-xs">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-bold text-[#1e293b] dark:text-slate-100">Distribusi SEO Score</h3>
            <span class="text-[11px] text-[#64748b] dark:text-slate-400">Semua {{ stats.total }} artikel</span>
          </div>
          <div class="space-y-3">
            <div v-for="bar in distBars" :key="bar.label" class="flex items-center gap-3">
              <div class="w-14 text-[11px] font-mono text-[#64748b] text-right shrink-0">{{ bar.label }}</div>
              <div class="flex-1 bg-[#f1f5f9] dark:bg-slate-800 rounded-full h-5 overflow-hidden">
                <div
                  class="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                  :class="bar.color"
                  :style="{ width: bar.pct + '%', minWidth: bar.count > 0 ? '24px' : '0' }"
                >
                  <span v-if="bar.count > 0" class="text-[10px] text-white font-bold">{{ bar.count }}</span>
                </div>
              </div>
              <div class="w-8 text-[11px] text-[#64748b] font-medium shrink-0">{{ bar.count }}</div>
            </div>
          </div>

          <!-- Legend -->
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 pt-3 border-t border-gray-100">
            <div class="flex items-center gap-1.5 text-[11px] text-[#64748b]">
              <span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span> Sangat Baik (86-100)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-[#64748b]">
              <span class="w-2.5 h-2.5 rounded bg-emerald-400 inline-block"></span> Baik (71-85)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-[#64748b]">
              <span class="w-2.5 h-2.5 rounded bg-amber-400 inline-block"></span> Perlu Perbaikan (51-70)
            </div>
            <div class="flex items-center gap-1.5 text-[11px] text-[#64748b]">
              <span class="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span> Kritis (0-50)
            </div>
          </div>
        </div>
      </div>

      <!-- Needs Work Table -->
      <div v-if="stats.needs_work?.length" class="bg-white dark:bg-slate-900 border border-[#e2e8f0] dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 border-b border-gray-100 dark:border-slate-800 flex items-center gap-2">
          <TrendingUp class="w-4 h-4 text-amber-600" />
          <h3 class="text-sm font-bold text-[#1e293b] dark:text-slate-100">Artikel Prioritas Perbaikan (Skor Terendah)</h3>
        </div>
        <div class="divide-y divide-gray-50 dark:divide-slate-800">
          <div
            v-for="item in stats.needs_work"
            :key="item.id"
            class="px-5 py-3 flex items-center gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors text-xs"
          >
            <div class="flex-1 min-w-0">
              <router-link
                :to="`/posts/edit/${item.id}`"
                class="font-semibold text-[#1e293b] dark:text-slate-100 hover:text-[#2271b1] dark:hover:text-blue-400 hover:underline truncate block transition-colors"
                :title="`Klik untuk mengedit artikel: ${item.title}`"
              >
                {{ item.title }}
              </router-link>
              <div class="text-[#64748b] text-[11px] mt-0.5 truncate">
                /{{ item.slug }}/
                <span v-if="!item.focus_keyword" class="text-violet-500 ml-2">· Tanpa Keyword</span>
                <span v-if="!item.og_image" class="text-orange-500 ml-2">· Tanpa OG Image</span>
              </div>
            </div>
            <!-- SEO Score Badge -->
            <div class="shrink-0">
              <span
                class="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold"
                :class="item.seo_score !== null && item.seo_score >= 76
                  ? 'bg-emerald-100 text-emerald-800'
                  : item.seo_score !== null && item.seo_score >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'"
              >
                SEO {{ item.seo_score ?? '—' }}
              </span>
            </div>
            <!-- Readability Badge -->
            <div class="shrink-0 hidden sm:block">
              <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700">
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


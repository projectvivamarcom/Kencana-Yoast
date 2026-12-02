<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, ClipboardList, RotateCw } from 'lucide-vue-next'
import {
  articleSurveyService,
  type SingleArticleSurveyResponse
} from '../services/articleSurvey.service'

const props = defineProps<{
  isOpen: boolean
  articleId: number | null
  articleTitle?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const isLoading = ref(false)
const data = ref<SingleArticleSurveyResponse | null>(null)

const loadSurvey = async (id: number) => {
  isLoading.value = true
  try {
    data.value = await articleSurveyService.getArticleSurveys(id)
  } catch (err) {
    console.error('Failed to load article surveys:', err)
    data.value = null
  } finally {
    isLoading.value = false
  }
}

watch(
  () => [props.isOpen, props.articleId] as const,
  ([open, id]) => {
    if (open && id) {
      loadSurvey(id)
    }
  },
  { immediate: true }
)

const formatDateTime = (iso?: string) => {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
      <!-- Header -->
      <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
        <div class="flex items-start gap-3 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 text-[#E3000F] flex items-center justify-center shrink-0">
            <ClipboardList class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#E3000F]">Hasil Kuisioner Artikel</span>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
              {{ data?.article?.title || articleTitle || 'Artikel' }}
            </h3>
          </div>
        </div>
        <button
          type="button"
          @click="emit('close')"
          class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-5 overflow-y-auto space-y-5 flex-1">
        <div v-if="isLoading" class="py-12 flex flex-col items-center gap-2 text-xs text-slate-400">
          <RotateCw class="w-5 h-5 animate-spin text-[#E3000F]" />
          <span>Memuat data kuisioner...</span>
        </div>

        <template v-else-if="data">
          <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
            <div class="text-xs font-semibold text-slate-800 dark:text-slate-100">
              Bersama Menghadirkan Informasi Berkualitas
            </div>
            <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E3000F] text-white shrink-0">
              {{ data.total_responses }} Respon
            </span>
          </div>

          <!-- Q1 & Q2 Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
              <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200">
                1. {{ data.questions?.q1 || 'Apa tujuan utama Anda membaca artikel KENCANA?' }}
              </h4>
              <div
                v-for="item in data.purpose_breakdown"
                :key="item.option"
                class="p-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80"
              >
                <div class="flex items-center justify-between gap-2 text-[11px] mb-1">
                  <span class="font-medium text-slate-800 dark:text-slate-200">{{ item.option }}</span>
                  <span class="font-mono font-semibold shrink-0">{{ item.count }} ({{ item.percentage }}%)</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full bg-[#E3000F]" :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"></div>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200">
                2. {{ data.questions?.q2 || 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?' }}
              </h4>
              <div
                v-for="item in data.relevance_breakdown"
                :key="item.option"
                class="p-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80"
              >
                <div class="flex items-center justify-between gap-2 text-[11px] mb-1">
                  <span class="font-medium text-slate-800 dark:text-slate-200">{{ item.option }}</span>
                  <span class="font-mono font-semibold shrink-0">{{ item.count }} ({{ item.percentage }}%)</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full bg-emerald-600" :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Q3 Breakdown -->
          <div class="space-y-2">
            <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-200">
              3. {{ data.question }}
            </h4>
            <div
              v-for="item in data.breakdown"
              :key="item.option"
              class="p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80"
            >
              <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ item.option }}</span>
                <span class="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                  {{ item.count }} ({{ item.percentage }}%)
                </span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  class="h-full rounded-full bg-[#E3000F] transition-all duration-300"
                  :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- Recent entries -->
          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Respon Terbaru ({{ data.responses.length }})
            </h4>
            <div v-if="data.responses.length" class="border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th class="px-3 py-2 font-semibold">Tujuan (Q1)</th>
                    <th class="px-3 py-2 font-semibold">Relevansi (Q2)</th>
                    <th class="px-3 py-2 font-semibold">Topik (Q3)</th>
                    <th class="px-3 py-2 font-semibold">Saran (Q4)</th>
                    <th class="px-3 py-2 font-semibold text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="resp in data.responses" :key="resp.id" class="align-top">
                    <td class="px-3 py-2 text-slate-700 dark:text-slate-200">{{ resp.reading_purpose || '—' }}</td>
                    <td class="px-3 py-2 text-emerald-700 dark:text-emerald-300 font-medium whitespace-nowrap">{{ resp.article_relevance || '—' }}</td>
                    <td class="px-3 py-2 text-slate-800 dark:text-slate-100 font-medium">{{ resp.selected_option }}</td>
                    <td class="px-3 py-2 text-slate-600 dark:text-slate-300 min-w-[220px] max-w-md whitespace-pre-wrap break-words leading-relaxed">{{ resp.suggestion || '—' }}</td>
                    <td class="px-3 py-2 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">{{ formatDateTime(resp.submitted_at) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="text-xs text-slate-400 italic">Belum ada jawaban masuk untuk artikel ini.</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

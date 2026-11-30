<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ClipboardList } from 'lucide-vue-next'
import {
  articleSurveyService,
  type SingleArticleSurveyResponse
} from '../services/articleSurvey.service'

const props = defineProps<{
  articleId: number
}>()

const data = ref<SingleArticleSurveyResponse | null>(null)
const isLoading = ref(false)

const fetchSurvey = async (id: number) => {
  if (!id) return
  isLoading.value = true
  try {
    data.value = await articleSurveyService.getArticleSurveys(id)
  } catch {
    data.value = null
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchSurvey(props.articleId))
watch(() => props.articleId, (newId) => fetchSurvey(newId))
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
    <div class="px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <ClipboardList class="w-4 h-4 text-[#E3000F]" />
        <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-100">Kuisioner Pembaca</h3>
      </div>
      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200/80 dark:border-rose-800/60">
        {{ data?.total_responses ?? 0 }} Respon
      </span>
    </div>

    <div class="p-4 space-y-4">
      <div v-if="isLoading" class="text-[11px] text-slate-400">Memuat...</div>

      <template v-else-if="data">
        <!-- Q2 Relevance -->
        <div class="space-y-1.5">
          <p class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug">
            Relevansi Artikel
          </p>
          <div v-for="item in data.relevance_breakdown" :key="item.option" class="space-y-0.5">
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <span class="text-slate-600 dark:text-slate-300 truncate">{{ item.option }}</span>
              <span class="font-mono font-semibold text-slate-800 dark:text-slate-100 shrink-0">
                {{ item.count }} ({{ item.percentage }}%)
              </span>
            </div>
            <div class="w-full h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full bg-emerald-600" :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 4 : 0)}%` }"></div>
            </div>
          </div>
        </div>

        <!-- Q3 Topics -->
        <div class="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <p class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-snug">
            {{ data.question }}
          </p>
          <div v-for="item in data.breakdown" :key="item.option" class="space-y-0.5">
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <span class="text-slate-600 dark:text-slate-300 truncate" :title="item.option">{{ item.option }}</span>
              <span class="font-mono font-semibold text-slate-800 dark:text-slate-100 shrink-0">
                {{ item.count }} ({{ item.percentage }}%)
              </span>
            </div>
            <div class="w-full h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div class="h-full rounded-full bg-[#E3000F]" :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 4 : 0)}%` }"></div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

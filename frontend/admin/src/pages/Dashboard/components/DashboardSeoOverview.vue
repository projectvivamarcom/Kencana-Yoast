<script setup lang="ts">
import { BarChart2 } from 'lucide-vue-next'

defineProps<{
  seoStats: {
    good: number
    improvement: number
    poor: number
    goodPercent: number
    improvementPercent: number
    poorPercent: number
    averageScore: number
  }
}>()
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
    <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
      <div class="flex items-center space-x-2 font-semibold text-xs text-gray-800">
        <BarChart2 class="w-4 h-4 text-[#2271b1]" />
        <span>Kencana SEO Health Overview</span>
      </div>
      <span class="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-semibold">
        Avg: {{ seoStats.averageScore }}/100
      </span>
    </div>
    <div class="p-4 space-y-4 text-xs">
      <!-- Stacked Progress Bar -->
      <div class="w-full bg-gray-200 h-3 rounded-full overflow-hidden flex shadow-inner">
        <div 
          class="bg-emerald-500 transition-all" 
          :style="{ width: `${seoStats.goodPercent}%` }"
          :title="`Good: ${seoStats.good} posts (${seoStats.goodPercent}%)`"
        ></div>
        <div 
          class="bg-amber-500 transition-all" 
          :style="{ width: `${seoStats.improvementPercent}%` }"
          :title="`Needs Improvement: ${seoStats.improvement} posts (${seoStats.improvementPercent}%)`"
        ></div>
        <div 
          class="bg-rose-500 transition-all" 
          :style="{ width: `${seoStats.poorPercent}%` }"
          :title="`Poor: ${seoStats.poor} posts (${seoStats.poorPercent}%)`"
        ></div>
      </div>

      <!-- Counters -->
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="p-2.5 rounded bg-emerald-50/80 border border-emerald-200">
          <div class="text-lg font-bold text-emerald-700">{{ seoStats.good }}</div>
          <div class="text-[11px] text-emerald-600 font-medium">Good ({{ seoStats.goodPercent }}%)</div>
        </div>
        <div class="p-2.5 rounded bg-amber-50/80 border border-amber-200">
          <div class="text-lg font-bold text-amber-700">{{ seoStats.improvement }}</div>
          <div class="text-[11px] text-amber-600 font-medium">Needs Work ({{ seoStats.improvementPercent }}%)</div>
        </div>
        <div class="p-2.5 rounded bg-rose-50/80 border border-rose-200">
          <div class="text-lg font-bold text-rose-700">{{ seoStats.poor }}</div>
          <div class="text-[11px] text-rose-600 font-medium">Poor ({{ seoStats.poorPercent }}%)</div>
        </div>
      </div>
    </div>
  </div>
</template>

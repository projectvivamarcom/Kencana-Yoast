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
  <div class="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
    <div class="px-5 py-4 bg-slate-50/60 border-b border-slate-100 flex items-center justify-between">
      <div class="flex items-center space-x-2 font-bold text-xs text-slate-800">
        <div class="w-7 h-7 rounded-lg bg-red-50 text-[#E30613] flex items-center justify-center">
          <BarChart2 class="w-4 h-4" />
        </div>
        <span>Kencana SEO Health Overview</span>
      </div>
      <span class="text-xs font-bold bg-red-50 text-[#E30613] px-2.5 py-1 rounded-full border border-red-100">
        Rata-rata: {{ seoStats.averageScore }}/100
      </span>
    </div>
    <div class="p-5 space-y-5 text-xs">
      <!-- Stacked Progress Bar -->
      <div>
        <div class="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-2">
          <span>Distribusi Kualitas SEO Artikel</span>
          <span>100% Total</span>
        </div>
        <div class="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex shadow-inner">
          <div 
            class="bg-emerald-500 transition-all duration-300" 
            :style="{ width: `${seoStats.goodPercent}%` }"
            :title="`Good: ${seoStats.good} posts (${seoStats.goodPercent}%)`"
          ></div>
          <div 
            class="bg-amber-400 transition-all duration-300" 
            :style="{ width: `${seoStats.improvementPercent}%` }"
            :title="`Needs Improvement: ${seoStats.improvement} posts (${seoStats.improvementPercent}%)`"
          ></div>
          <div 
            class="bg-rose-500 transition-all duration-300" 
            :style="{ width: `${seoStats.poorPercent}%` }"
            :title="`Poor: ${seoStats.poor} posts (${seoStats.poorPercent}%)`"
          ></div>
        </div>
      </div>

      <!-- Counters -->
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
          <div class="text-2xl font-extrabold text-emerald-700">{{ seoStats.good }}</div>
          <div class="text-[11px] text-emerald-600 font-semibold mt-0.5">Bagus ({{ seoStats.goodPercent }}%)</div>
        </div>
        <div class="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100">
          <div class="text-2xl font-extrabold text-amber-700">{{ seoStats.improvement }}</div>
          <div class="text-[11px] text-amber-600 font-semibold mt-0.5">Perlu Optimasi ({{ seoStats.improvementPercent }}%)</div>
        </div>
        <div class="p-3.5 rounded-xl bg-rose-50/60 border border-rose-100">
          <div class="text-2xl font-extrabold text-rose-700">{{ seoStats.poor }}</div>
          <div class="text-[11px] text-rose-600 font-semibold mt-0.5">Kurang ({{ seoStats.poorPercent }}%)</div>
        </div>
      </div>
    </div>
  </div>
</template>

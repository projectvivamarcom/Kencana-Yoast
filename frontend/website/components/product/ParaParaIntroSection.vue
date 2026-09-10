<script setup lang="ts">
import { Shield, BugOff, Feather, Wrench } from 'lucide-vue-next'

defineProps<{
  badge?: string
  heading: string
  description: string
  sideImage: string
  highlightBadges: { label: string; icon: string; detail: string }[]
}>()

const iconMap: Record<string, any> = {
  Shield,
  BugOff,
  Feather,
  Wrench
}
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual (Clean, Seamless, No Box/Shadow) -->
      <div class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          :src="sideImage"
          :alt="`Produk ${heading} KENCANA`"
          class="w-auto h-[260px] sm:h-[360px] md:h-[440px] object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          {{ badge || 'KENCANA® Architectural Decorative Series' }}
        </div>

        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ heading }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Core Highlight Badges Bar (Pure HTML Typography) -->
    <div class="w-full bg-[#F8F9FA] py-8 sm:py-10 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div
            v-for="(badge, idx) in highlightBadges"
            :key="badge.label"
            class="bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-all flex flex-col items-center text-center group"
          >
            <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
              <component :is="iconMap[badge.icon] || Shield" :size="20" />
            </div>
            <h4 class="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
              {{ badge.label }}
            </h4>
            <span class="text-[11px] text-slate-500 font-medium mt-0.5">
              {{ badge.detail }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<script setup lang="ts">
import {
  Wrench,
  Coins,
  Ruler,
  Sparkles,
  Umbrella,
  Wind,
  Paintbrush,
  ShieldCheck,
  Award
} from 'lucide-vue-next'
import type { LouvreFeatureItem } from '~/composables/useLouvreProduct'

defineProps<{
  features: LouvreFeatureItem[]
}>()

// Map icon name to Lucide Vue component
const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case 'wrench':
      return Wrench
    case 'coins':
      return Coins
    case 'ruler':
      return Ruler
    case 'sparkles':
      return Sparkles
    case 'umbrella':
      return Umbrella
    case 'wind':
      return Wind
    case 'palette':
      return Paintbrush
    case 'shield-check':
      return ShieldCheck
    case 'award':
      return Award
    default:
      return Sparkles
  }
}
</script>

<template>
  <section id="Fitur" class="w-full scroll-mt-28 py-8 sm:py-12 lg:py-16">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      
      <!-- Section Heading -->
      <div class="text-center mb-10 sm:mb-14">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
          Fitur &amp; Keunggulan
        </h2>
        <div class="w-12 h-1 bg-[#E52020] mx-auto mt-2 rounded-full"></div>
        <p class="text-xs sm:text-sm text-slate-500 mt-2 max-w-xl mx-auto">
          Keunggulan teknis bilah Louvre KENCANA dirancang untuk estetika, ketahanan, dan efisiensi bangunan.
        </p>
      </div>

      <!-- 9 Feature Cards Grid (Replaces raster Group-48096494-scaled.png) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        <div
          v-for="(feat, idx) in features"
          :key="feat.id"
          class="group p-6 bg-white rounded-2xl border border-slate-200/90 hover:border-red-500/40 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <!-- Icon Header with Subtle Badge -->
            <div class="flex items-center justify-between mb-4">
              <div class="w-12 h-12 rounded-xl bg-red-50 text-[#E52020] flex items-center justify-center group-hover:bg-[#E52020] group-hover:text-white transition-colors duration-300">
                <component :is="getIconComponent(feat.iconName)" :size="24" class="stroke-[2.2]" />
              </div>
              <span class="text-[11px] font-bold text-slate-300 group-hover:text-red-300 transition-colors">
                #0{{ idx + 1 }}
              </span>
            </div>

            <!-- Title: Editable Text -->
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-[#E52020] transition-colors leading-snug">
              {{ feat.title }}
            </h3>

            <!-- Description: Editable Text -->
            <p v-if="feat.description" class="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              {{ feat.description }}
            </p>
          </div>

          <div class="w-8 h-0.5 bg-slate-100 group-hover:bg-[#E52020]/40 transition-all duration-300 mt-4"></div>
        </div>
      </div>

    </div>
  </section>
</template>

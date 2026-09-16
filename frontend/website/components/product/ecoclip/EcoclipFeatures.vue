<script setup lang="ts">
import {
  ShieldCheck,
  Layers,
  Lock,
  Droplets,
  Truck,
  Wind,
  Coins
} from 'lucide-vue-next'
import type { EcoclipFeatureItem } from '~/composables/useEcoclipProduct'

defineProps<{
  features: EcoclipFeatureItem[]
}>()

const iconMap = [
  ShieldCheck, // 1. Tidak mengalami pelubangan (Boltless)
  Layers,      // 2. Profil pengunci
  Lock,        // 3. Pengikat tersembunyi
  Droplets,    // 4. Tahan bocor
  Truck,       // 5. Fasilitas Roll On Site (ROS)
  Wind,        // 6. Menahan beban angin yang cukup kuat
  Coins        // 7. Mengurangi biaya perawatan atap
]
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching screenshot -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl mx-auto">
          Inovasi teknologi profil pengunci boltless KENCANA memberikan perlindungan maksimal bebas bocor dan keindahan arsitektural.
        </p>
      </div>

      <!-- Features Grid: 4 Columns on desktop with minimalist line icons directly on card -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 lg:gap-x-12 gap-y-8 sm:gap-y-12">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group transition-all duration-200"
        >
          <!-- Feature Icon: Clean charcoal line art, no red box -->
          <div class="text-slate-700 mb-1 group-hover:scale-105 transition-transform duration-200">
            <component :is="iconMap[idx % iconMap.length]" :size="36" class="stroke-[1.6]" />
          </div>

          <!-- Feature Title -->
          <h3 class="text-xs sm:text-sm md:text-[14.5px] font-bold text-slate-800 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description -->
          <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>


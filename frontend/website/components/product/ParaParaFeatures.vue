<script setup lang="ts">
import {
  Sparkles,
  Wind,
  SunMedium,
  Zap,
  ShieldCheck,
  EyeOff,
  Palette,
  Wrench
} from 'lucide-vue-next'
import type { ParaParaFeatureItem } from '~/composables/useParaParaProduct'

defineProps<{
  features: ParaParaFeatureItem[]
}>()

const iconMap = [
  Sparkles,    // 1. Estetika Modern & Elegan
  Wind,        // 2. Sirkulasi Udara Lancar
  SunMedium,   // 3. Pengaturan Cahaya Alami
  Zap,         // 4. Efisiensi Energi Bangunan
  ShieldCheck, // 5. Anti Rayap & Tahan Karat
  EyeOff,      // 6. Penghalang Visual Elegan
  Palette,     // 7. Varian Warna Eksklusif
  Wrench       // 8. Bebas Perawatan & Tahan Lama
]
</script>

<template>
  <section id="Fitur&Keunggulan" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header: Centered title matching Ceiling & Louvre -->
      <div class="text-center">
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 mb-1 block">
          Keunggulan Produk
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-[#8A5B2D] tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching proportional clean layout -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-8 sm:gap-y-10 gap-x-6 lg:gap-x-10">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start text-red-600">
            <component :is="iconMap[idx]" :size="36" class="stroke-[1.6] group-hover:scale-105 transition-transform duration-200" />
          </div>

          <!-- Feature Title -->
          <h3 class="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description / Subtitle -->
          <p v-if="item.description" class="text-xs text-slate-500 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>


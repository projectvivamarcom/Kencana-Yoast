<script setup lang="ts">
import {
  Settings2,
  Scale,
  Ruler,
  Building2,
  Umbrella,
  Wind,
  PaintBucket,
  ShieldCheck,
  Layers
} from 'lucide-vue-next'
import type { LouvreFeatureItem } from '~/composables/useLouvreProduct'

defineProps<{
  features: LouvreFeatureItem[]
}>()

const iconMap = [
  Settings2,     // 1. Pemasangan lebih praktis & cepat
  Scale,         // 2. Biaya pemasangan lebih efisien
  Ruler,         // 3. Ukuran sesuai permintaan
  Building2,     // 4. Desain minimalis dan estetik
  Umbrella,      // 5. Desain meminimalkan tampias air hujan
  Wind,          // 6. Dirancang untuk sirkulasi udara
  PaintBucket,   // 7. Tidak perlu dicat
  ShieldCheck,   // 8. Tahan Karat
  Layers         // 9. Bahan yang berkualitas
]
</script>

<template>
  <section id="Fitur" class="w-full scroll-mt-28 py-12 sm:py-16 bg-white">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      
      <!-- Section Heading: Plus Jakarta Sans bold 20px #4E4E4E -->
      <div class="text-center mb-12 sm:mb-16">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
        <h2 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
      </div>

      <!-- 9 Feature Grid (100% Exact Typographic & Icon Match to Group-48096494-scaled.png) -->
      <div class="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 sm:gap-y-16 font-['Plus_Jakarta_Sans',sans-serif]">
      <div class="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 sm:gap-y-16">
        
        <div
          v-for="(feat, idx) in features"
          :key="feat.id"
          class="flex flex-col items-start text-left"
        >
          <!-- Grey Outline Icon matching Group-48096494 -->
          <div class="w-12 h-12 mb-4 text-[#4a4a4a] flex items-center justify-start">
            <component :is="iconMap[idx]" :size="40" class="stroke-[1.6]" />
          </div>

          <!-- Bold Title -->
          <h3 class="text-base sm:text-lg font-semibold text-[#333333] leading-snug mb-1">
            {{ feat.title }}
          </h3>

          <!-- Subtitle / Description -->
          <p v-if="feat.description" class="text-xs sm:text-sm text-[#777777] font-normal leading-relaxed">
            {{ feat.description }}
          </p>
        </div>

      </div>

    </div>
  </section>
</template>

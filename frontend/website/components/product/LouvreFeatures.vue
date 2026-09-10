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
  <section id="Fitur" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header: Warm bronze centered title matching Ceiling -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-[#8A5B2D] tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching proportional layout -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-8 sm:gap-y-10 gap-x-6 lg:gap-x-10">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start text-slate-700">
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


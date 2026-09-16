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
  <section id="Fitur" class="w-full pt-10 sm:pt-14 pb-4 sm:pb-6 scroll-mt-28">
    <div class="space-y-8 sm:space-y-12">
      <!-- Section Header: Centered Dark Bold Typography matching live site -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-800 tracking-tight">
          Fitur &amp; Keunggulan
        </h2>
      </div>

      <!-- Features Grid: 4 Columns matching proportional layout -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12">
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


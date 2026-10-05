<script setup lang="ts">
import {
  Link2,
  Wrench,
  ShieldCheck,
  Clock,
  Sparkles
} from 'lucide-vue-next'
import type { GreenhouseFeatureItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

defineProps<{
  features: GreenhouseFeatureItem[]
}>()

const iconMap = [
  Link2,        // 1. Penyambungan
  Wrench,       // 2. Mudah Dipasang
  ShieldCheck,  // 3. Plastik Tidak Rusak
  Clock,        // 4. Lebih Praktis & Tahan Lama
  Sparkles      // 5. Anti Karat & Tahan Cuaca
]
</script>

<template>
  <section id="fitur" class="w-full py-8 sm:py-12 scroll-mt-28">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header: Warm bronze centered title matching Ceiling & Louvre -->
      <div class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-[#8A5B2D] tracking-tight">
          {{ t('product_page.features_advantages') }}
        </h2>
      </div>

      <!-- Features Grid: Responsive Layout matching standard product template -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-8 sm:gap-y-10 gap-x-6 lg:gap-x-8">
        <div
          v-for="(item, idx) in features"
          :key="item.id"
          class="flex flex-col items-start space-y-2 group"
        >
          <!-- Feature Icon -->
          <div class="w-12 h-12 flex items-center justify-start text-slate-700">
            <component
              :is="iconMap[idx % iconMap.length]"
              :size="36"
              class="stroke-[1.6] group-hover:scale-105 transition-transform duration-200 text-slate-800 group-hover:text-red-600"
            />
          </div>

          <!-- Feature Title -->
          <h3 class="text-sm sm:text-base font-bold text-slate-900 leading-snug">
            {{ item.title }}
          </h3>

          <!-- Feature Description -->
          <p v-if="item.description" class="text-xs text-slate-500 leading-relaxed">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

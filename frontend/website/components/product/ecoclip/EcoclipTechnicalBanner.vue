<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText?: string
    buttonText?: string
  }>(),
  {
    bannerBg: '/assets/roofing-walling/atap/banner-ecoclip.jpg',
    bannerText:
      'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)',
    buttonText: 'Gambar Teknis'
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <section
    class="relative w-full min-h-[380px] sm:min-h-[460px] md:min-h-[520px] lg:min-h-[560px] bg-cover bg-center sm:bg-right flex items-center overflow-hidden border-y border-slate-200/80"
    :style="{ backgroundImage: `url('${bannerBg}')` }"
  >
    <!-- Subtle gradient overlay on small screens to ensure white text readability over metal background -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent sm:from-black/40 sm:via-transparent sm:to-transparent"></div>

    <div class="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16">
      <div class="max-w-xl space-y-6">
        <!-- Tagline Statement matching live site -->
        <h2 class="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-bold text-white leading-snug tracking-tight drop-shadow-md">
          {{ bannerText }}
        </h2>

        <!-- White Pill Button matching live site -->
        <div>
          <button
            type="button"
            @click="$emit('open-technical-drawing')"
            class="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-slate-800 bg-white hover:bg-slate-100 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40 group"
          >
            <span>{{ buttonText }}</span>
            <ChevronRight :size="16" class="text-slate-500 group-hover:translate-x-0.5 transition-transform stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>



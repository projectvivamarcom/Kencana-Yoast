<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

// 2 Main Sub-Category Cards matching live website Group-48096564 assets
const categories = computed(() => [
  {
    id: 'ruangan',
    title: isEn.value ? 'Room Doors' : 'Pintu Ruangan',
    description: isEn.value
      ? 'Aesthetics and durability for every living space in your home.'
      : 'Estetika dan durabilitas untuk setiap ruang di hunian Anda.',
    bgImage: '/assets/pintu/classic/card-pintu-ruangan-clean.png',
    link: '/detail-produk-dekoratif-pintu-ruangan/'
  },
  {
    id: 'kamar-mandi',
    title: isEn.value ? 'Bathroom Doors' : 'Pintu Kamar Mandi',
    description: isEn.value
      ? 'Moisture-resistant, sturdy, and elegantly timeless.'
      : 'Tahan lembap, kokoh, dan tampil elegan lebih lama.',
    bgImage: '/assets/pintu/classic/card-pintu-kamar-mandi-clean.png',
    link: '/produk-sub-page-dekoratif-pintu-km/'
  }
])
</script>

<template>
  <section class="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-16 pb-14 md:pb-20">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-[75px] justify-center items-center">
      <NuxtLink
        v-for="cat in categories"
        :key="cat.id"
        :to="cat.link"
        :aria-label="cat.title"
        class="category-card group relative block rounded-[20px] overflow-hidden bg-no-repeat bg-center transition-all duration-500 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)] hover:-translate-y-1"
        :style="{
          backgroundImage: `url(${cat.bgImage})`,
          backgroundSize: '100% 100%'
        }"
      >
        <!-- Gradient overlay for readability, darkens slightly on hover -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent transition-colors duration-500 group-hover:from-black/80" />

        <!-- Subtle zoom on background via a scaled inner layer -->
        <div
          class="absolute inset-0 bg-no-repeat bg-center transition-transform duration-700 ease-out group-hover:scale-105"
          :style="{ backgroundImage: `url(${cat.bgImage})`, backgroundSize: '100% 100%' }"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

        <!-- Card content -->
        <div class="relative z-10 w-full min-h-[203px] sm:min-h-[260px] md:min-h-[320px] lg:min-h-[350px] p-5 sm:p-6 flex flex-col justify-between">
          <!-- Top Right Icon Button -->
          <div class="flex justify-end">
            <div
              class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-slate-600 shadow-sm transition-all duration-300 group-hover:bg-red-600 group-hover:text-white group-hover:scale-110"
            >
              <ArrowUpRight class="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <!-- Title & Description -->
          <div>
            <h3 class="text-white text-xl sm:text-2xl font-bold tracking-tight mb-1.5 drop-shadow-sm">
              {{ cat.title }}
            </h3>
            <p class="text-white/80 text-sm leading-relaxed max-w-[85%]">
              {{ cat.description }}
            </p>
          </div>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.category-card {
  aspect-ratio: 540 / 350;
  min-height: 203px;
}
@media (min-width: 768px) {
  .category-card {
    min-height: 350px;
  }
}
</style>
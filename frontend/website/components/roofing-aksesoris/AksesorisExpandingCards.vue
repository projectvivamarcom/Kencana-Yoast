<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const { expandingProjectCards } = useRoofingAksesorisProducts()
const activeId = ref('pantang-karat')

const setActive = (id: string) => {
  activeId.value = id
}
</script>

<template>
  <section class="w-full bg-[#FAFAFA] py-14 sm:py-20 lg:py-24 border-t border-slate-100">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Section Title Banner (Matching Elementor layout) -->
      <div class="relative w-full rounded-2xl sm:rounded-3xl md:rounded-[32px] overflow-hidden min-h-[180px] sm:min-h-[220px] md:min-h-[260px] shadow-sm flex items-center justify-center mb-8 sm:mb-12">
        <div
          class="absolute inset-0 w-full h-full bg-cover bg-center"
          style="background-image: url('/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg')"
        />
        <div class="absolute inset-0 bg-black/45" />
        <h2 class="relative z-10 text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-white tracking-tight drop-shadow-md text-center px-4">
          {{ locale === 'en' ? 'Project References' : 'Referensi Proyek' }}
        </h2>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        class="hidden lg:flex flex-row items-center justify-center gap-4 w-full min-h-[460px]"
        role="tablist"
        :aria-label="locale === 'en' ? 'KENCANA accessory application references' : 'Referensi aplikasi aksesoris KENCANA'"
      >
        <div
          v-for="item in expandingProjectCards"
          :key="item.id"
          role="tab"
          :aria-selected="activeId === item.id"
          :tabindex="0"
          @mouseenter="setActive(item.id)"
          @focus="setActive(item.id)"
          class="relative h-[460px] rounded-[28px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] focus:outline-none focus:ring-2 focus:ring-[#E31E24]"
          :class="[
            activeId === item.id
              ? 'flex-[5] shadow-2xl'
              : 'flex-[1] hover:flex-[1.2] shadow-md'
          ]"
        >
          <!-- Background Image -->
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out"
            :class="activeId === item.id ? 'scale-105' : 'scale-100'"
            :style="{ backgroundImage: `url(${item.image})` }"
          />

          <!-- Gradient Overlay -->
          <div
            class="absolute inset-0 transition-opacity duration-500"
            :class="[
              activeId === item.id
                ? 'bg-gradient-to-t from-black/90 via-black/40 to-black/30'
                : 'bg-black/55 hover:bg-black/45'
            ]"
          />

          <!-- Collapsed State: Vertical Category Label -->
          <div
            v-if="activeId !== item.id"
            class="absolute inset-0 flex flex-col justify-end items-center pb-8 pointer-events-none z-10"
          >
            <div class="flex items-center gap-2 mb-2">
              <span class="w-2.5 h-2.5 rounded-full bg-kencana-red shadow-xs animate-pulse" />
            </div>
            <span
              class="text-white font-bold text-sm tracking-widest uppercase [writing-mode:vertical-rl] rotate-180 drop-shadow-md select-none"
            >
              {{ item.categoryBadge }}
            </span>
          </div>

          <!-- Active State: Full Details & CTA Button -->
          <div
            v-else
            class="absolute inset-0 z-20 flex flex-col justify-end p-8 sm:p-10 text-white animate-fade-in"
          >
            <!-- Category Badge -->
            <div class="mb-3">
              <span class="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-kencana-red text-white uppercase tracking-wider shadow-sm">
                {{ item.categoryBadge }}
              </span>
            </div>

            <!-- Title -->
            <h3 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-md max-w-xl mb-3 leading-snug">
              {{ item.title }}
            </h3>

            <!-- Subtitle -->
            <p class="text-white/90 text-sm sm:text-base font-medium max-w-lg mb-6 drop-shadow-sm leading-relaxed">
              {{ item.subtitle }}
            </p>

            <!-- Action Button -->
            <NuxtLink
              :to="item.link"
              class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/20 hover:bg-white text-white hover:text-slate-900 border border-white/40 text-xs sm:text-sm font-bold backdrop-blur-md transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <span>{{ locale === 'en' ? 'Learn Case Study' : 'Pelajari Studi Kasus' }}</span>
              <ExternalLink class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Mobile / Tablet Stacked Cards (Visible on screens < lg) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
        <NuxtLink
          v-for="item in expandingProjectCards"
          :key="item.id"
          :to="item.link"
          class="group relative h-64 rounded-2xl overflow-hidden shadow-md flex flex-col justify-end p-5 transition-transform duration-300 active:scale-98"
        >
          <!-- Background Image -->
          <div
            class="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            :style="{ backgroundImage: `url(${item.image})` }"
          />

          <!-- Gradient Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

          <!-- Content -->
          <div class="relative z-10">
            <div class="flex items-center gap-2 mb-1.5">
              <span class="w-2 h-2 rounded-full bg-kencana-red" />
              <span class="text-kencana-red text-xs font-bold uppercase tracking-wider">
                {{ item.categoryBadge }}
              </span>
            </div>
            <h3 class="text-white text-base font-bold leading-snug drop-shadow-sm mb-1.5">
              {{ item.title }}
            </h3>
            <p class="text-white/80 text-xs line-clamp-2 mb-3">
              {{ item.subtitle }}
            </p>
            <div class="inline-flex items-center gap-1.5 text-white text-xs font-bold group-hover:text-red-300 transition-colors">
              <span>{{ locale === 'en' ? 'View Project' : 'Lihat Proyek' }}</span>
              <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>

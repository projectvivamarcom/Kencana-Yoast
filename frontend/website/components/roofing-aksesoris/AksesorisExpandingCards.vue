<script setup lang="ts">
import { ref } from 'vue'
import { MapPin, ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'

const { expandingProjectCards } = useRoofingAksesorisProducts()
const activeId = ref('pantang-karat')

let hoverTimer: ReturnType<typeof setTimeout> | null = null

const handleMouseEnter = (id: string) => {
  if (hoverTimer) clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => {
    activeId.value = id
  }, 100)
}

const handleMouseLeave = () => {
  if (hoverTimer) clearTimeout(hoverTimer)
}

const selectCard = (id: string) => {
  if (hoverTimer) clearTimeout(hoverTimer)
  activeId.value = id
}

const onKeydown = (e: KeyboardEvent, id: string) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    selectCard(id)
  }
}
</script>

<template>
  <section id="referensi-proyek-aksesoris" class="w-full bg-white py-14 sm:py-18 lg:py-24 border-t border-slate-100">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Section Header -->
      <div class="mb-8 sm:mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div class="max-w-2xl">
          <span class="inline-block text-kencana-red text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
            PORTOFOLIO &amp; PANDUAN TEKNIS
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Referensi Proyek
          </h2>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Inspirasi pengaplikasian nok dan turbin ventilator KENCANA® pada beragam arsitektur atap hunian tropis,
            pergudangan, hingga fasilitas industri, disertai panduan perawatan agar atap bebas bocor dan anti karat.
          </p>
        </div>
        <NuxtLink
          to="/proyek"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-kencana-red hover:text-red-700 transition-colors group whitespace-nowrap self-start md:self-end"
        >
          <span>Lihat Semua Proyek</span>
          <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </NuxtLink>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        class="hidden lg:flex flex-row items-center justify-center gap-4 w-full min-h-[460px]"
        role="tablist"
        aria-label="Referensi proyek aksesoris KENCANA"
      >
        <div
          v-for="item in expandingProjectCards"
          :key="item.id"
          role="tab"
          :aria-selected="activeId === item.id"
          :tabindex="0"
          @mouseenter="handleMouseEnter(item.id)"
          @mouseleave="handleMouseLeave"
          @click="selectCard(item.id)"
          @keydown="onKeydown($event, item.id)"
          class="relative h-[460px] rounded-[28px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] focus:outline-none focus:ring-2 focus:ring-kencana-red"
          :class="[
            activeId === item.id
              ? 'flex-[5] shadow-2xl'
              : 'flex-[1] hover:flex-[1.2] shadow-md'
          ]"
        >
          <!-- Background Photo with Zoom on Active -->
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out"
            :class="activeId === item.id ? 'scale-105' : 'scale-100'"
            :style="{ backgroundImage: `url(${item.image})` }"
          />

          <!-- Gradient Overlays for contrast & readability -->
          <div
            class="absolute inset-0 transition-opacity duration-500"
            :class="[
              activeId === item.id
                ? 'bg-gradient-to-t from-black/85 via-black/40 to-black/30'
                : 'bg-black/50 hover:bg-black/40'
            ]"
          />

          <!-- Collapsed State: Vertical Text with Red Dot -->
          <div
            v-if="activeId !== item.id"
            class="absolute inset-0 flex flex-col justify-end items-center pb-8 pointer-events-none z-10"
          >
            <div class="flex items-center gap-2 mb-2">
              <span class="w-2.5 h-2.5 rounded-full bg-kencana-red shadow-sm animate-pulse" />
            </div>
            <span
              class="text-white font-bold text-sm tracking-wider uppercase [writing-mode:vertical-rl] rotate-180 drop-shadow-md select-none"
            >
              {{ item.categoryBadge }}
            </span>
          </div>

          <!-- Expanded State: Full Content Overlay -->
          <div
            v-else
            class="absolute inset-0 flex flex-col justify-center items-center text-center p-8 sm:p-12 z-10 animate-fade-in"
          >
            <!-- Pin Icon Badge -->
            <div class="w-12 h-12 rounded-full bg-kencana-red/90 text-white flex items-center justify-center mb-4 shadow-lg backdrop-blur-xs">
              <MapPin class="w-6 h-6" />
            </div>

            <!-- Badge Category -->
            <span class="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold uppercase tracking-widest mb-3 border border-white/30">
              {{ item.categoryBadge }}
            </span>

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
              <span>Pelajari Studi Kasus</span>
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
              <span>Lihat proyek</span>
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


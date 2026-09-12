<script setup lang="ts">
import { ref } from 'vue'
import { MapPin, ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useRoofingGentengProducts } from '~/composables/useRoofingGentengProducts'

const { expandingProjectCards } = useRoofingGentengProducts()
const activeId = ref('tanda-ganti')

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
  <section id="referensi-proyek-genteng" class="w-full bg-white py-14 sm:py-18 lg:py-24 border-t border-slate-100">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Section Header -->
      <div class="mb-8 sm:mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div class="max-w-2xl">
          <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
            PORTOFOLIO &amp; PANDUAN TEKNIS
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Referensi Proyek
          </h2>
          <p class="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Inspirasi implementasi genteng metal KENCANA® pada beragam arsitektur hunian tropis, disertai tips perawatan dan panduan pemilihan material terbaik.
          </p>
        </div>
        <NuxtLink
          to="/proyek"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E31E24] hover:text-red-700 transition-colors group whitespace-nowrap self-start md:self-end"
        >
          <span>Lihat Semua Proyek</span>
          <ArrowRight class="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </NuxtLink>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        class="hidden lg:flex flex-row items-center justify-center gap-4 w-full min-h-[460px]"
        role="tablist"
        aria-label="Referensi proyek genteng metal KENCANA"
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
          class="relative h-[460px] rounded-[28px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] focus:outline-none focus:ring-2 focus:ring-[#E31E24]"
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
              <span class="w-2.5 h-2.5 rounded-full bg-[#E31E24] shadow-sm animate-pulse" />
            </div>
            <span
              class="text-white font-bold text-sm tracking-wider uppercase [writing-mode:vertical-rl] rotate-180 drop-shadow-md select-none"
            >
              {{ item.title }}
            </span>
          </div>

          <!-- Active State: Centered Content Overlay -->
          <div
            v-else
            class="absolute inset-0 z-20 flex flex-col justify-center items-center text-center p-8 sm:p-12 text-white animate-fade-in"
          >
            <!-- Map Pin / Shield Icon Badge -->
            <div class="w-12 h-12 rounded-full bg-[#E31E24] text-white flex items-center justify-center shadow-lg mb-4">
              <MapPin class="w-6 h-6" />
            </div>

            <!-- Profile Title -->
            <h3 class="text-2xl sm:text-3xl font-black tracking-tight mb-3 text-white drop-shadow-md">
              {{ item.title }}
            </h3>

            <!-- Subtitle / Case Study Description -->
            <p class="text-sm sm:text-base text-slate-100 max-w-md leading-relaxed mb-6 drop-shadow">
              {{ item.subtitle }}
            </p>

            <!-- Action Link Button -->
            <NuxtLink
              :to="item.link"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/20 hover:bg-[#E31E24] backdrop-blur-md text-white text-xs sm:text-sm font-semibold border border-white/40 hover:border-[#E31E24] transition-all duration-300 shadow-md group/btn"
              @click.stop
            >
              <span>Pelajari Studi Kasus</span>
              <ExternalLink class="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Mobile/Tablet Stacked Grid Cards (Visible below lg) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
        <div
          v-for="item in expandingProjectCards"
          :key="item.id"
          class="relative h-[280px] rounded-2xl overflow-hidden shadow-md group"
        >
          <!-- Background Photo -->
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            :style="{ backgroundImage: `url(${item.image})` }"
          />

          <!-- Gradient Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          <!-- Card Content -->
          <div class="absolute inset-0 p-5 flex flex-col justify-end text-white z-10">
            <div class="flex items-center gap-2 mb-1.5">
              <span class="w-2 h-2 rounded-full bg-[#E31E24]" />
              <span class="text-xs font-bold uppercase tracking-wider text-red-400">
                {{ item.title }}
              </span>
            </div>

            <p class="text-xs text-slate-200 line-clamp-3 leading-relaxed mb-3">
              {{ item.subtitle }}
            </p>

            <NuxtLink
              :to="item.link"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-red-300 transition-colors"
            >
              <span>Lihat proyek</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>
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


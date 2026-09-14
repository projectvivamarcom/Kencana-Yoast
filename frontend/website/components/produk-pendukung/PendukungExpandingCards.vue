<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-vue-next'
import { usePendukungProducts } from '~/composables/usePendukungProducts'

const { solutionItems } = usePendukungProducts()
const activeId = ref(solutionItems[0]?.id || 'biaya-pasang-atap-type-36')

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
  <section class="w-full bg-[#F9F9F9] py-12 sm:py-16 lg:py-20">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Section Header -->
      <div class="mb-8 sm:mb-10 max-w-2xl">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Studi Kasus &amp; Solusi Teknis
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Wawasan Teknis &amp; Referensi Lapangan
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
          Eksplorasi panduan dan studi kasus riil seputar instalasi talang bebas bocor, pemilihan tipe baut baja ringan yang tepat, serta teknik insulasi termal untuk kenyamanan hunian Anda.
        </p>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        class="hidden lg:flex flex-row items-center justify-center gap-[16px] w-full min-h-[440px]"
        role="tablist"
        aria-label="Studi kasus produk pendukung Kencana"
      >
        <div
          v-for="item in solutionItems"
          :key="item.id"
          role="tab"
          :aria-selected="activeId === item.id"
          :tabindex="0"
          @mouseenter="handleMouseEnter(item.id)"
          @mouseleave="handleMouseLeave"
          @click="selectCard(item.id)"
          @keydown="onKeydown($event, item.id)"
          class="relative h-[440px] rounded-[24px] overflow-hidden cursor-pointer select-none transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] focus:outline-none focus:ring-2 focus:ring-[#E31E24]"
          :class="[
            activeId === item.id
              ? 'flex-[5] shadow-2xl'
              : 'flex-[1] hover:flex-[1.2] shadow-sm'
          ]"
        >
          <!-- Background Photo with Zoom on Active -->
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out"
            :class="activeId === item.id ? 'scale-105' : 'scale-100'"
            :style="{ backgroundImage: `url(${item.image})` }"
          />

          <!-- Gradient Overlays for contrast -->
          <div
            class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25 transition-opacity duration-500"
            :class="activeId === item.id ? 'opacity-100' : 'opacity-80 hover:opacity-90'"
          />

          <!-- ACTIVE STATE CONTENT (Fades in when expanded) -->
          <Transition
            enter-active-class="transition-opacity duration-300 delay-150"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition-opacity duration-150"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
          >
            <div
              v-if="activeId === item.id"
              class="relative z-10 w-full h-full p-8 flex flex-col justify-end text-white"
            >
              <div class="mb-3">
                <span class="inline-block px-3 py-1 rounded-full bg-[#E31E24] text-white text-xs font-bold uppercase tracking-wider mb-2">
                  {{ item.badge }}
                </span>
                <h3 class="text-xl sm:text-2xl font-bold leading-tight mb-2">
                  {{ item.title }}
                </h3>
                <p class="text-white/85 text-xs sm:text-sm leading-relaxed max-w-lg mb-5">
                  {{ item.description }}
                </p>
              </div>

              <div>
                <NuxtLink
                  :to="item.href"
                  class="inline-flex items-center gap-2 bg-white text-slate-900 text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full hover:bg-[#E31E24] hover:text-white transition-colors duration-300 shadow-md group"
                >
                  <span>Lihat Selengkapnya</span>
                  <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </NuxtLink>
              </div>
            </div>
          </Transition>

          <!-- INACTIVE STATE (Vertical text strip when collapsed) -->
          <div
            v-if="activeId !== item.id"
            class="relative z-10 w-full h-full flex flex-col items-center justify-between py-8 px-2 text-white"
          >
            <div class="w-8 h-8 rounded-full bg-black/40 backdrop-blur-xs flex items-center justify-center text-xs font-bold text-white border border-white/20">
              {{ item.category.slice(0, 1) }}
            </div>
            <div class="writing-mode-vertical rotate-180 text-xs font-bold tracking-wider uppercase text-white/90 whitespace-nowrap">
              {{ item.title.length > 38 ? item.title.slice(0, 38) + '...' : item.title }}
            </div>
            <div class="w-2 h-2 rounded-full bg-white/60"></div>
          </div>
        </div>
      </div>

      <!-- Mobile / Tablet Stacked Cards (Visible below lg) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
        <div
          v-for="item in solutionItems"
          :key="item.id"
          class="group relative h-[320px] rounded-[20px] overflow-hidden shadow-sm"
        >
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            :style="{ backgroundImage: `url(${item.image})` }"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />

          <div class="relative z-10 w-full h-full p-6 flex flex-col justify-end text-white">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#E31E24] text-white text-[10px] font-bold uppercase tracking-wider mb-2 self-start">
              {{ item.badge }}
            </span>
            <h3 class="text-base font-bold leading-snug mb-2 text-white">
              {{ item.title }}
            </h3>
            <p class="text-white/80 text-xs leading-relaxed mb-4 line-clamp-2">
              {{ item.description }}
            </p>
            <NuxtLink
              :to="item.href"
              class="inline-flex items-center gap-2 bg-white text-slate-900 text-xs font-bold px-4 py-2 rounded-full hover:bg-[#E31E24] hover:text-white transition-colors duration-300 self-start"
            >
              <span>Lihat Selengkapnya</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.writing-mode-vertical {
  writing-mode: vertical-rl;
}
</style>


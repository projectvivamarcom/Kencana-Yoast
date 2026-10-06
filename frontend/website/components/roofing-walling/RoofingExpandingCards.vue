<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Compass, ShieldCheck, Hammer, Layers, Wind } from 'lucide-vue-next'
import { useRoofingWallingProducts } from '~/composables/useRoofingWallingProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const { solutionItems } = useRoofingWallingProducts()
const activeId = ref('limasan')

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
          {{ locale === 'en' ? 'Technical Solutions' : 'Solusi Teknis' }}
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ locale === 'en' ? 'Roofing & Walling Technology' : 'Teknologi Roofing & Walling' }}
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
          {{ locale === 'en' ? 'Architectural steel roofing systems designed with superior precision, anti-corrosion protection, and optimal thermal performance.' : 'Sistem konstruksi penutup atap dan dinding berstandar SNI yang dirancang dengan presisi tinggi, tahan korosi, dan performa termal optimal.' }}
        </p>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        class="hidden lg:flex flex-row items-center justify-center gap-[16px] w-full min-h-[440px]"
        role="tablist"
        :aria-label="locale === 'en' ? 'Technical roofing and walling solutions' : 'Solusi teknis roofing dan walling'"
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
            class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20 transition-opacity duration-500"
            :class="activeId === item.id ? 'opacity-100' : 'opacity-75 hover:opacity-85'"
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
                <span class="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-[#E31E24] text-white tracking-wider uppercase mb-2">
                  {{ item.badge }}
                </span>
                <span class="block text-xs font-semibold text-slate-300 uppercase tracking-widest">
                  {{ item.tagline }}
                </span>
                <h3 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1 drop-shadow-md">
                  {{ item.title }}
                </h3>
              </div>

              <p class="text-sm text-slate-200 leading-relaxed max-w-lg mb-6 line-clamp-3 font-normal">
                {{ item.description }}
              </p>

              <div>
                <NuxtLink
                  :to="item.href"
                  class="inline-flex items-center gap-2 bg-white text-slate-900 text-xs sm:text-sm font-bold px-5 py-2.5 rounded-full shadow-md hover:bg-[#E31E24] hover:text-white transition-colors group"
                >
                  <span>{{ locale === 'en' ? 'Learn More' : 'Pelajari Solusi' }}</span>
                  <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </NuxtLink>
              </div>
            </div>
          </Transition>

          <!-- COLLAPSED STATE: Vertical Label & Icon -->
          <div
            v-if="activeId !== item.id"
            class="relative z-10 w-full h-full p-5 flex flex-col justify-between items-center text-white"
          >
            <div class="w-9 h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
              <Compass v-if="item.id === 'limasan'" class="w-4 h-4" />
              <Layers v-else-if="item.id === 'genteng-metal'" class="w-4 h-4" />
              <Hammer v-else-if="item.id === 'rangka-baja'" class="w-4 h-4" />
              <ShieldCheck v-else-if="item.id === 'anti-karat'" class="w-4 h-4" />
              <Wind v-else class="w-4 h-4" />
            </div>

            <!-- Vertical Title -->
            <div class="writing-vertical text-center font-bold tracking-wider text-sm text-white/90 drop-shadow-sm pb-6">
              {{ item.title }}
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile/Tablet Stacked Cards (Visible below lg) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:hidden">
        <div
          v-for="item in solutionItems"
          :key="item.id"
          class="group relative h-[320px] rounded-[20px] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-end p-6"
        >
          <div
            class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            :style="{ backgroundImage: `url(${item.image})` }"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          <div class="relative z-10 text-white">
            <span class="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E31E24] text-white tracking-wider uppercase mb-1.5">
              {{ item.badge }}
            </span>
            <h3 class="text-xl font-bold tracking-tight text-white mb-1.5">
              {{ item.title }}
            </h3>
            <p class="text-xs text-slate-200 line-clamp-2 leading-relaxed mb-4">
              {{ item.description }}
            </p>
            <NuxtLink
              :to="item.href"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#ff6b6b] transition-colors"
            >
              <span>{{ locale === 'en' ? 'View Details' : 'Lihat Detail' }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.writing-vertical {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  transform: rotate(180deg);
}
</style>

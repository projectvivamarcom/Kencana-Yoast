<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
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

// Mobile carousel state and navigation
const mobileScrollContainer = ref<HTMLElement | null>(null)
const currentMobileIndex = ref(0)

const onMobileScroll = () => {
  if (!mobileScrollContainer.value) return
  const container = mobileScrollContainer.value
  const scrollLeft = container.scrollLeft
  const firstChild = container.firstElementChild as HTMLElement | null
  const cardWidth = firstChild ? firstChild.offsetWidth + 14 : 300
  const index = Math.round(scrollLeft / cardWidth)
  currentMobileIndex.value = Math.max(0, Math.min(solutionItems.value.length - 1, index))
}

const scrollToCard = (index: number) => {
  if (!mobileScrollContainer.value) return
  const container = mobileScrollContainer.value
  const cards = container.children
  if (cards[index]) {
    (cards[index] as HTMLElement).scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    })
    currentMobileIndex.value = index
  }
}

const scrollMobile = (direction: 'left' | 'right') => {
  const newIndex = direction === 'left'
    ? Math.max(0, currentMobileIndex.value - 1)
    : Math.min(solutionItems.value.length - 1, currentMobileIndex.value + 1)
  scrollToCard(newIndex)
}
</script>

<template>
  <section class="w-full bg-[#F9F9F9] py-8 sm:py-12 lg:py-20">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="mb-6 sm:mb-8 lg:mb-10 max-w-2xl">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-1.5 sm:mb-2">
          {{ locale === 'en' ? 'Technical Solutions' : 'Solusi Teknis' }}
        </span>
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 sm:mb-3">
          {{ locale === 'en' ? 'Roofing & Walling Technology' : 'Teknologi Roofing & Walling' }}
        </h2>
        <p class="text-xs sm:text-base text-slate-600 leading-relaxed">
          {{ locale === 'en' ? 'Architectural steel roofing systems designed with superior precision, anti-corrosion protection, and optimal thermal performance.' : 'Sistem konstruksi penutup atap dan dinding berstandar SNI yang dirancang dengan presisi tinggi, tahan korosi, dan performa termal optimal.' }}
        </p>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        data-reveal="fade-up"
        data-reveal-delay="100"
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
                  class="btn-figma btn-figma-white group"
                >
                  <span>{{ locale === 'en' ? 'Learn More' : 'Selengkapnya' }}</span>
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

      <!-- Mobile / Tablet Swipeable Carousel (Visible below lg) -->
      <div class="lg:hidden">
        <!-- Horizontal Scrollable Track -->
        <div
          ref="mobileScrollContainer"
          @scroll.passive="onMobileScroll"
          class="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1 -mx-4 px-4 sm:-mx-6 sm:px-6 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <div
            v-for="item in solutionItems"
            :key="item.id"
            class="group relative flex-shrink-0 w-[84vw] max-w-[340px] sm:w-[320px] h-[280px] sm:h-[300px] rounded-[20px] overflow-hidden shadow-md snap-center flex flex-col justify-end p-5 select-none"
          >
            <!-- Background Image -->
            <div
              class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
              :style="{ backgroundImage: `url(${item.image})` }"
            />
            <!-- Gradient Overlay for readability -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/20" />

            <!-- Content -->
            <div class="relative z-10 text-white">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#E31E24] text-white text-[10px] font-bold uppercase tracking-wider mb-2 self-start shadow-xs">
                {{ item.badge }}
              </span>
              <h3 class="text-base sm:text-lg font-bold leading-snug mb-1.5 text-white line-clamp-2">
                {{ item.title }}
              </h3>
              <p class="text-white/85 text-xs leading-relaxed mb-3.5 line-clamp-2">
                {{ item.description }}
              </p>
              <NuxtLink
                :to="item.href"
                class="btn-figma btn-figma-white !text-xs !py-1.5 !px-4 self-start inline-flex items-center gap-1.5 group/btn"
              >
                <span>{{ locale === 'en' ? 'View Details' : 'Lihat Detail' }}</span>
                <ArrowRight class="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
              </NuxtLink>
            </div>
          </div>
        </div>

        <!-- Pagination & Controls (Dots + Counter + Arrows) -->
        <div class="flex items-center justify-between mt-4 px-1">
          <!-- Dot Indicators -->
          <div class="flex items-center gap-1.5" role="tablist" aria-label="Slide indicators">
            <button
              v-for="(item, idx) in solutionItems"
              :key="`dot-${item.id}`"
              type="button"
              @click="scrollToCard(idx)"
              class="h-2 rounded-full transition-all duration-300 cursor-pointer"
              :class="currentMobileIndex === idx ? 'w-6 bg-[#E31E24]' : 'w-2 bg-slate-300 hover:bg-slate-400'"
              :aria-label="`Slide ${idx + 1}`"
            />
          </div>

          <!-- Counter and Arrow Controls -->
          <div class="flex items-center gap-2.5">
            <span class="text-xs font-semibold text-slate-500 tabular-nums">
              {{ currentMobileIndex + 1 }} / {{ solutionItems.length }}
            </span>
            <div class="flex items-center gap-1">
              <button
                type="button"
                @click="scrollMobile('left')"
                :disabled="currentMobileIndex === 0"
                class="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-[#E31E24] active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                :aria-label="locale === 'en' ? 'Previous card' : 'Kartu sebelumnya'"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="scrollMobile('right')"
                :disabled="currentMobileIndex === solutionItems.length - 1"
                class="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-[#E31E24] active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                :aria-label="locale === 'en' ? 'Next card' : 'Kartu berikutnya'"
              >
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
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

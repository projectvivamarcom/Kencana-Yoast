<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { usePendukungProducts } from '~/composables/usePendukungProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const { solutionItems } = usePendukungProducts()
const activeId = ref(solutionItems.value?.[0]?.id || 'biaya-pasang-atap-type-36')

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
          {{ isEn ? 'Technical Solutions' : 'Solusi Teknis' }}
        </span>
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 sm:mb-3">
          {{ isEn ? 'Supporting Products Case Studies' : 'Studi Kasus Produk Pendukung' }}
        </h2>
        <p class="text-xs sm:text-base text-slate-600 leading-relaxed">
          {{ isEn
            ? 'Application guides, gutter dimensioning, and fastener & insulation solutions for optimal construction results.'
            : 'Panduan aplikasi teknis, perhitungan dimensi talang, serta solusi fastener dan insulasi untuk ketahanan konstruksi maksimal.'
          }}
        </p>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        data-reveal="fade-up"
        data-reveal-delay="100"
        class="hidden lg:flex flex-row items-center justify-center gap-[16px] w-full min-h-[440px]"
        role="tablist"
        :aria-label="isEn ? 'Kencana supporting products case studies' : 'Studi kasus produk pendukung Kencana'"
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
                  class="btn-figma btn-figma-white group"
                >
                  <span>{{ isEn ? 'Learn More' : 'Selengkapnya' }}</span>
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
                <span>{{ isEn ? 'Learn More' : 'Selengkapnya' }}</span>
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
                :aria-label="isEn ? 'Previous card' : 'Kartu sebelumnya'"
              >
                <ChevronLeft class="w-4 h-4" />
              </button>
              <button
                type="button"
                @click="scrollMobile('right')"
                :disabled="currentMobileIndex === solutionItems.length - 1"
                class="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-[#E31E24] active:scale-95 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                :aria-label="isEn ? 'Next card' : 'Kartu berikutnya'"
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
.writing-mode-vertical {
  writing-mode: vertical-rl;
}
</style>

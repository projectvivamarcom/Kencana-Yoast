<script setup lang="ts">
import { ref } from 'vue'
import { MapPin, ArrowRight, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import ProjectBannerCard from '~/components/common/ProjectBannerCard.vue'
import { useRoofingGentengProducts } from '~/composables/useRoofingGentengProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const { expandingProjectCards, projectBanner } = useRoofingGentengProducts()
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
  currentMobileIndex.value = Math.max(0, Math.min(expandingProjectCards.value.length - 1, index))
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
    : Math.min(expandingProjectCards.value.length - 1, currentMobileIndex.value + 1)
  scrollToCard(newIndex)
}
</script>

<template>
  <section id="referensi-proyek-genteng" class="w-full bg-white py-8 sm:py-14 lg:py-20 border-t border-slate-100">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">
      <!-- Standardized Referensi Proyek Banner -->
      <div class="mb-8 sm:mb-12">
        <ProjectBannerCard
          :title="projectBanner.title"
          :tagline="projectBanner.tagline"
          :description="projectBanner.description"
          :image="projectBanner.image || '/assets/roofing-walling/atap/Mask-group-1.png'"
          :href="projectBanner.href"
        />
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        data-reveal="fade-up"
        data-reveal-delay="100"
        class="hidden lg:flex flex-row items-center justify-center gap-4 w-full min-h-[460px]"
        role="tablist"
        :aria-label="locale === 'en' ? 'KENCANA metal tile project references' : 'Referensi proyek genteng metal KENCANA'"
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
            <!-- Map Pin Icon Badge -->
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
              class="btn-figma btn-figma-white group/btn"
              @click.stop
            >
              <span>{{ locale === 'en' ? 'Learn More' : 'Selengkapnya' }}</span>
              <ExternalLink class="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </NuxtLink>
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
            v-for="item in expandingProjectCards"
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
              <div class="flex items-center gap-2 mb-1.5">
                <span class="w-2 h-2 rounded-full bg-[#E31E24]" />
                <span class="text-[11px] font-bold uppercase tracking-wider text-red-400">
                  {{ item.title }}
                </span>
              </div>
              <p class="text-white/85 text-xs leading-relaxed mb-3.5 line-clamp-2">
                {{ item.subtitle }}
              </p>
              <NuxtLink
                :to="item.link"
                class="btn-figma btn-figma-white !text-xs !py-1.5 !px-4 self-start inline-flex items-center gap-1.5 group/btn"
              >
                <span>{{ locale === 'en' ? 'View Project' : 'Lihat Proyek' }}</span>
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
              v-for="(item, idx) in expandingProjectCards"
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
              {{ currentMobileIndex + 1 }} / {{ expandingProjectCards.length }}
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
                :disabled="currentMobileIndex === expandingProjectCards.length - 1"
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

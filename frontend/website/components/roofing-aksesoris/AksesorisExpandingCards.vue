<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import ProjectBannerCard from '~/components/common/ProjectBannerCard.vue'
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const { expandingProjectCards, projectBanner } = useRoofingAksesorisProducts()
const activeId = ref('pantang-karat')

const setActive = (id: string) => {
  activeId.value = id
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
  <section class="w-full bg-[#FAFAFA] py-8 sm:py-14 lg:py-20 border-t border-slate-100">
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
              class="btn-figma btn-figma-white group"
            >
              <span>{{ locale === 'en' ? 'Learn More' : 'Selengkapnya' }}</span>
              <ExternalLink class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Mobile / Tablet Swipeable Carousel (Visible on screens < lg) -->
      <div class="lg:hidden">
        <!-- Horizontal Scrollable Track -->
        <div
          ref="mobileScrollContainer"
          @scroll.passive="onMobileScroll"
          class="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1 -mx-4 px-4 sm:-mx-6 sm:px-6 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <NuxtLink
            v-for="item in expandingProjectCards"
            :key="item.id"
            :to="item.link"
            class="group relative flex-shrink-0 w-[84vw] max-w-[340px] sm:w-[320px] h-[280px] sm:h-[300px] rounded-[20px] overflow-hidden shadow-md snap-center flex flex-col justify-end p-5 select-none transition-transform duration-300 active:scale-98"
          >
            <!-- Background Image -->
            <div
              class="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              :style="{ backgroundImage: `url(${item.image})` }"
            />

            <!-- Gradient Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

            <!-- Content -->
            <div class="relative z-10 text-white">
              <div class="flex items-center gap-2 mb-1.5">
                <span class="w-2 h-2 rounded-full bg-[#E31E24]" />
                <span class="text-red-400 text-xs font-bold uppercase tracking-wider">
                  {{ item.categoryBadge }}
                </span>
              </div>
              <h3 class="text-white text-base font-bold leading-snug drop-shadow-sm mb-1.5 line-clamp-2">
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

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Map, Warehouse, DoorClosed, AlignJustify, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const { projectItems } = useDekoratifProducts()
const activeId = ref('ceiling')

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
  currentMobileIndex.value = Math.max(0, Math.min(projectItems.value.length - 1, index))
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
    : Math.min(projectItems.value.length - 1, currentMobileIndex.value + 1)
  scrollToCard(newIndex)
}
</script>

<template>
  <section class="w-full bg-[#F9F9F9] py-8 sm:py-12 lg:py-20">
    <div class="w-full max-w-[1240px] mx-auto px-4 sm:px-6">

      <!-- Section Header -->
      <div data-reveal="fade-up" class="mb-6 sm:mb-8 lg:mb-10 max-w-2xl">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-1.5 sm:mb-2">
          {{ isEn ? 'Application Area' : 'Area Aplikasi' }}
        </span>
        <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 sm:mb-3">
          {{ isEn ? 'Decorative Product Applications' : 'Aplikasi Produk Dekoratif' }}
        </h2>
        <p class="text-xs sm:text-base text-slate-600 leading-relaxed">
          {{ isEn
            ? 'Inspiration and modern interior-exterior solutions with KENCANA decorative steel.'
            : 'Inspirasi dan ragam aplikasi interior maupun eksterior modern dengan baja dekoratif KENCANA.'
          }}
        </p>
      </div>

      <!-- Desktop Expanding Cards Accordion (Visible on lg and above) -->
      <div
        data-reveal="fade-up"
        data-reveal-delay="100"
        class="hidden lg:flex flex-row items-center justify-center gap-[19px] w-full min-h-[441px]"
        role="tablist"
        :aria-label="isEn ? 'Product application area' : 'Area aplikasi produk'"
      >
        <div
          v-for="item in projectItems"
          :key="item.id"
          :id="'card-' + item.id"
          role="tab"
          tabindex="0"
          :aria-selected="activeId === item.id"
          @click="selectCard(item.id)"
          @mouseenter="handleMouseEnter(item.id)"
          @mouseleave="handleMouseLeave"
          @keydown="onKeydown($event, item.id)"
          class="accordion-item relative h-[441px] rounded-[30px] overflow-hidden cursor-pointer bg-cover bg-center border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
          :class="[
            activeId === item.id
              ? 'is-active flex-1 shadow-xl ring-2 ring-red-500/20'
              : 'is-inactive w-[107px] min-w-[107px] flex-none shadow-sm opacity-95 hover:opacity-100'
          ]"
          :style="{ backgroundImage: `url(${item.image})` }"
        >
          <!-- Gradient Shadow Overlay -->
          <div
            class="absolute inset-0 transition-opacity duration-700"
            :class="activeId === item.id ? 'bg-gradient-to-t from-black/90 via-black/45 to-black/10' : 'bg-gradient-to-t from-black/85 via-black/50 to-black/25'"
          />

          <!-- ACTIVE CARD CONTENT -->
          <div
            v-if="activeId === item.id"
            class="relative z-10 w-full h-full p-6 flex flex-col justify-end items-center text-center animate-fadeIn"
          >
            <!-- Circular Red Icon -->
            <div class="w-8 h-8 rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-3 shadow-md shadow-red-900/30">
              <Map v-if="item.icon === 'map'" class="w-4 h-4" />
              <Warehouse v-else-if="item.icon === 'warehouse'" class="w-4 h-4" />
              <DoorClosed v-else-if="item.icon === 'door'" class="w-4 h-4" />
              <AlignJustify v-else-if="item.icon === 'bars'" class="w-4 h-4" />
            </div>

            <!-- Title -->
            <h3 class="text-white font-bold text-xl sm:text-2xl tracking-tight mb-2">
              {{ item.title }}
            </h3>

            <!-- Description -->
            <p class="text-white/90 text-xs sm:text-[13px] leading-relaxed max-w-[340px] mb-5 font-normal">
              {{ item.description }}
            </p>

            <!-- Link Button -->
            <NuxtLink
              :to="item.href"
              class="btn-figma btn-figma-white group"
            >
              <span>{{ isEn ? 'Learn More' : 'Selengkapnya' }}</span>
              <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </NuxtLink>
          </div>

          <!-- INACTIVE CARD RIBBON -->
          <div
            v-else
            class="relative z-10 w-full h-full py-8 px-2 flex flex-col justify-between items-center select-none"
          >
            <!-- Vertical Text -->
            <div class="flex-1 flex items-center justify-center">
              <span
                class="text-white font-bold text-base tracking-wide whitespace-nowrap"
                style="writing-mode: vertical-rl; transform: rotate(180deg);"
              >
                {{ item.title }}
              </span>
            </div>

            <!-- Bottom Small Red Icon -->
            <div class="w-6 h-6 rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-xs mt-4">
              <Map v-if="item.icon === 'map'" class="w-3 h-3" />
              <Warehouse v-else-if="item.icon === 'warehouse'" class="w-3 h-3" />
              <DoorClosed v-else-if="item.icon === 'door'" class="w-3 h-3" />
              <AlignJustify v-else-if="item.icon === 'bars'" class="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile / Tablet Swipeable Carousel (Visible on < lg) -->
      <div class="lg:hidden">
        <!-- Horizontal Scrollable Track -->
        <div
          ref="mobileScrollContainer"
          @scroll.passive="onMobileScroll"
          class="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1 -mx-4 px-4 sm:-mx-6 sm:px-6 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <div
            v-for="item in projectItems"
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
              <div class="flex items-center gap-2 mb-2">
                <div class="w-7 h-7 rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-xs shrink-0">
                  <Map v-if="item.icon === 'map'" class="w-3.5 h-3.5" />
                  <Warehouse v-else-if="item.icon === 'warehouse'" class="w-3.5 h-3.5" />
                  <DoorClosed v-else-if="item.icon === 'door'" class="w-3.5 h-3.5" />
                  <AlignJustify v-else-if="item.icon === 'bars'" class="w-3.5 h-3.5" />
                </div>
                <h3 class="text-base sm:text-lg font-bold leading-snug text-white line-clamp-1">
                  {{ item.title }}
                </h3>
              </div>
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
              v-for="(item, idx) in projectItems"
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
              {{ currentMobileIndex + 1 }} / {{ projectItems.length }}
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
                :disabled="currentMobileIndex === projectItems.length - 1"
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
.accordion-item {
  transition: flex-grow 700ms cubic-bezier(0.05, 0.61, 0.41, 0.95),
              width 700ms cubic-bezier(0.05, 0.61, 0.41, 0.95),
              opacity 300ms ease,
              box-shadow 300ms ease;
  will-change: flex-grow, width;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
  }
}

.animate-fadeIn {
  animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
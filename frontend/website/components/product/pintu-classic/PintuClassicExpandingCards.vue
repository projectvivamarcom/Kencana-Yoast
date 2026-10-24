<script setup lang="ts">
import { ref, computed } from 'vue'
import { DoorClosed, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

interface AccordionItem {
  id: number
  title: string
  subtitle: string
  image: string
  link: string
}

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const items = computed<AccordionItem[]>(() => [
  {
    id: 1,
    title: isEn.value ? 'Bathroom Doors' : 'Pintu Kamar Mandi',
    subtitle: isEn.value
      ? 'Tips to keep bathroom doors mold-free. Learn more about this project.'
      : 'Trik Agar Pintu Kamar Mandi Bebas dari Jamur. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-km-1.webp',
    link: '/berita/trik-agar-pintu-kamar-mandi-bebas-dari-jamur'
  },
  {
    id: 2,
    title: isEn.value ? 'Room Doors' : 'Pintu Ruangan',
    subtitle: isEn.value
      ? 'KENCANA Room Doors: Aesthetics and durability crafted with pride. Learn more about this project.'
      : 'Pintu Ruangan KENCANA: Estetika dan Durabilitas Karya Anak Bangsa. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-ruangan-2.webp',
    link: '/berita/pintu-ruangan-kencana-baja-ringan'
  },
  {
    id: 3,
    title: isEn.value ? 'Bathroom Doors' : 'Pintu Kamar Mandi',
    subtitle: isEn.value
      ? 'KENCANA Bathroom Doors: Completing the look of minimalist modern homes. Learn more about this project.'
      : 'Pintu Kamar Mandi KENCANA, Jadi Pelengkap Tampilan Rumah Minimalis. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-km-1.webp',
    link: '/berita/pintu-kamar-mandi-kencana-jadi-pelengkap-tampilan-rumah-minimalis'
  }
])

const activeId = ref(1)

const setActive = (id: number) => {
  activeId.value = id
}

const onKeydown = (e: KeyboardEvent, id: number) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    setActive(id)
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
  currentMobileIndex.value = Math.max(0, Math.min(items.value.length - 1, index))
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
    : Math.min(items.value.length - 1, currentMobileIndex.value + 1)
  scrollToCard(newIndex)
}
</script>

<template>
  <div class="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-20 pt-6 pb-16 md:pb-24">
    <!-- Section Header -->
    <div class="mb-8 sm:mb-10 max-w-2xl">
      <span class="inline-block text-[#E62129] text-xs sm:text-sm font-semibold tracking-[0.15em] uppercase mb-2">
        {{ isEn ? 'Project References' : 'Referensi Proyek' }}
      </span>
    </div>

    <!-- Desktop / Tablet Expanding Horizontal Accordion Cards -->
    <div
      class="hidden md:flex flex-row items-center justify-center gap-[19px] w-full h-[441px]"
      role="tablist"
      :aria-label="isEn ? 'Door project references' : 'Referensi proyek pintu'"
    >
      <div
        v-for="item in items"
        :key="item.id"
        role="tab"
        tabindex="0"
        :aria-selected="activeId === item.id"
        @mouseenter="setActive(item.id)"
        @click="setActive(item.id)"
        @keydown="onKeydown($event, item.id)"
        class="accordion-card relative h-[441px] rounded-[30px] overflow-hidden cursor-pointer bg-cover bg-center transition-all duration-[800ms] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
        :class="activeId === item.id ? 'is-active flex-1 shadow-xl' : 'is-inactive w-[107px] flex-none'"
        :style="{ backgroundImage: `url(${item.image})` }"
      >
        <!-- Overlay subtle darkening for text clarity -->
        <div
          class="absolute inset-0 transition-opacity duration-[800ms] pointer-events-none"
          :class="activeId === item.id ? 'bg-gradient-to-t from-black/80 via-black/30 to-black/10' : 'bg-black/35'"
        />

        <!-- Active Card Content -->
        <div
          v-if="activeId === item.id"
          class="relative z-10 w-full h-full flex flex-col items-center justify-end p-6 pb-8 text-center select-none animate-fadeIn"
        >
          <!-- Door Icon Badge -->
          <div class="w-[30px] h-[30px] rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-3 shadow-md">
            <DoorClosed class="w-3.5 h-3.5" />
          </div>

          <h3 class="font-figtree text-[18px] sm:text-[20px] font-extrabold text-white mb-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
            {{ item.title }}
          </h3>

          <p class="font-figtree text-[12px] leading-[1.4em] text-white/90 max-w-[340px] mb-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {{ item.subtitle }}
          </p>

          <a
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            class="relative z-20 btn-figma btn-figma-white group"
          >
            <span>{{ isEn ? 'Learn More' : 'Selengkapnya' }}</span>
            <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>

        <!-- Inactive Card Content -->
        <div
          v-else
          class="relative z-10 w-full h-full flex flex-col items-center justify-end pb-5 px-2 select-none"
        >
          <div class="vertical-title font-figtree text-[14px] font-bold text-white tracking-wide mb-3 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {{ item.title }}
          </div>

          <div class="w-[20px] h-[20px] rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-md flex-shrink-0">
            <DoorClosed class="w-2.5 h-2.5" />
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile / Tablet Swipeable Carousel -->
    <div class="md:hidden w-full">
      <!-- Horizontal Scrollable Track -->
      <div
        ref="mobileScrollContainer"
        @scroll.passive="onMobileScroll"
        class="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1 -mx-4 px-4 sm:-mx-6 sm:px-6 snap-x snap-proximity overscroll-x-contain"
        style="scrollbar-width: none; -ms-overflow-style: none;"
      >
        <div
          v-for="item in items"
          :key="`m-${item.id}`"
          class="group relative flex-shrink-0 w-[84vw] max-w-[340px] h-[280px] rounded-[20px] overflow-hidden shadow-md snap-center flex flex-col justify-end p-5 select-none text-left"
        >
          <!-- Background Image -->
          <div
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
            :style="{ backgroundImage: `url(${item.image})` }"
          />
          <!-- Gradient Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/20" />

          <!-- Content -->
          <div class="relative z-10 text-white">
            <div class="flex items-center gap-2 mb-2">
              <div class="w-6 h-6 rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-xs">
                <DoorClosed class="w-3 h-3" />
              </div>
              <span class="text-xs font-bold text-white/90">
                {{ item.title }}
              </span>
            </div>
            <p class="font-figtree text-xs text-white/85 leading-relaxed mb-3.5 line-clamp-2">
              {{ item.subtitle }}
            </p>
            <a
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-figma btn-figma-white !text-xs !py-1.5 !px-4 self-start inline-flex items-center gap-1.5 group/btn"
            >
              <span>{{ isEn ? 'Learn More' : 'Selengkapnya' }}</span>
              <ArrowRight class="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>

      <!-- Pagination & Controls (Dots + Counter + Arrows) -->
      <div class="flex items-center justify-between mt-4 px-1">
        <!-- Dot Indicators -->
        <div class="flex items-center gap-1.5" role="tablist" aria-label="Slide indicators">
          <button
            v-for="(item, idx) in items"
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
            {{ currentMobileIndex + 1 }} / {{ items.length }}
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
              :disabled="currentMobileIndex === items.length - 1"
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
</template>

<style scoped>
.accordion-card {
  transition: all 800ms cubic-bezier(0.05, 0.61, 0.41, 0.95);
}

.vertical-title {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  white-space: nowrap;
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
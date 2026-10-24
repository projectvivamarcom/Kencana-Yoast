<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()
const activeCard = ref<number>(3)

// Scroll Reveal
const sectionHeadingRef = ref<HTMLElement | null>(null)
const desktopCardsRef = ref<HTMLElement | null>(null)
let revealObserver: IntersectionObserver | null = null

onMounted(() => {
  if (typeof window === 'undefined') return
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  const observerOptions: IntersectionObserverInit = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement
        const delay = parseInt(el.dataset.revealDelay || '0')
        setTimeout(() => el.classList.add('is-revealed'), delay)
        revealObserver?.unobserve(el)
      }
    })
  }, observerOptions)

  if (sectionHeadingRef.value) {
    const el = sectionHeadingRef.value
    el.dataset.reveal = 'fade-up'
    el.dataset.revealDelay = '0'
    el.classList.add('js-reveal-ready')
    revealObserver.observe(el)
  }

  if (desktopCardsRef.value) {
    const el = desktopCardsRef.value
    el.dataset.reveal = 'fade-up'
    el.dataset.revealDelay = '100'
    el.classList.add('js-reveal-ready')
    revealObserver.observe(el)
  }
})

onUnmounted(() => {
  revealObserver?.disconnect()
})

const cards = [
  {
    id: 0,
    title: 'CSR',
    image: '/assets/img/csr-2026.jpg',
    link: '/berita/kencana-peduli-ypac-surabaya'
  },
  {
    id: 1,
    title: 'Arch.ID',
    image: '/assets/img/section2.jpg',
    link: '/berita/kencana-arch-id-inovasi-konstruksi'
  },
  {
    id: 2,
    title: 'Surabaya Vaganza',
    image: '/assets/img/vaganza.jpeg',
    link: '/berita/kencana-surabaya-vaganza'
  },
  {
    id: 3,
    title: 'IMPACT+',
    image: '/assets/img/section3.jpg',
    link: '/berita/kencana-impact-yogyakarta'
  }
]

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
  currentMobileIndex.value = Math.max(0, Math.min(cards.length - 1, index))
}

const scrollToCard = (index: number) => {
  if (!mobileScrollContainer.value) return
  const container = mobileScrollContainer.value
  const cardEls = container.children
  if (cardEls[index]) {
    (cardEls[index] as HTMLElement).scrollIntoView({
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
    : Math.min(cards.length - 1, currentMobileIndex.value + 1)
  scrollToCard(newIndex)
}
</script>

<template>
  <section id="berita" class="bg-white py-8 sm:py-14 lg:py-20">
    <div class="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">

      <!-- Section Heading -->
      <div ref="sectionHeadingRef" class="mb-5 sm:mb-7 lg:mb-10">
        <h2
          class="text-2xl font-normal tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]"
        >
          {{ t('home.news_title') }}
        </h2>

        <p
          class="mt-3 max-w-[1080px] text-[13px] leading-6 text-slate-600 sm:text-sm lg:text-[15px]"
        >
          {{ locale === 'en' 
            ? 'KENCANA presents relevant and trusted insights to empower your construction knowledge. Discover the latest updates on company milestones, CSR initiatives, exhibitions, product news, and technical lightweight steel articles.'
            : 'KENCANA menyajikan konten yang relevan dan terpercaya untuk mendukung wawasan Anda di dunia konstruksi. Temukan kabar terkini seputar kegiatan-kegiatan penting perusahaan, Corporate Social Responsibility (CSR), pameran, info produk, hingga artikel teknis baja ringan.'
          }}
        </p>
      </div>

      <!-- =====================================================
           DESKTOP / TABLET
           ===================================================== -->
      <div
        ref="desktopCardsRef"
        class="hidden h-[390px] w-full gap-3 md:flex lg:h-[420px] lg:gap-3.5"
      >
        <NuxtLink
          v-for="(card, idx) in cards"
          :key="card.id"
          :to="card.link"
          @mouseenter="activeCard = idx"
          class="group relative h-full overflow-hidden rounded-[22px] bg-slate-200 transition-[flex] duration-500 ease-out"
          :class="
            activeCard === idx
              ? 'flex-[3.4]'
              : 'flex-[0.82]'
          "
        >
          <!-- Background Image -->
          <div
            class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            :style="{ backgroundImage: `url(${card.image})` }"
          ></div>

          <!-- Overlay -->
          <div
            class="absolute inset-0 transition-colors duration-500"
            :class="
              activeCard === idx
                ? 'bg-black/20'
                : 'bg-black/40 group-hover:bg-black/25'
            "
          ></div>

          <!-- ACTIVE CARD -->
          <div
            v-if="activeCard === idx"
            class="absolute inset-0 z-10 flex items-center justify-center px-5 text-center sm:px-8"
          >
          <h3
            class="text-[16px] font-semibold leading-tight tracking-tight text-white
                  drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]
                  sm:text-[17px]
                  lg:text-[18px]"
          >
            {{ card.title }}
          </h3>
          </div>

          <!-- COLLAPSED CARD -->
          <div
            v-else
            class="absolute inset-x-0 bottom-0 z-10 flex justify-center pb-7"
          >
            <span
              class="text-[14px] font-bold tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)] sm:text-[15px]"
              style="
                writing-mode: vertical-rl;
                transform: rotate(180deg);
              "
            >
              {{ card.title }}
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- =====================================================
           MOBILE SWIPEABLE CAROUSEL
           ===================================================== -->
      <div class="md:hidden">
        <!-- Horizontal Scrollable Track -->
        <div
          ref="mobileScrollContainer"
          @scroll.passive="onMobileScroll"
          class="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none pb-2 pt-1 -mx-5 px-5 sm:-mx-8 sm:px-8 snap-x snap-proximity overscroll-x-contain"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <NuxtLink
            v-for="card in cards"
            :key="card.id"
            :to="card.link"
            class="group relative flex-shrink-0 w-[84vw] max-w-[340px] h-[280px] rounded-[20px] overflow-hidden shadow-md snap-center flex flex-col justify-between p-5 select-none transition-transform duration-300 active:scale-98"
          >
            <!-- Background Image -->
            <div
              class="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
              :style="{ backgroundImage: `url(${card.image})` }"
            />

            <!-- Gradient Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

            <!-- Top Tag / Badge -->
            <div class="relative z-10 self-start">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#E31E24] text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                {{ locale === 'en' ? 'News & Event' : 'Berita & Kegiatan' }}
              </span>
            </div>

            <!-- Bottom Content -->
            <div class="relative z-10">
              <h3 class="text-xl font-extrabold text-white tracking-wide drop-shadow-md mb-3 line-clamp-2">
                {{ card.title }}
              </h3>
              <div class="inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-red-300 transition-colors">
                <span>{{ locale === 'en' ? 'Read More' : 'Baca Selengkapnya' }}</span>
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
              v-for="(card, idx) in cards"
              :key="`dot-${card.id}`"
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
              {{ currentMobileIndex + 1 }} / {{ cards.length }}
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
                :disabled="currentMobileIndex === cards.length - 1"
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
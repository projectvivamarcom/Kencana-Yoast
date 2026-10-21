<script setup lang="ts">
export interface VisualCardItem {
  id: string
  title: string
  image?: string
  alt?: string
}

defineProps<{
  cards: VisualCardItem[]
  bgImage?: string
}>()
</script>

<template>
  <section class="w-full bg-[#F4F5F7] py-8 sm:py-12 lg:py-14 border-y border-slate-200/60">
    <div data-reveal="fade-up" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- 1. Desktop & Tablet Layout (>= md): Pixel-perfect unified layout matching original source with clean code text -->
      <div class="hidden md:block relative w-full max-w-[1140px] mx-auto select-none">
        <img
          :src="bgImage || '/assets/roofing-walling/atap/detil-produk-ecotrim-clean.webp'"
          alt="Detail Visual Atap Ecotrim 1060 Kencana"
          class="w-full h-auto block rounded-2xl"
          loading="lazy"
        />

        <!-- Card 1 Text: Tampungan area atap lebih luas (Bottom-Center of Left Card) -->
        <div
          v-if="cards && cards[0]"
          class="absolute left-[27.1%] top-[80.7%] -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none w-[45%]"
        >
          <p class="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-normal text-[#555555] tracking-wide antialiased">
            {{ cards[0].title }}
          </p>
        </div>

        <!-- Card 2 Text: Sambungan rapat antibocor (Right side of Top-Right Card) -->
        <div
          v-if="cards && cards[1]"
          class="absolute left-[85.9%] top-[10.5%] text-left pointer-events-none w-[18%]"
        >
          <p class="text-[11px] sm:text-xs md:text-sm lg:text-base xl:text-lg font-normal text-[#555555] leading-tight md:leading-snug tracking-wide whitespace-pre-line antialiased">
            {{ cards[1].title }}
          </p>
        </div>

        <!-- Card 3 Text: Daya Alir Optimal (Right side of Bottom-Right Card) -->
        <div
          v-if="cards && cards[2]"
          class="absolute left-[87.4%] top-[81.5%] text-left pointer-events-none w-[18%]"
        >
          <p class="text-[11px] sm:text-xs md:text-sm lg:text-base xl:text-lg font-normal text-[#555555] leading-tight md:leading-snug tracking-wide whitespace-pre-line antialiased">
            {{ cards[2].title }}
          </p>
        </div>
      </div>

      <!-- 2. Mobile Layout (< md): 3 Responsive stacked cards with comfortable spacing and legible typography -->
      <div class="block md:hidden space-y-4 max-w-lg mx-auto">
        <!-- Card 1 Mobile -->
        <div v-if="cards && cards[0]" class="relative w-full rounded-2xl overflow-hidden shadow-xs">
          <img
            :src="cards[0].image || '/assets/roofing-walling/atap/ecotrim-card-tampungan-clean.webp'"
            :alt="cards[0].alt || cards[0].title"
            class="w-full h-auto block"
            loading="lazy"
          />
          <div class="absolute left-1/2 bottom-[12%] -translate-x-1/2 text-center w-[90%] pointer-events-none">
            <p class="text-sm sm:text-base font-normal text-[#555555]">
              {{ cards[0].title }}
            </p>
          </div>
        </div>

        <!-- Card 2 Mobile -->
        <div v-if="cards && cards[1]" class="relative w-full rounded-2xl overflow-hidden shadow-xs">
          <img
            :src="cards[1].image || '/assets/roofing-walling/atap/ecotrim-card-sambungan-clean.webp'"
            :alt="cards[1].alt || cards[1].title"
            class="w-full h-auto block"
            loading="lazy"
          />
          <div class="absolute right-[8%] top-[12%] text-left w-[36%] pointer-events-none">
            <p class="text-xs sm:text-sm font-normal text-[#555555] leading-snug whitespace-pre-line">
              {{ cards[1].title }}
            </p>
          </div>
        </div>

        <!-- Card 3 Mobile -->
        <div v-if="cards && cards[2]" class="relative w-full rounded-2xl overflow-hidden shadow-xs">
          <img
            :src="cards[2].image || '/assets/roofing-walling/atap/ecotrim-card-dayaalir-clean.webp'"
            :alt="cards[2].alt || cards[2].title"
            class="w-full h-auto block"
            loading="lazy"
          />
          <div class="absolute right-[8%] bottom-[12%] text-left w-[36%] pointer-events-none">
            <p class="text-xs sm:text-sm font-normal text-[#555555] leading-snug whitespace-pre-line">
              {{ cards[2].title }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

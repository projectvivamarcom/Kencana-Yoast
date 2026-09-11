<script setup lang="ts">
import { ref } from 'vue'

interface AccordionItem {
  id: number
  title: string
  subtitle: string
  image: string
  link: string
}

const items: AccordionItem[] = [
  {
    id: 1,
    title: 'Pintu Kamar Mandi',
    subtitle: 'Trik Agar Pintu Kamar Mandi Bebas dari Jamur. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-km-1.webp',
    link: 'https://kencanaindonesia.co.id/trik-agar-pintu-kamar-mandi-bebas-dari-jamur/'
  },
  {
    id: 2,
    title: 'Pintu Ruangan',
    subtitle: 'Pintu Ruangan KENCANA: Estetika dan Durabilitas Karya Anak Bangsa. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-ruangan-2.webp',
    link: 'https://kencanaindonesia.co.id/pintu-ruangan-kencana-baja-ringan/'
  },
  {
    id: 3,
    title: 'Pintu Kamar Mandi',
    subtitle: 'Pintu Kamar Mandi KENCANA, Jadi Pelengkap Tampilan Rumah Minimalis. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-km-1.webp',
    link: 'https://kencanaindonesia.co.id/pintu-kamar-mandi-kencana-jadi-pelengkap-tampilan-rumah-minimalis/'
  }
]

const activeId = ref(1)

const setActive = (id: number) => {
  activeId.value = id
}
</script>

<template>
  <div class="w-full max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-20 pt-6 pb-16 md:pb-24">
    <!-- Desktop / Tablet Expanding Horizontal Accordion Cards -->
    <div class="hidden md:flex flex-row items-center justify-center gap-[19px] w-full h-[441px]">
      <div
        v-for="item in items"
        :key="item.id"
        @mouseenter="setActive(item.id)"
        @click="setActive(item.id)"
        class="accordion-card relative h-[441px] rounded-[30px] overflow-hidden cursor-pointer bg-cover bg-center transition-all duration-[800ms] shadow-sm"
        :class="activeId === item.id ? 'is-active flex-1' : 'is-inactive w-[107px] flex-none'"
        :style="{ backgroundImage: `url(${item.image})` }"
      >
        <!-- Overlay subtle darkening for text clarity -->
        <div
          class="absolute inset-0 transition-opacity duration-[800ms] pointer-events-none"
          :class="activeId === item.id ? 'bg-black/25' : 'bg-black/35'"
        />

        <!-- Active Card Content (Centered Horizontal Layout matching live Elementor) -->
        <div
          v-if="activeId === item.id"
          class="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center select-none"
        >
          <!-- Door Icon Badge (Active: 26x26, red #DF0808) -->
          <div class="w-[26px] h-[26px] rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-2 shadow-md">
            <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg">
              <path d="M560 448H512V96c0-35.3-28.7-64-64-64H128C92.7 32 64 60.7 64 96V448H16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h544c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zm-112 0H128V96h320v352zm-64-208c0 17.7-14.3 32-32 32s-32-14.3-32-32 14.3-32 32-32 32 14.3 32 32z" />
            </svg>
          </div>

          <!-- Title -->
          <h3 class="font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-bold text-white mb-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
            {{ item.title }}
          </h3>

          <!-- Subtitle -->
          <p class="font-['Plus_Jakarta_Sans',sans-serif] text-[12px] leading-[1.4em] text-white max-w-[340px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {{ item.subtitle }}
          </p>

          <!-- Direct click link overlay -->
          <a :href="item.link" target="_blank" rel="noopener noreferrer" class="absolute inset-0" :aria-label="item.title" />
        </div>

        <!-- Inactive Card Content (Bottom-anchored label + red badge below) -->
        <div
          v-else
          class="relative z-10 w-full h-full flex flex-col items-center justify-end pb-5 px-2 select-none"
        >
          <!-- Vertical title reading upwards -->
          <div class="vertical-title font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-bold text-white tracking-wide mb-3 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {{ item.title }}
          </div>

          <!-- Door Icon Badge (Inactive: 20x20, red #DF0808) at bottom -->
          <div class="w-[20px] h-[20px] rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-md flex-shrink-0">
            <svg class="w-2.5 h-2.5 fill-current" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg">
              <path d="M560 448H512V96c0-35.3-28.7-64-64-64H128C92.7 32 64 60.7 64 96V448H16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h544c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zm-112 0H128V96h320v352zm-64-208c0 17.7-14.3 32-32 32s-32-14.3-32-32 14.3-32 32-32 32 14.3 32 32z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Stacked Cards (Max-width 767px) -->
    <div class="md:hidden flex flex-col gap-4 w-full">
      <div
        v-for="item in items"
        :key="`m-${item.id}`"
        class="relative min-h-[220px] rounded-[24px] overflow-hidden bg-cover bg-center shadow-md flex items-center justify-center p-6 text-center"
        :style="{ backgroundImage: `url(${item.image})` }"
      >
        <div class="absolute inset-0 bg-black/40" />

        <div class="relative z-10 flex flex-col items-center justify-center">
          <div class="w-[26px] h-[26px] rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-2 shadow-md">
            <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg">
              <path d="M560 448H512V96c0-35.3-28.7-64-64-64H128C92.7 32 64 60.7 64 96V448H16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h544c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zm-112 0H128V96h320v352zm-64-208c0 17.7-14.3 32-32 32s-32-14.3-32-32 14.3-32 32-32 32 14.3 32 32z" />
            </svg>
          </div>
          <h3 class="font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-bold text-white mb-1.5 drop-shadow">
            {{ item.title }}
          </h3>
          <p class="font-['Plus_Jakarta_Sans',sans-serif] text-[12px] leading-[1.4em] text-white/95 max-w-[300px] mb-3 drop-shadow">
            {{ item.subtitle }}
          </p>
          <a
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block px-4 py-1.5 font-['Plus_Jakarta_Sans',sans-serif] text-[11px] text-white bg-[#BC0000] rounded-full"
          >
            Lihat Proyek
          </a>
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
</style>

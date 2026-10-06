<script setup lang="ts">
import { ref, computed } from 'vue'
import { DoorClosed, ArrowRight } from 'lucide-vue-next'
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
    link: '/articles/trik-agar-pintu-kamar-mandi-bebas-dari-jamur'
  },
  {
    id: 2,
    title: isEn.value ? 'Room Doors' : 'Pintu Ruangan',
    subtitle: isEn.value
      ? 'KENCANA Room Doors: Aesthetics and durability crafted with pride. Learn more about this project.'
      : 'Pintu Ruangan KENCANA: Estetika dan Durabilitas Karya Anak Bangsa. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-ruangan-2.webp',
    link: '/articles/pintu-ruangan-kencana-baja-ringan'
  },
  {
    id: 3,
    title: isEn.value ? 'Bathroom Doors' : 'Pintu Kamar Mandi',
    subtitle: isEn.value
      ? 'KENCANA Bathroom Doors: Completing the look of minimalist modern homes. Learn more about this project.'
      : 'Pintu Kamar Mandi KENCANA, Jadi Pelengkap Tampilan Rumah Minimalis. Lihat selengkapnya tentang proyek ini.',
    image: '/assets/pintu/classic/accordion-km-1.webp',
    link: '/articles/pintu-kamar-mandi-kencana-jadi-pelengkap-tampilan-rumah-minimalis'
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

          <h3 class="font-['Plus_Jakarta_Sans',sans-serif] text-[18px] sm:text-[20px] font-bold text-white mb-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
            {{ item.title }}
          </h3>

          <p class="font-['Plus_Jakarta_Sans',sans-serif] text-[12px] leading-[1.4em] text-white/90 max-w-[340px] mb-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {{ item.subtitle }}
          </p>

          <a
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            class="relative z-20 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#BC0000] hover:bg-red-700 text-white text-xs font-semibold shadow-lg transition-all duration-300 transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span>{{ isEn ? 'View Project' : 'Lihat Proyek' }}</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </a>
        </div>

        <!-- Inactive Card Content -->
        <div
          v-else
          class="relative z-10 w-full h-full flex flex-col items-center justify-end pb-5 px-2 select-none"
        >
          <div class="vertical-title font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-bold text-white tracking-wide mb-3 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {{ item.title }}
          </div>

          <div class="w-[20px] h-[20px] rounded-full bg-[#DF0808] text-white flex items-center justify-center shadow-md flex-shrink-0">
            <DoorClosed class="w-2.5 h-2.5" />
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Stacked Cards -->
    <div class="md:hidden flex flex-col gap-4 w-full">
      <div
        v-for="item in items"
        :key="`m-${item.id}`"
        class="relative min-h-[220px] rounded-[24px] overflow-hidden bg-cover bg-center shadow-md flex items-center justify-center p-6 text-center"
        :style="{ backgroundImage: `url(${item.image})` }"
      >
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />

        <div class="relative z-10 flex flex-col items-center justify-center">
          <div class="w-[26px] h-[26px] rounded-full bg-[#DF0808] text-white flex items-center justify-center mb-2 shadow-md">
            <DoorClosed class="w-3.5 h-3.5" />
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
            class="inline-flex items-center gap-1.5 px-4 py-1.5 font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-semibold text-white bg-[#BC0000] hover:bg-red-700 rounded-full transition-colors duration-200"
          >
            {{ isEn ? 'View Project' : 'Lihat Proyek' }}
            <ArrowRight class="w-3 h-3" />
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
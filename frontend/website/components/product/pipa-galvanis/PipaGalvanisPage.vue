<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import PipaGalvanisHero from './PipaGalvanisHero.vue'
import PipaGalvanisVariants from './PipaGalvanisVariants.vue'
import PipaGalvanisSpecifications from './PipaGalvanisSpecifications.vue'
import PipaGalvanisFeatures from './PipaGalvanisFeatures.vue'
import PipaGalvanisAccessories from './PipaGalvanisAccessories.vue'
import PipaGalvanisInstallation from './PipaGalvanisInstallation.vue'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { seoData } = usePipaGalvanisProduct()

useHead({
  title: seoData.title,
  link: [
    { rel: 'canonical', href: seoData.canonical }
  ]
})

useSeoMeta({
  title: seoData.title,
  description: seoData.description,
  ogTitle: seoData.title,
  ogDescription: seoData.description,
  ogUrl: seoData.canonical,
  ogImage: seoData.ogImage,
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})

// Sticky Sub-Navigation Matching Live Elementor Tabs
const navItems = [
  { label: 'Tipe Ukuran', href: '#tipe-varian' },
  { label: 'Spesifikasi', href: '#spesifikasi' },
  { label: 'Fitur & Keunggulan', href: '#fitur-keunggulan' },
  { label: 'Aksesori & Penunjang', href: '#aksesori-penunjang' },
  { label: 'Instalasi', href: '#instalasi' }
]

const activeSection = ref('tipe-varian')

const updateActiveSection = () => {
  const scrollPos = window.scrollY + 180
  for (let i = navItems.length - 1; i >= 0; i--) {
    const el = document.querySelector(navItems[i].href)
    if (el) {
      const top = (el as HTMLElement).offsetTop
      if (scrollPos >= top) {
        activeSection.value = navItems[i].href.replace('#', '')
        break
      }
    }
  }
}

onMounted(() => {
  window.addEventListener('scroll', updateActiveSection, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveSection)
})
</script>

<template>
  <div class="pipa-galvanis-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Hero Banner with Real Canopy Visual -->
    <PipaGalvanisHero />

    <!-- Sticky Sub-Navigation Bar (Matching Live Page Elementor Sticky Nav) -->
    <div class="sticky top-16 sm:top-20 z-30 w-full bg-white/95 backdrop-blur-md border-y border-slate-200 shadow-2xs">
      <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-start sm:justify-center gap-1 sm:gap-2 overflow-x-auto py-2.5 no-scrollbar">
          <a
            v-for="item in navItems"
            :key="item.href"
            :href="item.href"
            class="px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200"
            :class="[
              activeSection === item.href.replace('#', '')
                ? 'bg-[#E31E24] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            ]"
          >
            {{ item.label }}
          </a>
        </div>
      </div>
    </div>

    <!-- Interactive Dimension Selector & Dual Inspector (3D + Technical Drawing) -->
    <PipaGalvanisVariants />

    <!-- Technical Specifications, SNI Standard & Netral Finish -->
    <PipaGalvanisSpecifications />

    <!-- 5 Core Features & Pillars from Live Infographic -->
    <PipaGalvanisFeatures />

    <!-- Compatible Accessories (Fasteners, End Caps, Cold Galvanize) -->
    <PipaGalvanisAccessories />

    <!-- Installation Video & Fabrication Applications Guide -->
    <PipaGalvanisInstallation />

    <!-- Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>

<style scoped>
/* Hide scrollbar for horizontal sub-nav on mobile */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useNavbarState } from '~/composables/useNavbarState'
import { translateProductText } from '~/utils/productTranslations'
import type { NavSectionItem } from '~/types/product'

const props = defineProps<{
  sections: NavSectionItem[]
  activeSection: string
  hidden?: boolean
}>()

const { isNavbarVisible } = useNavbarState()

const emit = defineEmits<{
  (e: 'update:activeSection', id: string): void
}>()

const { t, locale } = useI18n()

const formatLabel = (label: string) => {
  if (locale.value !== 'en') return label
  const map: Record<string, string> = {
    'Spesifikasi': t('product_page.specs') || 'Specifications',
    'Fitur & Keunggulan': t('product_page.features_advantages') || 'Features & Advantages',
    'Aksesori & Penunjang': t('product_page.accessories_support') || 'Accessories & Support',
    'Komponen Pelengkap': t('product_page.complementary_components') || 'Complementary Components',
    'Pilihan Warna': t('product_page.color_choices') || 'Color Choices',
    'Pilihan Tipe': t('product_page.type_choices') || 'Type Options',
    'Tipe': t('product_page.type_choices') || 'Types',
    'Tipe & Dimensi': t('product_page.type_choices') || 'Types & Dimensions',
    'Produk Terkait': 'Related Products',
    'Instalasi': t('product_page.installation') || 'Installation',
    'Keunggulan': 'Why Choose',
    'Aplikasi': 'Application & QR',
    'Aplikasi & QR': 'Application & QR',
    'Varian': 'Variants',
    'Brosur': 'Brochure'
  }
  return map[label] || translateProductText(label, 'en') || label
}

const scrollToSection = (id: string) => {
  emit('update:activeSection', id)
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -150 // Offset for fixed header + sticky nav capsule
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

// Scroll spy to update active tab based on scroll position (throttled with rAF)
let isScrollTicking = false
const onScroll = () => {
  if (!isScrollTicking) {
    isScrollTicking = true
    window.requestAnimationFrame(() => {
      const scrollPosition = window.pageYOffset + 200
      const elements = props.sections
        .map(sec => {
          const el = document.getElementById(sec.id)
          return el ? { id: sec.id, top: el.getBoundingClientRect().top + window.pageYOffset } : null
        })
        .filter((item): item is { id: string; top: number } => item !== null)
        .sort((a, b) => b.top - a.top)

      for (const item of elements) {
        if (item.top <= scrollPosition) {
          emit('update:activeSection', item.id)
          break
        }
      }
      isScrollTicking = false
    })
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <nav
    class="product-sticky-nav sticky z-40 w-full py-4 sm:py-6 bg-white/95 max-md:backdrop-blur-none md:backdrop-blur-md transition-[box-shadow,background-color] duration-200"
    :class="[
      isNavbarVisible ? 'max-md:top-0 md:top-16 sm:top-[72px] lg:top-20' : 'top-0 shadow-sm',
      hidden ? '-translate-y-28 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
    ]"
    aria-label="Navigasi Sub Produk"
  >
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Unified Red Navigation Capsule Bar: proportional, sleek, and centered -->
      <div class="w-full bg-[#E31E24] text-white rounded-xl sm:rounded-2xl shadow-sm px-1.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 sm:gap-2">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          @click="scrollToSection(sec.id)"
          class="flex-1 shrink-0 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13px] md:text-sm tracking-tight transition-all duration-200 cursor-pointer focus:outline-none focus:ring-0 select-none text-center"
          :class="activeSection === sec.id
            ? 'text-white font-bold'
            : 'text-white/85 hover:text-white font-medium'"
        >
          {{ formatLabel(sec.label) }}
        </button>
      </div>
    </div>
  </nav>
</template>

<style>
/* Samakan jarak atas (ke banner) dan jarak bawah (ke kartu) di seluruh halaman produk */
nav[aria-label="Navigasi Sub Produk"] + div,
nav[aria-label="Navigasi Sub Produk"] + main,
.product-sticky-nav + div,
.product-sticky-nav + main {
  padding-top: 0 !important;
}
</style>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>


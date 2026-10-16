<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useNavbarState } from '~/composables/useNavbarState'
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

const { t } = useI18n()

const formatLabel = (label: string) => {
  const map: Record<string, string> = {
    'Spesifikasi': t('product_page.specs') || 'Spesifikasi',
    'Fitur & Keunggulan': t('product_page.features_advantages') || 'Fitur & Keunggulan',
    'Aksesori & Penunjang': t('product_page.accessories_support') || 'Aksesori & Penunjang',
    'Komponen Pelengkap': t('product_page.complementary_components') || 'Komponen Pelengkap',
    'Pilihan Warna': t('product_page.color_choices') || 'Pilihan Warna',
    'Pilihan Tipe': t('product_page.type_choices') || 'Pilihan Tipe',
    'Tipe': t('product_page.type_choices') || 'Tipe',
    'Instalasi': t('product_page.installation') || 'Instalasi'
  }
  return map[label] || label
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

// Scroll spy to update active tab based on scroll position
const onScroll = () => {
  const scrollPosition = window.pageYOffset + 200
  for (let i = props.sections.length - 1; i >= 0; i--) {
    const section = props.sections[i]
    const el = document.getElementById(section.id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset
      if (top <= scrollPosition) {
        emit('update:activeSection', section.id)
        break
      }
    }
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
    class="sticky z-40 w-full py-2 sm:py-2.5 bg-white/95 backdrop-blur-md transition-all duration-300"
    :class="[
      isNavbarVisible ? 'top-16 sm:top-[72px] lg:top-20' : 'top-0 shadow-sm',
      hidden ? '-translate-y-28 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
    ]"
    aria-label="Navigasi Sub Produk"
  >
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Unified Red Navigation Capsule Bar matching live site -->
      <div class="w-full bg-[#E31E24] text-white rounded-2xl shadow-sm px-1.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 sm:gap-2">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          @click="scrollToSection(sec.id)"
          class="flex-1 shrink-0 px-2 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm md:text-[14px] tracking-tight transition-all duration-200 cursor-pointer focus:outline-none text-center"
          :class="activeSection === sec.id
            ? 'btn-figma-white !text-xs sm:!text-sm font-extrabold shadow-sm scale-[1.02]'
            : 'text-white/90 hover:text-white hover:bg-white/10 font-semibold'"
        >
          {{ formatLabel(sec.label) }}
        </button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>


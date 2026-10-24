<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useNavbarState } from '~/composables/useNavbarState'

const { locale } = useI18n()
const { isNavbarVisible } = useNavbarState()

const navItems = computed(() => {
  const isEn = locale.value === 'en'
  return [
    { id: 'spesifikasi', label: isEn ? 'Specifications & 3D' : 'Spesifikasi & 3D' },
    { id: 'warna', label: isEn ? 'Color Options' : 'Pilihan Warna' },
    { id: 'fitur-keunggulan', label: isEn ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'tipe', label: isEn ? 'Profile Types' : 'Tipe Profil' },
    { id: 'aksesori-penunjang', label: isEn ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'instalasi', label: isEn ? 'Installation Guide & Video' : 'Panduan & Video Instalasi' },
    { id: 'produk-lainnya', label: isEn ? 'Other Roof Variants' : 'Varian Atap Lainnya' }
  ]
})

const activeSection = ref('spesifikasi')

let isScrollTicking = false
const updateActiveSection = () => {
  if (!isScrollTicking) {
    isScrollTicking = true
    window.requestAnimationFrame(() => {
      const scrollPos = window.scrollY + 220
      const items = navItems.value
      for (let i = items.length - 1; i >= 0; i--) {
        const el = document.getElementById(items[i].id)
        if (el) {
          if (scrollPos >= el.offsetTop) {
            activeSection.value = items[i].id
            break
          }
        }
      }
      isScrollTicking = false
    })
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
  <div 
    class="sticky z-30 w-full bg-white/95 max-md:backdrop-blur-none md:backdrop-blur-md border-y border-slate-200 shadow-2xs transition-[box-shadow,background-color] duration-200"
    :class="isNavbarVisible ? 'max-md:top-0 md:top-16 sm:top-20' : 'top-0 shadow-sm'"
  >
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-start md:justify-center gap-1.5 sm:gap-2 overflow-x-auto py-2.5 no-scrollbar">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer"
          :class="[
            activeSection === item.id
              ? 'btn-figma-red !text-xs !py-1.5 !px-4 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          ]"
        >
          {{ item.label }}
        </a>
      </div>
    </div>
  </div>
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

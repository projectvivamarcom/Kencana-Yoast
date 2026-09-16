<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const navItems = [
  { id: 'spesifikasi', label: 'Spesifikasi & 3D' },
  { id: 'warna', label: 'Pilihan Warna' },
  { id: 'fitur-keunggulan', label: 'Fitur & Keunggulan' },
  { id: 'tipe', label: 'Tipe Profil' },
  { id: 'aksesori-penunjang', label: 'Aksesori & Penunjang' },
  { id: 'instalasi', label: 'Panduan & Video Instalasi' },
  { id: 'produk-lainnya', label: 'Varian Atap Lainnya' }
]

const activeSection = ref('spesifikasi')

const updateActiveSection = () => {
  const scrollPos = window.scrollY + 220
  for (let i = navItems.length - 1; i >= 0; i--) {
    const el = document.getElementById(navItems[i].id)
    if (el) {
      if (scrollPos >= el.offsetTop) {
        activeSection.value = navItems[i].id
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
  <div class="sticky top-16 sm:top-20 z-30 w-full bg-white/95 backdrop-blur-md border-y border-slate-200 shadow-2xs">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-start md:justify-center gap-1.5 sm:gap-2 overflow-x-auto py-2.5 no-scrollbar">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer"
          :class="[
            activeSection === item.id
              ? 'bg-[#E31E24] text-white shadow-xs'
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

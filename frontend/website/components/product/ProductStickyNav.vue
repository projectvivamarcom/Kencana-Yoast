<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { NavSectionItem } from '~/types/product'

const props = defineProps<{
  sections: NavSectionItem[]
  activeSection: string
}>()

const emit = defineEmits<{
  (e: 'update:activeSection', id: string): void
}>()

const scrollToSection = (id: string) => {
  emit('update:activeSection', id)
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -90 // Offset for sticky headers
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

// Scroll spy to update active tab based on scroll position
const onScroll = () => {
  const scrollPosition = window.pageYOffset + 140
  for (let i = props.sections.length - 1; i >= 0; i--) {
    const section = props.sections[i]
    const el = document.getElementById(section.id)
    if (el && el.offsetTop <= scrollPosition) {
      emit('update:activeSection', section.id)
      break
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
    class="sticky top-[64px] sm:top-[72px] z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs transition-all duration-200"
    aria-label="Navigasi Sub Produk"
  >
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Horizontal Scrollable Container for all screen sizes -->
      <div class="flex items-center space-x-1 sm:space-x-3 overflow-x-auto py-2.5 scrollbar-none no-scrollbar">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          @click="scrollToSection(sec.id)"
          class="shrink-0 px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer focus:outline-none"
          :class="activeSection === sec.id
            ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
            : 'text-slate-600 hover:text-red-600 hover:bg-slate-100/80'"
        >
          {{ sec.label }}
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


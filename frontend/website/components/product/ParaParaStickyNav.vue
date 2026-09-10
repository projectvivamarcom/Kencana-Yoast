<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import type { ParaParaNavSection } from '~/composables/useParaParaProduct'

const props = defineProps<{
  sections: ParaParaNavSection[]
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
    class="sticky top-[64px] sm:top-[72px] z-30 w-full py-3 bg-white/95 backdrop-blur-md transition-all duration-200"
    aria-label="Navigasi Sub Produk Para-Para"
  >
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Unified Red Navigation Capsule Bar matching official style -->
      <div class="w-full bg-[#E31E24] text-white rounded-2xl shadow-sm px-2 sm:px-6 py-2 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 sm:gap-2">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          @click="scrollToSection(sec.id)"
          class="shrink-0 px-3.5 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all duration-200 cursor-pointer focus:outline-none"
          :class="activeSection === sec.id
            ? 'bg-black/15 text-white font-extrabold shadow-inner scale-[1.02]'
            : 'text-white/90 hover:text-white hover:bg-white/10'"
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


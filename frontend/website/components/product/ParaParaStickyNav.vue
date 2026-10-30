<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { ParaParaNavSection } from '~/composables/useParaParaProduct'
import { useNavbarState } from '~/composables/useNavbarState'

const props = defineProps<{
  sections: ParaParaNavSection[]
  activeSection: string
}>()

const { isNavbarVisible } = useNavbarState()

const emit = defineEmits<{
  (e: 'update:activeSection', id: string): void
}>()

const scrollToSection = (id: string) => {
  emit('update:activeSection', id)
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -150 // Offset for sticky headers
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
    class="sticky z-40 w-full py-2 sm:py-2.5 bg-white/95 max-md:backdrop-blur-none md:backdrop-blur-md transition-[box-shadow,background-color] duration-200"
    :class="isNavbarVisible ? 'max-md:top-0 md:top-16 sm:top-[72px] lg:top-20' : 'top-0 shadow-sm'"
    aria-label="Navigasi Sub Produk Para-Para"
  >
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Unified Red Navigation Capsule Bar matching official style -->
      <div class="w-full bg-[#E31E24] text-white rounded-2xl shadow-sm px-1.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between overflow-x-auto no-scrollbar gap-1 sm:gap-2">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          @click="scrollToSection(sec.id)"
          class="flex-1 shrink-0 px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm md:text-[14.5px] tracking-tight transition-all duration-200 cursor-pointer focus:outline-none text-center"
          :class="activeSection === sec.id
            ? 'text-white font-extrabold scale-[1.02]'
            : 'text-white/85 hover:text-white hover:bg-white/10 font-semibold'"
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


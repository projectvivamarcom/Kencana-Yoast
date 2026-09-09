<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { LouvreNavSection } from '~/composables/useLouvreProduct'

const props = defineProps<{
  sections: LouvreNavSection[]
  activeSection: string
}>()

const emit = defineEmits<{
  (e: 'update:activeSection', id: string): void
}>()

const isSticky = ref(false)

const scrollToSection = (id: string) => {
  emit('update:activeSection', id)
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -90
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

const onScroll = () => {
  isSticky.value = window.pageYOffset > 500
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
  <div class="sticky top-[64px] sm:top-[72px] z-30 w-full py-3 sm:py-4 px-4 sm:px-6 pointer-events-none">
    <div class="max-w-[1246px] mx-auto pointer-events-auto">
      <nav
        class="w-full bg-[#E52020] rounded-[20px] sm:rounded-[30px] px-3 sm:px-8 py-3 sm:py-4 shadow-lg transition-all duration-300"
        :class="isSticky ? 'shadow-[0_8px_20px_rgba(0,0,0,0.35)] backdrop-blur-sm' : 'shadow-md'"
        aria-label="Navigasi Produk Louvre"
      >
        <ul class="grid grid-cols-5 gap-1 sm:gap-2 items-center text-center">
          <li v-for="sec in sections" :key="sec.id">
            <button
              type="button"
              @click="scrollToSection(sec.id)"
              class="w-full py-1 sm:py-1.5 px-1 sm:px-3 text-[10px] sm:text-xs md:text-sm lg:text-[15px] font-semibold text-white tracking-wide transition-all duration-150 rounded-lg hover:text-red-100 hover:bg-black/10 focus:outline-none truncate"
              :class="activeSection === sec.id ? 'font-black bg-black/15 shadow-inner' : 'opacity-90'"
            >
              {{ sec.label }}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

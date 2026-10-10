import { onMounted, onUnmounted } from 'vue'

export function useHeroScroll(targetIdOrSelector?: string) {
  let isScrolling = false

  const scrollToNextSection = () => {
    if (typeof window === 'undefined') return
    let nextEl: HTMLElement | null = null
    if (targetIdOrSelector) {
      nextEl = document.querySelector(targetIdOrSelector) as HTMLElement | null
    }
    if (!nextEl) {
      // Find element immediately following the hero section/header
      const heroEl = document.querySelector('section[data-hero], header[data-hero], section:first-of-type, header:first-of-type')
      nextEl = (heroEl?.nextElementSibling as HTMLElement) || document.getElementById('main-content')
    }

    if (nextEl) {
      const y = nextEl.getBoundingClientRect().top + window.pageYOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
    }
  }

  // Event listener wheel dan touch dihilangkan untuk menghentikan pembajakan scroll (scroll hijacking)
  // yang menyebabkan halaman loncat-loncat sendiri dan macet saat digulir.

  return {
    scrollToNextSection
  }
}

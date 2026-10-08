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

  const handleWheel = (e: WheelEvent) => {
    if (typeof window === 'undefined') return
    // Scroll down saat sedang di hero (paling atas layar)
    if (window.scrollY < 60 && e.deltaY > 15) {
      if (isScrolling) return
      e.preventDefault()
      isScrolling = true
      scrollToNextSection()
      setTimeout(() => {
        isScrolling = false
      }, 850)
    }
    // Scroll up saat sedang di bagian atas section berikutnya (kembali ke hero)
    else if (window.scrollY > 0 && window.scrollY < window.innerHeight * 0.75 && e.deltaY < -15) {
      if (isScrolling) return
      e.preventDefault()
      isScrolling = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => {
        isScrolling = false
      }, 850)
    }
  }

  let touchStartY = 0
  const handleTouchStart = (e: TouchEvent) => {
    touchStartY = e.touches[0].clientY
  }

  const handleTouchEnd = (e: TouchEvent) => {
    if (typeof window === 'undefined') return
    const touchEndY = e.changedTouches[0].clientY
    const diffY = touchStartY - touchEndY
    // Swipe up (scroll down) saat berada di hero
    if (window.scrollY < 40 && diffY > 50) {
      if (isScrolling) return
      isScrolling = true
      scrollToNextSection()
      setTimeout(() => {
        isScrolling = false
      }, 850)
    }
  }

  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
  })

  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  })

  return {
    scrollToNextSection
  }
}

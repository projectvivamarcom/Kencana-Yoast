import { ref, onMounted, onUnmounted } from 'vue'

export type RevealDirection = 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'fade'

export interface UseScrollRevealOptions {
  direction?: RevealDirection
  duration?: number     // ms, default 600
  delay?: number        // ms, base delay, default 0
  staggerDelay?: number // ms antar elemen dalam satu group, default 100
  threshold?: number    // 0-1, default 0.1
  once?: boolean        // hanya animasi sekali, default true
}

/**
 * useScrollReveal — Composable animasi scroll-triggered menggunakan IntersectionObserver native.
 *
 * SSR-safe: semua browser API hanya diakses di dalam onMounted.
 * Graceful degradation: jika JS gagal, konten tetap tampil normal.
 * Accessibility: menghormati prefers-reduced-motion.
 *
 * Returns:
 * - revealRef      : Ref untuk satu elemen
 * - revealGroupRef : Ref untuk container — semua children langsung akan di-stagger
 * - isRevealed     : Reactive boolean
 */
export function useScrollReveal(options: UseScrollRevealOptions = {}) {
  const {
    direction = 'fade-up',
    duration = 600,
    delay = 0,
    staggerDelay = 100,
    threshold = 0.1,
    once = true,
  } = options

  const revealRef = ref<HTMLElement | null>(null)
  const revealGroupRef = ref<HTMLElement | null>(null)
  const isRevealed = ref(false)

  let observer: IntersectionObserver | null = null

  /**
   * Reveal satu elemen dengan delay (ms)
   */
  const revealElement = (el: HTMLElement, delayMs: number) => {
    setTimeout(() => {
      el.classList.add('is-revealed')
      // Set custom duration per-element
      el.style.transitionDuration = `${duration}ms`
    }, delayMs)
  }

  onMounted(() => {
    // SSR guard
    if (typeof window === 'undefined') return

    // Accessibility: jika reduced motion aktif, langsung tampilkan semua tanpa animasi
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      isRevealed.value = true
      return
    }

    // Kumpulkan semua elemen yang perlu di-observe
    const targets: { el: HTMLElement; delay: number }[] = []

    // Kasus 1: Single element via revealRef
    if (revealRef.value) {
      const el = revealRef.value
      el.dataset.reveal = direction
      // JS aktif: tambahkan js-reveal-ready agar CSS initial state aktif
      el.classList.add('js-reveal-ready')
      targets.push({ el, delay })
    }

    // Kasus 2: Group container via revealGroupRef — stagger children
    if (revealGroupRef.value) {
      const children = Array.from(revealGroupRef.value.children) as HTMLElement[]
      children.forEach((child, idx) => {
        // Tambahkan data-reveal jika belum ada
        if (!child.dataset.reveal) {
          child.dataset.reveal = direction
        }
        child.classList.add('js-reveal-ready')
        targets.push({ el: child, delay: delay + idx * staggerDelay })
      })
    }

    if (targets.length === 0) return

    // Buat IntersectionObserver
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement
            const elDelay = parseInt(el.dataset.revealDelay || '0')
            revealElement(el, elDelay)
            isRevealed.value = true
            if (once) {
              observer?.unobserve(el)
            }
          } else if (!once) {
            // Reset jika once=false
            const el = entry.target as HTMLElement
            el.classList.remove('is-revealed')
            isRevealed.value = false
          }
        })
      },
      {
        threshold,
        rootMargin: '0px 0px -40px 0px',
      }
    )

    // Set delay per elemen dan mulai observasi
    targets.forEach(({ el, delay: elDelay }) => {
      el.dataset.revealDelay = String(elDelay)
      observer?.observe(el)
    })
  })

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
  })

  return {
    revealRef,
    revealGroupRef,
    isRevealed,
  }
}


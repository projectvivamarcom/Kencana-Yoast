import { defineNuxtPlugin } from '#app'

/**
 * KENCANA Global Scroll Reveal Plugin
 * Memberikan animasi scroll-triggered yang halus, terarah, dan konsisten di SELURUH halaman.
 * 
 * Fitur:
 * - Menggunakan IntersectionObserver native (performant, zero-dependency, non-blocking)
 * - Mendukung attribute `data-reveal="fade-up|fade-down|fade-left|fade-right|fade|zoom-in"`
 * - Mendukung container group `data-reveal-group="fade-up"` dengan `data-reveal-stagger="90"`
 * - Mendukung Vue directive `v-reveal` (opsional)
 * - Otomatis scan ulang saat navigasi halaman (`page:finish`) dan perubahan DOM (MutationObserver)
 * - Menghormati preferensi pengguna `prefers-reduced-motion: reduce`
 * - SSR-Safe & Graceful Degradation (jika JS nonaktif, konten tetap tampil 100%)
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (typeof window === 'undefined') return

  // Periksa preferensi reduced motion
  const prefersReducedMotion = () => {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  let observer: IntersectionObserver | null = null

  // Inisialisasi IntersectionObserver bersama
  const getObserver = () => {
    if (observer) return observer

    const isMobile = window.innerWidth <= 640
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement
            const delay = parseInt(el.dataset.revealDelay || '0', 10)

            if (delay > 0) {
              setTimeout(() => {
                el.classList.add('is-revealed')
              }, delay)
            } else {
              el.classList.add('is-revealed')
            }

            observer?.unobserve(el)
          }
        })
      },
      {
        threshold: 0.08,
        rootMargin: isMobile ? '0px 0px -20px 0px' : '0px 0px -40px 0px'
      }
    )

    return observer
  }

  // Fungsi utama pemindaian dan pendaftaran elemen
  const scanAndObserve = (root: ParentNode = document) => {
    if (prefersReducedMotion()) {
      // Jika reduced motion aktif, jangan sembunyikan apapun
      const allElements = root.querySelectorAll('[data-reveal], [data-reveal-group]')
      allElements.forEach((el) => {
        el.classList.add('is-revealed')
      })
      return
    }

    const obs = getObserver()
    if (!obs) return

    // 1. Proses Container Groups: [data-reveal-group]
    const groups = root.querySelectorAll('[data-reveal-group]:not(.js-group-ready)')
    groups.forEach((groupEl) => {
      if (groupEl.closest('footer')) return;
      groupEl.classList.add('js-group-ready')
      const dir = groupEl.getAttribute('data-reveal-group') || 'fade-up'
      const stagger = parseInt(groupEl.getAttribute('data-reveal-stagger') || '80', 10)
      const baseDelay = parseInt(groupEl.getAttribute('data-reveal-base-delay') || '0', 10)

      const children = Array.from(groupEl.children) as HTMLElement[]
      children.forEach((child, idx) => {
        if (!child.hasAttribute('data-reveal')) {
          child.setAttribute('data-reveal', dir)
        }
        if (!child.hasAttribute('data-reveal-delay')) {
          child.setAttribute('data-reveal-delay', String(baseDelay + idx * stagger))
        }
      })
    })

    // 2. Proses Individual Reveal Elements: [data-reveal]
    const elements = root.querySelectorAll('[data-reveal]:not(.js-reveal-ready)')
    elements.forEach((el) => {
      const htmlEl = el as HTMLElement
      if (htmlEl.closest('footer')) {
        htmlEl.classList.add('is-revealed')
        return
      }
      // Tandai JS sudah siap menyembunyikan sebelum diobservasi
      htmlEl.classList.add('js-reveal-ready')

      // Jika ada custom duration
      const duration = htmlEl.getAttribute('data-reveal-duration')
      if (duration) {
        htmlEl.style.transitionDuration = `${duration}ms`
      }

      obs.observe(htmlEl)
    })
  }

  // Directive v-reveal untuk kemudahan komponen Vue
  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding) {
      if (prefersReducedMotion() || el.closest('footer')) {
        el.classList.add('is-revealed')
        return
      }

      let direction = 'fade-up'
      let delay = 0
      let duration: number | null = null

      if (typeof binding.value === 'string') {
        direction = binding.value
      } else if (typeof binding.value === 'object' && binding.value !== null) {
        if (binding.value.direction) direction = binding.value.direction
        if (binding.value.delay) delay = binding.value.delay
        if (binding.value.duration) duration = binding.value.duration
      }

      el.setAttribute('data-reveal', direction)
      if (delay > 0) el.setAttribute('data-reveal-delay', String(delay))
      if (duration) el.setAttribute('data-reveal-duration', String(duration))

      const obs = getObserver()
      if (obs) {
        el.classList.add('js-reveal-ready')
        obs.observe(el)
      }
    }
  })

  // Hook saat navigasi halaman selesai di Nuxt 3
  nuxtApp.hook('page:finish', () => {
    // Delay tipis agar DOM halaman baru selesai dirender
    setTimeout(() => {
      scanAndObserve()
    }, 60)
  })

  // Inisialisasi awal saat client siap
  nuxtApp.hook('app:mounted', () => {
    setTimeout(() => {
      scanAndObserve()
    }, 80)

    // MutationObserver untuk mendeteksi elemen baru (misal modal, tab, filter dinamis)
    let mutationTimer: ReturnType<typeof setTimeout> | null = null
    const domObserver = new MutationObserver((mutations) => {
      let shouldScan = false
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length > 0) {
          shouldScan = true
          break
        }
      }
      if (shouldScan) {
        if (mutationTimer) clearTimeout(mutationTimer)
        mutationTimer = setTimeout(() => {
          scanAndObserve()
        }, 120)
      }
    })

    domObserver.observe(document.body, {
      childList: true,
      subtree: true
    })
  })

  return {
    provide: {
      refreshScrollReveal: scanAndObserve
    }
  }
})

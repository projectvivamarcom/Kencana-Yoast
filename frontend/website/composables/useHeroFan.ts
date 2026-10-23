import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export interface UseHeroFanOptions {
  /** Delay sebelum kipas mulai terbuka (ms), default 200 */
  delay?: number
  /** Lama animasi kipas terbuka (ms), default 1800 */
  duration?: number
  /** Sudut maksimum bukaan kipas ke kiri & kanan (derajat), default 92 */
  maxAngle?: number
  /** Jumlah titik pembentuk busur lengkungan, default 40 */
  steps?: number
}

/**
 * Composable untuk animasi fan-reveal (kipas terbuka) pada hero section.
 * - Titik putar berada di tengah bawah hero.
 * - Menggunakan clip-path polygon dinamis via requestAnimationFrame.
 * - Membaca dimensi elemen sekali di awal dan saat resize (bukan tiap frame).
 * - Menghormati prefers-reduced-motion.
 * - Mengaktifkan state `isPlaying` agar sinkron dengan animasi CSS (lights-on, teks, gelombang).
 */
export function useHeroFan(
  customTargetRef?: Ref<HTMLElement | null>,
  options: UseHeroFanOptions = {}
) {
  const fanRef = customTargetRef || ref<HTMLElement | null>(null)
  const isPlaying = ref(false)
  const isFinished = ref(false)

  const {
    delay = 200,
    duration = 1800,
    maxAngle = 92,
    steps = 40
  } = options

  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let rafId: number | null = null
  let resizeObserver: ResizeObserver | null = null

  // Cache dimensi agar tidak memicu layout reflow di setiap frame
  let cachedWidth = 0
  let cachedHeight = 0
  let cachedRadius = 0

  const updateDimensions = () => {
    const el = fanRef.value
    if (!el) return
    cachedWidth = el.offsetWidth
    cachedHeight = el.offsetHeight
    cachedRadius = Math.hypot(cachedWidth, cachedHeight) * 1.2
  }

  // Easing easeInOutCubic
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  // Menggambar clip-path polygon berbentuk kipas
  const drawFan = (deg: number) => {
    const el = fanRef.value
    if (!el || cachedWidth === 0 || cachedHeight === 0) return

    const cx = cachedWidth / 2
    const cy = cachedHeight
    // Titik putar di tengah bawah
    const pts: string[] = [`${cx.toFixed(1)}px ${cy.toFixed(1)}px`]

    // Hitung titik busur dari -deg ke +deg
    for (let i = 0; i <= steps; i++) {
      const angleDeg = -deg + (2 * deg * i) / steps
      const rad = (angleDeg * Math.PI) / 180
      const x = cx + cachedRadius * Math.sin(rad)
      const y = cy - cachedRadius * Math.cos(rad)
      pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`)
    }

    el.style.clipPath = `polygon(${pts.join(',')})`
  }

  const startAnimation = () => {
    const el = fanRef.value
    if (!el) return

    // 1. Cek prefers-reduced-motion
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.clipPath = 'none'
      isPlaying.value = false
      isFinished.value = true
      return
    }

    // 2. Baca dimensi sekali di awal
    updateDimensions()

    // 3. Pasang kondisi tertutup awal lewat JS (menjaga LCP dari CSS statis)
    drawFan(0)

    // 4. Aktifkan kelas animasi CSS bersamaan dengan kipas
    isPlaying.value = true

    // 5. Observer untuk memperbarui dimensi saat resize
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateDimensions()
      })
      resizeObserver.observe(el)
    } else if (typeof window !== 'undefined') {
      window.addEventListener('resize', updateDimensions)
    }

    // 6. Mulai animasi kipas setelah delay
    timeoutId = setTimeout(() => {
      const startTime = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)

        if (progress < 1) {
          const currentDeg = maxAngle * easeInOutCubic(progress)
          drawFan(currentDeg)
          rafId = requestAnimationFrame(tick)
        } else {
          // Setelah selesai, bebaskan clip-path dan will-change untuk ketajaman native layar
          el.style.clipPath = 'none'
          el.style.willChange = 'auto'
          isFinished.value = true
        }
      }

      rafId = requestAnimationFrame(tick)
    }, delay)
  }

  onMounted(() => {
    startAnimation()
  })

  onUnmounted(() => {
    if (timeoutId) clearTimeout(timeoutId)
    if (rafId) cancelAnimationFrame(rafId)
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    } else if (typeof window !== 'undefined') {
      window.removeEventListener('resize', updateDimensions)
    }
  })

  return {
    fanRef,
    heroFanRef: fanRef,
    isPlaying,
    isFinished,
    startAnimation
  }
}

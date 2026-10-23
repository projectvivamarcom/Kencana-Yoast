<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Award, 
  ZoomIn,
  Star,
  Quote,
  CheckCircle2,
  ShieldCheck,
  Sparkles
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

// ShowcaseSection: Proyek Roll On Site (Video YT), Penghargaan Produk (5 Piala), & Apa Kata #SobatKENCANA

// ─── Scroll Reveal ───────────────────────────────────────────────────────────
const trophyGroupRef = ref<HTMLElement | null>(null)
const testimonialImageRef = ref<HTMLElement | null>(null)
const testimonialTextRef = ref<HTMLElement | null>(null)
const rollOnSiteSectionRef = ref<HTMLElement | null>(null)
const rollOnSiteVideoRef = ref<HTMLVideoElement | null>(null)
const isVideoLoaded = ref(false)
let trophyObserver: IntersectionObserver | null = null
let testimonialObserver: IntersectionObserver | null = null
let videoObserver: IntersectionObserver | null = null

interface TrophyItem {
  id: number
  image: string
  title: string
  subtitle?: string
  year?: string
  organizer?: string
  desc?: string
}

// Data Penghargaan Produk dengan detail lengkap untuk Lightbox Modal
const trophies = computed<TrophyItem[]>(() => {
  const isEn = locale.value === 'en'
  return [
    {
      id: 1,
      image: '/assets/img/piala-1.png',
      title: 'Best Choice Brand',
      subtitle: 'Light Steel Construction Systems',
      year: '2023 - 2024',
      organizer: 'Property & Construction Indonesia',
      desc: isEn
        ? 'Prestigious award as the best brand choice for lightweight steel construction systems with proven SNI durability and precision.'
        : 'Penghargaan bergengsi sebagai merek pilihan terbaik untuk sistem konstruksi baja ringan dengan ketahanan dan kepresisian SNI teruji.'
    },
    {
      id: 2,
      image: '/assets/img/piala-2.png',
      title: isEn ? 'Green Economy Innovation Award' : 'Anugrah Ekonomi Hijau Inovasi',
      subtitle: isEn ? 'Eco-Friendly Lightweight Steel Products' : 'Produk Baja Ringan Ramah Lingkungan',
      year: '2024',
      organizer: isEn ? 'Ministry of Environment and Forestry RI' : 'Kementerian Lingkungan Hidup & Kehutanan RI',
      desc: isEn
        ? 'Appreciation for environmentally friendly material innovations and energy-efficient sustainable lightweight steel manufacturing processes.'
        : 'Apresiasi inovasi material ramah lingkungan dan proses produksi manufaktur baja ringan hemat energi serta berkelanjutan.'
    },
    {
      id: 3,
      image: '/assets/img/piala-3.png',
      title: isEn ? 'Caring Corporate Award' : 'Perusahaan Peduli',
      subtitle: isEn ? 'Sustainable Infrastructure Development' : 'Pembangunan Berkelanjutan',
      year: '2023',
      organizer: 'Indonesia Sustainable Development Forum',
      desc: isEn
        ? 'Recognition for tangible commitment and contribution to accelerating resilient national infrastructure development across various regions.'
        : 'Pengakuan atas komitmen dan kontribusi nyata dalam percepatan pembangunan infrastruktur nasional yang tangguh di berbagai daerah.'
    },
    {
      id: 4,
      image: '/assets/img/piala-4.png',
      title: 'Outstanding Contribution in',
      subtitle: 'Economic Growth & Industry',
      year: '2024',
      organizer: 'National Business Excellence Awards',
      desc: isEn
        ? 'Award for significant contribution to national economic growth and job creation in the construction industry sector.'
        : 'Penghargaan atas kontribusi signifikan terhadap pertumbuhan ekonomi nasional dan penyerapan tenaga kerja di sektor konstruksi.'
    },
    {
      id: 5,
      image: '/assets/img/piala-5.png',
      title: 'Best Choice',
      subtitle: 'Building Material Excellence',
      year: '2024',
      organizer: 'Indonesia Property Watch & Golden Property Awards',
      desc: isEn
        ? 'Top primary choice of leading architects, contractors, and property developers across the Indonesian archipelago.'
        : 'Pilihan utama para arsitek, kontraktor, dan pengembang properti terkemuka di seluruh pelosok Nusantara.'
    }
  ]
})

// Lightbox Modal state
const activeTrophy = ref<TrophyItem | null>(null)

const openTrophyModal = (trophy: TrophyItem) => {
  activeTrophy.value = trophy
}

const closeTrophyModal = () => {
  activeTrophy.value = null
}

const prevTrophy = () => {
  if (!activeTrophy.value) return
  const list = trophies.value
  const currentIndex = list.findIndex(t => t.id === activeTrophy.value?.id)
  const prevIndex = (currentIndex - 1 + list.length) % list.length
  activeTrophy.value = list[prevIndex]
}

const nextTrophy = () => {
  if (!activeTrophy.value) return
  const list = trophies.value
  const currentIndex = list.findIndex(t => t.id === activeTrophy.value?.id)
  const nextIndex = (currentIndex + 1) % list.length
  activeTrophy.value = list[nextIndex]
}

const handleKeydown = (e: KeyboardEvent) => {
  if (!activeTrophy.value) return
  if (e.key === 'Escape') closeTrophyModal()
  if (e.key === 'ArrowLeft') prevTrophy()
  if (e.key === 'ArrowRight') nextTrophy()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)

  // Lazy-load & Autoplay Background Video 500px before scroll
  if (rollOnSiteSectionRef.value) {
    videoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVideoLoaded.value = true
          nextTick(() => {
            if (rollOnSiteVideoRef.value) {
              rollOnSiteVideoRef.value.load()
              rollOnSiteVideoRef.value.play().catch(() => {})
            }
          })
          videoObserver?.disconnect()
        }
      })
    }, { rootMargin: '500px 0px 500px 0px' })
    videoObserver.observe(rollOnSiteSectionRef.value)
  }

  // ─── Scroll Reveal Setup ──────────────────────────────────────────────────
  if (typeof window === 'undefined') return
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  const observerOptions: IntersectionObserverInit = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }

  // Trophy cards stagger — 100ms per card
  if (trophyGroupRef.value) {
    const children = Array.from(trophyGroupRef.value.children) as HTMLElement[]
    trophyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement
          const delay = parseInt(el.dataset.revealDelay || '0')
          setTimeout(() => el.classList.add('is-revealed'), delay)
          trophyObserver?.unobserve(el)
        }
      })
    }, observerOptions)
    children.forEach((child, idx) => {
      child.dataset.reveal = 'fade-up'
      child.dataset.revealDelay = String(idx * 100)
      child.classList.add('js-reveal-ready')
      trophyObserver?.observe(child)
    })
  }

  // Testimonial image: fade-right (slide from left)
  if (testimonialImageRef.value) {
    const el = testimonialImageRef.value
    el.dataset.reveal = 'fade-right'
    el.dataset.revealDelay = '0'
    el.classList.add('js-reveal-ready')
    testimonialObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement
          const delay = parseInt(target.dataset.revealDelay || '0')
          setTimeout(() => target.classList.add('is-revealed'), delay)
          testimonialObserver?.unobserve(target)
        }
      })
    }, observerOptions)
    testimonialObserver.observe(el)
  }

  // Testimonial text: fade-left (slide from right), with slight delay
  if (testimonialTextRef.value) {
    const el = testimonialTextRef.value
    el.dataset.reveal = 'fade-left'
    el.dataset.revealDelay = '150'
    el.classList.add('js-reveal-ready')
    testimonialObserver?.observe(el)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  trophyObserver?.disconnect()
  testimonialObserver?.disconnect()
  videoObserver?.disconnect()
})

// Testimonial Data (#SobatKENCANA)
const testimonial = computed(() => {
  const isEn = locale.value === 'en'
  return {
    quote: isEn
      ? 'I am very satisfied with the quality of Kencana lightweight steel. The material is strong, precise, and durable, making the construction process easier and resulting in a sturdy structure. Kencana lightweight steel is truly the best choice for safe and reliable construction.'
      : 'Saya sangat puas dengan kualitas baja ringan Kencana. Bahannya kuat, presisi, dan tahan lama, sehingga proses pembangunan menjadi lebih mudah dan hasilnya kokoh. Baja ringan Kencana benar-benar pilihan terbaik untuk konstruksi yang aman dan terpercaya.',
    author: 'Arie Dwi Andhika',
    role: isEn ? 'Indonesian Actor / Public Figure' : 'Artis Indonesia',
    image: '/images/general/arie-side.png',
    quoteIcon: '/images/general/red-quote-transparent.png'
  }
})
</script>

<template>
  <div class="w-full space-y-0 overflow-hidden font-sans">

    <!-- 1. "Proyek Roll On Site" Section with Local Video Background -->
    <section
      id="roll-on-site"
      ref="rollOnSiteSectionRef"
      class="relative w-full min-h-[460px] sm:min-h-[520px] lg:h-screen lg:h-[100dvh] overflow-hidden bg-slate-950 text-white select-none flex items-end"
    >
      <!-- Background Local Video -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <video
          ref="rollOnSiteVideoRef"
          class="absolute inset-0 w-full h-full object-cover"
          autoplay
          muted
          loop
          playsinline
          webkit-playsinline
          disablepictureinpicture
          preload="auto"
          poster="/assets/img/home/fotovid.webp"
        >
          <source
            v-if="isVideoLoaded"
            src="/assets/img/vid/KOMPILASI ROS KENCANA.mp4"
            type="video/mp4"
          />
        </video>

        <!-- Contrast Overlay -->
        <div class="absolute inset-0 bg-black/40 sm:bg-black/30 lg:bg-black/25"></div>
      </div>

      <!-- Content -->
      <div class="relative z-10 w-full flex items-end px-4 sm:px-6 lg:px-8 pb-4 sm:pb-6 lg:pb-8 pt-10">
        <div class="w-full max-w-[1200px] mx-auto">
          <div
            class="border border-white/80 sm:border-2 sm:border-white rounded-2xl sm:rounded-[28px] p-4 sm:p-6 lg:p-7
            bg-black/40 sm:bg-black/30 backdrop-blur-sm
            flex flex-col lg:flex-row items-center justify-between
            gap-4 sm:gap-6 lg:gap-8 shadow-2xl"
          >
            <!-- Text Left -->
            <div class="space-y-2 sm:space-y-2.5 max-w-lg text-left w-full">
              <h2
                class="text-xl sm:text-2xl lg:text-[32px]
                font-normal text-white tracking-tight leading-tight"
              >
                {{ t('home.showcase_roll_on_site') }}
              </h2>

              <p
                class="text-xs sm:text-[13px] text-white/95
                leading-relaxed font-normal"
              >
                {{ locale === 'en' 
                  ? 'Roofing manufactured directly on project sites provides outstanding cost and time efficiency for customers during installation.'
                  : 'Atap yang digunakan untuk Roll On Site diproduksi secara langsung di lokasi proyek, sehingga memberikan efisiensi bagi customer, baik dari segi biaya maupun waktu dalam pemasangan atap.'
                }}
              </p>

              <div class="pt-1">
                <a
                  href="https://www.youtube.com/@kencanabajaringan"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-block px-5 py-2 sm:px-6 sm:py-2.5 rounded-full
                  bg-white hover:bg-slate-100 text-slate-900
                  font-bold text-xs shadow-lg transition-all
                  transform hover:scale-105"
                >
                  {{ t('common.read_more') }}
                </a>
              </div>
            </div>

            <!-- Machine & Crew Image (Desktop only to keep mobile background video visible and unobstructed) -->
            <div
              class="hidden lg:block lg:max-w-[640px] lg:w-[45%] lg:h-[170px]
              rounded-xl overflow-hidden shadow-xl
              shrink-0 border border-white/30"
            >
              <img
                src="/assets/img/home/fotovid.webp"
                alt="Proyek Roll On Site Kencana"
                class="w-full h-full object-cover object-top rounded-xl"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. "Penghargaan produk KENCANA" (5 Trophies Grid Display) -->
    <section class="py-6 sm:py-8 lg:py-8 bg-white border-b border-slate-100">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Title: "Penghargaan produk" + Logo KENCANA (gambar) -->
        <div class="mb-3 sm:mb-4 lg:mb-4">
          <h3 class="text-xl font-normal leading-tight text-red-600 sm:text-2xl">
            {{ t('home.showcase_awards') }}
          </h3>
          <div class="mt-1 sm:mt-1.5 w-[180px] sm:w-[210px] lg:w-[230px] -ml-[5px] sm:-ml-[6px]">
            <img
              src="/assets/img/logokmb.png"
              alt="KENCANA"
              class="block h-auto w-full object-contain object-left"
            />
          </div>
        </div>

        <!-- 5 Trophies Grid (Static caption text + hover animation on trophy, no modal) -->
        <div ref="trophyGroupRef" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 items-start">
          <div
            v-for="trophy in trophies"
            :key="trophy.id"
            class="relative flex flex-col items-center text-center group"
          >
            <!-- Trophy Image Container with Hover Float - aligned to bottom so bases match -->
            <div class="relative w-full h-36 sm:h-40 lg:h-44 flex items-end justify-center p-1 sm:p-2 transition-all duration-300 group-hover:-translate-y-2">
              <img
                :src="trophy.image"
                :alt="trophy.title"
                class="max-h-full max-w-full object-contain drop-shadow-md transition-all duration-300 group-hover:scale-110 group-hover:drop-shadow-2xl"
                loading="lazy"
              />
            </div>

            <!-- Static Caption Text -->
            <div class="mt-2 px-1 flex flex-col items-center text-center w-full">
              <p class="m-0 text-xs sm:text-[13px] lg:text-sm font-normal text-gray-700 leading-snug transition-colors duration-300 group-hover:text-red-600 text-center w-full">
                {{ trophy.title }}
              </p>
              <p v-if="trophy.subtitle" class="mt-0.5 m-0 text-xs sm:text-[13px] lg:text-sm font-normal text-gray-700 leading-snug transition-colors duration-300 group-hover:text-red-600 text-center w-full">
                {{ trophy.subtitle }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. "Apa Kata #SobatKENCANA" (Exact Match to Official Website) -->
    <section class="relative pt-6 sm:pt-8 lg:pt-12 pb-0 bg-white overflow-hidden select-none">
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 items-end gap-0 lg:gap-4 min-h-0 lg:min-h-[580px]">
          
          <!-- Left: Arie Dwi Andhika Image (Flush to Bottom) -->
          <div ref="testimonialImageRef" class="lg:col-span-5 flex justify-center lg:justify-start items-end order-2 lg:order-1 self-end">
            <img 
              :src="testimonial.image" 
              :alt="testimonial.author" 
              class="max-h-[220px] sm:max-h-[340px] lg:max-h-[580px] xl:max-h-[640px] w-auto object-contain object-bottom select-none pointer-events-none"
              loading="lazy"
            />
          </div>

          <!-- Right: Testimonial Text Content (Clean & Exact Match) -->
          <div ref="testimonialTextRef" class="lg:col-span-7 flex flex-col items-center justify-center text-center px-2 sm:px-8 lg:px-12 order-1 lg:order-2 pt-2 pb-4 sm:py-6 lg:py-16 self-center">
            <!-- Gray Heading Above Quote -->
            <h2 class="text-2xl sm:text-3xl lg:text-[44px] font-bold text-slate-400 tracking-tight leading-snug">
              <span class="block">{{ locale === 'en' ? 'What' : 'Apa Kata' }}</span>
              <span class="block mt-0.5 sm:mt-1.5 lg:mt-2 font-extrabold text-slate-500">#SobatKENCANA {{ locale === 'en' ? 'Say' : '' }}</span>
            </h2>

            <!-- Red Quote Mark Icon -->
            <div class="my-3 sm:my-5 lg:my-9 flex justify-center">
              <img 
                :src="testimonial.quoteIcon" 
                alt="Quote" 
                class="w-10 sm:w-16 lg:w-[88px] h-auto object-contain select-none"
                loading="lazy"
              />
            </div>

            <!-- Testimonial Quote Text -->
            <p class="text-center !text-center text-[13px] sm:text-base lg:text-[15px] text-slate-600 font-normal leading-relaxed max-w-xs sm:max-w-md lg:max-w-xl mx-auto">
              {{ testimonial.quote }}
            </p>

            <!-- Author Info -->
            <div class="mt-3 sm:mt-6 lg:mt-8 space-y-0.5 text-center">
              <h3 class="text-sm sm:text-base font-bold text-slate-800 text-center">
                {{ testimonial.author }}
              </h3>
              <p class="text-xs sm:text-[13px] text-slate-500 font-normal text-center !text-center">
                {{ testimonial.role }}
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- 4. Trophy Lightbox Modal (Full clarity popup like in Proyek) -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="activeTrophy"
          class="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 select-none"
          @click.self="closeTrophyModal"
        >
          <!-- Close Button -->
          <button
            type="button"
            @click="closeTrophyModal"
            class="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-20 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
            aria-label="Tutup Detail Penghargaan"
          >
            <X class="w-6 h-6" />
          </button>

          <!-- Prev Button -->
          <button
            type="button"
            @click.stop="prevTrophy"
            class="absolute left-3 sm:left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
            aria-label="Piala Sebelumnya"
          >
            <ChevronLeft class="w-6 h-6" />
          </button>

          <!-- Next Button -->
          <button
            type="button"
            @click.stop="nextTrophy"
            class="absolute right-3 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
            aria-label="Piala Selanjutnya"
          >
            <ChevronRight class="w-6 h-6" />
          </button>

          <!-- Modal Card Content -->
          <div class="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center text-center p-4 sm:p-6 overflow-y-auto">
            <!-- Trophy Image High-Clarity View -->
            <div class="relative w-full max-w-xs sm:max-w-sm h-64 sm:h-80 md:h-96 flex items-center justify-center p-2">
              <img
                :src="activeTrophy.image"
                :alt="activeTrophy.title"
                class="max-w-full max-h-full object-contain drop-shadow-[0_20px_45px_rgba(255,255,255,0.18)] filter transition-all duration-300"
              />
            </div>

            <!-- Details Section -->
            <div class="mt-6 flex flex-col items-center max-w-lg">
              <!-- Organizer & Year Badge -->
              <div class="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-semibold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
                <Award class="w-3.5 h-3.5 text-amber-300" />
                <span>{{ activeTrophy.year }}</span>
                <span v-if="activeTrophy.organizer">• {{ activeTrophy.organizer }}</span>
              </div>

              <!-- Title -->
              <h3 class="text-white text-xl sm:text-2xl lg:text-3xl font-extrabold mt-3 tracking-tight">
                {{ activeTrophy.title }}
              </h3>

              <!-- Subtitle -->
              <p v-if="activeTrophy.subtitle" class="text-red-400 text-sm sm:text-base font-semibold mt-1 text-center">
                {{ activeTrophy.subtitle }}
              </p>

              <!-- Description -->
              <p v-if="activeTrophy.desc" class="text-slate-300 text-xs sm:text-sm mt-3 leading-relaxed font-normal text-center">
                {{ activeTrophy.desc }}
              </p>

              <!-- Dot Navigation -->
              <div class="flex items-center gap-2 mt-6">
                <button
                  v-for="trophy in trophies"
                  :key="trophy.id"
                  @click.stop="openTrophyModal(trophy)"
                  class="h-2 rounded-full transition-all duration-300 cursor-pointer"
                  :class="activeTrophy.id === trophy.id ? 'bg-red-500 w-6' : 'bg-white/30 hover:bg-white/60 w-2'"
                  :aria-label="'Pindah ke ' + trophy.title"
                />
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
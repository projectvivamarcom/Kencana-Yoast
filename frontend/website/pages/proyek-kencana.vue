<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import { useHeroFan } from '~/composables/useHeroFan'

const { locale, t } = useI18n()
useHeroScroll('#proyek-content')

definePageMeta({
  alias: ['/proyek', '/project']
})

useHead({
  title: computed(() => `${t('projects.title', {}, 'Proyek KENCANA')} - Kencana Ahlinya Baja Ringan`),
  meta: [
    {
      name: 'description',
      content: computed(() => t('projects.subtitle', {}, 'Portofolio proyek nasional yang mempercayakan baja ringan KENCANA untuk struktur atap dan konstruksi bangunan di seluruh Indonesia.'))
    },
    { property: 'og:image', content: '/assets/img/heroproyek.jpg' }
  ],
  link: [
    { rel: 'preload', as: 'image', href: '/assets/img/heroproyek.webp' }
  ]
})

interface Project {
  id: number
  name: string
  nameEn: string
  category: 'Institusi' | 'Proyek Komersial' | 'Industri' | 'Residensial'
  image: string
}

// 12 Proyek resmi dari situs live Kencana
const projects: Project[] = [
  {
    id: 1,
    name: 'Perumahan Grand City Balikpapan',
    nameEn: 'Grand City Balikpapan Housing',
    category: 'Residensial',
    image: '/images/proyek/DJI_0680.JPG.webp'
  },
  {
    id: 2,
    name: 'Sekolah Citra Berkat Citraland',
    nameEn: 'Citra Berkat School Citraland',
    category: 'Institusi',
    image: '/images/proyek/Sekolah-Citra-Berkat-Citraland.png'
  },
  {
    id: 3,
    name: 'Stadion Segiri Samarinda',
    nameEn: 'Segiri Stadium Samarinda',
    category: 'Proyek Komersial',
    image: '/images/proyek/Stadion-Segiri-Samarinda-1.png'
  },
  {
    id: 4,
    name: 'Ballroom Hotel Grand Whiz Trawas',
    nameEn: 'Grand Whiz Hotel Ballroom Trawas',
    category: 'Proyek Komersial',
    image: '/images/proyek/Ballroom-Hotel-Grand-Whiz-Trawas-1.png'
  },
  {
    id: 5,
    name: 'Pos Paspampres Hambalang',
    nameEn: 'Paspampres Post Hambalang',
    category: 'Proyek Komersial',
    image: '/images/proyek/Pos-Paspampres-Hambalang-1.png'
  },
  {
    id: 6,
    name: 'Pergudangan Purwokerto',
    nameEn: 'Purwokerto Warehousing',
    category: 'Industri',
    image: '/images/proyek/Pergudangan-Purwokerto-1.png'
  },
  {
    id: 7,
    name: 'Hangar Bandara Doho Kediri',
    nameEn: 'Doho Airport Hangar Kediri',
    category: 'Industri',
    image: '/images/proyek/Hangar-Bandara-Doho-Kediri-1-1.png'
  },
  {
    id: 8,
    name: 'Pabrik Garuda Food Bandung',
    nameEn: 'Garuda Food Factory Bandung',
    category: 'Industri',
    image: '/images/proyek/Pabrik-Garuda-Food-Bandung-1.png'
  },
  {
    id: 9,
    name: 'GM Traktor Balikpapan',
    nameEn: 'GM Tractor Balikpapan',
    category: 'Industri',
    image: '/images/proyek/GM-Traktor-Balikpapan-1.png'
  },
  {
    id: 10,
    name: 'Pergudangan Manyar Win Gresik',
    nameEn: 'Manyar Win Warehousing Gresik',
    category: 'Industri',
    image: '/images/proyek/Pergudangan-Manyar-Win-Gresik-1.png'
  },
  {
    id: 11,
    name: 'Pabrik Bakpia Kukus Semarang',
    nameEn: 'Bakpia Kukus Factory Semarang',
    category: 'Industri',
    image: '/images/proyek/Pabrik-Bakpia-Kukus-Semarang-1.png'
  },
  {
    id: 12,
    name: 'Kandang Ayam Sukabumi',
    nameEn: 'Sukabumi Poultry Farm',
    category: 'Industri',
    image: '/images/proyek/Kandang-Ayam-Sukabumi-1.png'
  }
]

const categoryFilters = computed(() => [
  { key: 'all', label: t('projects.all', {}, 'Semua'), category: 'Semua' },
  { key: 'commercial', label: t('projects.commercial', {}, 'Proyek Komersial'), category: 'Proyek Komersial' },
  { key: 'industrial', label: t('projects.industrial', {}, 'Industri'), category: 'Industri' },
  { key: 'institutional', label: t('projects.institutional', {}, 'Institusi'), category: 'Institusi' },
  { key: 'residential', label: t('projects.residential', {}, 'Residensial'), category: 'Residensial' },
])
const activeCategory = ref('all')

// Pagination / Load more state (default 6 items, like in Elementor)
const visibleCount = ref(6)

const filteredProjects = computed(() => {
  if (activeCategory.value === 'all') {
    return projects
  }
  const match = categoryFilters.value.find(c => c.key === activeCategory.value)
  if (!match) return projects
  return projects.filter(p => p.category === match.category)
})

const displayedProjects = computed(() => {
  return filteredProjects.value.slice(0, visibleCount.value)
})

const hasMore = computed(() => {
  return visibleCount.value < filteredProjects.value.length
})

const setCategory = (catKey: string) => {
  activeCategory.value = catKey
  visibleCount.value = 6
}

const loadMore = () => {
  visibleCount.value += 6
}

const getCategoryLabel = (catVal: string) => {
  const match = categoryFilters.value.find(c => c.category === catVal)
  return match ? match.label : catVal
}

// Lightbox Modal state
const activeLightbox = ref<Project | null>(null)

const openLightbox = (project: Project) => {
  activeLightbox.value = project
}

const closeLightbox = () => {
  activeLightbox.value = null
}

const nextProject = () => {
  if (!activeLightbox.value) return
  const currentIdx = filteredProjects.value.findIndex(p => p.id === activeLightbox.value?.id)
  if (currentIdx < filteredProjects.value.length - 1) {
    activeLightbox.value = filteredProjects.value[currentIdx + 1]
  } else {
    activeLightbox.value = filteredProjects.value[0]
  }
}

const prevProject = () => {
  if (!activeLightbox.value) return
  const currentIdx = filteredProjects.value.findIndex(p => p.id === activeLightbox.value?.id)
  if (currentIdx > 0) {
    activeLightbox.value = filteredProjects.value[currentIdx - 1]
  } else {
    activeLightbox.value = filteredProjects.value[filteredProjects.value.length - 1]
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (!activeLightbox.value) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowRight') nextProject()
  if (e.key === 'ArrowLeft') prevProject()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
const { heroFanRef: heroFan, isPlaying } = useHeroFan()
</script>
<style scoped>
/* ===== GELOMBANG BAWAH ===== */
.fan-blade {
  transform-box: fill-box;
  -webkit-transform-origin: 50% 100%;
  transform-origin: 50% 100%;
  will-change: transform;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}
.is-playing .fan-blade {
  -webkit-animation: fan-wave 4.5s ease-in-out infinite;
  animation: fan-wave 4.5s ease-in-out infinite;
}
.is-playing .fan-blade-2 { animation-delay: 0.3s; }

@-webkit-keyframes fan-wave {
  0%, 100% { -webkit-transform: scaleY(1) skewX(0deg); transform: scaleY(1) skewX(0deg); }
  50%      { -webkit-transform: scaleY(1.08) skewX(-1.2deg); transform: scaleY(1.08) skewX(-1.2deg); }
}
@keyframes fan-wave {
  0%, 100% { -webkit-transform: scaleY(1) skewX(0deg); transform: scaleY(1) skewX(0deg); }
  50%      { -webkit-transform: scaleY(1.08) skewX(-1.2deg); transform: scaleY(1.08) skewX(-1.2deg); }
}

/* ===== KIPAS TERBUKA: kondisi awal diatur dinamis via useHeroFan (menjaga LCP dari CSS statis) ===== */
.hero-fan {
  will-change: clip-path;
}

/* ===== FOTO HERO: KETAJAMAN TINGGI & EFEK GELAP KE TERANG DRAMATIS ===== */
.hero-img {
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;
  backface-visibility: hidden;
  transform: translateZ(0);
}

.is-playing .hero-img {
  animation: hero-photo-brighten 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  will-change: filter;
}

@keyframes hero-photo-brighten {
  0% {
    filter: brightness(0.22) contrast(1.15);
  }
  30% {
    filter: brightness(0.48) contrast(1.1);
  }
  65% {
    filter: brightness(0.85) contrast(1.04);
  }
  100% {
    filter: brightness(1) contrast(1);
  }
}

/* ===== FADE-IN FROM DARK / LIGHTS-ON EFFECT (FOTO GELAP KE TERANG, TIDAK STAY) ===== */
.hero-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    ellipse 130% 95% at 50% 100%,
    rgba(15, 12, 10, 0.6) 0%,
    rgba(10, 10, 15, 0.85) 45%,
    rgba(0, 0, 0, 0.96) 100%
  );
}

.is-playing .hero-glow {
  opacity: 1;
  animation: lights-on 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  will-change: opacity;
}

@keyframes lights-on {
  0% {
    opacity: 1;
  }
  30% {
    opacity: 0.92;
  }
  65% {
    opacity: 0.45;
  }
  100% {
    opacity: 0;
  }
}

/* ===== TEKS MUNCUL SETELAH KIPAS HAMPIR TERBUKA ===== */
.hero-text {
  opacity: 1;
  transform: translateY(0);
}

.is-playing .hero-text {
  opacity: 0;
  transform: translateY(24px);
  animation: hero-text-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.1s forwards;
  will-change: opacity, transform;
}
.is-playing .hero-text-2 { animation-delay: 1.3s; }

@keyframes hero-text-in {
  to { opacity: 1; transform: translateY(0); }
}

/* ===== GELOMBANG PUTIH NAIK SETELAH KIPAS TERBUKA ===== */
.hero-wave {
  opacity: 1;
  transform: translateY(0);
}

.is-playing .hero-wave {
  animation: wave-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.5s both;
  will-change: transform, opacity;
}

@keyframes wave-in {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

</style>


<template>
  <div class="font-sans bg-white min-h-screen text-slate-800 antialiased selection:bg-red-600 selection:text-white">

<!-- ========== HERO SECTION ========== -->
<section
  class="relative w-full h-[480px] xs:h-[520px] sm:h-[580px] md:h-screen md:min-h-[580px] bg-white overflow-hidden group/hero"
  :class="{ 'is-playing': isPlaying }"
>

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-white">
    <img
      src="/assets/img/heroproyek.webp"
      alt="Proyek PT Kencana Maju Bersama"
      class="hero-img absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/15" aria-hidden="true"></div>

<!-- Efek cahaya: gelap ke terang -->
<div class="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col items-center justify-center text-center">
      <div class="max-w-xl mx-auto px-4 pt-20 sm:pt-24 pb-4 sm:pb-12">
        <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-5xl font-normal text-white tracking-normal leading-[1.2] drop-shadow-sm text-center">
          {{ t('projects.title', {}, 'Proyek KENCANA') }}
        </h1>

        <p class="hero-text hero-text-2 mt-2 sm:mt-3 text-[11px] xs:text-xs sm:text-sm md:text-base text-white/90 leading-relaxed text-center drop-shadow-md line-clamp-2 sm:line-clamp-none">
          {{ t('projects.subtitle', {}, 'Portofolio dan mahakarya konstruksi baja ringan KENCANA di seluruh Nusantara') }}
        </p>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1"
      d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z"
      fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2"
      d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z"
      fill="#e9e9e9" fill-opacity="0.9" />
    <path
      d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z"
      fill="#ffffff" />
  </svg>
</section>

    <!-- ========== BREADCRUMB & MAIN GALLERY SECTION ========== -->
    <section id="proyek-content" class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-20">

      <!-- Breadcrumb -->
      <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 mb-6 sm:mb-8">
        <NuxtLink to="/" class="hover:text-[#C90000] transition-colors font-medium">
          {{ t('nav.home', {}, 'Home Page') }}
        </NuxtLink>
        <span class="text-slate-400">/</span>
        <span class="text-slate-900 font-bold">{{ t('projects.title', {}, 'Proyek KENCANA') }}</span>
      </nav>

      <!-- Category Filter Pills (Matches Elementor .premium-img-gallery-filter) -->
      <div data-reveal="fade-up" class="flex items-center gap-2 overflow-x-auto pb-2 mb-8 sm:mb-10 no-scrollbar">
        <button
          v-for="cat in categoryFilters"
          :key="cat.key"
          type="button"
          @click="setCategory(cat.key)"
          class="shrink-0 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap"
          :class="activeCategory === cat.key
            ? 'bg-[#D90000] text-white shadow-sm'
            : 'bg-transparent text-[#7D7D7D] hover:bg-[#BFBFBF] hover:text-white'"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Project Cards Grid (2 Columns on Mobile/Tablet, 3 Columns on Desktop) -->
      <div
        v-if="displayedProjects.length > 0"
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-7"
      >
        <div
          v-for="item in displayedProjects"
          :key="item.id"
          class="group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col isolate"
          @click="openLightbox(item)"
        >
          <!-- Image with Hover Overlay -->
          <div class="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 select-none" @contextmenu.prevent>
            <img
              :src="item.image"
              :alt="item.name"
              loading="lazy"
              draggable="false"
              @contextmenu.prevent
              class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 pointer-events-none select-none"
            />

            <!-- Hover White Mask & Zoom Icon -->
            <div class="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#D90000] text-white flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <Search class="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          </div>

          <!-- Bottom Red Caption Bar (Matches Elementor .premium-gallery-caption) -->
          <div class="bg-[#D90000] text-center py-2.5 sm:py-3 px-2 sm:px-4 shadow-[0_0_10px_0_rgba(0,0,0,0.5)] flex items-center justify-center min-h-[44px] sm:min-h-[48px]">
            <span class="text-white text-xs sm:text-sm font-semibold tracking-normal block truncate" :title="locale === 'en' ? item.nameEn : item.name">
              {{ locale === 'en' ? item.nameEn : item.name }}
            </span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-20 text-slate-400 text-sm">
        {{ t('common.empty', {}, 'Tidak ada proyek dalam kategori ini.') }}
      </div>

      <!-- Load More Button -->
      <div v-if="hasMore" data-reveal="fade-up" class="flex justify-center mt-12 sm:mt-14">
        <button
          type="button"
          @click="loadMore"
          class="btn-figma btn-figma-red min-h-[50px] px-10 text-sm"
        >
          {{ t('common.load_more', {}, 'Selanjutnya') }}
        </button>
      </div>
    </section>

    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section data-reveal="fade-up" class="w-full overflow-hidden leading-none block m-0 p-0">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block m-0 p-0"
        loading="lazy"
      />
    </section>

    <!-- ========== LIGHTBOX MODAL ========== -->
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
          v-if="activeLightbox"
          class="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 select-none"
          @click.self="closeLightbox"
          @contextmenu.prevent
        >
          <!-- Close Button -->
          <button
            type="button"
            @click="closeLightbox"
            class="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-20"
            :aria-label="t('common.close', {}, 'Tutup')"
          >
            <X class="w-6 h-6" />
          </button>

          <!-- Prev Button -->
          <button
            type="button"
            @click.stop="prevProject"
            class="absolute left-3 sm:left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20"
            :aria-label="t('catalog.prev_page', {}, 'Sebelumnya')"
          >
            <ChevronLeft class="w-6 h-6" />
          </button>

          <!-- Next Button -->
          <button
            type="button"
            @click.stop="nextProject"
            class="absolute right-3 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20"
            :aria-label="t('catalog.next_page', {}, 'Selanjutnya')"
          >
            <ChevronRight class="w-6 h-6" />
          </button>

          <!-- Image Container -->
          <div class="relative max-w-4xl max-h-[85vh] flex flex-col items-center select-none" @contextmenu.prevent>
            <img
              :src="activeLightbox.image"
              :alt="activeLightbox.name"
              draggable="false"
              @contextmenu.prevent
              class="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl select-none"
            />
            <div class="mt-4 text-center">
              <span class="inline-block bg-[#D90000] text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow">
                {{ getCategoryLabel(activeLightbox.category) }}
              </span>
              <h3 class="text-white text-lg sm:text-xl font-bold mt-2">
                {{ locale === 'en' ? activeLightbox.nameEn : activeLightbox.name }}
              </h3>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
img {
  -webkit-user-drag: none;
  -khtml-user-drag: none;
  -moz-user-drag: none;
  -o-user-drag: none;
  user-drag: none;
}
</style>

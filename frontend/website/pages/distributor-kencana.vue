<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { 
  MapPin, 
  Phone, 
  Building2, 
  ExternalLink, 
  Search, 
  X, 
  Navigation,
  Globe2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Clock
} from 'lucide-vue-next'
import type { Branch } from '~/types'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import { useHeroFan } from '~/composables/useHeroFan'

const { t, locale } = useI18n()
useHeroScroll('#branches-content')

const {
  branches,
  regions,
  selectedRegion,
  searchQuery,
  selectedBranchId,
  filteredBranches,
  regionCounts,
  fetchLiveBranches
} = useBranches()

const route = useRoute()

watch(() => route.query, (q) => {
  if (q?.q) searchQuery.value = String(q.q)
  if (q?.id) selectedBranchId.value = Number(q.id)
}, { immediate: true })

onMounted(() => {
  fetchLiveBranches()
})

definePageMeta({
  alias: ['/branches', '/cabang']
})

const branchMapRef = ref<any>(null)
const mapSectionRef = ref<HTMLElement | null>(null)

// ========== REGION & TYPE TRANSLATIONS ==========
const getRegionLabel = (region: string) => {
  if (locale.value !== 'en') return region
  switch (region) {
    case 'Semua': return 'All'
    case 'Sumatera': return 'Sumatra'
    case 'Nusa Tenggara Barat': return 'West Nusa Tenggara'
    default: return region
  }
}

const getBranchTypeLabel = (type: string) => {
  if (type === 'Depo') return locale.value === 'en' ? 'Branch Office' : 'Cabang'
  if (locale.value !== 'en') return type
  switch (type) {
    case 'Kantor Pusat': return 'Head Office'
    case 'Cabang': return 'Branch Office'
    case 'Cabang KMB': return 'KMB Branch'
    case 'Pabrik': return 'Factory'
    default: return type
  }
}

const parsePhones = (phoneStr?: string, branchName = ''): { raw: string; href: string; isMobile: boolean; target?: string; rel?: string; title: string }[] => {
  if (!phoneStr) return []
  return phoneStr
    .split(/[,\/]/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => {
      const cleanDigits = p.replace(/[^0-9]/g, '')
      const isMobile = cleanDigits.startsWith('08') || cleanDigits.startsWith('628') || cleanDigits.startsWith('8')

      if (isMobile) {
        let waNumber = cleanDigits
        if (waNumber.startsWith('08')) {
          waNumber = '62' + waNumber.slice(1)
        } else if (waNumber.startsWith('8')) {
          waNumber = '62' + waNumber
        }
        const text = encodeURIComponent(`Halo Kencana, saya ingin menanyakan produk baja ringan di cabang ${branchName || 'Kencana'}`)
        return {
          raw: p,
          href: `https://wa.me/${waNumber}?text=${text}`,
          isMobile: true,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: `Chat WhatsApp: ${p}`
        }
      }

      return {
        raw: p,
        href: `tel:${p.replace(/[^0-9+]/g, '')}`,
        isMobile: false,
        title: `Telepon: ${p}`
      }
    })
    .filter(p => p.href.length >= 8)
}

// ========== PAGINATION (6 ITEMS PER PAGE & MAX 5 PAGE BUTTONS) ==========
const currentPage = ref(1)
const perPage = ref(6)

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredBranches.value.length / perPage.value))
})

const paginatedBranches = computed(() => {
  const start = (currentPage.value - 1) * perPage.value
  return filteredBranches.value.slice(start, start + perPage.value)
})

const startItem = computed(() => {
  if (filteredBranches.value.length === 0) return 0
  return (currentPage.value - 1) * perPage.value + 1
})

const endItem = computed(() => {
  return Math.min(currentPage.value * perPage.value, filteredBranches.value.length)
})

// Max 5 page numbers in pagination controls
const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const maxButtons = 5

  if (total <= maxButtons) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  let start = Math.max(1, current - 2)
  let end = Math.min(total, start + maxButtons - 1)

  if (end - start < maxButtons - 1) {
    start = Math.max(1, end - maxButtons + 1)
  }

  const pages: number[] = []
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Reset to page 1 on filter or search query change
watch([selectedRegion, searchQuery], () => {
  currentPage.value = 1
})

// When user types a city in search, fly the map to the matching location
watch(searchQuery, (q) => {
  if (!q.trim()) return
  nextTick(() => {
    const matches = filteredBranches.value
    if (!matches.length || !branchMapRef.value) return

    if (matches.length === 1) {
      // Single match: fly to it and open popup
      branchMapRef.value.flyToBranch(matches[0])
    } else {
      // Multiple matches: fly to first result silently (zoom 12)
      branchMapRef.value.flyToCity(matches[0].lat, matches[0].lng, 12)
    }
  })
})

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  const listEl = document.getElementById('branch-cards-section')
  if (listEl) {
    listEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

useHead({
  title: computed(() => t('branches.title')),
  meta: [
    { 
      name: 'description', 
      content: computed(() => locale.value === 'en'
        ? 'Discover official factories and branch offices of PT Kencana Maju Bersama (KMB) across Indonesia. Contact and visit the nearest Kencana branch.'
        : 'Temukan kantor cabang dan pabrik resmi PT Kencana Maju Bersama (KMB) di seluruh Indonesia. Hubungi dan kunjungi cabang Kencana terdekat.'
      )
    },
    { property: 'og:title', content: computed(() => t('branches.title')) },
    { property: 'og:description', content: computed(() => t('branches.subtitle')) }
  ]
})

const handleSelectBranchFromCard = (branch: Branch) => {
  selectedBranchId.value = branch.id
  // Scroll map section to center of viewport (so popup has room above marker)
  if (mapSectionRef.value) {
    mapSectionRef.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  // Wait for scroll to finish (~600ms), then fly to branch and open popup
  setTimeout(() => {
    if (branchMapRef.value) {
      branchMapRef.value.flyToBranch(branch)
    }
  }, 650)
}


const handleSelectBranchFromMap = (branch: Branch) => {
  selectedBranchId.value = branch.id
  // Auto-switch to the page containing this branch if needed (without scrolling away from map)
  const index = filteredBranches.value.findIndex(b => b.id === branch.id)
  if (index !== -1) {
    currentPage.value = Math.floor(index / perPage.value) + 1
  }
}

const resetAllFilters = () => {
  selectedRegion.value = 'Semua'
  searchQuery.value = ''
  selectedBranchId.value = null
  currentPage.value = 1
  if (branchMapRef.value) {
    branchMapRef.value.resetView()
  }
}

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
  <div class="space-y-10 sm:space-y-14 pb-24 bg-white">
  <!-- ========== HERO SECTION ========== -->
<section
  class="relative w-full h-[480px] xs:h-[520px] sm:h-[580px] md:h-screen md:min-h-[580px] bg-white overflow-hidden group/hero"
  :class="{ 'is-playing': isPlaying }"
>

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-white flex flex-col justify-center">
    <!-- Hero Background Image -->
    <img
      src="/assets/img/herocompany.webp"
      alt="Jaringan Distribusi dan Cabang Kencana Indonesia"
      class="hero-img absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none transition-transform duration-700 ease-out"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/15" aria-hidden="true"></div>

<!-- Efek cahaya: gelap ke terang -->
<div class="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay (Rata Kiri) -->
    <div class="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 pt-20 sm:pt-24 pb-6 sm:pb-16 text-left">
      <div class="max-w-2xl text-white space-y-2 sm:space-y-4">
        <div class="hero-text inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-red-600/90 text-white text-[10px] sm:text-xs font-extrabold tracking-widest backdrop-blur-xs shadow-sm">
          <Globe2 class="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>{{ t('branches.badge') }}</span>
        </div>
        <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-5xl font-normal text-white leading-[1.2] sm:leading-[1.25] tracking-normal drop-shadow-sm">
          {{ locale === 'en' ? 'Distributors & Branches' : 'Distributor & Cabang' }} <br class="hidden sm:inline" />
          <span class="text-red-500 font-normal">KENCANA</span> Indonesia
        </h1>
        <p class="hero-text hero-text-2 text-xs sm:text-sm md:text-base text-slate-200 font-normal leading-relaxed max-w-xl drop-shadow-md">
          {{ locale === 'en'
            ? `Discover our network of factories and official branch offices of PT Kencana Maju Bersama (KMB) strategically located in ${branches.length} points across Indonesia.`
            : `Temukan jaringan pabrik dan kantor cabang resmi PT Kencana Maju Bersama (KMB) yang tersebar di ${branches.length} titik strategis di seluruh wilayah Nusantara.`
          }}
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
    <!-- ========== MAIN INTERACTIVE SECTION ========== -->
    <main id="branches-content" class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      

      <!-- Interactive Map Container -->
      <section data-reveal="fade-up" ref="mapSectionRef" class="space-y-3 scroll-mt-28">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-2.5 h-2.5 rounded-full bg-kencana-red animate-ping"></div>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              {{ t('branches.map_title') }}
            </h2>
          </div>
          <span class="text-xs font-medium text-slate-500 hidden sm:inline">
            {{ t('branches.map_hint') }}
          </span>
        </div>

        <!-- Leaflet Client-Only Map -->
        <ClientOnly>
          <BranchMap
            ref="branchMapRef"
            :branches="filteredBranches"
            :selected-branch-id="selectedBranchId"
            @select="handleSelectBranchFromMap"
          />
          <template #fallback>
            <div class="w-full h-[400px] sm:h-[480px] lg:h-[540px] rounded-3xl bg-slate-200 animate-pulse flex flex-col items-center justify-center gap-3 border border-slate-300">
              <div class="w-9 h-9 border-3 border-kencana-red/30 border-t-kencana-red rounded-full animate-spin"></div>
              <span class="text-xs font-bold text-slate-500">{{ t('branches.loading_map') }}</span>
            </div>
          </template>
        </ClientOnly>
      </section>

      <!-- Filter & Search Controls Card -->
      <div data-reveal="fade-up" data-reveal-delay="100" class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm space-y-6">
        
        <!-- Search Input Bar -->
        <div class="relative w-full">
          <div class="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none">
            <Search class="w-5 h-5 text-slate-400" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t('branches.search_placeholder')"
            class="w-full pl-11 sm:pl-[3.25rem] pr-12 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm sm:text-base font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-kencana-red focus:border-transparent transition-all shadow-inner"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            :title="t('branches.clear_search')"
            class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-700"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Region Filter Pills -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold tracking-wider text-slate-500">
              {{ t('branches.filter_region') }}
            </span>
            <span class="text-xs font-semibold text-slate-400">
              {{ filteredBranches.length }} {{ t('branches.of_branches') }} {{ branches.length }} {{ locale === 'en' ? 'branches' : 'cabang' }}
            </span>
          </div>

          <div class="flex flex-wrap gap-2 pt-1">
            <button
              v-for="region in regions"
              :key="region"
              type="button"
              @click="selectedRegion = region"
              class="px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 active:scale-95"
              :class="
                selectedRegion === region
                  ? 'bg-kencana-red text-white shadow-md shadow-red-500/25 ring-2 ring-red-400/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
              "
            >
              <span>{{ getRegionLabel(region) }}</span>
              <span 
                class="px-1.5 py-0.5 rounded-full text-[11px] font-extrabold"
                :class="selectedRegion === region ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'"
              >
                {{ regionCounts[region] || 0 }}
              </span>
            </button>
          </div>
        </div>

      </div>

      <!-- Branch Cards List Section -->
      <section data-reveal="fade-up" id="branch-cards-section" class="space-y-6 pt-4 scroll-mt-28">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h3 class="text-lg sm:text-xl font-bold text-slate-900">
              {{ t('branches.list_title') }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
              {{ t('branches.showing_summary') }} <span class="font-bold text-kencana-red">{{ startItem }} - {{ endItem }}</span> {{ t('branches.of_branches') }} <span class="font-bold text-slate-900">{{ filteredBranches.length }}</span> {{ t('branches.in_region') }} 
              <span class="font-bold text-slate-700">"{{ getRegionLabel(selectedRegion) }}"</span>
              <span v-if="searchQuery"> {{ t('branches.with_keyword') }} "{{ searchQuery }}"</span>
              <span v-if="totalPages > 1" class="text-slate-400"> ({{ t('branches.page_of').replace('{current}', String(currentPage)).replace('{total}', String(totalPages)) }})</span>
            </p>
          </div>

          <!-- Reset Filter Button (if filtered) -->
          <button
            v-if="selectedRegion !== 'Semua' || searchQuery"
            type="button"
            @click="resetAllFilters"
            class="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <RotateCcw class="w-3.5 h-3.5 text-slate-500" />
            <span>{{ t('branches.reset_filter') }}</span>
          </button>
        </div>

        <!-- Empty State -->
        <div
          v-if="filteredBranches.length === 0"
          class="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs"
        >
          <div class="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center text-kencana-red">
            <Search class="w-8 h-8" />
          </div>
          <div class="space-y-1">
            <h4 class="text-base sm:text-lg font-bold text-slate-900">{{ t('branches.no_results') }}</h4>
            <p class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {{ locale === 'en'
                ? `No Kencana branch offices matched "${searchQuery}". Please try another city or region keyword.`
                : `Tidak ada kantor cabang Kencana yang sesuai dengan kata kunci "${searchQuery}". Silakan coba kata kunci kota atau wilayah lainnya.`
              }}
            </p>
          </div>
          <button
            type="button"
            @click="resetAllFilters"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-kencana-red text-white text-xs font-bold shadow-md hover:bg-red-700 transition-colors"
          >
            <RotateCcw class="w-4 h-4" />
            <span>{{ t('branches.show_all') }}</span>
          </button>
        </div>

        <!-- Cards Grid (2 Kolom di Mobile, 2 Kolom di Tablet, 3 Kolom di Desktop) -->
        <div v-else data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="branch in paginatedBranches"
            :key="branch.id"
            :id="`branch-card-${branch.id}`"
            class="bg-white rounded-xl sm:rounded-3xl border p-3 xs:p-3.5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between space-y-3 sm:space-y-4 group"
            :class="
              selectedBranchId === branch.id
                ? 'border-red-400 ring-2 ring-kencana-red/20 bg-red-50/15'
                : 'border-slate-200 hover:border-red-200'
            "
          >
            <div class="space-y-2 sm:space-y-3">
              <!-- Card Header Badges -->
              <div class="flex items-center justify-between gap-1 sm:gap-2 flex-wrap">
                <span 
                  class="text-[9px] xs:text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-full"
                  :class="
                    branch.type === 'Kantor Pusat'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  "
                >
                  {{ getBranchTypeLabel(branch.type) }}
                </span>

                <span class="text-[10px] xs:text-[11px] font-bold text-slate-400 bg-slate-50 px-1.5 xs:px-2 py-0.5 rounded-md border border-slate-100">
                  {{ getRegionLabel(branch.region) }}
                </span>
              </div>

              <!-- Branch Name -->
              <h4 class="text-xs xs:text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-kencana-red transition-colors leading-snug line-clamp-2">
                {{ branch.name }}
              </h4>

              <!-- Location & Address Info -->
              <div class="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs text-slate-600 pt-0.5 sm:pt-1">
                <div class="flex items-start gap-1.5 sm:gap-2">
                  <MapPin class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-kencana-red shrink-0 mt-0.5" />
                  <span class="leading-relaxed line-clamp-3 sm:line-clamp-none">{{ branch.address }}</span>
                </div>

                <div v-if="branch.city || branch.district" class="flex items-center gap-1.5 sm:gap-2">
                  <Building2 class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                  <span class="font-semibold text-slate-700 truncate">
                    <span v-if="branch.district">Kec. {{ branch.district }}, </span>
                    {{ t('branches.city_prefix') }} {{ branch.city }}
                    <span v-if="branch.postalCode && branch.postalCode !== '00000'" class="text-slate-400 font-normal">({{ branch.postalCode }})</span>
                  </span>
                </div>

                <!-- Telepon Kantor -->
                <div v-if="branch.phone" class="flex items-start gap-1.5 sm:gap-2">
                  <Phone class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs">
                    <template v-for="(p, idx) in parsePhones(branch.phone, branch.name)" :key="idx">
                      <a 
                        :href="p.href"
                        :target="p.target"
                        :rel="p.rel"
                        class="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline inline-block"
                        :title="p.title"
                      >
                        {{ p.raw }}
                      </a>
                      <span v-if="idx < parsePhones(branch.phone, branch.name).length - 1" class="text-slate-400 font-normal">/</span>
                    </template>
                  </div>
                </div>

                <!-- Jam Operasional -->
                <div v-if="branch.operatingHours" class="flex items-start gap-1.5 sm:gap-2 text-[10.5px] text-slate-500 pt-0.5">
                  <Clock class="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span class="leading-tight">{{ branch.operatingHours }}</span>
                </div>
              </div>
            </div>

            <!-- Card Bottom Actions -->
            <div class="pt-2.5 sm:pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
              <!-- Focus on Map Button -->
              <button
                type="button"
                @click="handleSelectBranchFromCard(branch)"
                class="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold text-slate-700 hover:text-kencana-red hover:bg-red-50 transition-colors"
                :title="t('branches.view_on_map')"
              >
                <Navigation class="w-3 h-3 sm:w-3.5 sm:h-3.5 text-kencana-red shrink-0" />
                <span class="truncate">{{ t('branches.view_on_map') }}</span>
              </button>

              <div class="flex items-center gap-1.5 ml-auto">

                <!-- External Google Maps Link -->
                <a
                  :href="branch.googleMapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-kencana-red hover:bg-kencana-redDark text-white text-[10px] sm:text-xs font-bold transition-all shadow-xs active:scale-95"
                  style="color: #ffffff !important; background-color: #E3000F !important;"
                  :title="t('branches.open_maps')"
                >
                  <span class="text-white truncate" style="color: #ffffff !important;">Maps</span>
                  <ExternalLink class="w-3 h-3 text-white shrink-0" style="color: #ffffff !important;" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- ========== PAGINATION CONTROLS (MAX 5 ITEMS PER PAGE & MAX 5 VISIBLE BUTTONS) ========== -->
        <div 
          v-if="totalPages > 1" 
          class="pt-6 pb-2 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <!-- Counter text -->
          <p class="text-xs text-slate-500 font-medium order-2 sm:order-1">
            {{ t('branches.showing_summary') }} <span class="font-bold text-slate-900">{{ startItem }} - {{ endItem }}</span> {{ t('branches.of_branches') }} <span class="font-bold text-slate-900">{{ filteredBranches.length }}</span> {{ locale === 'en' ? 'branches' : 'cabang' }}
          </p>

          <!-- Buttons Group -->
          <div class="inline-flex items-center gap-1.5 order-1 sm:order-2">
            <!-- First Page -->
            <button
              v-if="currentPage > 3 && totalPages > 5"
              type="button"
              @click="goToPage(1)"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-2xs"
              :title="locale === 'en' ? 'First Page' : 'Halaman Pertama'"
            >
              <ChevronsLeft class="w-4 h-4" />
            </button>

            <!-- Previous Page -->
            <button
              type="button"
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-slate-600 disabled:hover:border-slate-200 active:scale-95 shadow-2xs"
              :title="t('branches.page_prev')"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>

            <!-- Page Numbers (Sliding window of max 5 buttons) -->
            <button
              v-for="page in visiblePages"
              :key="page"
              type="button"
              @click="goToPage(page)"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all active:scale-95"
              :class="
                currentPage === page
                  ? 'bg-kencana-red text-white shadow-md shadow-red-500/25 ring-2 ring-red-400/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
              "
            >
              {{ page }}
            </button>

            <!-- Next Page -->
            <button
              type="button"
              @click="goToPage(currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-slate-600 disabled:hover:border-slate-200 active:scale-95 shadow-2xs"
              :title="t('branches.page_next')"
            >
              <ChevronRight class="w-4 h-4" />
            </button>

            <!-- Last Page -->
            <button
              v-if="currentPage < totalPages - 2 && totalPages > 5"
              type="button"
              @click="goToPage(totalPages)"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-2xs"
              :title="locale === 'en' ? 'Last Page' : 'Halaman Terakhir'"
            >
              <ChevronsRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

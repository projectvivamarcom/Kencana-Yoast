<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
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
  RotateCcw
} from 'lucide-vue-next'
import type { Branch } from '~/types'

const {
  branches,
  regions,
  selectedRegion,
  searchQuery,
  selectedBranchId,
  filteredBranches,
  regionCounts
} = useBranches()

definePageMeta({
  alias: ['/distributor-kencana', '/cabang']
})

const branchMapRef = ref<any>(null)
const mapSectionRef = ref<HTMLElement | null>(null)

// ========== PAGINATION (MAX 5 ITEMS PER PAGE & MAX 5 PAGE BUTTONS) ==========
const currentPage = ref(1)
const perPage = ref(5)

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

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  const listEl = document.getElementById('branch-cards-section')
  if (listEl) {
    listEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

useHead({
  title: 'Distributor & Cabang Kencana - Jaringan Distribusi Seluruh Indonesia',
  meta: [
    { 
      name: 'description', 
      content: 'Temukan 65 titik kantor cabang, pabrik, dan jaringan depo resmi PT Kencana Maju Bersama (KMB) di seluruh Indonesia. Hubungi dan kunjungi cabang Kencana terdekat.' 
    },
    { property: 'og:title', content: 'Distributor & Cabang Kencana - Ahlinya Baja Ringan' },
    { property: 'og:description', content: 'Jangkauan distribusi produk KENCANA di seluruh Indonesia. Cari cabang terdekat.' }
  ]
})

const handleSelectBranchFromCard = (branch: Branch) => {
  selectedBranchId.value = branch.id
  // Scroll to map smoothly
  if (mapSectionRef.value) {
    mapSectionRef.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

const handleSelectBranchFromMap = (branch: Branch) => {
  selectedBranchId.value = branch.id
  // Auto-switch to the page containing this branch if needed
  const index = filteredBranches.value.findIndex(b => b.id === branch.id)
  if (index !== -1) {
    currentPage.value = Math.floor(index / perPage.value) + 1
  }
  nextTick(() => {
    const cardElement = document.getElementById(`branch-card-${branch.id}`)
    if (cardElement) {
      cardElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  })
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
</script>

<template>
  <div class="space-y-10 sm:space-y-14 pb-24 bg-slate-50/50">
    <!-- ========== HERO SECTION ========== -->
    <section class="relative bg-neutral-900 overflow-hidden group/hero">
      <div class="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] flex items-center">
        <!-- Hero Background Image -->
        <img
          src="/assets/img/Group-48096996.png"
          alt="Jaringan Distribusi dan Cabang Kencana Indonesia"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
          loading="eager"
        />
        <!-- Gradient Overlay -->
        <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/30"></div>

        <!-- Hero Content Overlay -->
        <div class="relative z-10 w-full max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 pt-16 sm:pt-20">
          <div class="max-w-2xl text-white space-y-3">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/90 text-white text-xs font-extrabold uppercase tracking-widest backdrop-blur-xs">
              <Globe2 class="w-3.5 h-3.5" />
              <span>Jangkauan Distribusi Nasional</span>
            </div>
            <h1 class="text-3xl xs:text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.15] tracking-tight">
              Distributor &amp; Cabang <br class="hidden sm:inline" />
              <span class="text-red-500">KENCANA</span> Indonesia
            </h1>
            <p class="text-xs xs:text-sm sm:text-base text-slate-200 font-medium leading-relaxed max-w-xl">
              Temukan jaringan pabrik, kantor cabang, dan depo resmi PT Kencana Maju Bersama (KMB) yang tersebar di {{ branches.length }} titik strategis di seluruh wilayah Nusantara.
            </p>
          </div>
        </div>

        <!-- Diagonal V-Cut Divider (bottom of hero) -->
        <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-8 sm:h-12 md:h-16 lg:h-20">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" class="w-full h-full block">
            <path d="M0,120 L0,30 L720,105 L1440,30 L1440,120 Z" fill="rgba(255,255,255,0.4)" />
            <path d="M0,120 L0,60 L720,120 L1440,60 L1440,120 Z" fill="#F8FAFC" />
          </svg>
        </div>
      </div>
    </section>

    <!-- ========== MAIN INTERACTIVE SECTION ========== -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      <!-- Filter & Search Controls Card -->
      <div class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm space-y-6">
        
        <!-- Search Input Bar -->
        <div class="relative w-full">
          <div class="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none">
            <Search class="w-5 h-5 text-slate-400" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari cabang terdekat (contoh: Surabaya, Jakarta, Medan, Makassar, Gresik...)"
            class="w-full pl-11 sm:pl-13 pr-12 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm sm:text-base font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-kencana-red focus:border-transparent transition-all shadow-inner"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            title="Hapus pencarian"
            class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-700"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Region Filter Pills -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
              Filter Berdasarkan Wilayah Pulau:
            </span>
            <span class="text-xs font-semibold text-slate-400">
              {{ filteredBranches.length }} dari {{ branches.length }} cabang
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
              <span>{{ region }}</span>
              <span 
                class="px-1.5 py-0.2 rounded-full text-[11px] font-extrabold"
                :class="selectedRegion === region ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'"
              >
                {{ regionCounts[region] || 0 }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Interactive Map Container -->
      <section ref="mapSectionRef" class="space-y-3 scroll-mt-28">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-2.5 h-2.5 rounded-full bg-kencana-red animate-ping"></div>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
              Peta Sebaran Cabang Kencana
            </h2>
          </div>
          <span class="text-xs font-medium text-slate-500 hidden sm:inline">
            Klik pin marker untuk melihat informasi lengkap cabang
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
              <span class="text-xs font-bold text-slate-500">Memuat peta interaktif Leaflet...</span>
            </div>
          </template>
        </ClientOnly>
      </section>

      <!-- Branch Cards List Section -->
      <section id="branch-cards-section" class="space-y-6 pt-4 scroll-mt-28">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h3 class="text-lg sm:text-xl font-bold text-slate-900">
              Daftar Kantor Cabang &amp; Depo
            </h3>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
              Menampilkan <span class="font-bold text-kencana-red">{{ startItem }} - {{ endItem }}</span> dari <span class="font-bold text-slate-900">{{ filteredBranches.length }}</span> cabang di wilayah 
              <span class="font-bold text-slate-700">"{{ selectedRegion }}"</span>
              <span v-if="searchQuery"> dengan kata kunci "{{ searchQuery }}"</span>
              <span v-if="totalPages > 1" class="text-slate-400"> (Halaman {{ currentPage }} dari {{ totalPages }})</span>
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
            <span>Reset Semua Filter</span>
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
            <h4 class="text-base sm:text-lg font-bold text-slate-900">Cabang Tidak Ditemukan</h4>
            <p class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Tidak ada kantor cabang atau depo Kencana yang sesuai dengan kata kunci "{{ searchQuery }}". Silakan coba kata kunci kota atau wilayah lainnya.
            </p>
          </div>
          <button
            type="button"
            @click="resetAllFilters"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-kencana-red text-white text-xs font-bold shadow-md hover:bg-red-700 transition-colors"
          >
            <RotateCcw class="w-4 h-4" />
            <span>Tampilkan Semua Cabang</span>
          </button>
        </div>

        <!-- Cards Grid (Max 5 Cards per Page) -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <div
            v-for="branch in paginatedBranches"
            :key="branch.id"
            :id="`branch-card-${branch.id}`"
            class="bg-white rounded-2xl sm:rounded-3xl border p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between space-y-4 group"
            :class="
              selectedBranchId === branch.id
                ? 'border-red-400 ring-2 ring-kencana-red/20 bg-red-50/15'
                : 'border-slate-200 hover:border-red-200'
            "
          >
            <div class="space-y-3">
              <!-- Card Header Badges -->
              <div class="flex items-center justify-between gap-2">
                <span 
                  class="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full"
                  :class="
                    branch.type === 'Kantor Pusat'
                      ? 'bg-red-100 text-red-800 border border-red-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  "
                >
                  {{ branch.type }}
                </span>

                <span class="text-[11px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                  {{ branch.region }}
                </span>
              </div>

              <!-- Branch Name -->
              <h4 class="text-base font-extrabold text-slate-900 group-hover:text-kencana-red transition-colors leading-snug">
                {{ branch.name }}
              </h4>

              <!-- Location & Address Info -->
              <div class="space-y-2 text-xs text-slate-600 pt-1">
                <div class="flex items-start gap-2">
                  <MapPin class="w-4 h-4 text-kencana-red shrink-0 mt-0.5" />
                  <span class="leading-relaxed">{{ branch.address }}</span>
                </div>

                <div v-if="branch.city" class="flex items-center gap-2">
                  <Building2 class="w-4 h-4 text-slate-400 shrink-0" />
                  <span class="font-semibold text-slate-700">
                    Kota {{ branch.city }}
                    <span v-if="branch.postalCode && branch.postalCode !== '00000'" class="text-slate-400 font-normal">({{ branch.postalCode }})</span>
                  </span>
                </div>

                <div v-if="branch.phone" class="flex items-center gap-2">
                  <Phone class="w-4 h-4 text-emerald-600 shrink-0" />
                  <a 
                    :href="`tel:${branch.phone.replace(/[^0-9+]/g, '')}`" 
                    class="font-medium text-slate-700 hover:text-emerald-700 hover:underline"
                    title="Hubungi nomor telepon ini"
                  >
                    {{ branch.phone }}
                  </a>
                </div>
              </div>
            </div>

            <!-- Card Bottom Actions -->
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <!-- Focus on Map Button -->
              <button
                type="button"
                @click="handleSelectBranchFromCard(branch)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:text-kencana-red hover:bg-red-50 transition-colors"
                title="Pusatkan peta ke cabang ini"
              >
                <Navigation class="w-3.5 h-3.5 text-kencana-red" />
                <span>Lihat di Peta</span>
              </button>

              <!-- External Google Maps Link -->
              <a
                :href="branch.googleMapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 !text-white text-white hover:bg-kencana-red text-xs font-bold transition-colors shadow-xs"
                style="color: #ffffff !important;"
                title="Buka petunjuk arah di Google Maps"
              >
                <span class="!text-white text-white" style="color: #ffffff !important;">Google Maps</span>
                <ExternalLink class="w-3 h-3 !text-white text-white" style="color: #ffffff !important;" />
              </a>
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
            Menampilkan <span class="font-bold text-slate-900">{{ startItem }} - {{ endItem }}</span> dari <span class="font-bold text-slate-900">{{ filteredBranches.length }}</span> cabang
          </p>

          <!-- Buttons Group -->
          <div class="inline-flex items-center gap-1.5 order-1 sm:order-2">
            <!-- First Page -->
            <button
              v-if="currentPage > 3 && totalPages > 5"
              type="button"
              @click="goToPage(1)"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-2xs"
              title="Halaman Pertama"
            >
              <ChevronsLeft class="w-4 h-4" />
            </button>

            <!-- Previous Page -->
            <button
              type="button"
              @click="goToPage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-slate-600 disabled:hover:border-slate-200 active:scale-95 shadow-2xs"
              title="Halaman Sebelumnya"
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
              title="Halaman Berikutnya"
            >
              <ChevronRight class="w-4 h-4" />
            </button>

            <!-- Last Page -->
            <button
              v-if="currentPage < totalPages - 2 && totalPages > 5"
              type="button"
              @click="goToPage(totalPages)"
              class="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-kencana-red hover:border-red-300 text-xs font-bold transition-all active:scale-95 shadow-2xs"
              title="Halaman Terakhir"
            >
              <ChevronsRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <!-- Bottom Customer Service / Hotline Banner -->
      <section class="rounded-3xl bg-gradient-to-br from-slate-900 via-neutral-900 to-red-950 text-white p-7 sm:p-10 shadow-xl overflow-hidden relative">
        <div class="relative z-10 max-w-2xl space-y-3">
          <span class="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-extrabold uppercase tracking-widest">
            Layanan Pelanggan
          </span>
          <h3 class="text-xl sm:text-2xl font-extrabold leading-snug">
            Butuh Bantuan Menemukan Cabang Terdekat atau Informasi Produk?
          </h3>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Tim representatif <strong class="font-bold text-white">KENCANA</strong> siap membantu konsultasi proyek, perhitungan kebutuhan material, serta pemesanan produk baja ringan langsung ke depo terdekat.
          </p>
          <div class="pt-2 flex flex-wrap gap-3">
            <a
              href="https://wa.me/628113115777?text=Halo%20Kencana,%20saya%20ingin%20informasi%20cabang%20dan%20produk"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md transition-colors"
            >
              <Phone class="w-4 h-4" />
              <span>WhatsApp Hallo KENCANA</span>
            </a>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold backdrop-blur-xs border border-white/20 transition-colors"
            >
              <span>Hubungi Kantor Pusat</span>
              <ChevronRight class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

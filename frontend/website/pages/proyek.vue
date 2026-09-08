<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Search, X, ChevronLeft, ChevronRight } from 'lucide-vue-next'

useHead({
  title: 'Proyek - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: 'Portofolio proyek nasional yang mempercayakan baja ringan KENCANA untuk struktur atap dan konstruksi bangunan di seluruh Indonesia.'
    }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/proyek-kencana/' }
  ]
})

interface Project {
  id: number
  name: string
  category: 'Institusi' | 'Proyek Komersial' | 'Industri' | 'Residensial'
  image: string
}

// 12 Proyek resmi dari situs live Kencana
const projects: Project[] = [
  {
    id: 1,
    name: 'Sekolah',
    category: 'Institusi',
    image: '/images/proyek/Sekolah-Citra-Berkat-Citraland.png'
  },
  {
    id: 2,
    name: 'Stadion',
    category: 'Proyek Komersial',
    image: '/images/proyek/Stadion-Segiri-Samarinda-1.png'
  },
  {
    id: 3,
    name: 'Ballroom Hotel',
    category: 'Proyek Komersial',
    image: '/images/proyek/Ballroom-Hotel-Grand-Whiz-Trawas-1.png'
  },
  {
    id: 4,
    name: 'Pos Paspampres',
    category: 'Proyek Komersial',
    image: '/images/proyek/Pos-Paspampres-Hambalang-1.png'
  },
  {
    id: 5,
    name: 'Pergudangan',
    category: 'Industri',
    image: '/images/proyek/Pergudangan-Purwokerto-1.png'
  },
  {
    id: 6,
    name: 'Hangar Bandara',
    category: 'Industri',
    image: '/images/proyek/Hangar-Bandara-Doho-Kediri-1-1.png'
  },
  {
    id: 7,
    name: 'Pabrik Makanan',
    category: 'Industri',
    image: '/images/proyek/Pabrik-Garuda-Food-Bandung-1.png'
  },
  {
    id: 8,
    name: 'GM Alat Berat / Traktor',
    category: 'Industri',
    image: '/images/proyek/GM-Traktor-Balikpapan-1.png'
  },
  {
    id: 9,
    name: 'Pergudangan Pabrik',
    category: 'Industri',
    image: '/images/proyek/Pergudangan-Manyar-Win-Gresik-1.png'
  },
  {
    id: 10,
    name: 'Pabrik Kue',
    category: 'Industri',
    image: '/images/proyek/Pabrik-Bakpia-Kukus-Semarang-1.png'
  },
  {
    id: 11,
    name: 'Kandang Ayam',
    category: 'Industri',
    image: '/images/proyek/Kandang-Ayam-Sukabumi-1.png'
  },
  {
    id: 12,
    name: 'Perumahan',
    category: 'Residensial',
    image: '/images/proyek/DJI_0680.JPG.webp'
  }
]

const categories = ['Semua', 'Proyek Komersial', 'Industri', 'Institusi', 'Residensial']
const activeCategory = ref('Semua')

// Pagination / Load more state (default 6 items, like in Elementor)
const visibleCount = ref(6)

const filteredProjects = computed(() => {
  if (activeCategory.value === 'Semua') {
    return projects
  }
  return projects.filter(p => p.category === activeCategory.value)
})

const displayedProjects = computed(() => {
  return filteredProjects.value.slice(0, visibleCount.value)
})

const hasMore = computed(() => {
  return visibleCount.value < filteredProjects.value.length
})

const setCategory = (cat: string) => {
  activeCategory.value = cat
  visibleCount.value = 6
}

const loadMore = () => {
  visibleCount.value += 6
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
</script>

<template>
  <div class="font-sans bg-white min-h-screen text-slate-800 antialiased selection:bg-red-600 selection:text-white">

    <!-- ========== HERO SECTION ========== -->
    <section class="relative bg-neutral-900 overflow-hidden group/hero">
      <div class="relative w-full h-screen h-[100dvh] min-h-[600px] flex flex-col items-center justify-center px-4 pt-20 sm:pt-24">
        <img
          src="/assets/img/berita.jpg"
          alt="Berita PT Kencana Maju Bersama"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
        />
        <div class="absolute inset-0 bg-black/50"></div>

        <!-- Judul "Berita" — di tengah -->
        <h1 class="relative z-10 text-4xl xs:text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight drop-shadow-lg text-center">
          Proyek KENCANA®
        </h1>

        <!-- Subjudul -->
        <p class="relative z-10 mt-4 text-sm sm:text-base md:text-lg text-white/90 leading-relaxed text-center max-w-xl drop-shadow-md">
          Portofolio dan mahakarya konstruksi baja ringan KENCANA di seluruh Nusantara
        </p>

        <!-- Wedge divider -->
        <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-8 xs:h-10 sm:h-14 md:h-16 lg:h-20">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" class="w-full h-full block">
            <path d="M0,120 L0,20 L720,95 L1440,20 L1440,120 Z" fill="rgba(255,255,255,0.45)" />
            <path d="M0,120 L0,55 L720,120 L1440,55 L1440,120 Z" fill="#FFFFFF" />
          </svg>
        </div>
      </div>
    </section>

    <!-- ========== BREADCRUMB & MAIN GALLERY SECTION ========== -->
    <section class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-20">

      <!-- Breadcrumb -->
      <nav aria-label="Breadcrumb" class="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 mb-6 sm:mb-8">
        <NuxtLink to="/" class="hover:text-[#C90000] transition-colors font-medium">
          Home Page
        </NuxtLink>
        <span class="text-slate-400">/</span>
        <span class="text-slate-900 font-bold">Proyek</span>
      </nav>

      <!-- Category Filter Pills (Matches Elementor .premium-img-gallery-filter) -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 mb-8 sm:mb-10 no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          @click="setCategory(cat)"
          class="shrink-0 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap"
          :class="activeCategory === cat
            ? 'bg-[#D90000] text-white shadow-sm'
            : 'bg-transparent text-[#7D7D7D] hover:bg-[#BFBFBF] hover:text-white'"
        >
          {{ cat }}
        </button>
      </div>

      <!-- Project Cards Grid (3 Columns on Desktop, like live site) -->
      <div
        v-if="displayedProjects.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
      >
        <div
          v-for="item in displayedProjects"
          :key="item.id"
          class="group relative bg-white rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
          @click="openLightbox(item)"
        >
          <!-- Image with Hover Overlay -->
          <div class="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
            <img
              :src="item.image"
              :alt="item.name"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />

            <!-- Hover White Mask & Zoom Icon -->
            <div class="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div class="w-10 h-10 rounded-full bg-[#D90000] text-white flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <Search class="w-5 h-5" />
              </div>
            </div>
          </div>

          <!-- Bottom Red Caption Bar (100% Matches Elementor .premium-gallery-caption) -->
          <div class="bg-[#D90000] text-center py-2.5 px-4 shadow-[0_0_10px_0_rgba(0,0,0,0.5)]">
            <span class="text-white text-xs font-bold uppercase tracking-wider block truncate">
              {{ item.name }}
            </span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-20 text-slate-400 text-sm">
        Tidak ada proyek dalam kategori ini.
      </div>

      <!-- Load More "Selanjutnya" Button (Matches Elementor .premium-gallery-load-more-btn) -->
      <div v-if="hasMore" class="flex justify-center mt-12 sm:mt-14">
        <button
          type="button"
          @click="loadMore"
          class="bg-[#D90000] hover:bg-[#B30000] text-white text-xs font-semibold px-8 py-3 rounded-full transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
        >
          Selanjutnya
        </button>
      </div>
    </section>

    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full overflow-hidden leading-none block m-0 p-0">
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
          class="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          @click.self="closeLightbox"
        >
          <!-- Close Button -->
          <button
            type="button"
            @click="closeLightbox"
            class="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-20"
            aria-label="Tutup"
          >
            <X class="w-6 h-6" />
          </button>

          <!-- Prev Button -->
          <button
            type="button"
            @click.stop="prevProject"
            class="absolute left-3 sm:left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20"
            aria-label="Sebelumnya"
          >
            <ChevronLeft class="w-6 h-6" />
          </button>

          <!-- Next Button -->
          <button
            type="button"
            @click.stop="nextProject"
            class="absolute right-3 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-20"
            aria-label="Selanjutnya"
          >
            <ChevronRight class="w-6 h-6" />
          </button>

          <!-- Image Container -->
          <div class="relative max-w-4xl max-h-[85vh] flex flex-col items-center">
            <img
              :src="activeLightbox.image"
              :alt="activeLightbox.name"
              class="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
            />
            <div class="mt-4 text-center">
              <span class="inline-block bg-[#D90000] text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow">
                {{ activeLightbox.category }}
              </span>
              <h3 class="text-white text-lg sm:text-xl font-bold mt-2">
                {{ activeLightbox.name }}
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
</style>
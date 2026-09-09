<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { X, ChevronLeft, ChevronRight, Award, ZoomIn } from 'lucide-vue-next'

// ShowcaseSection: Proyek Roll On Site (Video YT), Penghargaan Produk (5 Piala), & Apa Kata #SobatKENCANA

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
const trophies: TrophyItem[] = [
  {
    id: 1,
    image: '/assets/img/piala-1.png',
    title: 'Best Choice Brand',
    subtitle: 'Light Steel Construction Systems',
    year: '2023 - 2024',
    organizer: 'Property & Construction Indonesia',
    desc: 'Penghargaan bergengsi sebagai merek pilihan terbaik untuk sistem konstruksi baja ringan dengan ketahanan dan kepresisian SNI teruji.'
  },
  {
    id: 2,
    image: '/assets/img/piala-2.png',
    title: 'Anugrah Ekonomi Hijau Inovasi',
    subtitle: 'Produk Baja Ringan Ramah Lingkungan',
    year: '2024',
    organizer: 'Kementerian Lingkungan Hidup & Kehutanan RI',
    desc: 'Apresiasi inovasi material ramah lingkungan dan proses produksi manufaktur baja ringan hemat energi serta berkelanjutan.'
  },
  {
    id: 3,
    image: '/assets/img/piala-3.png',
    title: 'Perusahaan Peduli',
    subtitle: 'Pembangunan Berkelanjutan',
    year: '2023',
    organizer: 'Indonesia Sustainable Development Forum',
    desc: 'Pengakuan atas komitmen dan kontribusi nyata dalam percepatan pembangunan infrastruktur nasional yang tangguh di berbagai daerah.'
  },
  {
    id: 4,
    image: '/assets/img/piala-4.png',
    title: 'Outstanding Contribution in',
    subtitle: 'Economic Growth & Industry',
    year: '2024',
    organizer: 'National Business Excellence Awards',
    desc: 'Penghargaan atas kontribusi signifikan terhadap pertumbuhan ekonomi nasional dan penyerapan tenaga kerja di sektor konstruksi.'
  },
  {
    id: 5,
    image: '/assets/img/piala-5.png',
    title: 'Best Choice',
    subtitle: 'Building Material Excellence',
    year: '2024',
    organizer: 'Indonesia Property Watch & Golden Property Awards',
    desc: 'Pilihan utama para arsitek, kontraktor, dan pengembang properti terkemuka di seluruh pelosok Nusantara.'
  }
]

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
  const currentIndex = trophies.findIndex(t => t.id === activeTrophy.value?.id)
  const prevIndex = (currentIndex - 1 + trophies.length) % trophies.length
  activeTrophy.value = trophies[prevIndex]
}

const nextTrophy = () => {
  if (!activeTrophy.value) return
  const currentIndex = trophies.findIndex(t => t.id === activeTrophy.value?.id)
  const nextIndex = (currentIndex + 1) % trophies.length
  activeTrophy.value = trophies[nextIndex]
}

const handleKeydown = (e: KeyboardEvent) => {
  if (!activeTrophy.value) return
  if (e.key === 'Escape') closeTrophyModal()
  if (e.key === 'ArrowLeft') prevTrophy()
  if (e.key === 'ArrowRight') nextTrophy()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <div class="w-full space-y-0 overflow-hidden font-sans">
  <!-- 1. "Proyek Roll On Site" Section with Local Video Background -->
<section 
  id="roll-on-site"
  class="relative py-10 sm:py-14 lg:py-16 bg-slate-950 text-white overflow-hidden min-h-[380px] sm:min-h-[420px] flex items-end select-none"
>
  <!-- Background Local Video (Autoplay, Loop, Mute) -->
  <div class="absolute inset-0 overflow-hidden pointer-events-none z-0 w-full max-w-full">
    <video
      class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-85 w-[180%] md:w-full h-[180%] md:h-full max-w-none object-cover"
      autoplay
      muted
      loop
      playsinline
      disablepictureinpicture
      preload="auto"
    >
      <source src="/assets/img/vid/ROLL-ON-SITE-ROS-ELEVATOR-DI-KARAWANG.mp4" type="video/mp4" />
    </video>
    <!-- Contrast Overlay -->
    <div class="absolute inset-0 bg-black/25 sm:bg-black/20"></div>
  </div>

  <!-- Overlaid Pill Box -->
  <div class="relative z-10 max-w-[1000px] w-full mx-auto px-4 sm:px-6 pb-4 sm:pb-6">
    <div class="border-2 border-white rounded-[20px] sm:rounded-[28px] p-5 sm:p-6 lg:p-7 bg-black/25 backdrop-blur-[2px] flex flex-col lg:flex-row items-center justify-between gap-5 lg:gap-8 shadow-2xl">
      <!-- Text Left -->
      <div class="space-y-2.5 max-w-lg text-left">
        <h2 class="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
          Proyek Roll On Site
        </h2>
        <p class="text-xs sm:text-[13px] text-white/95 leading-relaxed font-normal drop-shadow-sm">
          Atap yang digunakan untuk Roll On Site diproduksi secara langsung di lokasi proyek, sehingga memberikan efisiensi bagi customer, baik dari segi biaya maupun waktu dalam pemasangan atap.
        </p>
        <div class="pt-1">
          <a 
            href="https://www.youtube.com/watch?v=JKPQ9NDGy8Q"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block px-6 py-2 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-lg transition-all transform hover:scale-105"
          >
            Selengkapnya
          </a>
        </div>
      </div>

      <!-- Machine & Crew Image Right -->
      <div class="w-full lg:w-auto max-w-[300px] rounded-xl overflow-hidden shadow-2xl shrink-0 border border-white/20">
        <img 
          src="/images/general/mask-roll-on-site.png" 
          alt="Proyek Roll On Site Kencana" 
          class="w-full h-auto object-cover rounded-xl"
        />
      </div>
    </div>
  </div>
</section>
    <!-- 2. "Penghargaan produk KENCANA®" (5 Trophies Grid Display) -->
    <section class="py-16 sm:py-24 bg-white border-b border-slate-100">
      <div class="max-w-[1300px] mx-auto px-6 sm:px-10 lg:px-16 space-y-10 sm:space-y-12">
        <!-- Title: "Penghargaan produk" + Logo KENCANA (gambar) -->
        <div class="space-y-2">
          <h3 class="text-xl sm:text-2xl font-bold text-red-600">
            Penghargaan produk
          </h3>
          <img
            src="/assets/img/logokmb.png"
            alt="KENCANA® Ahlinya Baja Ringan"
            class="h-10 sm:h-12 lg:h-14 w-auto object-contain"
          />
        </div>

  <!-- 5 Trophies Grid (No static text, hover popover, and click to open high-clarity modal) -->
  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 items-center">
    <div
      v-for="trophy in trophies"
      :key="trophy.id"
      class="relative flex flex-col items-center text-center group cursor-pointer"
      @click="openTrophyModal(trophy)"
      :title="'Klik untuk melihat detail ' + trophy.title"
    >
      <!-- Trophy Image Container with Hover Float & Glow -->
      <div class="relative w-full h-52 sm:h-60 lg:h-72 flex items-center justify-center p-3 rounded-2xl transition-all duration-300 group-hover:-translate-y-2 group-hover:bg-slate-50/80">
        <img
          :src="trophy.image"
          :alt="trophy.title"
          class="max-h-full max-w-full object-contain drop-shadow-md transition-all duration-300 group-hover:scale-110 group-hover:drop-shadow-2xl"
          loading="lazy"
        />

        <!-- Subtle Zoom Lens Icon Badge on Hover -->
        <div class="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-600 text-white shadow-lg">
            <ZoomIn class="w-4 h-4" />
          </span>
        </div>
      </div>

      <!-- Floating Tooltip / Popover Appearing on Hover -->
      <div class="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-30 filter drop-shadow-xl">
        <div class="bg-slate-900/95 backdrop-blur-sm text-white rounded-xl p-3 text-center border border-white/10 shadow-2xl">
          <p class="text-xs font-bold leading-snug text-white">{{ trophy.title }}</p>
          <p v-if="trophy.subtitle" class="text-[11px] text-red-400 font-medium leading-tight mt-1">{{ trophy.subtitle }}</p>
          <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-center gap-1.5 text-[10px] text-slate-300">
            <ZoomIn class="w-3 h-3 text-red-400" />
            <span>Klik untuk detail lengkap</span>
          </div>
        </div>
        <div class="w-2.5 h-2.5 bg-slate-900/95 rotate-45 mx-auto -mt-1 border-r border-b border-white/10"></div>
      </div>
    </div>
  </div>
      </div>
    </section>

   <!-- 3. "Apa Kata #SobatKENCANA" (Exact Match to New Screenshot 1) -->
<section 
  class="relative py-24 sm:py-32 lg:py-40 bg-white bg-no-repeat bg-top bg-cover flex items-center min-h-[500px] sm:min-h-[580px] lg:min-h-[640px] xl:min-h-[720px]"
  style="background-image: url('/images/banners/apa-kata-landing-page.png');"
>
  <div class="max-w-[1300px] w-full mx-auto px-6 sm:px-10 lg:px-16 flex justify-end">
    <div class="w-full lg:w-7/12 flex flex-col items-center text-center space-y-3 lg:pr-12">
      <!-- Gray Heading Above Quote -->
      <h2 class="text-3xl sm:text-4xl lg:text-[46px] font-bold text-slate-400 tracking-tight leading-tight">
        Apa Kata
        <br />
        <span class="font-extrabold text-slate-500">#SobatKENCANA</span>
      </h2>

      <!-- Red Quote Spacer / Symbol (Baked into background image, with fallback on mobile) -->
      <div class="h-16 sm:h-20 lg:h-24 w-full flex items-center justify-center">
        <span class="lg:hidden text-red-600 font-serif text-6xl leading-none">“</span>
      </div>

      <!-- Testimonial Quote Text -->
      <p class="text-xs sm:text-[13px] text-slate-600 max-w-sm sm:max-w-md leading-relaxed font-normal">
        Saya sangat puas dengan kualitas baja ringan Kencana. Bahannya kuat, presisi, dan tahan lama.
      </p>

      <!-- Author Info -->
      <div class="space-y-0.5 pt-1">
        <div class="font-bold text-slate-800 text-xs sm:text-sm">
          Arie Dwi Andhika
        </div>
        <div class="text-[11px] sm:text-xs text-slate-500 font-medium">
          Artis Indonesia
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
              <p v-if="activeTrophy.subtitle" class="text-red-400 text-sm sm:text-base font-semibold mt-1">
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

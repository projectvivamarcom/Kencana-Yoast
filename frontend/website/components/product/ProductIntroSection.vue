<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  tagline?: string
  description: string
}>()

// Data kartu showcase yang 100% bisa diedit langsung di code
export interface ShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

const showcaseItems = ref<ShowcaseItem[]>([
  {
    id: 'pu-insulation',
    badge: 'Isolasi Termal & Efisiensi Energi',
    title: 'Menahan Panas dengan Lapisan Polyurethane (PU)',
    description:
      'Lapisan busa Polyurethane (PU) padat berdensitas tinggi untuk meredam suhu panas matahari dan kebisingan secara optimal, menjaga ruangan tetap sejuk dan hemat konsumsi listrik pendingin ruangan.',
    image: '/assets/img/ceiling-feature-pu-clean.png',
    imageAlt: 'Menahan Panas dengan Lapisan Polyurethane (PU)'
  },
  {
    id: 'air-pocket',
    badge: 'Sirkulasi Alami',
    title: 'Menyimpan Udara',
    description:
      'Geometri gelombang kontur menciptakan bantalan rongga udara yang melancarkan ventilasi alami, mereduksi kelembapan, dan menstabilkan suhu ruangan.',
    image: '/assets/img/ceiling-feature-air-clean.png',
    imageAlt: 'Rongga Udara Ceiling 3D'
  },
  {
    id: 'ceiling-3d',
    badge: 'Presisi Sambungan Interlock',
    title: 'Ceiling 3D',
    description:
      'Sistem profil kuncian presisi tanpa celah sambungan sekrup yang tampak, menghasilkan plafon rata, kokoh, dan berdimensi estetis modern.',
    image: '/assets/img/ceiling-feature-profile-clean.png',
    imageAlt: 'Profil Interlocking Ceiling 3D KENCANA'
  }
])
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual (Clean, Seamless, No Box/Shadow) -->
      <div class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          src="/assets/img/ceiling-standing-trimmed.png"
          alt="Sampel Panel Ceiling 3D KENCANA"
          class="w-auto h-[260px] sm:h-[360px] md:h-[440px] object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          KENCANA® Architectural Ceiling Series
        </div>

        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline || 'Inovasi Plafon Baja Ringan Dekoratif untuk Estetika Arsitektur Modern' }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section (Pure HTML Code - 100% Editable) -->
    <div class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Teknologi &amp; Anatomi Produk
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            Keunggulan Struktur Plafon Ceiling KENCANA
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left) + 2 Stacked Cards (Right) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Lapisan Polyurethane (PU) (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center overflow-hidden mb-6 bg-transparent rounded-xl p-2">
              <img
                :src="showcaseItems[0].image"
                :alt="showcaseItems[0].imageAlt"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-100/80 inline-block">
                {{ showcaseItems[0].badge }}
              </span>
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ showcaseItems[0].title }}
              </h4>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ showcaseItems[0].description }}
              </p>
            </div>
          </div>

          <!-- Stacked Cards: Menyimpan Udara & Ceiling 3D (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2: Menyimpan Udara -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[1].image"
                  :alt="showcaseItems[1].imageAlt"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100 inline-block">
                  {{ showcaseItems[1].badge }}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[1].title }}
                </h4>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">
                  {{ showcaseItems[1].description }}
                </p>
              </div>
            </div>

            <!-- Card 3: Ceiling 3D Profile -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100 inline-block">
                  {{ showcaseItems[2].badge }}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[2].title }}
                </h4>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">
                  {{ showcaseItems[2].description }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
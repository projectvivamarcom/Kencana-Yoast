<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface ParaParaShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt: string
}

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  badge?: string
  heading?: string
  description: string
  sideImage: string
  showcaseItems?: ParaParaShowcaseItem[]
}>()
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Product Visual (Clean, Seamless, No Box/Shadow) -->
      <div class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          :src="sideImage"
          alt="Para-Para KENCANA"
          class="w-auto h-[220px] sm:h-[300px] md:h-[360px] max-w-full object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          {{ badge || 'KENCANA Architectural Decorative Series' }}
        </div>

        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ heading || (isEn ? 'Lightweight Steel Louver Ceiling Innovation for Modern Architecture Aesthetics' : 'Inovasi Plafon Kisi-Kisi Baja Ringan untuk Estetika Arsitektur Modern') }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>

        <!-- Company Profile Spec Highlights / Trust Credentials -->
        <div class="pt-3 flex items-center justify-center gap-2 sm:gap-3 flex-wrap text-xs text-slate-500 font-medium">
          <span class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            Baja Ringan ZINIUM G550
          </span>
          <span class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            SNI 4096:2007
          </span>
          <span class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            {{ isEn ? '100% Termite & Rust Proof' : '100% Anti Rayap & Tahan Karat' }}
          </span>
          <span class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-lg">
            <span class="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
            {{ isEn ? 'Interlock Locking System' : 'Sistem Kuncian Interlock' }}
          </span>
        </div>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ isEn ? 'Product Anatomy & Technology' : 'Teknologi & Anatomi Produk' }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ isEn ? 'KENCANA Para-Para Structural & Design Advantages' : 'Keunggulan Struktur & Desain Para-Para KENCANA' }}
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div v-if="showcaseItems && showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Profil Bilah Kisi-Kisi (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col group">
            <div class="relative w-full flex-1 min-h-[260px] sm:min-h-[320px] flex items-center justify-center overflow-hidden mb-6 bg-transparent rounded-xl p-2">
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

          <!-- Stacked Cards: Hanger Interlocking & Flashing T-ROD (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8">
            <!-- Card 2: Hanger Interlocking -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col group flex-1">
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

            <!-- Card 3: Flashing List & T-ROD -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col group flex-1">
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-0.5 rounded-md border border-red-100 inline-block">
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
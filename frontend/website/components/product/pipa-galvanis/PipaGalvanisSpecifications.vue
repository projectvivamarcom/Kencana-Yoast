<script setup lang="ts">
// Local line art icons used
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { specifications, productInfo } = usePipaGalvanisProduct()
</script>

<template>
  <section id="spesifikasi" class="w-full bg-[#F8F9FA] py-16 lg:py-20 border-b border-slate-200/80">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Heading -->
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Standar Teknis &amp; Sertifikasi
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Spesifikasi Teknis Pipa Hollow Galvanis
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          Diproduksi dengan bahan baku berkualitas dan teknologi roll-forming presisi tinggi sesuai sertifikasi standar nasional Indonesia.
        </p>
      </div>

      <!-- Quick Summary Cards (Bahan, Ukuran & Ketebalan, Warna) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <!-- Card 1: Bahan & SNI -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold uppercase">
                Standar SNI
              </span>
              <img src="/assets/img/icon/certificate 1.png" alt="Standar SNI" class="w-5 h-5 max-w-5 max-h-5 object-contain" loading="lazy" />
            </div>
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Bahan Material
            </div>
            <h3 class="text-2xl font-extrabold text-slate-900 mb-1">
              Baja Lapis Zinc
            </h3>
            
            <p class="text-xs text-slate-600 leading-relaxed">
              Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
            <img
              src="/assets/struktural/pipa-galvanis-1.png"
              alt="Bahan Galvanis Z12 SNI 07-2053-2006"
              class="h-8 w-auto object-contain opacity-80"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Card 2: 6 Varian Ukuran & Ketebalan -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase">
                Rentang Ketebalan
              </span>
              <img src="/assets/img/icon/measure 1 [Vectorized].png" alt="Ukuran" class="w-5 h-5 max-w-5 max-h-5 object-contain" loading="lazy" />
            </div>
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Rentang Ketebalan Riil
            </div>
            <h3 class="text-2xl font-extrabold text-[#E31E24] mb-1">
              (0.60 – 2.30) mm
            </h3>
            <div class="text-xs font-bold text-slate-700 mb-3">
              Panjang Standar Pabrik: 6.000 mm (6M)
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              Tersedia 6 pilihan dimensi: 15×35, 35×35, 20×40, 40×60, 20×20, dan 40×40 mm dengan presisi ukuran milimeter.
            </p>
          </div>
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
            <img
              src="/assets/struktural/pipa-galvanis-2.png"
              alt="Ukuran dan Ketebalan Pipa Galvanis Kencana"
              class="h-7 w-auto object-contain opacity-80"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Card 3: Warna / Finishing Netral -->
        <div class="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase">
                Finishing Warna
              </span>
              <img src="/assets/img/icon/art 1.png" alt="Warna" class="w-5 h-5 max-w-5 max-h-5 object-contain" loading="lazy" />
            </div>
            <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Pilihan Warna
            </div>
            <h3 class="text-2xl font-extrabold text-slate-900 mb-1">
              Netral (Silver Zinc)
            </h3>
            <div class="text-xs font-bold text-slate-500 mb-3">
              Permukaan Kilau Logam Alami
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              Lapisan zinc alami bertekstur spangle halus yang siap diaplikasikan langsung atau difinishing cat dekoratif sesuai estetika desain Anda.
            </p>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
            <img
              :src="productInfo.colorImage"
              alt="Warna Netral Pipa Hollow Galvanis Kencana"
              class="h-10 w-auto object-contain"
              loading="lazy"
            />
            <span class="text-xs font-bold text-slate-700">Warna Netral</span>
          </div>
        </div>
      </div>

      <!-- Main Specifications Table Grid -->
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 sm:px-8 py-4 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-2 h-2 rounded-full bg-[#E31E24]"></span>
            <span class="font-extrabold text-sm sm:text-base tracking-wide">Data Parameter Teknis Lengkap</span>
          </div>
          <span class="text-[11px] px-2.5 py-1 rounded-full bg-[#E31E24] font-bold">
            SNI 07-2053-2006
          </span>
        </div>

        <div class="divide-y divide-slate-100">
          <div
            v-for="(spec, idx) in specifications"
            :key="idx"
            class="grid grid-cols-1 sm:grid-cols-12 p-4 sm:px-8 sm:py-4.5 hover:bg-slate-50/80 transition-colors"
            :class="idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'"
          >
            <div class="sm:col-span-4 text-xs sm:text-sm font-bold text-slate-900 mb-1 sm:mb-0 flex items-center gap-2">
              <svg class="w-3.5 h-3.5 text-[#E31E24] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              <span>{{ spec.label }}</span>
            </div>
            <div class="sm:col-span-8 text-xs sm:text-sm text-slate-700 font-semibold flex items-center">
              <span>{{ spec.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

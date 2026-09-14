<script setup lang="ts">
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { specifications } = usePipaGalvanisProduct()
</script>

<template>
  <section id="spesifikasi" class="w-full bg-[#F9F9F9] py-16 lg:py-20">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Data Teknis &amp; Standar
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Spesifikasi Teknis Pipa Hollow Galvanis
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Diproduksi dengan toleransi presisi dan pengawasan mutu ketat untuk memastikan keandalan mekanikal struktur.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <!-- Table Column -->
        <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div class="divide-y divide-slate-100">
            <div
              v-for="(spec, idx) in specifications"
              :key="idx"
              class="grid grid-cols-1 sm:grid-cols-12 p-4 sm:px-6 hover:bg-slate-50/80 transition-colors"
              :class="idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'"
            >
              <div class="sm:col-span-4 text-xs sm:text-sm font-bold text-slate-900 mb-1 sm:mb-0">
                {{ spec.label }}
              </div>
              <div class="sm:col-span-8 text-xs sm:text-sm text-slate-600 font-medium">
                {{ spec.value }}
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side: Technical Diagram Visual -->
        <div class="lg:col-span-4 flex flex-col gap-6">
          <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col items-center">
            <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 text-center">
              Diagram Profil &amp; Penampang
            </div>
            <img
              src="/assets/struktural/pipa-galvanis-diagram.png"
              alt="Diagram Dimensi Pipa Hollow Galvanis Kencana"
              class="w-full max-w-[280px] h-auto object-contain drop-shadow-sm mb-4"
              loading="lazy"
            />
            <p class="text-xs text-slate-500 text-center leading-relaxed">
              Penampang persegi simetris dengan sudut radius tekuk ideal yang menjaga ketebalan dinding tetap seragam di setiap sisi.
            </p>
          </div>

          <div class="bg-red-50/80 rounded-2xl p-6 border border-red-100 flex flex-col justify-between">
            <div>
              <div class="text-xs font-bold text-[#E31E24] uppercase tracking-wider mb-1">
                Jaminan Kualitas KENCANA®
              </div>
              <h4 class="text-base font-bold text-slate-900 mb-2">
                Tidak Tipu-Tipu Ketebalan
              </h4>
              <p class="text-xs text-slate-600 leading-relaxed font-normal">
                Setiap batang pipa hollow galvanis KENCANA® diproduksi sesuai spesifikasi ketebalan riil, menjamin keamanan struktur proyek Anda dari risiko roboh akibat bahan sub-standar.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


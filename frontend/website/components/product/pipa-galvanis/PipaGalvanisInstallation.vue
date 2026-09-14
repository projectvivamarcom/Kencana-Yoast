<script setup lang="ts">
import { ArrowRight, CheckCircle2 } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { applications } = usePipaGalvanisProduct()

const tips = [
  'Gunakan mata gerinda potong tipis (1.0 - 1.2 mm) untuk potongan siku rapi tanpa meninggalkan sisa serpihan tajam.',
  'Saat pengelasan, bersihkan sedikit lapisan zinc di area titik las agar penetrasi cairan las menyatu sempurna.',
  'Setelah proses pengelasan selesai, segera semprotkan cat zinc rich / cold galvanize spray pada area sambungan las untuk memulihkan proteksi anti karat.'
]
</script>

<template>
  <section class="w-full bg-white py-16 lg:py-20">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Aplikasi &amp; Panduan Pengerjaan
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Ragam Aplikasi &amp; Rekomendasi Fabrikasi
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Pipa hollow galvanis KENCANA® sangat fleksibel untuk berbagai model konstruksi modern hunian, komersial, maupun industri.
        </p>
      </div>

      <!-- Applications Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-16">
        <div
          v-for="(app, idx) in applications"
          :key="idx"
          class="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-red-200 hover:shadow-md transition-all flex flex-col justify-between"
        >
          <div>
            <div class="inline-block text-[11px] font-bold text-[#E31E24] uppercase tracking-wide mb-1">
              APLIKASI #{{ idx + 1 }}
            </div>
            <h3 class="text-xl font-bold text-slate-900 mb-1">
              {{ app.title }}
            </h3>
            <p class="text-xs font-semibold text-slate-400 mb-3">
              {{ app.subtitle }}
            </p>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ app.description }}
            </p>
          </div>
        </div>
      </div>

      <!-- Installation Tips Banner with Image -->
      <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div class="lg:col-span-7">
            <span class="text-xs font-bold text-red-400 uppercase tracking-widest block mb-2">
              TIPS FABRIKASI APLIKATOR
            </span>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-white mb-4 leading-tight">
              Panduan Menjaga Ketahanan Karat Maksimal
            </h3>
            <div class="space-y-3 mb-6">
              <div
                v-for="(tip, i) in tips"
                :key="i"
                class="flex items-start gap-3 text-xs sm:text-sm text-slate-200 font-normal"
              >
                <CheckCircle2 class="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{{ tip }}</span>
              </div>
            </div>

            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-all shadow-md"
            >
              <span>Hubungi Tim Sales &amp; Teknis</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
          </div>

          <div class="lg:col-span-5 flex justify-center">
            <div class="relative w-full max-w-[360px] aspect-[4/3] rounded-2xl overflow-hidden bg-slate-800 p-4 border border-slate-700 flex items-center justify-center">
              <img
                src="/assets/struktural/pipa-galvanis-instalasi-app.png"
                alt="Aplikasi Pipa Hollow Galvanis Kencana"
                class="w-full h-full object-contain drop-shadow-md"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


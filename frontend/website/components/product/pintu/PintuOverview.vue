<script setup lang="ts">
import {
  DoorClosed,
  Bath,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
  Droplets,
  Volume2
} from 'lucide-vue-next'

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -90
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}
</script>

<template>
  <section id="overview" class="w-full py-16 sm:py-24 bg-white border-b border-slate-200 scroll-mt-24">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
      <!-- Section Header: Editorial Corporate Styling -->
      <div class="max-w-3xl mb-14 sm:mb-20">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100 mb-3">
          <span class="w-2 h-2 rounded-full bg-red-600"></span>
          Kategori Produk Dekoratif
        </div>
        <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
          Dua Pilar Solusi Pintu Arsitektural untuk Seluruh Sudut Bangunan
        </h2>
        <p class="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed">
          KENCANA® merevolusi konstruksi pintu di Indonesia dengan menghadirkan solusi pintu berbahan dasar <b>Baja Lapis Aluminium Seng (BjLAS) ZINIUM® G550</b>. Dirancang presisi untuk menjawab tantangan iklim tropis—dari kenyamanan akustik kamar tidur hingga ketahanan air konstan area basah kamar mandi.
        </p>
      </div>

      <!-- 2 Major Category Cards with Editorial Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 mb-16">
        <!-- Card 1: Pintu Ruangan -->
        <div class="group relative rounded-3xl bg-[#FBFBFC] border border-slate-200/90 p-8 sm:p-10 flex flex-col justify-between hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden">
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-200/80">
                <DoorClosed :size="15" />
                Pintu Interior &amp; Kamar Tidur
              </span>
              <span class="text-xs font-bold text-red-600">6 Model Tersedia</span>
            </div>

            <div class="space-y-3">
              <h3 class="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Pintu Ruangan KENCANA®
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Menghadirkan keindahan serat kayu alami dan warna arsitektural modern tanpa risiko lapuk oleh rayap, melengkung karena suhu, atau menyusut. Dilengkapi sistem bantalan karet seal untuk privasi dan peredam suara antar ruangan.
              </p>
            </div>

            <!-- Key Highlights List -->
            <ul class="space-y-2.5 pt-2">
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>Finishing Serat Kayu Premium:</b> Tampilan mewah kayu alami berpadu dengan durabilitas baja modern.</span>
              </li>
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>Peredam Suara Akustik:</b> Dilengkapi rubber weatherstrip seal untuk kenyamanan istirahat maksimal.</span>
              </li>
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>Zero Warping:</b> Daun pintu tidak akan seret atau turun sepanjang masa pemakaian.</span>
              </li>
            </ul>
          </div>

          <div class="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
            <span class="text-xs text-slate-500 font-medium">Model: Calisto, Celeste, Cova, Esencia, Fuerte, Sentinel</span>
            <button
              type="button"
              @click="scrollTo('pintu-ruangan')"
              class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer group-hover:translate-x-1 transition-transform"
            >
              <span>Lihat Detail Varian</span>
              <ArrowRight :size="16" />
            </button>
          </div>
        </div>

        <!-- Card 2: Pintu Kamar Mandi -->
        <div class="group relative rounded-3xl bg-[#FBFBFC] border border-slate-200/90 p-8 sm:p-10 flex flex-col justify-between hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden">
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
                <Bath :size="15" />
                Spesialis Area Basah &amp; Lembap
              </span>
              <span class="text-xs font-bold text-red-600">6 Model Tersedia</span>
            </div>

            <div class="space-y-3">
              <h3 class="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Pintu Kamar Mandi KENCANA®
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Jawaban tuntas atas kelemahan pintu kamar mandi konvensional seperti keropos, lapuk terkena air sabun, atau berjamur. Dilengkapi kisi jalusi louver untuk sirkulasi udara dan panel kaca buram untuk pencahayaan alami.
              </p>
            </div>

            <!-- Key Highlights List -->
            <ul class="space-y-2.5 pt-2">
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>100% Waterproof:</b> Tahan terhadap cipratan air harian dan uap air tanpa risiko membengkak.</span>
              </li>
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>Kisi Jalusi Louver:</b> Mengalirkan udara segar sehingga kamar mandi tetap kering dan bebas pengap.</span>
              </li>
              <li class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                <span><b>Panel Kaca Buram:</b> Meneruskan pencahayaan alami siang hari dengan menjaga privasi 100%.</span>
              </li>
            </ul>
          </div>

          <div class="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
            <span class="text-xs text-slate-500 font-medium">Model: Brisa, Frosta, Fuerte, Fuerte 2, Serra, Velva</span>
            <button
              type="button"
              @click="scrollTo('pintu-kamar-mandi')"
              class="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer group-hover:translate-x-1 transition-transform"
            >
              <span>Lihat Detail Varian</span>
              <ArrowRight :size="16" />
            </button>
          </div>
        </div>
      </div>

      <!-- Comparative Engineering Fact: Baja ZINIUM® vs Bahan Konvensional -->
      <div class="rounded-3xl bg-slate-900 text-white p-6 sm:p-10 border border-slate-800">
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div class="max-w-xl space-y-2">
            <span class="text-xs font-bold uppercase tracking-wider text-red-500 block">
              Standar Rekayasa Material
            </span>
            <h4 class="text-xl sm:text-2xl font-bold tracking-tight">
              Modulus Elastisitas 203 GPa Menjamin Kepresisian Permanen
            </h4>
            <p class="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Tingkat kekakuan bahan (Modulus of Elasticity) menentukan ketahanan pintu terhadap deformasi dan lendutan. Pintu PVC umumnya hanya memiliki modulus 2.7–3.0 GPa sehingga mudah melengkung, sedangkan Baja ZINIUM® mencapai <b>203 GPa</b>.
            </p>
          </div>

          <div class="grid grid-cols-3 gap-3 sm:gap-6 w-full lg:w-auto shrink-0">
            <div class="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span class="text-[11px] text-slate-400 block mb-1">Pintu PVC / UPVC</span>
              <span class="text-lg sm:text-xl font-bold text-slate-300">2.7 GPa</span>
              <span class="text-[10px] text-red-400 block mt-1">Rentan Bengkok</span>
            </div>
            <div class="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <span class="text-[11px] text-slate-400 block mb-1">Kayu Alami</span>
              <span class="text-lg sm:text-xl font-bold text-slate-300">10–12 GPa</span>
              <span class="text-[10px] text-amber-400 block mt-1">Rentan Rayap</span>
            </div>
            <div class="p-4 rounded-2xl bg-red-600/20 border border-red-500/50 text-center">
              <span class="text-[11px] text-red-300 block mb-1 font-bold">Baja ZINIUM®</span>
              <span class="text-lg sm:text-xl font-black text-white">203 GPa</span>
              <span class="text-[10px] text-emerald-400 block mt-1 font-bold">Kaku &amp; Presisi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


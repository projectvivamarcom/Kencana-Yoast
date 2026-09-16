<script setup lang="ts">
import { LayoutGrid, CheckCircle2, ArrowRight, Ruler, Layers } from 'lucide-vue-next'
import type { RoofingAtapTypeItem } from '~/composables/useRoofingAtapDetailProducts'

defineProps<{
  types?: RoofingAtapTypeItem[]
  productTitle: string
}>()
</script>

<template>
  <section id="tipe" class="py-16 lg:py-20 bg-white border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <LayoutGrid class="w-3.5 h-3.5" />
          <span>TIPE &amp; VARIAN UKURAN</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Pilihan Tipe {{ productTitle }}
        </h2>
        <p class="text-sm sm:text-base text-slate-600">
          Tersedia dalam varian ukuran lebar modular untuk menyesuaikan bentang bangunan, kecepatan waktu perakitan, dan efisiensi anggaran proyek Anda.
        </p>
      </div>

      <!-- Types Cards Grid -->
      <div
        v-if="types && types.length"
        class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto"
      >
        <div
          v-for="(item, idx) in types"
          :key="idx"
          class="bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-md hover:border-red-300 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <div class="flex items-center justify-between gap-3 mb-4">
              <span class="px-3 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-extrabold tracking-wider uppercase">
                {{ item.code }}
              </span>
              <span class="text-xs font-semibold text-slate-500">
                Standar SNI Zinium®
              </span>
            </div>

            <h3 class="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-[#E31E24] transition-colors mb-3">
              {{ item.name }}
            </h3>

            <div class="space-y-2.5 my-5 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div class="flex items-center justify-between text-xs sm:text-sm">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <Ruler class="w-4 h-4 text-slate-400" />
                  <span>Lebar Efektif:</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.lebarEfektif }}</span>
              </div>
              <div class="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-slate-100">
                <span class="text-slate-500 flex items-center gap-1.5 font-medium">
                  <Layers class="w-4 h-4 text-slate-400" />
                  <span>Tinggi Gelombang:</span>
                </span>
                <span class="font-extrabold text-slate-900">{{ item.tinggiGelombang }}</span>
              </div>
            </div>

            <div class="text-xs text-slate-600 leading-relaxed">
              <strong class="text-slate-900 block mb-1">Aplikasi Rekomendasi:</strong>
              {{ item.aplikasi }}
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
            <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
              <CheckCircle2 class="w-4 h-4" />
              <span>Presisi Teruji</span>
            </div>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-1 text-xs font-bold text-[#E31E24] hover:text-red-700 transition-colors"
            >
              <span>Minta Sampel &amp; Brosur</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Single Type Info Card if no multiple variants -->
      <div
        v-else
        class="max-w-2xl mx-auto bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 text-center"
      >
        <h3 class="text-lg font-bold text-slate-900 mb-2">
          Format Standar Modular {{ productTitle }}
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
          Produk diproduksi presisi tinggi secara custom (cut-to-length) sesuai ukuran bentang konstruksi proyek Anda, menjamin kemudahan pemasangan tanpa sambungan berlebih.
        </p>
        <NuxtLink
          to="/contact"
          class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold hover:bg-red-700 transition-colors"
        >
          <span>Konsultasi Ukuran Custom</span>
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>


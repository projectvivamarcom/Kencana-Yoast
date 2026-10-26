<script setup lang="ts">
import { ref } from 'vue'
import { CheckCircle2, ArrowRight, Layers, Ruler, Eye, Sparkles } from 'lucide-vue-next'
import { usePipaGalvanisProduct, type PipaVariant } from '~/composables/usePipaGalvanisProduct'

const { variants } = usePipaGalvanisProduct()
const selectedVariant = ref<PipaVariant>(variants[0])
const viewMode = ref<'both' | 'cutout' | 'drawing'>('both')

const selectVariant = (v: PipaVariant) => {
  selectedVariant.value = v
}
</script>

<template>
  <section id="tipe-varian" class="w-full bg-white py-16 lg:py-20 border-b border-slate-100">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Title -->
      <div class="text-center max-w-2xl mx-auto mb-10">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Tipe &amp; Ukuran Profil
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          6 Varian Dimensi Pipa Hollow Galvanis
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          Pilihan ukuran penampang kotak dan persegi panjang berstandar SNI 07-2053-2006 dengan panjang standar pabrik 6 meter untuk berbagai kebutuhan arsitektural dan struktural.
        </p>
      </div>

      <!-- Quick Selector Tabs -->
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
        <button
          v-for="v in variants"
          :key="v.id"
          type="button"
          @click="selectVariant(v)"
          class="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 border focus:outline-none cursor-pointer flex items-center gap-2"
          :class="[
            selectedVariant.id === v.id
              ? 'bg-[#E31E24] text-white border-[#E31E24] shadow-md shadow-red-500/20 scale-105'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
          ]"
        >
          <span>{{ v.dimension }}</span>
          <span
            v-if="v.popular"
            class="text-[9px] px-1.5 py-0.5 rounded-full uppercase font-extrabold"
            :class="selectedVariant.id === v.id ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'"
          >
            Populer
          </span>
        </button>
      </div>

      <!-- Active Variant Spotlight Showcase Card -->
      <div class="bg-gradient-to-br from-slate-50 to-slate-100/80 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-sm mb-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <!-- Left Visual: Dual Inspector (3D Cutout + Technical Drawing) -->
          <div class="lg:col-span-7">
            <!-- View Mode Switcher -->
            <div class="flex items-center justify-between mb-4">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
                <span class="w-2 h-2 rounded-full bg-[#E31E24]"></span>
                <span>Dimensi: {{ selectedVariant.dimension }}</span>
              </div>

              <div class="inline-flex items-center rounded-xl bg-white border border-slate-200 p-1 text-xs font-medium shadow-2xs">
                <button
                  type="button"
                  @click="viewMode = 'both'"
                  class="px-3 py-1 rounded-lg transition-all"
                  :class="viewMode === 'both' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'"
                >
                  Semua
                </button>
                <button
                  type="button"
                  @click="viewMode = 'cutout'"
                  class="px-3 py-1 rounded-lg transition-all"
                  :class="viewMode === 'cutout' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'"
                >
                  Detail 3D
                </button>
                <button
                  type="button"
                  @click="viewMode = 'drawing'"
                  class="px-3 py-1 rounded-lg transition-all"
                  :class="viewMode === 'drawing' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'"
                >
                  Gambar Teknis
                </button>
              </div>
            </div>

            <!-- Visual Display Container -->
            <div class="grid gap-4" :class="viewMode === 'both' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'">
              <!-- 3D Pipe Cutout Display -->
              <div
                v-if="viewMode === 'both' || viewMode === 'cutout'"
                class="relative bg-white rounded-2xl p-6 flex flex-col items-center justify-center border border-slate-200/90 shadow-2xs aspect-[4/3] overflow-hidden group"
              >
                <Transition name="fade" mode="out-in">
                  <img
                    :key="'cutout-' + selectedVariant.id"
                    :src="selectedVariant.image"
                    :alt="selectedVariant.alt"
                    class="w-full h-full object-contain drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </Transition>
                <div class="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between text-[11px]">
                  <span class="font-bold text-slate-800">Detail Potongan Pipa</span>
                  <span class="text-slate-500 font-medium">Bahan Galvanis Z12</span>
                </div>
              </div>

              <!-- Technical Dimension Drawing Display -->
              <div
                v-if="viewMode === 'both' || viewMode === 'drawing'"
                class="relative bg-white rounded-2xl p-6 flex flex-col items-center justify-center border border-slate-200/90 shadow-2xs aspect-[4/3] overflow-hidden group"
              >
                <Transition name="fade" mode="out-in">
                  <img
                    :key="'drawing-' + selectedVariant.id"
                    :src="selectedVariant.drawingImage"
                    :alt="'Gambar Teknis ' + selectedVariant.name"
                    class="w-full h-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300 select-none"
                    loading="lazy"
                    draggable="false"
                    @contextmenu.prevent
                  />
                </Transition>
                <div class="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between text-[11px]">
                  <span class="font-bold text-slate-800">Gambar Teknis Penampang</span>
                  <span class="text-red-600 font-bold">Radius Siku 1 mm</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Typography & Detailed Data -->
          <div class="lg:col-span-5">
            <div class="inline-block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              PROFIL PILIHAN
            </div>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
              {{ selectedVariant.name }}
            </h3>
            <p class="text-xs sm:text-sm text-[#E31E24] font-semibold mb-4 flex items-center gap-1.5">
              <CheckCircle2 class="w-4 h-4 text-[#E31E24]" />
              <span>Aplikasi Ideal: {{ selectedVariant.bestFor }}</span>
            </p>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal mb-6">
              {{ selectedVariant.description }}
            </p>

            <!-- Key Specs Table Grid -->
            <div class="grid grid-cols-2 gap-3 mb-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div class="p-2">
                <div class="text-[10px] text-slate-400 uppercase font-bold">Dimensi Luar</div>
                <div class="text-sm font-extrabold text-slate-900 mt-0.5">{{ selectedVariant.dimension }}</div>
              </div>
              <div class="p-2">
                <div class="text-[10px] text-slate-400 uppercase font-bold">Ketebalan Dinding</div>
                <div class="text-sm font-extrabold text-slate-900 mt-0.5">{{ selectedVariant.thickness }}</div>
              </div>
              <div class="p-2 border-t border-slate-100">
                <div class="text-[10px] text-slate-400 uppercase font-bold">Panjang Standar</div>
                <div class="text-sm font-extrabold text-slate-900 mt-0.5">{{ selectedVariant.length }}</div>
              </div>
              <div class="p-2 border-t border-slate-100">
                <div class="text-[10px] text-slate-400 uppercase font-bold">Lapisan Proteksi</div>
                <div class="text-sm font-extrabold text-slate-900 mt-0.5">Zinc Galvanis Z12</div>
              </div>
            </div>

            <!-- Call to Action -->
            <div class="flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/6281131158000"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-red-600/20 hover:scale-105"
              >
                <span>Minta Penawaran Ukuran Ini</span>
                <ArrowRight class="w-4 h-4" />
              </a>
              <a
                href="#spesifikasi"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold border border-slate-200 transition-colors"
              >
                <span>Lihat Tabel SNI</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- 6 Profile Cards Grid View -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div
          v-for="v in variants"
          :key="'card-' + v.id"
          @click="selectVariant(v)"
          class="p-4 rounded-2xl bg-white border transition-all duration-300 flex flex-col justify-between cursor-pointer group"
          :class="[
            selectedVariant.id === v.id
              ? 'border-[#E31E24] shadow-md ring-2 ring-red-100 -translate-y-1'
              : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
          ]"
        >
          <div>
            <div class="w-full aspect-[4/3] rounded-xl bg-slate-50 p-2 flex items-center justify-center mb-3 overflow-hidden">
              <img
                :src="v.image"
                :alt="v.alt"
                class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <h4 class="text-xs sm:text-sm font-bold text-slate-900 mb-1" :class="{'text-[#E31E24]': selectedVariant.id === v.id}">
              {{ v.dimension }}
            </h4>
            <div class="text-[11px] text-slate-500 font-medium">
              Tebal: {{ v.thickness }}
            </div>
          </div>
          <div class="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold" :class="selectedVariant.id === v.id ? 'text-[#E31E24]' : 'text-slate-400 group-hover:text-slate-600'">
            <span>Pilih Ukuran</span>
            <ArrowRight class="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: scale(0.96);
}

.fade-leave-to {
  opacity: 0;
  transform: scale(1.04);
}
</style>

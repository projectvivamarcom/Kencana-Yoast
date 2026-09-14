<script setup lang="ts">
import { ref } from 'vue'
import { CheckCircle2, ArrowRight } from 'lucide-vue-next'
import { usePipaGalvanisProduct, type PipaVariant } from '~/composables/usePipaGalvanisProduct'

const { variants } = usePipaGalvanisProduct()
const selectedVariant = ref<PipaVariant>(variants[0])

const selectVariant = (v: PipaVariant) => {
  selectedVariant.value = v
}
</script>

<template>
  <section id="varian" class="w-full bg-white py-16 lg:py-20 border-b border-slate-100">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Title -->
      <div class="text-center max-w-2xl mx-auto mb-12">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Varian Dimensi Lengkap
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Pilihan Ukuran Pipa Hollow Galvanis
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Tersedia beragam varian dimensi penampang kotak dan persegi panjang dengan panjang standar 6 meter untuk berbagai kebutuhan arsitektural dan struktural.
        </p>
      </div>

      <!-- Quick Tab Pills Selection -->
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
        <button
          v-for="v in variants"
          :key="v.id"
          type="button"
          @click="selectVariant(v)"
          class="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 border focus:outline-none"
          :class="[
            selectedVariant.id === v.id
              ? 'bg-[#E31E24] text-white border-[#E31E24] shadow-md shadow-red-500/20 scale-105'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
          ]"
        >
          {{ v.dimension }}
        </button>
      </div>

      <!-- Active Showcase Card -->
      <div class="bg-gradient-to-br from-slate-50 to-slate-100/70 rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-200/80 shadow-xs">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <!-- Left: Product Image -->
          <div class="lg:col-span-6 flex justify-center">
            <div class="relative w-full max-w-[420px] aspect-[4/3] bg-white rounded-2xl p-6 sm:p-8 flex items-center justify-center border border-slate-200 shadow-sm">
              <Transition name="fade" mode="out-in">
                <img
                  :key="selectedVariant.id"
                  :src="selectedVariant.image"
                  :alt="selectedVariant.alt"
                  class="w-full h-full object-contain drop-shadow-md transition-all duration-300"
                />
              </Transition>
              <div class="absolute top-4 left-4">
                <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-red-50 text-[#E31E24] border border-red-200/80">
                  {{ selectedVariant.dimension }}
                </span>
              </div>
            </div>
          </div>

          <!-- Right: Details & Specs -->
          <div class="lg:col-span-6">
            <div class="inline-block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              PROFIL PILIHAN
            </div>
            <h3 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {{ selectedVariant.name }}
            </h3>
            <p class="text-xs sm:text-sm text-[#E31E24] font-semibold mb-4">
              Aplikasi Ideal: {{ selectedVariant.bestFor }}
            </p>
            <p class="text-sm text-slate-600 leading-relaxed font-normal mb-6">
              {{ selectedVariant.description }}
            </p>

            <!-- Key Specs Table -->
            <div class="grid grid-cols-2 gap-4 mb-8 bg-white p-4 rounded-xl border border-slate-200/80">
              <div>
                <div class="text-[11px] text-slate-400 uppercase font-semibold">Ketebalan Dinding</div>
                <div class="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{{ selectedVariant.thickness }}</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-400 uppercase font-semibold">Panjang Standar</div>
                <div class="text-sm sm:text-base font-bold text-slate-900 mt-0.5">{{ selectedVariant.length }}</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-400 uppercase font-semibold">Material Dasar</div>
                <div class="text-sm sm:text-base font-bold text-slate-900 mt-0.5">Baja Lapis Zinc</div>
              </div>
              <div>
                <div class="text-[11px] text-slate-400 uppercase font-semibold">Presisi Siku</div>
                <div class="text-sm sm:text-base font-bold text-slate-900 mt-0.5">90° Sudut Rata</div>
              </div>
            </div>

            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-all shadow-md hover:gap-3"
            >
              <span>Minta Penawaran Varian Ini</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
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
  transform: scale(0.95);
}

.fade-leave-to {
  opacity: 0;
  transform: scale(1.05);
}
</style>


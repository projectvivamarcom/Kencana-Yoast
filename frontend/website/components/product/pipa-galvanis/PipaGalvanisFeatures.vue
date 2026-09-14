<script setup lang="ts">
import { ShieldCheck, Maximize2, Hammer, Flame } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { features } = usePipaGalvanisProduct()

const getIcon = (name: string) => {
  switch (name) {
    case 'ShieldCheck': return ShieldCheck
    case 'Maximize2': return Maximize2
    case 'Hammer': return Hammer
    case 'Flame': return Flame
    default: return ShieldCheck
  }
}
</script>

<template>
  <section class="w-full bg-white py-16 lg:py-20 border-b border-slate-100">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Keunggulan Utama
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Kenapa Memilih Pipa Hollow Galvanis KENCANA®?
        </h2>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Dibuat dengan teknologi presisi modern untuk memberikan performa ketahanan dan kemudahan kerja terbaik bagi para aplikator dan kontraktor.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        <div
          v-for="(feature, idx) in features"
          :key="idx"
          class="p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-red-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div class="w-12 h-12 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center mb-5 border border-red-100">
              <component :is="getIcon(feature.icon)" class="w-6 h-6" />
            </div>
            <h3 class="text-lg font-bold text-slate-900 tracking-tight mb-2.5">
              {{ feature.title }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ feature.description }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


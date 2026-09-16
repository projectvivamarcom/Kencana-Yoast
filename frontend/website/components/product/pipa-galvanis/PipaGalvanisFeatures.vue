<script setup lang="ts">
import { ShieldCheck, Layers, Ruler, Square, Sparkles } from 'lucide-vue-next'
import { usePipaGalvanisProduct } from '~/composables/usePipaGalvanisProduct'

const { features } = usePipaGalvanisProduct()

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'ShieldCheck': return ShieldCheck
    case 'Layers': return Layers
    case 'Ruler': return Ruler
    case 'Square': return Square
    case 'Sparkles': return Sparkles
    default: return ShieldCheck
  }
}
</script>

<template>
  <section id="fitur-keunggulan" class="w-full bg-white py-16 lg:py-20 border-b border-slate-100">
    <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Section Title -->
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span class="inline-block text-[#E31E24] text-xs sm:text-sm font-bold tracking-[0.15em] uppercase mb-2">
          Kualitas Teruji &amp; Terpercaya
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          5 Fitur &amp; Keunggulan Pipa Hollow Galvanis
        </h2>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
          Dibuat dengan teknologi canggih untuk memastikan daya tahan jangka panjang, presisi pemasangan, dan kepuasan pemilik proyek.
        </p>
      </div>

      <!-- 5 Features Grid (Responsive 2-3 layout) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        <div
          v-for="(feature, idx) in features"
          :key="idx"
          class="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/80 hover:border-red-200 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
          :class="idx === 0 ? 'md:col-span-2 lg:col-span-1 bg-gradient-to-br from-red-50/40 via-white to-slate-50/80 border-red-100' : ''"
        >
          <div>
            <div class="flex items-center justify-between mb-5">
              <div class="w-12 h-12 rounded-2xl bg-red-50 text-[#E31E24] flex items-center justify-center border border-red-100 group-hover:scale-110 group-hover:bg-[#E31E24] group-hover:text-white transition-all duration-300 shadow-2xs">
                <component :is="getIcon(feature.icon)" class="w-6 h-6" />
              </div>
              <span class="text-xs font-black text-slate-300 group-hover:text-red-200 transition-colors">
                #0{{ idx + 1 }}
              </span>
            </div>

            <div v-if="feature.subtitle" class="text-[11px] font-bold text-[#E31E24] uppercase tracking-wider mb-1">
              {{ feature.subtitle }}
            </div>

            <h3 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-3">
              {{ feature.title }}
            </h3>

            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ feature.description }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center text-[11px] font-bold text-slate-400 group-hover:text-[#E31E24] transition-colors">
            <span>Standar Mutu KENCANA®</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

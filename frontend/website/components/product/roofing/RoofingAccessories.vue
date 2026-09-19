<script setup lang="ts">
export interface RoofingAccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  badge: string
  specs: { label: string; value: string }[]
}

withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    accessories: RoofingAccessoryItem[]
  }>(),
  {
    title: 'Produk & Aksesoris Penunjang',
    subtitle: 'Kelengkapan komponen pendukung resmi untuk pemasangan atap yang presisi, kedap air, dan tahan lama.'
  }
)
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          Komponen Kompatibel
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ subtitle }}
        </p>
      </div>

      <!-- Cards Grid: Pure HTML Code with Clean Cropped Product Photos -->
      <div
        class="grid gap-6 lg:gap-8 mx-auto items-stretch"
        :class="accessories.length === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl'"
      >
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-red-200 flex flex-col justify-between group"
        >
          <!-- Product Photo (Clean, cropped, no raster text) -->
          <div class="w-full h-44 sm:h-48 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-4 relative overflow-hidden">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[85%] max-w-[85%] object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white text-slate-600 text-[10px] font-bold border border-slate-200 shadow-2xs">
              {{ item.badge }}
            </span>
          </div>

          <!-- Content (Real Typography) -->
          <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div>
              <span class="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#E31E24] block mb-1">
                {{ item.subtitle }}
              </span>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-2">
                {{ item.name }}
              </h3>

              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs Table in Pure HTML Code -->
            <div class="pt-4 border-t border-slate-100 space-y-2 bg-slate-50/50 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 rounded-b-2xl">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex text-xs gap-3"
              >
                <span class="w-20 sm:w-24 shrink-0 font-bold text-slate-500">
                  {{ spec.label }}:
                </span>
                <span class="font-semibold text-slate-800">
                  {{ spec.value }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

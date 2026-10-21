<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import type { DoorModel } from '~/types/pintu'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = withDefaults(
  defineProps<{
    doorModels: DoorModel[]
    categories?: { id: string; label: string }[]
    title?: string
    subtitle?: string
  }>(),
  {
    categories: () => []
  }
)

const defaultTitle = computed(() =>
  isEn.value ? 'KENCANA Door Types & Models' : 'Tipe & Model Pintu KENCANA'
)

const defaultSubtitle = computed(() =>
  isEn.value
    ? 'Complete range of models made from Zinium G550 steel with high precision and aesthetics.'
    : 'Pilihan varian model lengkap berbahan baja ringan Zinium G550 dengan presisi dan estetika tinggi.'
)

const emit = defineEmits<{
  (e: 'selectModel', modelId: string): void
  (e: 'open-technical-drawing', modelId?: string): void
  (e: 'openTechnicalDrawing', modelId?: string): void
}>()

const activeCategory = ref('all')

const filteredModels = computed(() => {
  if (activeCategory.value === 'all') return props.doorModels
  return props.doorModels.filter((m) => m.category === activeCategory.value)
})

const handleSelect = (modelId: string) => {
  emit('selectModel', modelId)
  const el = document.getElementById('Spesifikasi')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <section id="Tipe" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ isEn ? 'Official KENCANA Collection' : 'Koleksi Resmi KENCANA' }}
        </span>
        <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          {{ title || defaultTitle }}
        </h2>
        <p class="text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ subtitle || defaultSubtitle }}
        </p>
      </div>

      <!-- Filter Tabs -->
      <div v-if="categories && categories.length > 1" class="flex justify-center items-center gap-2 flex-wrap">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="activeCategory = cat.id"
          class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer focus:outline-none"
          :class="[
            activeCategory === cat.id
              ? 'bg-[#B3000B] text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
          ]"
        >
          {{ cat.label }}
        </button>
      </div>

      <!-- Models Grid: 3 columns desktop, 2 tablet, 2 mobile -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 items-stretch">
        <div
          v-for="model in filteredModels"
          :key="model.id"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
        >
          <!-- Top: Image Display -->
          <div class="relative w-full aspect-[3/4] max-h-[340px] bg-gradient-to-b from-slate-50 via-white to-slate-50/50 flex items-center justify-center p-3 sm:p-6 border-b border-slate-100 overflow-hidden">
            <!-- Door Image -->
            <img
              :src="model.image"
              :alt="model.name"
              class="h-full w-auto object-contain drop-shadow-md"
              loading="lazy"
            />
          </div>

          <!-- Bottom: Model Info & Actions -->
          <div class="p-3 sm:p-6 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
            <div class="space-y-1.5 sm:space-y-2">
              <div class="flex items-center justify-between gap-1">
                <h3 class="text-xs sm:text-xl font-bold text-slate-900 tracking-tight line-clamp-1">
                  Model {{ model.name }}
                </h3>
                <span v-if="model.categoryLabel" class="text-[9px] sm:text-[11px] font-medium text-slate-400 bg-slate-50 px-1.5 sm:px-2 py-0.5 rounded border border-slate-200/60 shrink-0">
                  {{ model.categoryLabel }}
                </span>
              </div>

              <p class="text-[10px] sm:text-sm text-slate-500 leading-relaxed font-normal line-clamp-2">
                {{ model.description }}
              </p>

              <!-- Specs list (tablet & up) -->
              <ul v-if="model.specs && model.specs.length" class="hidden sm:block pt-2 space-y-1.5 border-t border-slate-100">
                <li
                  v-for="(spec, sIdx) in model.specs"
                  :key="sIdx"
                  class="text-[11px] sm:text-xs text-slate-600 flex items-center gap-1.5"
                >
                  <svg class="w-3.5 h-3.5 text-red-600 shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
                  <span>{{ spec }}</span>
                </li>
              </ul>
            </div>

            <!-- Action Buttons -->
            <div class="pt-2 sm:pt-3 border-t border-slate-100">
              <button
                type="button"
                @click="handleSelect(model.id)"
                class="w-full py-1.5 sm:py-2.5 px-2 sm:px-4 rounded-lg sm:rounded-xl bg-slate-900 hover:bg-[#B3000B] text-white text-[10px] sm:text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs"
              >
                <span>{{ isEn ? 'View in Showcase' : 'Lihat di Showcase' }}</span>
                <ArrowUpRight class="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

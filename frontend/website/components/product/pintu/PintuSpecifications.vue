<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { DoorModel, PintuColorSwatchItem } from '~/types/pintu'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = withDefaults(
  defineProps<{
    doorModels: DoorModel[]
    metrics: { label: string; value: string }[]
    materialTitle?: string
    sniTitle?: string
    characteristics?: string
    swatches?: PintuColorSwatchItem[]
    initialModelId?: string
  }>(),
  {
    materialTitle: 'Baja Zinium G550',
    sniTitle: '4096:2007',
    swatches: () => []
  }
)

const defaultCharacteristics = computed(() =>
  isEn.value
    ? 'Lightweight steel door: termite-proof, zero expansion, precise & sturdy for a lifetime'
    : 'Pintu baja ringan anti rayap, tidak memuai, presisi & kokoh seumur hidup'
)

const emit = defineEmits<{
  (e: 'open-technical-drawing', modelId?: string): void
  (e: 'openTechnicalDrawing', modelId?: string): void
  (e: 'selectModel', modelId: string): void
}>()

const activeModelId = ref(props.initialModelId || props.doorModels[0]?.id || '')

const activeModel = computed(() => {
  return props.doorModels.find((m) => m.id === activeModelId.value) || props.doorModels[0]
})

const activeSwatch = ref<PintuColorSwatchItem | null>(props.swatches[0] || null)
const hoveredSwatch = ref<PintuColorSwatchItem | null>(null)

const handleSelectModel = (id: string) => {
  activeModelId.value = id
  emit('selectModel', id)
}

defineExpose({
  setActiveModel: handleSelectModel
})
</script>

<template>
  <section id="Spesifikasi" class="w-full py-4 sm:py-8 scroll-mt-28">
    <!-- Key Metrics 4-Column Bar: Moved to Top (Directly below Red Sticky Navbar) -->
    <div class="mb-6 sm:mb-8 bg-slate-50/80 rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
        <div
          v-for="(metric, idx) in metrics"
          :key="metric.label"
          class="flex flex-col justify-center text-center px-3"
          :class="idx > 0 ? 'pt-2 md:pt-0' : ''"
        >
          <span class="text-[11px] sm:text-xs font-medium text-slate-500 mb-0.5">
            {{ metric.label }}
          </span>
          <span class="text-sm sm:text-base lg:text-lg font-bold font-geist text-[#B3000B] tracking-tight">
            {{ metric.value }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Section: Varian Pintu Showcase (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive Varian Pintu Showcase (Replacing 3D viewer) -->
      <div
        class="relative w-full rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between overflow-hidden min-h-[460px] lg:min-h-[480px]"
      >
        <!-- Center: High-Res Transparent Door Visual -->
        <div class="relative w-full flex-1 flex flex-col items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/30">
          <!-- Background Ambient Glow -->
          <div class="absolute w-52 h-52 rounded-full bg-red-100/40 blur-3xl -z-0 pointer-events-none"></div>

          <transition name="fade-model" mode="out-in">
            <div :key="activeModel?.id" class="relative z-10 flex flex-col items-center justify-center">
              <img
                :src="activeModel?.image"
                :alt="activeModel?.name"
                class="h-[250px] sm:h-[270px] lg:h-[290px] w-auto object-contain drop-shadow-md select-none"
                loading="eager"
              />
              <!-- Realistic Floor Ground Shadow -->
              <div class="w-28 sm:w-36 h-2 bg-slate-900/10 blur-[3px] rounded-full mx-auto -mt-1 pointer-events-none"></div>
            </div>
          </transition>
        </div>

        <!-- Bottom: Interactive Model Selector Tray -->
        <div class="w-full bg-slate-50/90 border-t border-slate-200/80 p-3.5 sm:p-4">
          <div class="flex items-center justify-between mb-2.5 px-0.5">
            <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {{ isEn ? 'Select Model Variant:' : 'Pilih Varian Model:' }}
            </span>
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200/70 text-[#B3000B] text-xs font-bold">
              <span class="w-1.5 h-1.5 rounded-full bg-[#B3000B]"></span>
              {{ activeModel?.name }}
            </div>
          </div>

          <div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6 gap-1.5 sm:gap-2">
            <button
              v-for="model in doorModels"
              :key="model.id"
              type="button"
              @click="handleSelectModel(model.id)"
              class="px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer focus:outline-none text-center truncate"
              :class="[
                activeModelId === model.id
                  ? 'bg-[#B3000B] text-white font-bold shadow-xs scale-[1.02]'
                  : 'bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90 shadow-2xs'
              ]"
            >
              {{ model.name }}
            </button>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Dynamic Color Selector -->
      <div class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- 1. Bahan -->
        <div v-if="materialTitle">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            {{ isEn ? 'Material' : 'Bahan Material' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            {{ materialTitle }}
            <img
              src="/assets/img/icon/certificate 1.png"
              alt="Standar Mutu"
              class="w-5 h-5 max-w-5 max-h-5 object-contain inline-block shrink-0"
              loading="lazy"
            />
          </h2>
        </div>

        <!-- 2. SNI Bahan -->
        <div v-if="sniTitle">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            {{ isEn ? 'SNI Quality Standard' : 'Standar Mutu SNI' }}
          </span>
          <div class="text-xl sm:text-2xl font-bold font-geist text-slate-900 tracking-tight">
            {{ sniTitle }}
          </div>
        </div>

        <!-- 3. Karakteristik / Keunggulan Teknis -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            {{ isEn ? 'Product Characteristics' : 'Karakteristik Produk' }}
          </span>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            {{ characteristics || defaultCharacteristics }}
          </p>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div v-if="swatches && swatches.length > 0" class="pt-1">
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ isEn ? 'Finishing Variants' : 'Varian Finishing' }}
            </span>

            <!-- Rounded Pill Capsule holding circular swatches -->
            <div class="inline-flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-1.5 shadow-inner">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="activeSwatch = swatch"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                  :class="[
                    activeSwatch?.id === swatch.id
                      ? 'ring-2 ring-red-600 ring-offset-1 scale-110 shadow-sm border border-transparent'
                      : 'hover:scale-110 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="`${isEn ? 'Select finishing' : 'Pilih finishing'} ${swatch.name}`"
                >
                  <img
                    :src="swatch.icon"
                    :alt="swatch.name"
                    class="w-full h-full object-cover"
                  />
                </button>

                <!-- Floating Hover / Active Preview Tooltip Popup -->
                <div
                  v-show="hoveredSwatch?.id === swatch.id"
                  class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-36 p-2 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 transition-all duration-150 pointer-events-none"
                >
                  <div class="w-full h-18 rounded-lg overflow-hidden bg-slate-50/80 flex items-center justify-center p-0.5">
                    <img
                      :src="swatch.previewImage"
                      :alt="swatch.name"
                      class="w-full h-full object-cover rounded-md"
                    />
                  </div>
                  <p class="text-[10px] text-slate-700 text-center font-bold leading-snug mt-1.5 px-0.5">
                    {{ swatch.name }}
                  </p>
                  <!-- Tooltip Arrow -->
                  <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Color Footnote -->
          <div class="flex items-center justify-between mt-2 max-w-sm">
            <span class="text-[11px] text-slate-400 italic font-medium">
              {{ isEn ? '*Colors by order' : '*Warna sesuai pemesanan' }}
            </span>
            <span class="text-[11px] font-semibold text-slate-700 truncate max-w-[180px]">
              {{ activeSwatch?.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fade-model-enter-active,
.fade-model-leave-active {
  transition: opacity 0.2s ease;
}
.fade-model-enter-from,
.fade-model-leave-to {
  opacity: 0;
}
</style>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Maximize2, ExternalLink, Check, ShieldCheck } from 'lucide-vue-next'
import type { DoorModel, PintuColorSwatchItem } from '~/types/pintu'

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
    materialTitle: 'Baja Zinium® G550',
    sniTitle: '4096:2007',
    characteristics: 'Pintu baja ringan anti rayap, tidak memuai, presisi & kokoh seumur hidup',
    swatches: () => []
  }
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

const handleOpenDrawing = () => {
  emit('open-technical-drawing', activeModelId.value)
  emit('openTechnicalDrawing', activeModelId.value)
}

defineExpose({
  setActiveModel: handleSelectModel
})
</script>

<template>
  <section id="Spesifikasi" class="w-full py-4 sm:py-8 scroll-mt-28">
    <!-- Main 2-Column Section: Varian Pintu Showcase (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive Varian Pintu Showcase (Replacing 3D viewer) -->
      <div
        class="relative w-full aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[420px] rounded-2xl bg-gradient-to-b from-slate-50/80 via-white to-slate-50/60 flex flex-col items-center justify-between p-4 sm:p-5 overflow-hidden border border-slate-200/90 shadow-xs group"
      >
        <!-- Showcase Header -->
        <div class="w-full flex items-center justify-end z-10">
          <button
            type="button"
            @click="handleOpenDrawing"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 bg-white/95 hover:bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs transition-all cursor-pointer"
            title="Lihat Gambar Teknis"
          >
            <Maximize2 :size="13" />
            <span class="hidden sm:inline">Gambar Teknis</span>
          </button>
        </div>

        <!-- Center: High-Res Transparent Door Visual -->
        <div class="relative w-full flex-1 flex items-center justify-center py-2 overflow-hidden">
          <!-- Background Ambient Glow -->
          <div class="absolute w-48 h-48 rounded-full bg-red-50/60 blur-2xl -z-10 pointer-events-none"></div>

          <transition name="fade-model" mode="out-in">
            <div :key="activeModel?.id" class="h-full flex items-center justify-center">
              <img
                :src="activeModel?.image"
                :alt="activeModel?.name"
                class="max-h-[250px] sm:max-h-[280px] lg:max-h-[300px] w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                loading="eager"
              />
            </div>
          </transition>
        </div>

        <!-- Bottom: Interactive Model Selector Pills -->
        <div class="w-full z-10 pt-2 border-t border-slate-200/70">
          <div class="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center mb-1.5">
            Pilih Varian Model:
          </div>
          <div class="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
            <button
              v-for="model in doorModels"
              :key="model.id"
              type="button"
              @click="handleSelectModel(model.id)"
              class="px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer focus:outline-none"
              :class="[
                activeModelId === model.id
                  ? 'bg-red-600 text-white font-bold shadow-xs scale-105'
                  : 'bg-white/90 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/90'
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
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Bahan Material
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            {{ materialTitle }}
            <ShieldCheck class="text-red-600 inline-block w-5 h-5 shrink-0" />
          </h2>
        </div>

        <!-- 2. SNI Bahan -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Standar Mutu SNI
          </span>
          <div class="text-xl sm:text-2xl font-bold font-geist text-slate-900 tracking-tight">
            {{ sniTitle }}
          </div>
        </div>

        <!-- 3. Karakteristik / Keunggulan Teknis -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Karakteristik Produk
          </span>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            {{ characteristics }}
          </p>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div v-if="swatches && swatches.length > 0" class="pt-1">
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              Varian Finishing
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
                  :aria-label="`Pilih finishing ${swatch.name}`"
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
              *Warna sesuai pemesanan
            </span>
            <span class="text-[11px] font-semibold text-slate-700 truncate max-w-[180px]">
              {{ activeSwatch?.name }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Metrics 4-Column Bar: Compact & Proportional (Exact match to Ceiling) -->
    <div class="mt-6 sm:mt-8 bg-slate-50/70 rounded-xl border border-slate-200/80 p-3.5 sm:p-4">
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
  </section>
</template>

<style scoped>
.fade-model-enter-active,
.fade-model-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-model-enter-from {
  opacity: 0;
  transform: scale(0.96);
}
.fade-model-leave-to {
  opacity: 0;
  transform: scale(1.04);
}
</style>

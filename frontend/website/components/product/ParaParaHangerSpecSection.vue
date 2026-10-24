<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { ParaParaColorSwatch } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = defineProps<{
  swatches: ParaParaColorSwatch[]
  hangerModelUrl: string
  technicalHangerImage: string
}>()

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
  (e: 'select-color', swatch: ParaParaColorSwatch): void
}>()

const modelViewerRef = ref<any>(null)
const activeSwatch = ref<ParaParaColorSwatch>(props.swatches[0])
const hoveredSwatch = ref<ParaParaColorSwatch | null>(null)
const isModelLoaded = ref(false)
const originalTexture = ref<any>(null)

interface PbrConfig {
  factor: [number, number, number, number]
  useTexture: boolean
  roughness: number
  metallic: number
}

// 5 Official Colors mapped to GLB PBR material parameters
const colorPbrMap: Record<string, PbrConfig> = {
  'swatch-acacia': {
    factor: [0.76, 0.46, 0.28, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'swatch-black': {
    factor: [0.02, 0.02, 0.02, 1.0],
    useTexture: false,
    roughness: 0.5,
    metallic: 0.08
  },
  'swatch-grey': {
    factor: [0.55, 0.56, 0.58, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.15
  },
  'swatch-white': {
    factor: [0.96, 0.96, 0.96, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.05
  },
  'swatch-cherry': {
    factor: [0.92, 0.65, 0.42, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  }
}

const applyColorToModel = (swatch: ParaParaColorSwatch) => {
  activeSwatch.value = swatch
  emit('select-color', swatch)
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorPbrMap[swatch.id] || {
    factor: [1, 1, 1, 1],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.1
  }

  try {
    const materials = mv.model.materials || []
    for (const mat of materials) {
      if (!mat.pbrMetallicRoughness) continue
      const pbr = mat.pbrMetallicRoughness

      // Save initial texture if not already stored
      if (!originalTexture.value && pbr.baseColorTexture?.texture) {
        originalTexture.value = pbr.baseColorTexture.texture
      }

      // Handle texture swap
      if (cfg.useTexture && originalTexture.value) {
        try {
          pbr.baseColorTexture?.setTexture?.(originalTexture.value)
        } catch (err) {}
      } else if (!cfg.useTexture) {
        try {
          pbr.baseColorTexture?.setTexture?.(null)
        } catch (err) {}
      }

      // Apply base color factor
      if (typeof pbr.setBaseColorFactor === 'function') {
        pbr.setBaseColorFactor(cfg.factor)
      }
      if (typeof pbr.setRoughnessFactor === 'function') {
        pbr.setRoughnessFactor(cfg.roughness)
      }
      if (typeof pbr.setMetallicFactor === 'function') {
        pbr.setMetallicFactor(cfg.metallic)
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color to Hanger Plafon:', e)
  }
}

const onModelViewerLoad = () => {
  isModelLoaded.value = true
  const mv = modelViewerRef.value
  if (!mv) return

  try {
    const materials = mv.model?.materials || []
    for (const mat of materials) {
      if (mat.pbrMetallicRoughness?.baseColorTexture?.texture) {
        originalTexture.value = mat.pbrMetallicRoughness.baseColorTexture.texture
        break
      }
    }
  } catch (e) {}

  if (activeSwatch.value) {
    applyColorToModel(activeSwatch.value)
  }
}

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      mv.addEventListener('load', onModelViewerLoad)
      if (mv.loaded) {
        onModelViewerLoad()
      }
    }
  })
})

const toggleFullscreen = () => {
  const mv = modelViewerRef.value
  if (!mv) return
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
  } else if (mv.requestFullscreen) {
    mv.requestFullscreen().catch(() => {})
  }
}

const resetCamera = () => {
  const mv = modelViewerRef.value
  if (mv) {
    mv.cameraOrbit = '30deg 60deg auto'
    mv.jumpCameraToGoal?.()
  }
}
</script>

<template>
  <section id="Tipe" class="w-full pt-10 sm:pt-14 pb-2 sm:pb-4 scroll-mt-28 border-t border-slate-200/70">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Title matching Screenshot 4 -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Ceiling Hanger Specifications' : 'Spesifikasi Hanger Plafon' }}
        </h2>
      </div>

      <!-- Top 3 Metrics: Tipe, Panjang, Ketebalan -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="max-w-2xl mx-auto grid grid-cols-3 divide-x divide-slate-300 text-center py-2">
        <div class="px-3">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Type' : 'Tipe' }}
          </span>
          <span class="text-base sm:text-xl md:text-2xl font-black text-[#E31E24] tracking-tight">
            (31×35) mm
          </span>
        </div>
        <div class="px-3">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Length' : 'Panjang' }}
          </span>
          <span class="text-base sm:text-xl md:text-2xl font-black text-[#E31E24] tracking-tight">
            Custom
          </span>
        </div>
        <div class="px-3">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Thickness' : 'Ketebalan' }}
          </span>
          <span class="text-base sm:text-xl md:text-2xl font-black text-[#E31E24] tracking-tight">
            0.75 mm
          </span>
        </div>
      </div>

      <!-- Main Specifications Body: 3D Model Center + Technical Info Right -->
      <div data-reveal="fade-up" data-reveal-delay="120" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
        <!-- Center/Left Column: 3D Model Viewer of Hanger-Plafon.glb (Screenshot 4) -->
        <div class="lg:col-span-7 relative w-full h-[320px] sm:h-[380px] flex items-center justify-center">
          <model-viewer
            ref="modelViewerRef"
            :src="hangerModelUrl"
            alt="KENCANA Hanger Plafon 3D Model"
            camera-controls
            auto-rotate
            auto-rotate-delay="1500"
            rotation-per-second="18deg"
            shadow-intensity="1"
            shadow-softness="0.75"
            exposure="1.08"
            camera-orbit="30deg 60deg auto"
            touch-action="pan-y"
            ar
            interaction-prompt="none"
            class="w-full h-full bg-transparent focus:outline-none"
            style="--poster-color: transparent;"
          >
            <!-- Current Color Badge Overlay (Bottom Left) -->
            <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs z-10">
              <span
                class="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                :style="{ backgroundImage: `url(${activeSwatch?.bgPattern})`, backgroundSize: 'cover' }"
              ></span>
              <span class="text-[11px] font-semibold text-slate-700">
                {{ activeSwatch?.name }}
              </span>
            </div>

            <!-- Controls in Bottom Right: Reset Camera & Fullscreen Button (Matching Screenshot 4) -->
            <div class="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                @click="resetCamera"
                class="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                :title="isEn ? 'Reset Camera Position' : 'Reset Posisi Kamera'"
                :aria-label="isEn ? 'Reset Camera' : 'Reset Kamera'"
              >
                <RotateCcw :size="14" />
              </button>
              <button
                type="button"
                @click="toggleFullscreen"
                class="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                :title="isEn ? 'Fullscreen' : 'Layar Penuh'"
                :aria-label="isEn ? 'Toggle Fullscreen' : 'Layar Penuh'"
              >
                <Maximize2 :size="14" />
              </button>
            </div>
          </model-viewer>
        </div>

        <!-- Right Column: Material, SNI, Lapisan, Warna matching Screenshot 4 -->
        <div class="lg:col-span-5 flex flex-col justify-center space-y-4">
          <!-- Material -->
          <div>
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              Material
            </span>
            <h3 class="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              Zinium G550
            </h3>
            <span class="text-xs text-slate-500 font-medium">
              {{ isEn ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm²' }}
            </span>
          </div>

          <!-- SNI Material -->
          <div>
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              SNI Material
            </span>
            <div class="text-lg sm:text-xl font-bold font-figtree text-slate-900 leading-tight">
              4096:2007
            </div>
          </div>

          <!-- Lapisan Pelindung -->
          <div>
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              {{ isEn ? 'Protective coating' : 'Lapisan pelindung' }}
            </span>
            <div class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              Zinc – Aluminium
            </div>
          </div>

          <!-- Color Swatches Row with Interactive Selection -->
          <div class="pt-2">
            <div class="flex items-center gap-2 mb-2">
              <span class="text-xs font-semibold text-slate-500">
                {{ isEn ? 'Color:' : 'Warna:' }}
              </span>
              <span class="text-xs font-bold text-slate-800">
                {{ activeSwatch?.name || (isEn ? 'Select Color' : 'Pilih Warna') }}
              </span>
            </div>

            <!-- Swatch Buttons with Active Ring & Tooltips -->
            <div class="inline-flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-1.5 shadow-inner">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="applyColorToModel(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                  :class="[
                    activeSwatch?.id === swatch.id
                      ? 'ring-2 ring-red-600 ring-offset-1 scale-110 shadow-sm border border-transparent'
                      : 'hover:scale-110 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="isEn ? `Select color ${swatch.name}` : `Pilih warna ${swatch.name}`"
                >
                  <img
                    :src="swatch.bgPattern"
                    :alt="swatch.name"
                    class="w-full h-full object-cover"
                  />
                </button>

                <!-- Floating Hover / Active Preview Tooltip Popup -->
                <div
                  v-show="hoveredSwatch?.id === swatch.id"
                  class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-32 p-1.5 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 transition-all duration-150 pointer-events-none"
                >
                  <div class="w-full rounded-lg overflow-hidden bg-slate-50/80 flex items-center justify-center p-0.5">
                    <img
                      :src="swatch.maskImage"
                      :alt="swatch.name"
                      class="w-full h-auto object-contain drop-shadow-2xs"
                    />
                  </div>
                  <p class="text-[9.5px] text-slate-500 text-center font-medium leading-snug mt-1 px-0.5 line-clamp-2">
                    {{ swatch.name }}
                  </p>
                  <!-- Tooltip Arrow -->
                  <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>

            <span class="text-[11px] text-slate-400 italic font-medium block mt-2">
              {{ isEn ? '*Colors upon request' : '*Warna sesuai pemesanan' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Keunggulan Section matching Image 2 (Fitur & Keunggulan) -->
      <div class="pt-8 sm:pt-12 space-y-8 sm:space-y-10">
        <div data-reveal="fade-up" class="text-center space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'Structural Advantages' : 'Keunggulan Struktur' }}
          </span>
          <h3 class="text-lg sm:text-xl font-bold text-slate-900">
            {{ isEn ? 'Ceiling Hanger Frame Advantages' : 'Keunggulan Rangka Hanger Plafon' }}
          </h3>
        </div>

        <div
          data-reveal-group="fade-up"
          data-reveal-stagger="70"
          class="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12"
        >
          <div class="flex flex-col items-start space-y-2 group transition-all duration-200 text-left">
            <div class="w-12 h-12 flex items-center justify-start text-slate-700">
              <img
                src="/assets/img/icon/benefit 1 [Vectorized].png"
                :alt="isEn ? 'Rust Resistant' : 'Tidak Mudah Berkarat'"
                class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
            <h4 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
              {{ isEn ? 'Rust Resistant' : 'Tidak Mudah Berkarat' }}
            </h4>
            <p class="text-xs text-slate-500 leading-relaxed">
              {{ isEn ? 'SNI ZINIUM Material' : 'Bahan ZINIUM SNI' }}
            </p>
          </div>

          <div class="flex flex-col items-start space-y-2 group transition-all duration-200 text-left">
            <div class="w-12 h-12 flex items-center justify-start text-slate-700">
              <img
                src="/assets/img/icon/bug_690870 1 [Vectorized].png"
                :alt="isEn ? 'Termite Resistant' : 'Anti Rayap'"
                class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
            <h4 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
              {{ isEn ? 'Termite Resistant' : 'Anti Rayap' }}
            </h4>
            <p class="text-xs text-slate-500 leading-relaxed">
              {{ isEn ? 'Maintenance Free' : 'Bebas Perawatan' }}
            </p>
          </div>

          <div class="flex flex-col items-start space-y-2 group transition-all duration-200 text-left">
            <div class="w-12 h-12 flex items-center justify-start text-slate-700">
              <img
                src="/assets/img/icon/fabric 1.png"
                :alt="isEn ? 'Lightweight Yet Strong' : 'Ringan Namun Kuat'"
                class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
            <h4 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
              {{ isEn ? 'Lightweight Yet Strong' : 'Ringan Namun Kuat' }}
            </h4>
            <p class="text-xs text-slate-500 leading-relaxed">
              {{ isEn ? 'Precision Lightweight Steel' : 'Presisi Baja Ringan' }}
            </p>
          </div>

          <div class="flex flex-col items-start space-y-2 group transition-all duration-200 text-left">
            <div class="w-12 h-12 flex items-center justify-start text-slate-700">
              <img
                src="/assets/img/icon/setting 1.png"
                :alt="isEn ? 'Easy Installation' : 'Pemasangan Mudah'"
                class="w-9 h-9 max-w-9 max-h-9 object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
            <h4 class="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
              {{ isEn ? 'Easy Installation' : 'Pemasangan Mudah' }}
            </h4>
            <p class="text-xs text-slate-500 leading-relaxed">
              {{ isEn ? 'Interlocking System' : 'Sistem Interlocking' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

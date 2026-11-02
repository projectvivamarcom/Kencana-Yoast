<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Maximize2, RotateCcw, FileText } from 'lucide-vue-next'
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
const hangerView = ref<'3d' | 'teknis'>('3d')

interface PbrConfig {
  factor: [number, number, number, number]
  useTexture: boolean
  roughness: number
  metallic: number
}

// 9 Official Colors mapped to GLB PBR material parameters
const colorPbrMap: Record<string, PbrConfig> = {
  'swatch-cherry-wood': {
    factor: [0.84, 0.67, 0.42, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'swatch-acacia-wood-cherry': {
    factor: [0.48, 0.35, 0.29, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'swatch-cherry-wood-bubble': {
    factor: [0.22, 0.16, 0.13, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'swatch-tobac-brown': {
    factor: [0.29, 0.22, 0.19, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.08
  },
  'swatch-angsana-stone': {
    factor: [0.65, 0.62, 0.57, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.12
  },
  'swatch-armour-grey': {
    factor: [0.57, 0.58, 0.56, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.15
  },
  'swatch-coklat-konoweha': {
    factor: [0.84, 0.79, 0.71, 1.0],
    useTexture: false,
    roughness: 0.40,
    metallic: 0.06
  },
  'swatch-putih-patanu': {
    factor: [0.96, 0.96, 0.96, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.05
  },
  'swatch-hitam-riam': {
    factor: [0.14, 0.16, 0.17, 1.0],
    useTexture: false,
    roughness: 0.50,
    metallic: 0.08
  },
  // Backward compatibility
  'swatch-acacia': { factor: [0.48, 0.35, 0.29, 1.0], useTexture: true, roughness: 0.45, metallic: 0.05 },
  'swatch-black': { factor: [0.14, 0.16, 0.17, 1.0], useTexture: false, roughness: 0.50, metallic: 0.08 },
  'swatch-grey': { factor: [0.57, 0.58, 0.56, 1.0], useTexture: false, roughness: 0.45, metallic: 0.15 },
  'swatch-white': { factor: [0.96, 0.96, 0.96, 1.0], useTexture: false, roughness: 0.35, metallic: 0.05 },
  'swatch-cherry': { factor: [0.84, 0.67, 0.42, 1.0], useTexture: true, roughness: 0.45, metallic: 0.05 }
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
      <!-- Section Title matching Brochure Image 2 -->
      <div data-reveal="fade-up" class="text-center">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Ceiling Hanger Specifications' : 'Spesifikasi Hanger' }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
          {{ isEn
            ? 'Modular interlocking ceiling suspension profile for KENCANA Para-Para blades'
            : 'Rangka penggantung plafon interlocking modular untuk kisi-kisi Para-Para KENCANA'
          }}
        </p>
      </div>

      <!-- Top 4 Metrics from Brochure Image 2: Tipe, Ketebalan, Panjang, Bahan Dasar -->
      <div data-reveal-group="fade-up" data-reveal-stagger="70" class="max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-center py-2 bg-white/70 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div class="p-3 sm:px-4">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Type' : 'Tipe' }}
          </span>
          <span class="text-base sm:text-xl font-black text-[#E31E24] tracking-tight">
            (31 x 35) mm
          </span>
        </div>
        <div class="p-3 sm:px-4">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Thickness' : 'Ketebalan' }}
          </span>
          <span class="text-base sm:text-xl font-black text-[#E31E24] tracking-tight">
            0.75 mm
          </span>
        </div>
        <div class="p-3 sm:px-4">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Length' : 'Panjang' }}
          </span>
          <span class="text-base sm:text-xl font-black text-[#E31E24] tracking-tight">
            Custom
          </span>
        </div>
        <div class="p-3 sm:px-4">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-1">
            {{ isEn ? 'Base Material' : 'Bahan Dasar' }}
          </span>
          <span class="text-base sm:text-xl font-black text-[#E31E24] tracking-tight">
            Zinium G550
          </span>
        </div>
      </div>

      <!-- Main Specifications Body: 3D Model / Technical Drawing Left + Typography Info Right -->
      <div data-reveal="fade-up" data-reveal-delay="120" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
        <!-- Center/Left Column: 3D Model Viewer / Technical Drawing of Hanger -->
        <div class="lg:col-span-7 relative w-full h-[320px] sm:h-[380px] flex items-center justify-center bg-slate-50/60 rounded-2xl border border-slate-200/70 p-2 overflow-hidden">
          <!-- View switcher between 3D Model and Technical Drawing -->
          <div class="absolute top-3 left-3 z-20 flex items-center bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-lg p-0.5 shadow-2xs">
            <button
              type="button"
              @click="hangerView = '3d'"
              class="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer focus:outline-none"
              :class="hangerView === '3d' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            >
              {{ isEn ? '3D Hanger' : '3D Hanger' }}
            </button>
            <button
              type="button"
              @click="hangerView = 'teknis'"
              class="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer focus:outline-none"
              :class="hangerView === 'teknis' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            >
              {{ isEn ? 'Technical Drawing' : 'Gambar Teknis' }}
            </button>
          </div>

          <!-- 3D Model -->
          <model-viewer
            v-if="hangerView === '3d'"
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
            <!-- Current Color Badge Overlay -->
            <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs z-10">
              <span
                class="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                :style="{ backgroundImage: `url(${activeSwatch?.bgPattern})`, backgroundSize: 'cover' }"
              ></span>
              <span class="text-[11px] font-semibold text-slate-700">
                {{ activeSwatch?.name }}
              </span>
            </div>

            <!-- Controls in Bottom Right -->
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

          <!-- Technical Drawing of Hanger -->
          <div v-else class="w-full h-full flex flex-col items-center justify-center p-3 relative">
            <img
              :src="technicalHangerImage"
              alt="Gambar Teknis Hanger KENCANA"
              class="w-full h-auto max-h-[85%] object-contain"
            />
            <button
              type="button"
              @click="emit('open-technical-drawing')"
              class="mt-2 text-xs font-semibold text-red-600 hover:text-red-700 underline inline-flex items-center gap-1 cursor-pointer"
            >
              <FileText :size="13" />
              {{ isEn ? 'Enlarge Full Drawing' : 'Perbesar Gambar Teknis Lengkap' }}
            </button>
          </div>
        </div>

        <!-- Right Column: Material, Ketebalan, Panjang, Tegangan Leleh, Warna -->
        <div class="lg:col-span-5 flex flex-col justify-center space-y-4">
          <!-- Tipe -->
          <div class="border-b border-slate-100 pb-2">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              {{ isEn ? 'Profile Type' : 'Tipe Profil Hanger' }}
            </span>
            <div class="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              (31 x 35) mm
            </div>
          </div>

          <!-- Ketebalan -->
          <div class="border-b border-slate-100 pb-2">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              {{ isEn ? 'Thickness' : 'Ketebalan' }}
            </span>
            <div class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              0.75 mm
            </div>
          </div>

          <!-- Panjang -->
          <div class="border-b border-slate-100 pb-2">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              {{ isEn ? 'Length' : 'Panjang' }}
            </span>
            <div class="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              {{ isEn ? 'Custom to Order' : 'Custom Sesuai Pesanan' }}
            </div>
          </div>

          <!-- Material / Bahan Dasar -->
          <div class="border-b border-slate-100 pb-2">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 block mb-0.5">
              {{ isEn ? 'Base Material' : 'Bahan Dasar' }}
            </span>
            <h3 class="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              Zinium G550
            </h3>
            <span class="text-xs text-slate-500 font-medium">
              {{ isEn ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm²' }}
            </span>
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
                {{ isEn ? 'Color:' : 'Pilihan Warna:' }}
              </span>
              <span class="text-xs font-bold text-slate-800">
                {{ activeSwatch?.name || (isEn ? 'Select Color' : 'Pilih Warna') }}
              </span>
            </div>

            <!-- Swatch Buttons with Active Ring & Tooltips -->
            <div class="inline-flex items-center justify-start gap-2 bg-slate-100/90 border border-slate-200/80 rounded-2xl sm:rounded-full px-3 py-2 shadow-inner flex-wrap">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group flex items-center justify-center"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="applyColorToModel(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none flex items-center justify-center leading-none"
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
                    class="w-full h-full object-cover block"
                  />
                </button>

                <!-- Floating Hover / Active Preview Tooltip Popup -->
                <div
                  v-show="hoveredSwatch?.id === swatch.id"
                  class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-32 p-1.5 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 transition-all duration-150 pointer-events-none text-center"
                >
                  <div class="w-full h-8 rounded-lg overflow-hidden bg-slate-50/80 flex items-center justify-center p-0.5 mb-1">
                    <img
                      :src="swatch.bgPattern"
                      :alt="swatch.name"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <span class="text-[10px] font-bold text-slate-800 leading-tight block">
                    {{ swatch.name }}
                  </span>
                  <!-- Tooltip Arrow -->
                  <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>

            <span class="text-[11px] text-slate-400 italic font-medium block mt-2">
              {{ isEn ? '*Colors upon request' : '*Warna sesuai pemesanan' }}
            </span>
          </div>

          <!-- Quick Drawing Button -->
          <div class="pt-2">
            <button
              type="button"
              @click="emit('open-technical-drawing')"
              class="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-colors cursor-pointer"
            >
              <FileText :size="14" />
              {{ isEn ? 'View Technical Drawing (Hanger)' : 'Lihat Gambar Teknis (Hanger)' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { PintuCategory, PintuModelItem, PintuSceneHotspot } from '~/composables/usePintuProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = defineProps<{
  roomModels: PintuModelItem[]
  bathroomModels: PintuModelItem[]
  activeCategory: PintuCategory
  activeModel: PintuModelItem
  hotspots: PintuSceneHotspot[]
}>()

const emit = defineEmits<{
  (e: 'select-category', category: PintuCategory): void
  (e: 'select-model', model: PintuModelItem): void
  (e: 'open-technical-drawing', category: PintuCategory): void
}>()

const showHotspots = ref(true)
const selectedHotspot = ref<PintuSceneHotspot | null>(null)
const isImageTransitioning = ref(false)

const currentCategoryModels = computed(() => {
  return props.activeCategory === 'ruangan' ? props.roomModels : props.bathroomModels
})

const currentIndex = computed(() => {
  return currentCategoryModels.value.findIndex((m) => m.id === props.activeModel.id)
})

const handleCategoryChange = (category: PintuCategory) => {
  if (props.activeCategory === category) return
  selectedHotspot.value = null
  emit('select-category', category)
}

const handleModelSelect = (model: PintuModelItem) => {
  if (props.activeModel.id === model.id) return
  selectedHotspot.value = null
  isImageTransitioning.value = true
  emit('select-model', model)
  setTimeout(() => {
    isImageTransitioning.value = false
  }, 250)
}

const nextModel = () => {
  const models = currentCategoryModels.value
  const nextIdx = (currentIndex.value + 1) % models.length
  handleModelSelect(models[nextIdx])
}

const prevModel = () => {
  const models = currentCategoryModels.value
  const prevIdx = (currentIndex.value - 1 + models.length) % models.length
  handleModelSelect(models[prevIdx])
}

const toggleHotspot = (hotspot: PintuSceneHotspot) => {
  if (selectedHotspot.value?.id === hotspot.id) {
    selectedHotspot.value = null
  } else {
    selectedHotspot.value = hotspot
  }
}

const getWhatsAppUrl = (model: PintuModelItem) => {
  const roomTypeName = model.category === 'ruangan'
    ? (isEn.value ? 'Bedroom / Interior' : 'Kamar Tidur / Interior')
    : (isEn.value ? 'Bathroom / Wet Area' : 'Kamar Mandi / Area Basah')
  const text = isEn.value
    ? encodeURIComponent(
        `Hello KENCANA Sales Team, I am interested in the KENCANA Door model "${model.name}" for "${roomTypeName}" application. Please provide pricing, dimensions, and stock availability.`
      )
    : encodeURIComponent(
        `Halo Tim Penjualan KENCANA, saya tertarik dengan implementasi Pintu KENCANA tipe "${model.name}" untuk aplikasi "${roomTypeName}". Mohon informasi harga, spesifikasi ukuran, dan ketersediaan stok.`
      )
  return `https://wa.me/6281131158000?text=${text}`
}
</script>

<template>
  <section
    id="virtual-tour"
    class="py-20 md:py-28 bg-gradient-to-b from-slate-50 via-slate-100/70 to-white relative overflow-hidden border-t border-slate-200 scroll-mt-28"
  >
    <!-- Background Architectural Grid Accent -->
    <div class="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:24px_24px]"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <!-- Section Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/80 mb-4">
          <span class="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
          <span class="text-[11px] font-bold tracking-widest uppercase text-red-600">
            Interactive In-Situ Experience
          </span>
        </div>
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          {{ isEn ? 'Real Space Visualization:' : 'Visualisasi Ruang Nyata:' }}
          <span class="text-red-600 block sm:inline"> {{ isEn ? 'KENCANA Door House Tour' : 'House Tour Pintu KENCANA' }}</span>
        </h2>
        <p class="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
          {{ isEn
            ? 'Explore the blend of modern architectural aesthetics and ZINIUM lightweight steel structural integrity for bedroom interiors and absolute waterproof durability in wet bathrooms.'
            : 'Eksplorasi perpaduan estetika arsitektur modern dan keandalan struktural baja ringan ZINIUM pada interior kamar tidur serta ketahanan mutlak area basah kamar mandi.'
          }}
        </p>

        <!-- Room Environment Switcher Tabs -->
        <div class="mt-8 inline-flex flex-col sm:flex-row p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/80 shadow-inner w-full sm:w-auto max-w-md sm:max-w-none">
          <button
            type="button"
            class="flex items-center justify-center sm:justify-start gap-2.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-base font-bold transition-all duration-300 w-full sm:w-auto cursor-pointer"
            :class="
              activeCategory === 'ruangan'
                ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            "
            @click="handleCategoryChange('ruangan')"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" :class="activeCategory === 'ruangan' ? 'text-red-600' : 'text-slate-400'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span>{{ isEn ? 'Bedroom & Interior' : 'Kamar Tidur & Interior' }}</span>
            <span class="text-[11px] sm:text-xs px-2 py-0.5 rounded-full" :class="activeCategory === 'ruangan' ? 'bg-red-100 text-red-700 font-semibold' : 'bg-slate-300 text-slate-700'">
              {{ isEn ? '6 Types' : '6 Tipe' }}
            </span>
          </button>

          <button
            type="button"
            class="flex items-center justify-center sm:justify-start gap-2.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-base font-bold transition-all duration-300 w-full sm:w-auto mt-1 sm:mt-0 cursor-pointer"
            :class="
              activeCategory === 'kamar-mandi'
                ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-900/5'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            "
            @click="handleCategoryChange('kamar-mandi')"
          >
            <svg class="w-4 h-4 sm:w-5 sm:h-5" :class="activeCategory === 'kamar-mandi' ? 'text-blue-600' : 'text-slate-400'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            <span>{{ isEn ? 'Bathroom & Wet Area' : 'Kamar Mandi & Area Basah' }}</span>
            <span class="text-[11px] sm:text-xs px-2 py-0.5 rounded-full" :class="activeCategory === 'kamar-mandi' ? 'bg-blue-100 text-blue-700 font-semibold' : 'bg-slate-300 text-slate-700'">
              {{ isEn ? '6 Types' : '6 Tipe' }}
            </span>
          </button>
        </div>
      </div>

      <!-- Main Showcase Container: Two Column Architectural Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- LEFT / MAIN: Room Viewport (Col 1 to 7) -->
        <div class="lg:col-span-7 flex flex-col items-center">
          <div
            class="relative w-full max-w-md mx-auto aspect-[3/4] bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border-4 border-white ring-1 ring-slate-900/10 group"
          >
            <!-- Room Implementation Image with Non-Destructive Crop (hides static baked-in label pill) -->
            <div class="absolute inset-0 w-full h-full overflow-hidden">
              <img
                :key="activeModel.id"
                :src="activeModel.sceneImage"
                :alt="`Implementasi Pintu Kencana ${activeModel.name} di ${activeModel.sceneRoomName}`"
                class="w-full h-[118%] object-cover object-top transition-opacity duration-300 select-none pointer-events-none"
                :class="isImageTransitioning ? 'opacity-40 scale-[1.01]' : 'opacity-100 scale-100'"
                loading="eager"
              />
            </div>

            <!-- Subtle Room Vignette & Lighting Gradient -->
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20 pointer-events-none"></div>

            <!-- Top Left: Live In-Situ Status Badge -->
            <div class="absolute top-4 left-4 z-20">
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-lg">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{{ activeModel.sceneRoomName }}</span>
              </div>
            </div>

            <!-- Top Right: Hotspot Toggle -->
            <div class="absolute top-4 right-4 z-20">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 text-xs font-bold backdrop-blur-md shadow-lg transition-all duration-200 active:scale-95 cursor-pointer"
                @click="showHotspots = !showHotspots"
                :title="showHotspots ? (isEn ? 'Hide Hotspots' : 'Sembunyikan Hotspot') : (isEn ? 'Show Hotspots' : 'Tampilkan Hotspot')"
              >
                <svg v-if="showHotspots" class="w-3.5 h-3.5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <span>{{ showHotspots ? (isEn ? 'Active Hotspots' : 'Hotspot Aktif') : (isEn ? 'Inactive Hotspots' : 'Hotspot Nonaktif') }}</span>
              </button>
            </div>

            <!-- Interactive Hotspot Pins on the Door -->
            <template v-if="showHotspots">
              <div
                v-for="spot in hotspots"
                :key="spot.id"
                class="absolute z-20 transition-transform duration-300"
                :style="{ top: spot.top, left: spot.left }"
              >
                <button
                  type="button"
                  class="relative flex items-center justify-center w-8 h-8 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 cursor-pointer"
                  @click="toggleHotspot(spot)"
                  :aria-label="spot.title"
                >
                  <!-- Pulse Ripple Effect -->
                  <span class="absolute inline-flex w-full h-full rounded-full bg-red-500 opacity-75 animate-ping"></span>
                  <!-- Pin Core -->
                  <span
                    class="relative inline-flex items-center justify-center w-7 h-7 rounded-full text-white font-bold text-xs shadow-lg transition-transform duration-200"
                    :class="selectedHotspot?.id === spot.id ? 'bg-slate-900 scale-110 ring-2 ring-white' : 'bg-red-600 hover:scale-105'"
                  >
                    +
                  </span>
                </button>
              </div>
            </template>

            <!-- Floating Hotspot Detail Drawer / Tooltip -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 translate-y-2"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 translate-y-2"
            >
              <div
                v-if="selectedHotspot"
                class="absolute bottom-28 left-4 right-4 z-30 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-slate-200"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 mb-1">
                      {{ selectedHotspot.tag }}
                    </span>
                    <h4 class="text-sm font-bold text-slate-900">
                      {{ selectedHotspot.title }}
                    </h4>
                    <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                      {{ selectedHotspot.description }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                    @click="selectedHotspot = null"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </transition>

            <!-- Bottom Floating Overlay: Model Name, Finishing Badge & Quick Nav -->
            <div class="absolute bottom-4 left-4 right-4 z-20">
              <div class="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-white shadow-xl flex items-center justify-between gap-3">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2">
                    <h3 class="text-lg font-black tracking-tight text-white truncate">
                      {{ activeModel.name }}
                    </h3>
                    <span class="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-red-600 text-white truncate">
                      {{ activeModel.badge }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-300 truncate mt-0.5">
                    {{ activeModel.finishType }}
                  </p>
                </div>

                <!-- Next & Prev Controls -->
                <div class="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                    @click="prevModel"
                    :aria-label="isEn ? 'Previous Door' : 'Pintu Sebelumnya'"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    class="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                    @click="nextModel"
                    :aria-label="isEn ? 'Next Door' : 'Pintu Selanjutnya'"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Room Switching Indicator (X of 6 Models) -->
          <div class="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>{{ isEn ? `Model ${currentIndex + 1} of ${currentCategoryModels.length}` : `Model ${currentIndex + 1} dari ${currentCategoryModels.length}` }}</span>
            <div class="flex items-center gap-1">
              <span
                v-for="(m, idx) in currentCategoryModels"
                :key="m.id"
                class="h-1.5 rounded-full transition-all duration-300"
                :class="idx === currentIndex ? 'w-6 bg-red-600' : 'w-1.5 bg-slate-300'"
              ></span>
            </div>
          </div>
        </div>

        <!-- RIGHT: Room Specs, Material Story & Actions (Col 8 to 12) -->
        <div class="lg:col-span-5 flex flex-col gap-6">
          <!-- Atmosphere Narrative Card -->
          <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200">
            <div class="flex items-center justify-between gap-3 mb-4">
              <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                {{ isEn ? 'Room Characteristics' : 'Karakteristik Ruangan' }}
              </span>
              <span class="text-xs text-slate-400 font-mono">
                Model: {{ activeModel.name }}
              </span>
            </div>

            <h3 class="text-2xl font-black text-slate-900 tracking-tight">
              {{ activeModel.sceneRoomName }}
            </h3>

            <p class="mt-3 text-sm text-slate-600 leading-relaxed">
              {{ activeModel.sceneAtmosphere }}
            </p>

            <div class="my-6 border-t border-slate-100"></div>

            <!-- Key In-Situ Advantages -->
            <div class="space-y-3.5">
              <div class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h5 class="text-xs font-bold text-slate-900">{{ isEn ? 'ZINIUM Material Performance' : 'Performa Material ZINIUM' }}</h5>
                  <p class="text-xs text-slate-500 mt-0.5">
                    {{ isEn ? '203 GPa modulus ensures a rigid door leaf, closing precisely without scraping floors or frames.' : 'Modulus 203 GPa menjamin daun pintu kaku, presisi menutup tanpa bergesekan dengan lantai atau kusen.' }}
                  </p>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h5 class="text-xs font-bold text-slate-900">{{ isEn ? 'Tropical Climate Protection' : 'Proteksi Iklim Tropis' }}</h5>
                  <p class="text-xs text-slate-500 mt-0.5">
                    {{ isEn ? '100% immune to termites, mold-resistant, and will not rot from AC condensation or direct water splashing.' : '100% kebal hama rayap, anti jamur, dan tidak lapuk terpapar kelembapan ruangan ber-AC maupun cipratan air basah.' }}
                  </p>
                </div>
              </div>

              <div class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h5 class="text-xs font-bold text-slate-900">{{ isEn ? 'Placement Recommendation' : 'Rekomendasi Penempatan' }}</h5>
                  <p class="text-xs text-slate-500 mt-0.5 font-medium text-slate-700">
                    {{ activeModel.idealFor }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Action CTAs -->
            <div class="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch gap-3">
              <a
                :href="getWhatsAppUrl(activeModel)"
                target="_blank"
                rel="noopener noreferrer"
                class="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/20 transition-all active:scale-[0.98] cursor-pointer"
              >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                <span>{{ isEn ? 'Consult on This Model' : 'Konsultasikan Model Ini' }}</span>
              </a>

              <button
                type="button"
                class="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all cursor-pointer"
                @click="emit('open-technical-drawing', activeCategory)"
              >
                <svg class="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{{ isEn ? 'Technical Drawing' : 'Gambar Teknis' }}</span>
              </button>
            </div>
          </div>

          <!-- Quick Tip Card -->
          <div class="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-2xl p-5 shadow-lg flex items-center gap-4">
            <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div class="text-xs">
              <span class="font-bold block text-sm">{{ isEn ? 'Need Custom Sizes / Project Orders?' : 'Butuh Ukuran Khusus / Custom Proyek?' }}</span>
              <span class="text-red-100 leading-snug">
                {{ isEn
                  ? 'KENCANA doors can be custom-manufactured to fit specific wall opening dimensions for commercial and residential developments.'
                  : 'Pintu KENCANA dapat diproduksi modular mengikuti opening dinding proyek komersial maupun residensial.'
                }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- BOTTOM: Interactive Door Selector Carousel / Strip -->
      <div class="mt-12 pt-8 border-t border-slate-200">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h4 class="text-base sm:text-lg font-extrabold text-slate-900">
              {{ isEn ? 'Select Door Model for This Space:' : 'Pilih Model Pintu untuk Ruangan Ini:' }}
            </h4>
            <p class="text-xs text-slate-500">
              {{ isEn
                ? 'Click any model below to instantly swap the door in the real-space showroom view above.'
                : 'Klik salah satu model di bawah untuk mengganti pintu di tampilan ruang nyata di atas secara instan.'
              }}
            </p>
          </div>
          <span class="text-xs font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100 hidden sm:inline-block">
            {{ isEn ? '6 Design Choices' : '6 Pilihan Desain' }}
          </span>
        </div>

        <!-- Horizontal Scrollable Cards Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <button
            v-for="model in currentCategoryModels"
            :key="model.id"
            type="button"
            class="group relative text-left p-3 rounded-2xl border transition-all duration-300 flex flex-col items-center bg-white cursor-pointer"
            :class="
              activeModel.id === model.id
                ? 'border-red-600 ring-2 ring-red-600/30 shadow-lg -translate-y-1 bg-red-50/20'
                : 'border-slate-200 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5'
            "
            @click="handleModelSelect(model)"
          >
            <!-- Door Studio Cutout Thumbnail -->
            <div class="w-full aspect-[1/2] rounded-xl bg-slate-100/70 p-2 flex items-center justify-center overflow-hidden mb-2 relative">
              <img
                :src="model.image"
                :alt="model.name"
                class="h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <span
                v-if="activeModel.id === model.id"
                class="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-white"
              ></span>
            </div>

            <!-- Model Info -->
            <div class="w-full text-center">
              <h5
                class="text-xs sm:text-sm font-bold truncate transition-colors"
                :class="activeModel.id === model.id ? 'text-red-600' : 'text-slate-900 group-hover:text-red-600'"
              >
                {{ model.name }}
              </h5>
              <span class="text-[10px] text-slate-500 truncate block mt-0.5">
                {{ model.badge }}
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

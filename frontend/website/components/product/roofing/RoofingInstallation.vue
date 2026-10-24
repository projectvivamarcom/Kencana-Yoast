<script setup lang="ts">
import { computed, toRef } from 'vue'
import { Play, Volume2 } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useVideoPreview } from '~/composables/useVideoPreview'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = defineProps<{
  title?: string
  subtitle?: string
  videoUrl?: string
  thumbnail?: string
  steps?: string[]
  safetyWarning?: string
  videoCaption?: string
  productName?: string
  previewSeconds?: number
}>()

const {
  isFullMode,
  isInView,
  containerRef,
  iframeRef,
  videoId,
  previewDuration,
  previewSrc,
  fullSrc,
  startFullVideo
} = useVideoPreview({
  videoUrl: toRef(props, 'videoUrl'),
  defaultVideoId: 'ZFsiq30lcuk',
  previewSeconds: toRef(props, 'previewSeconds')
})

const thumbnailSrc = computed(
  () => props.thumbnail || `https://img.youtube.com/vi/${videoId.value}/maxresdefault.jpg`
)

const displayTitle = computed(() => {
  if (props.title) {
    if (isEn.value) {
      const translated = translateProductText(props.title, locale.value)
      if (translated && translated.toLowerCase() !== props.title.toLowerCase()) return translated
      const lower = props.title.trim().toLowerCase().replace('&amp;', '&')
      if (
        lower === 'panduan & petunjuk instalasi' ||
        lower === 'panduan dan petunjuk instalasi' ||
        lower === 'panduan instalasi' ||
        lower === 'petunjuk pemasangan'
      ) {
        return t('roofing_shared.installation_guide_title') || 'Installation Guide & Instructions'
      }
    }
    return props.title
  }
  if (props.productName) {
    const pName = translateProductText(props.productName, locale.value) || props.productName
    return isEn.value ? `${pName} Installation Guide` : `Petunjuk Pemasangan ${props.productName}`
  }
  return t('roofing_shared.installation_guide_title') || (isEn.value ? 'Installation Guide & Instructions' : 'Panduan & Petunjuk Instalasi')
})

const computedVideoTitle = computed(() => {
  if (props.videoCaption) {
    if (isEn.value) {
      const translated = translateProductText(props.videoCaption, locale.value)
      if (translated && translated.toLowerCase() !== props.videoCaption.toLowerCase()) return translated
    }
    return props.videoCaption
  }
  if (props.productName) {
    const pName = translateProductText(props.productName, locale.value) || props.productName
    return isEn.value ? `How to Install KENCANA ${pName}` : `Petunjuk Pemasangan ${props.productName} KENCANA`
  }
  return t('roofing_shared.installation_guide_title') || (isEn.value ? 'Installation Guide & Instructions' : 'Petunjuk Pemasangan KENCANA')
})
</script>

<template>
  <section id="instalasi" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <span id="Instalasi" class="sr-only"></span>
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Title -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ displayTitle }}
        </h2>
      </div>

      <!-- Centered Video Layout -->
      <div data-reveal="fade-up" data-reveal-delay="100" class="max-w-4xl mx-auto w-full">
        <div
          ref="containerRef"
          class="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md ring-1 ring-slate-200 bg-slate-900 group"
        >
          <!-- 1. Full Player (when clicked to watch with sound) -->
          <iframe
            v-if="isFullMode"
            :src="fullSrc"
            :title="displayTitle"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>

          <!-- 2. Looping Preview Player & Interactive Overlay -->
          <template v-else>
            <!-- Background preview video: muted, autoplaying 0-20s loop -->
            <iframe
              v-if="isInView && previewSrc"
              ref="iframeRef"
              :src="previewSrc"
              :title="computedVideoTitle"
              class="w-full h-full border-0 pointer-events-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            ></iframe>

            <!-- Poster image before in view -->
            <img
              v-else
              :src="thumbnailSrc"
              :alt="computedVideoTitle"
              class="w-full h-full object-cover"
              loading="lazy"
            />

            <!-- Interactive Clickable Overlay to Unmute & Play Full -->
            <button
              type="button"
              @click="startFullVideo"
              class="absolute inset-0 w-full h-full z-10 flex flex-col justify-between p-4 sm:p-6 text-left focus:outline-none cursor-pointer bg-gradient-to-t from-black/80 via-black/20 to-black/30 hover:from-black/85 hover:via-black/15 transition-colors"
              :aria-label="isEn ? 'Play full video with sound' : 'Putar video lengkap dengan suara'"
            >
              <!-- Top bar: Unmute Action -->
              <div class="flex items-center justify-end w-full">
                <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-lg transition-transform duration-200 group-hover:scale-105">
                  <Volume2 :size="14" />
                  <span>{{ isEn ? 'Play with Sound' : 'Putar Bersuara' }}</span>
                </span>
              </div>

              <!-- Center: Play Button Icon -->
              <div class="flex items-center justify-center">
                <span class="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-xl text-[#E31E24] transition-transform duration-200 group-hover:scale-110">
                  <Play :size="24" class="ml-0.5" fill="currentColor" />
                </span>
              </div>

              <!-- Bottom Bar: Title & Subtitle -->
              <div class="space-y-0.5">
                <p class="text-white text-xs sm:text-sm font-bold drop-shadow-sm">
                  {{ computedVideoTitle }}
                </p>
                <p class="text-slate-300 text-[11px] sm:text-xs drop-shadow-sm">
                  {{ isEn ? 'Click to watch full video with audio' : 'Klik untuk menonton panduan lengkap dengan audio' }}
                </p>
              </div>
            </button>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

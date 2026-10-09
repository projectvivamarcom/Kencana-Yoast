<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { t, locale } = useI18n()

// Imported as modules so the bundler resolves and hashes them correctly.
import defaultBannerImage from '~/assets/img/Group-48096920-1.jpg'
import defaultTechnicalImage from '~/assets/img/spekceiling.png'

interface Props {
  bannerText?: string
  highlightText?: string
  technicalImage?: string
  bannerBg?: string
  bannerBgImage?: string
  eyebrow?: string
  align?: 'left' | 'right' | 'center'
  ctaText?: string
  ctaUrl?: string
  buttonLabel?: string
  showButton?: boolean
  bgPosition?: string
  bgSize?: string
  minHeightClass?: string
  overlayClass?: string
  buttonClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  bannerText: '',
  highlightText: '',
  technicalImage: '',
  bannerBg: '',
  bannerBgImage: '',
  eyebrow: '',
  align: 'left',
  ctaText: '',
  ctaUrl: '',
  buttonLabel: '',
  showButton: true,
  bgPosition: 'center',
  bgSize: 'cover',
  minHeightClass: 'min-h-[360px] sm:min-h-[420px] md:min-h-[460px] lg:min-h-[500px]',
  overlayClass: '',
  buttonClass: ''
})

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const instance = getCurrentInstance()
const showTechnicalDrawing = ref(false)

const resolvedBg = computed(() => props.bannerBg || props.bannerBgImage || defaultBannerImage)
const resolvedTechnicalImage = computed(() => props.technicalImage || defaultTechnicalImage)

const bannerStyle = computed(() => ({
  backgroundImage: `url('${resolvedBg.value}')`,
  backgroundColor: '#1e293b',
  backgroundPosition: props.bgPosition || 'center',
  backgroundSize: props.bgSize || 'cover',
  backgroundRepeat: 'no-repeat'
}))

const defaultBannerText = computed(() => {
  return locale.value === 'en'
    ? 'Crafted from high-grade materials with premium finishing, KENCANA Ceiling is the ideal choice for modern interior spaces.'
    : 'Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.'
})

function handleTechnicalDrawingClick() {
  if (instance?.vnode.props?.onOpenTechnicalDrawing) {
    emit('open-technical-drawing')
  } else {
    showTechnicalDrawing.value = true
  }
}
</script>

<template>
  <section
    class="relative w-full flex items-center overflow-hidden border-y border-slate-200/80"
    :class="minHeightClass"
    :style="bannerStyle"
  >
    <!-- Directional gradient: strong on text side for contrast, clear on product side -->
    <div
      v-if="overlayClass !== 'none'"
      class="absolute inset-0 backdrop-blur-[0.5px]"
      :class="overlayClass || (align === 'right' ? 'bg-gradient-to-l from-black/80 via-black/50 to-black/20' : align === 'center' ? 'bg-black/50' : 'bg-gradient-to-r from-black/80 via-black/50 to-black/20')"
    ></div>

    <div
      class="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 lg:py-16 flex flex-col justify-center gap-5 sm:gap-6"
      :class="align === 'right' ? 'items-end text-right' : align === 'center' ? 'items-center text-center' : 'items-start text-left'"
    >
      <div
        class="max-w-2xl space-y-3 sm:space-y-4"
        :class="align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'"
      >
        <!-- Eyebrow Label -->
        <div
          class="flex items-center gap-2"
          :class="align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'"
        >
          <span class="w-6 h-px bg-white/60"></span>
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/90">
            {{ eyebrow || t('product_page.quality_precision') }}
          </span>
        </div>

        <!-- Tagline / Statement -->
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-[1.3] tracking-tight drop-shadow-md">
          {{ bannerText || defaultBannerText }}
          <span v-if="highlightText" class="font-extrabold text-white"> {{ highlightText }}</span>
        </h2>
      </div>

      <!-- Action Buttons -->
      <div
        class="flex flex-wrap items-center gap-3 pt-1"
        :class="align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : 'justify-start'"
      >
        <a
          v-if="ctaUrl"
          :href="ctaUrl"
          target="_blank"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-slate-50 shadow-md hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/40"
        >
          <span>{{ ctaText || t('product_page.consult_now') }}</span>
          <ChevronRight :size="16" class="stroke-[2.5]" />
        </a>

        <button
          v-if="showButton"
          type="button"
          @click="handleTechnicalDrawingClick"
          class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-lg transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4"
          :class="buttonClass || 'text-white bg-white/20 hover:bg-white/30 border border-white/40 backdrop-blur-xs focus:ring-white/30'"
          :aria-label="buttonLabel || t('product_page.view_technical_drawing')"
        >
          <span>{{ buttonLabel || t('product_page.view_technical_drawing') }}</span>
          <ChevronRight :size="16" class="stroke-[2.5]" />
        </button>
      </div>
    </div>
  </section>

  <!-- Technical Drawing Lightbox (Unified with TechnicalDrawingModal) -->
  <TechnicalDrawingModal
    :is-open="showTechnicalDrawing"
    :image-url="resolvedTechnicalImage"
    :title="locale === 'en' ? 'Technical Drawing Specifications' : 'Gambar Teknis Spesifikasi'"
    @close="showTechnicalDrawing = false"
  />
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
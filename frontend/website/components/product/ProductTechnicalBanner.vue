<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ChevronRight, ChevronsRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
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
  verticalPosition?: 'center' | 'bottom'
  ctaText?: string
  ctaUrl?: string
  buttonLabel?: string
  showButton?: boolean
  bgPosition?: string
  bgSize?: string
  minHeightClass?: string
  overlayClass?: string
  buttonClass?: string
  textMaxWidthClass?: string
  containerClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  bannerText: '',
  highlightText: '',
  technicalImage: '',
  bannerBg: '',
  bannerBgImage: '',
  eyebrow: '',
  align: 'left',
  verticalPosition: 'center',
  ctaText: '',
  ctaUrl: '',
  buttonLabel: '',
  showButton: true,
  bgPosition: '',
  bgSize: 'cover',
  minHeightClass: 'min-h-[540px] sm:min-h-[620px] md:min-h-[700px] lg:min-h-[760px]',
  overlayClass: '',
  buttonClass: '',
  textMaxWidthClass: '',
  containerClass: ''
})

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const instance = getCurrentInstance()
const showTechnicalDrawing = ref(false)

const resolvedBg = computed(() => props.bannerBg || props.bannerBgImage || defaultBannerImage)
const resolvedTechnicalImage = computed(() => props.technicalImage || defaultTechnicalImage)

const resolvedBgPosition = computed(() => {
  if (props.bgPosition && props.bgPosition !== 'center') {
    return props.bgPosition
  }
  if (props.align === 'center') {
    return 'center'
  }
  return props.align === 'right' ? 'center left' : 'center right'
})

const bannerStyle = computed(() => ({
  backgroundImage: `url('${resolvedBg.value}')`,
  backgroundColor: '#1e293b',
  backgroundPosition: resolvedBgPosition.value,
  backgroundSize: props.bgSize || 'cover',
  backgroundRepeat: 'no-repeat'
}))

const defaultBannerText = computed(() => {
  return locale.value === 'en'
    ? 'Crafted from high-grade materials with premium finishing, KENCANA Ceiling is the ideal choice for modern interior spaces.'
    : 'Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.'
})

const defaultButtonLabel = computed(() => {
  return locale.value === 'en' ? 'Technical Drawing' : 'Gambar Teknis'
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
    class="relative w-full flex overflow-hidden border-y border-slate-200/80"
    :class="[
      minHeightClass,
      verticalPosition === 'center' ? 'items-center' : 'items-end'
    ]"
    :style="bannerStyle"
  >
    <!-- Directional gradient or subtle dark overlay for text readability -->
    <div
      v-if="overlayClass !== 'none'"
      class="absolute inset-0"
      :class="overlayClass || (align === 'right' ? 'bg-gradient-to-l from-black/50 via-black/20 to-transparent' : align === 'left' ? 'bg-gradient-to-r from-black/35 via-black/10 to-transparent' : 'bg-gradient-to-t from-black/60 via-black/30 to-black/10')"
    ></div>

    <div
      data-reveal="fade-up"
      class="relative z-10 w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-4 sm:gap-5"
      :class="[
        containerClass || 'max-w-[1140px]',
        align === 'right' ? 'items-end text-right' : align === 'left' ? 'items-start text-left' : 'items-center text-center',
        verticalPosition === 'center' ? 'justify-center py-12 sm:py-16 lg:py-20' : 'justify-end pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-14'
      ]"
    >
      <div
        class="space-y-3 sm:space-y-4"
        :class="[
          textMaxWidthClass || (align === 'center' ? 'max-w-[540px] w-full' : 'max-w-[320px] sm:max-w-[340px] w-full'),
          align === 'right' ? 'text-right ml-auto mr-0' : align === 'left' ? 'text-left mr-auto ml-0' : 'text-center mx-auto'
        ]"
      >
        <!-- Eyebrow Label (only shown when explicitly provided) -->
        <div
          v-if="eyebrow"
          class="flex items-center gap-2"
          :class="align === 'right' ? 'justify-end' : align === 'left' ? 'justify-start' : 'justify-center'"
        >
          <span class="w-6 h-px bg-white/60"></span>
          <span class="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-white/90">
            {{ translateProductText(eyebrow, locale) }}
          </span>
        </div>

        <!-- Tagline / Statement: Centered or aligned strictly to the side, small, unbolded matching Gambar 1 -->
        <h2
          class="text-sm sm:text-base md:text-[15px] font-normal sm:font-medium text-white leading-relaxed tracking-normal drop-shadow-sm"
          :class="align === 'right' ? 'text-right' : align === 'left' ? 'text-left' : 'text-center'"
        >
          {{ translateProductText(bannerText, locale) || defaultBannerText }}
          <span v-if="highlightText" class="font-semibold text-white"> {{ translateProductText(highlightText, locale) || highlightText }}</span>
        </h2>
      </div>

      <!-- Action Buttons -->
      <div
        class="w-full flex flex-wrap items-center gap-3 pt-1"
        :class="align === 'right' ? 'justify-end' : align === 'left' ? 'justify-start' : 'justify-center'"
      >
        <a
          v-if="ctaUrl"
          :href="ctaUrl"
          target="_blank"
          class="btn-figma btn-figma-red focus:outline-none focus:ring-4 focus:ring-red-400/40"
        >
          <span>{{ ctaText ? translateProductText(ctaText, locale) : t('product_page.consult_now') }}</span>
          <ChevronRight :size="18" class="stroke-[2.5]" />
        </a>

        <button
          v-if="showButton"
          type="button"
          @click="handleTechnicalDrawingClick"
          class="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap focus:outline-none focus:ring-4 focus:ring-white/40 transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
          :class="buttonClass || 'text-slate-700 bg-white hover:bg-slate-100'"
          :aria-label="buttonLabel ? translateProductText(buttonLabel, locale) : defaultButtonLabel"
        >
          <span>{{ buttonLabel ? translateProductText(buttonLabel, locale) : defaultButtonLabel }}</span>
          <ChevronsRight :size="16" class="text-slate-500 stroke-[2.5]" />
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
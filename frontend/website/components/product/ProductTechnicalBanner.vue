<script setup lang="ts">
import { ref, computed, getCurrentInstance } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { t, locale } = useI18n()

// Imported as modules so the bundler resolves and hashes them correctly.
// Adjust these two paths to match wherever the files actually sit under assets/.
import defaultBannerImage from '~/assets/img/Group-48096920-1.jpg'
import defaultTechnicalImage from '~/assets/img/spekceiling.png'

const props = withDefaults(
  defineProps<{
    bannerText?: string
    technicalImage?: string
    bannerBgImage?: string
    ctaText?: string
    ctaUrl?: string
  }>(),
  {
    bannerText: '',
    technicalImage: '',
    bannerBgImage: '',
    ctaText: '',
    ctaUrl: ''
  }
)

const emit = defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const instance = getCurrentInstance()
const showTechnicalDrawing = ref(false)

// Resolves to the prop if one was passed in, otherwise falls back to the imported default.
const resolvedTechnicalImage = computed(() => props.technicalImage || defaultTechnicalImage)
const bannerStyle = computed(() => ({
  backgroundImage: `url('${props.bannerBgImage || defaultBannerImage}')`,
  backgroundColor: '#1e293b'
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
    class="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[620px] bg-cover bg-center flex items-center overflow-hidden"
    :style="bannerStyle"
  >
    <!-- Directional gradient: strong left for text contrast, clear on the right to show the product -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-6 sm:px-12">
      <div class="max-w-lg space-y-5 sm:space-y-6">
        <!-- Eyebrow Label -->
        <div class="flex items-center gap-2">
          <span class="w-6 h-px bg-white/50"></span>
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/80">
            {{ t('product_page.quality_precision') }}
          </span>
        </div>

        <!-- Tagline / Statement -->
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-[1.3] tracking-tight">
          {{ bannerText || defaultBannerText }}
        </h2>

        <!-- Action Buttons -->
        <div class="flex flex-wrap items-center gap-3">
          <a
            v-if="ctaUrl"
            :href="ctaUrl"
            target="_blank"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/30"
          >
            <span>{{ ctaText || t('product_page.consult_now') }}</span>
            <ChevronRight :size="16" class="stroke-[2.5]" />
          </a>

          <button
            v-if="!ctaUrl || technicalImage"
            type="button"
            @click="handleTechnicalDrawingClick"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-white/20 hover:bg-white/30 border border-white/40 shadow-lg transition-all duration-200 focus:outline-none"
            :aria-label="t('product_page.technical_drawing')"
          >
            <span>{{ t('product_page.view_technical_drawing') }}</span>
            <ChevronRight :size="16" class="stroke-[2.5]" />
          </button>
        </div>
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
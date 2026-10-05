<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
// Gambar ada di frontend/website/assets/img (bukan public), jadi harus di-import
// supaya diproses Vite/Nuxt dan mendapat URL yang valid.
import springBgDefault from '~/assets/img/SPRING.jpg'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const props = withDefaults(
  defineProps<{
    bannerBg?: string // opsional; kalau kosong atau gagal dimuat, pakai SPRING.jpg dari assets
    bannerText?: string
    /** CSS object-position untuk gambar, contoh: 'center top', '50% 30%', 'center bottom' */
    bgPosition?: string
  }>(),
  {
    bannerBg: undefined,
    bannerText: undefined,
    bgPosition: 'center top'
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const customFailed = ref(false)
const imgFailed = ref(false)

// Pakai gambar dari prop dulu; kalau gagal, pakai SPRING.jpg dari assets
const bgSrc = computed(() =>
  props.bannerBg && !customFailed.value ? props.bannerBg : springBgDefault
)

const onImgError = () => {
  if (props.bannerBg && !customFailed.value) {
    console.warn('[GreenhouseTechnicalBanner] banner-bg gagal dimuat, pakai SPRING.jpg:', props.bannerBg)
    customFailed.value = true
    return
  }
  imgFailed.value = true
  console.warn('[GreenhouseTechnicalBanner] SPRING.jpg juga gagal dimuat:', springBgDefault)
}
</script>

<template>
  <section
    class="relative w-full min-h-[300px] sm:min-h-[380px] md:min-h-[460px] lg:min-h-[520px] flex items-center overflow-hidden border-y border-slate-200 bg-slate-800"
  >
    <!-- Background image -->
    <img
      v-if="!imgFailed"
      :key="bgSrc"
      :src="bgSrc"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 w-full h-full object-cover"
      :style="{ objectPosition: bgPosition }"
      loading="lazy"
      decoding="async"
      @error="onImgError"
    />

    <!-- Overlay gradasi: gelap di kiri (area teks), hampir transparan di kanan -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-12 py-12 flex flex-col items-start justify-center gap-6">
      <!-- Tagline / Statement -->
      <div class="max-w-2xl text-left space-y-2">
        <h2 v-if="bannerText" class="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          {{ bannerText }}
        </h2>
        <h2 v-else class="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal text-white leading-relaxed tracking-tight drop-shadow-md">
          <template v-if="locale === 'en'">
            With spring clips, you can install UV plastic <b class="font-bold text-white">neatly and firmly,</b> with precision clamping methods.
          </template>
          <template v-else>
            Dengan spring clip, Anda bisa memasang <br class="hidden sm:inline" />
            plastik UV dengan <b class="font-bold text-white">rapi dan kuat,</b> <br class="hidden sm:inline" />
            dengan metode penjepitan presisi.
          </template>
        </h2>
      </div>

      <!-- Action Button: Open Lightbox Gambar Teknis -->
      <div>
        <button
          type="button"
          class="inline-flex items-center gap-2.5 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-[#696969] bg-white hover:bg-slate-50 active:bg-slate-100 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-white/40"
          :aria-label="t('product_page.technical_drawing')"
          @click="$emit('open-technical-drawing')"
        >
          <span>{{ t('product_page.technical_drawing') }}</span>
          <div class="flex items-center text-[#696969]">
            <ChevronRight :size="16" class="-mr-1.5 stroke-[2.5]" />
            <ChevronRight :size="16" class="stroke-[2.5]" />
          </div>
        </button>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { Play, CheckCircle2 } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const props = defineProps<{
  videoUrl: string
  thumbnail?: string
  steps?: string[]
}>()

const isPlaying = ref(false)

const videoId = computed(() => {
  const match = props.videoUrl.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
  return match ? match[1] : ''
})

const thumbnailSrc = computed(
  () => props.thumbnail || `https://img.youtube.com/vi/${videoId.value}/maxresdefault.jpg`
)

const embedSrc = computed(() => `https://www.youtube.com/embed/${videoId.value}?autoplay=1&rel=0&modestbranding=1`)

const defaultSteps = computed(() => {
  return locale.value === 'en' ? [
    'Measure and mark ceiling area according to frame layout',
    'Install hollow frame as panel support foundation',
    'Interlock 3D ceiling panels sequentially',
    'Lock joints neatly and with precision'
  ] : [
    'Ukur dan tandai area plafon sesuai rangka',
    'Pasang rangka hollow sebagai dudukan panel',
    'Kaitkan panel ceiling 3D secara berurutan',
    'Kunci sambungan hingga rapi dan presisi'
  ]
})
</script>

<template>
  <section id="Instalasi" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">

      <!-- Section Title -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ t('product_page.installation_guide') }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ t('product_page.easy_installation') }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ t('product_page.follow_guide') }}
        </p>
      </div>

      <!-- Two-column layout: video + steps -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-center">

        <!-- Video (3/5 width on desktop) -->
        <div class="lg:col-span-3">
          <div class="relative w-full aspect-video rounded-xl overflow-hidden shadow-sm ring-1 ring-slate-200 bg-slate-900">
            <button
              v-if="!isPlaying"
              type="button"
              @click="isPlaying = true"
              class="group absolute inset-0 w-full h-full focus:outline-none"
              :aria-label="t('product_page.installation_guide')"
            >
              <img
                :src="thumbnailSrc"
                alt="Installation Guide"
                class="w-full h-full object-cover"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

              <div class="absolute inset-0 flex items-center justify-center">
                <span class="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-md transition-transform duration-200 group-hover:scale-110">
                  <Play :size="22" class="text-[#B3000B] ml-0.5" fill="currentColor" />
                </span>
              </div>

              <div class="absolute bottom-0 left-0 right-0 px-4 py-3 sm:px-5 sm:py-4">
                <p class="text-white text-xs sm:text-sm font-semibold drop-shadow-sm">
                  {{ locale === 'en' ? 'How to Install KENCANA 3D Ceiling' : 'Cara Pasang Ceiling 3D KENCANA' }}
                </p>
              </div>
            </button>

            <iframe
              v-else
              :src="embedSrc"
              :title="locale === 'en' ? 'Installation Guide Video' : 'Video Panduan Instalasi'"
              class="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
        </div>

        <!-- Steps summary (2/5 width on desktop) -->
        <div class="lg:col-span-2 space-y-4">
          <h3 class="text-sm sm:text-base font-bold text-slate-800">
            {{ t('product_page.installation_steps') }}
          </h3>
          <ul class="space-y-3">
            <li
              v-for="(step, idx) in (steps && steps.length ? steps : defaultSteps)"
              :key="idx"
              class="flex items-start gap-2.5"
            >
              <CheckCircle2 :size="16" class="text-[#B3000B] mt-0.5 shrink-0" />
              <span class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {{ step }}
              </span>
            </li>
          </ul>
          <p class="text-[11px] sm:text-xs text-slate-400 leading-relaxed pt-1">
            {{ t('product_page.need_help') }}
          </p>
        </div>

      </div>
    </div>
  </section>
</template>
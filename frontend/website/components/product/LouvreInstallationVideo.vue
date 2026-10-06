<script setup lang="ts">
import { ref, computed } from 'vue'
import { Play, CheckCircle2 } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = defineProps<{
  videoUrl: string
  thumbnail?: string
  steps?: string[]
}>()

const isPlaying = ref(false)

const videoId = computed(() => {
  const match = props.videoUrl.match(/embed\/([a-zA-Z0-9_-]+)/)
  return match ? match[1] : ''
})

const thumbnailSrc = computed(
  () => props.thumbnail || `https://img.youtube.com/vi/${videoId.value}/maxresdefault.jpg`
)

const embedSrc = computed(() => `${props.videoUrl}?autoplay=1&rel=0&modestbranding=1`)

const defaultSteps = computed(() => isEn.value ? [
  'Measure and mark wall or window opening areas accurately',
  'Install mounting frame according to opening dimensions',
  'Arrange louver blades sequentially and with precision',
  'Lock each connection securely for durability'
] : [
  'Ukur dan tandai area bukaan dinding atau jendela',
  'Pasang rangka dudukan sesuai dimensi bukaan',
  'Susun bilah kisi louvre secara berurutan dan presisi',
  'Kunci setiap sambungan hingga rapi dan kokoh',
])
</script>

<template>
  <section id="Instalasi" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">

      <!-- Section Title -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ isEn ? 'Installation Guide' : 'Panduan Instalasi' }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Precise & Easy Installation' : 'Pemasangan yang Presisi & Mudah' }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ isEn
            ? 'Follow official KENCANA guidelines for neat, rapid, and durable Louvre blade assembly.'
            : 'Ikuti panduan resmi KENCANA untuk pemasangan bilah kisi Louvre yang rapi, cepat, dan tahan lama.' }}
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
              :aria-label="isEn ? 'Play Louvre installation guide video' : 'Putar video panduan instalasi Louvre'"
            >
              <img
                :src="thumbnailSrc"
                :alt="isEn ? 'KENCANA Louvre Installation Guide' : 'Panduan Instalasi Louvre KENCANA'"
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
                  {{ isEn ? 'How to Install KENCANA Louvre' : 'Cara Pasang Louvre KENCANA' }}
                </p>
              </div>
            </button>

            <iframe
              v-else
              :src="embedSrc"
              :title="isEn ? 'KENCANA Louvre Installation Guide Video' : 'Video Panduan Instalasi Louvre KENCANA'"
              class="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
        </div>

        <!-- Steps summary (2/5 width on desktop) -->
        <div class="lg:col-span-2 space-y-4">
          <h3 class="text-sm sm:text-base font-bold text-slate-800">
            {{ isEn ? 'Installation Steps' : 'Tahapan Pemasangan' }}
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
            {{ isEn
              ? 'Need technical support? Contact official KENCANA applicators in your region.'
              : 'Butuh bantuan teknis? Hubungi tim aplikator resmi KENCANA di area Anda.' }}
          </p>
        </div>

      </div>
    </div>
  </section>
</template>
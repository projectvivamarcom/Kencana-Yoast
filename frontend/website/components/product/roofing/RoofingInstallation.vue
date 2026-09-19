<script setup lang="ts">
import { ref, computed } from 'vue'
import { Play, ShieldAlert } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    videoUrl?: string
    thumbnail?: string
    steps: string[]
    safetyWarning?: string
    videoCaption?: string
  }>(),
  {
    title: 'Panduan & Petunjuk Instalasi',
    subtitle: 'Ikuti panduan resmi teknisi KENCANA® untuk hasil perakitan atap yang presisi, kedap air 100%, dan tahan lama.',
    videoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
    safetyWarning: 'Peringatan Keselamatan: Jangan menggunakan mesin gerinda potong gesek panas untuk memotong lembaran agar lapisan Zinium® tidak hangus dan terkorosi. Gunakan gunting baja ringan manual atau nibbler.',
    videoCaption: 'Video Tutorial: Petunjuk Pemasangan KENCANA®'
  }
)

const isPlaying = ref(false)

const videoId = computed(() => {
  const match = props.videoUrl.match(/(?:embed\/|v=|youtu\.be\/)([a-zA-Z0-9_-]+)/)
  return match ? match[1] : 'N5GcDnf1gok'
})

const thumbnailSrc = computed(
  () => props.thumbnail || `https://img.youtube.com/vi/${videoId.value}/maxresdefault.jpg`
)

const embedSrc = computed(() => `https://www.youtube-nocookie.com/embed/${videoId.value}?autoplay=1&rel=0&modestbranding=1`)
</script>

<template>
  <section id="Instalasi" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
      <!-- Section Title -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          Panduan &amp; Video Instalasi
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ subtitle }}
        </p>
      </div>

      <!-- Two-column layout: video + steps -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-center">
        <!-- Video (3/5 width on desktop) -->
        <div class="lg:col-span-3">
          <div class="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md ring-1 ring-slate-200 bg-slate-900">
            <button
              v-if="!isPlaying"
              type="button"
              @click="isPlaying = true"
              class="group absolute inset-0 w-full h-full focus:outline-none cursor-pointer"
              aria-label="Putar video petunjuk pemasangan"
            >
              <img
                :src="thumbnailSrc"
                alt="Video Petunjuk Pemasangan Atap KENCANA"
                class="w-full h-full object-cover"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

              <div class="absolute inset-0 flex items-center justify-center">
                <span class="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-xl transition-transform duration-200 group-hover:scale-110">
                  <Play :size="24" class="text-[#E31E24] ml-0.5" fill="currentColor" />
                </span>
              </div>

              <div class="absolute bottom-0 left-0 right-0 px-4 py-3 sm:px-6 sm:py-4">
                <p class="text-white text-xs sm:text-sm font-bold drop-shadow-sm">
                  {{ videoCaption }}
                </p>
              </div>
            </button>

            <iframe
              v-else
              :src="embedSrc"
              title="Petunjuk Pemasangan Atap KENCANA"
              class="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
        </div>

        <!-- Steps summary (2/5 width on desktop) -->
        <div class="lg:col-span-2 space-y-4">
          <h3 class="text-base sm:text-lg font-bold text-slate-900">
            Tahapan Pemasangan Standar
          </h3>
          <ul class="space-y-3">
            <li
              v-for="(step, idx) in steps"
              :key="idx"
              class="flex items-start gap-3 text-xs sm:text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/70"
            >
              <span class="flex-shrink-0 w-6 h-6 rounded-full bg-[#E31E24] text-white font-extrabold text-[11px] flex items-center justify-center">
                {{ idx + 1 }}
              </span>
              <span class="pt-0.5 leading-snug">{{ step }}</span>
            </li>
          </ul>

          <!-- Safety Callout in Pure HTML Code -->
          <div v-if="safetyWarning" class="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5">
            <ShieldAlert class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p class="text-[11px] sm:text-xs text-amber-800 leading-relaxed">
              <strong>Peringatan Keselamatan:</strong> {{ safetyWarning }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

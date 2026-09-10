<script setup lang="ts">
import { ref } from 'vue'
import { ChevronRight, X, Download } from 'lucide-vue-next'

defineProps<{
  bannerText?: string
  technicalImage?: string
}>()

const showTechnicalDrawing = ref(false)

function openModal() {
  showTechnicalDrawing.value = true
}

function closeModal() {
  showTechnicalDrawing.value = false
}
</script>

<template>
  <section
    class="relative w-full min-h-[420px] sm:min-h-[520px] lg:min-h-[620px] bg-cover bg-center flex items-end overflow-hidden"
    style="background-image: url('/assets/img/Group-48096920-1.jpg'); background-color: #1e293b;"
  >
    <!-- Gradient overlay: stronger at bottom for text legibility, fading upward -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>

    <div class="relative z-10 w-full max-w-[1246px] mx-auto px-6 sm:px-12 pb-10 sm:pb-14 lg:pb-16">
      <div class="max-w-xl space-y-5 sm:space-y-6">
        <!-- Eyebrow Label -->
        <span class="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-white/70">
          Kualitas &amp; Presisi
        </span>

        <!-- Tagline / Statement -->
        <h2 class="text-lg sm:text-2xl lg:text-3xl font-semibold text-white leading-snug tracking-tight drop-shadow-sm">
          Dibuat dari material berkualitas tinggi dengan finishing premium,
          <span class="font-bold">KENCANA Ceiling</span> adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.
        </h2>

        <!-- Action Button -->
        <button
          type="button"
          @click="openModal"
          class="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-bold text-slate-800 bg-white hover:bg-slate-50 shadow-md hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/30"
          aria-label="Buka Gambar Teknis Spek Ceiling 3D"
        >
          <span>Lihat Gambar Teknis</span>
          <ChevronRight :size="16" class="stroke-[2.5]" />
        </button>
      </div>
    </div>
  </section>

  <!-- Technical Drawing Lightbox -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="showTechnicalDrawing"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
        @click.self="closeModal"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"></div>

        <!-- Modal Card: sized to content, not full screen -->
        <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden" @click.stop>
          <!-- Header -->
          <div class="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-100">
            <span class="text-xs sm:text-sm font-semibold text-slate-700">
              Gambar Teknis
            </span>
            <button
              type="button"
              @click="closeModal"
              class="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Tutup"
            >
              <X :size="18" />
            </button>
          </div>

          <!-- Image -->
          <div class="bg-slate-50 flex items-center justify-center p-4 sm:p-6 max-h-[70vh] overflow-auto">
            <img
              :src="technicalImage || '/assets/img/spesifikasi-ceiling-2.png'"
              alt="Spesifikasi Gambar Teknis Ceiling 3D KENCANA"
              class="max-w-full max-h-[60vh] object-contain"
            />
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-slate-100 bg-white">
            <span class="text-[10px] sm:text-xs text-slate-400">
              PT Kencana Maju Bersama &mdash; Dokumen Teknis Resmi
            </span>
            <a
              :href="technicalImage || '/assets/img/spesifikasi-ceiling-2.png'"
              download
              class="flex items-center gap-1.5 text-[10px] sm:text-xs font-semibold text-slate-500 hover:text-[#B3000B] transition-colors"
            >
              <Download :size="14" />
              Unduh Gambar Teknis
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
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
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'

interface Props {
  imageSrc?: string
  altText?: string
  targetUrl?: string
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  imageSrc: '/images/promo/promo-banner.webp',
  altText: 'Promo KENCANA Ahlinya Baja Ringan #tidakTIPUTIPU',
  targetUrl: '/perusahaan',
  delay: 400
})

const isOpen = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const PROMO_SESSION_KEY = 'kencana_promo_dismissed_session'

const openPopup = () => {
  isOpen.value = true
  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

const closePopup = () => {
  isOpen.value = false
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(PROMO_SESSION_KEY, 'true')
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isOpen.value) {
    closePopup()
  }
}

const handleBannerClick = () => {
  closePopup()
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
  }

  // Tampilkan popup dengan delay halus setelah halaman termuat
  if (typeof window !== 'undefined' && sessionStorage.getItem(PROMO_SESSION_KEY)) return
  timer = setTimeout(() => {
    openPopup()
  }, props.delay)
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeyDown)
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (timer) {
    clearTimeout(timer)
  }
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isOpen"
          class="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-[2px]"
          @click.self="closePopup"
          aria-modal="true"
          role="dialog"
        >
          <!-- Modal Card Container -->
          <Transition
            enter-active-class="transition duration-300 cubic-bezier(0.16, 1, 0.3, 1)"
            enter-from-class="opacity-0 scale-90 translate-y-3"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 translate-y-2"
          >
            <div
              v-if="isOpen"
              class="relative w-full max-w-[540px] md:max-w-[620px] mx-auto filter drop-shadow-2xl"
            >
              <!-- Close Button (Pojok Kanan Atas) -->
              <button
                type="button"
                @click="closePopup"
                aria-label="Tutup promo"
                title="Tutup"
                class="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-30 flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-slate-700 hover:text-red-600 shadow-xl border border-slate-200/90 hover:bg-slate-50 transition-all duration-200 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
              >
                <X class="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
              </button>

              <!-- Promo Content (Banner Image Link) -->
              <NuxtLink
                :to="targetUrl"
                @click="handleBannerClick"
                class="block relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-white border border-slate-200/50 group cursor-pointer focus:outline-none focus:ring-4 focus:ring-red-500/30 transition-transform duration-300 hover:scale-[1.015]"
              >
                <img
                  :src="imageSrc"
                  :alt="altText"
                  class="w-full h-auto object-contain block"
                  width="955"
                  height="547"
                  loading="eager"
                />
              </NuxtLink>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>


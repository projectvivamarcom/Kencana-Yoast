<script setup lang="ts">
import { onMounted } from 'vue'
import { Cookie, Check } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useCookieConsent } from '~/composables/useCookieConsent'

const { t } = useI18n()
const { isBannerVisible, initConsent, acceptAll, declineAll } = useCookieConsent()

onMounted(() => {
  initConsent()
})
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-300 ease-out"
    leave-active-class="transition-all duration-200 ease-in"
    enter-from-class="opacity-0 translate-y-full"
    enter-to-class="opacity-100 translate-y-0"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-full"
  >
    <aside
      v-if="isBannerVisible"
      role="dialog"
      aria-live="polite"
      aria-labelledby="cookie-consent-title"
      class="fixed inset-x-0 bottom-0 z-[1000010] font-sans bg-slate-950/95 backdrop-blur-md text-white border-t-[3px] border-[#E3000F] shadow-[0_-12px_40px_rgba(0,0,0,0.38)]"
    >
      <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 lg:gap-8">
          <!-- Left: Icon + Standard Cookie Copy -->
          <div class="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-[#E3000F]/15 border border-[#E3000F]/40 text-[#ff4d58] flex items-center justify-center shrink-0">
              <Cookie class="w-5 h-5" />
            </div>

            <div class="flex-1 min-w-0">
              <h2
                id="cookie-consent-title"
                class="text-sm sm:text-[15px] font-extrabold text-white tracking-tight"
              >
                {{ t('cookie_consent.title') }}
              </h2>
              <p class="mt-0.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-3xl">
                {{ t('cookie_consent.description') }}
              </p>
            </div>
          </div>

          <!-- Right: Action Buttons -->
          <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              @click="declineAll"
              class="px-4 py-2.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white font-semibold text-xs sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap"
            >
              {{ t('cookie_consent.decline_all') }}
            </button>
            <button
              type="button"
              @click="acceptAll"
              class="px-5 py-2.5 rounded-xl bg-[#E3000F] hover:bg-[#ff1a28] text-white font-bold text-xs sm:text-[13px] shadow-[0_6px_20px_rgba(227,0,15,0.45)] hover:shadow-[0_8px_24px_rgba(227,0,15,0.6)] transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Check class="w-4 h-4 shrink-0" />
              <span>{{ t('cookie_consent.accept_all') }}</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  </Transition>
</template>

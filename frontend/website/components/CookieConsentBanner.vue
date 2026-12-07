<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { Cookie, Check, SlidersHorizontal, X } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useCookieConsent } from '~/composables/useCookieConsent'
import CookiePreferencesModal from '~/components/CookiePreferencesModal.vue'

const route = useRoute()
const { t } = useI18n()
const {
  isBannerVisible,
  isPreferencesModalOpen,
  initConsent,
  acceptAll,
  openPreferencesModal,
  dismissBannerTemporarily,
  onRouteNavigate
} = useCookieConsent()

onMounted(() => {
  initConsent()
})

// Re-show the banner on every page navigation while consent has not been saved yet
watch(
  () => route.fullPath,
  (newPath, oldPath) => {
    if (oldPath !== undefined && newPath !== oldPath) {
      onRouteNavigate()
    }
  }
)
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
      v-if="isBannerVisible && !isPreferencesModalOpen"
      role="dialog"
      aria-live="polite"
      aria-labelledby="cookie-consent-title"
      class="cookie-banner fixed inset-x-0 bottom-0 font-sans text-white"
    >
      <!-- Close (X) pinned cleanly at the top-right corner of the banner bar -->
      <button
        type="button"
        @click="dismissBannerTemporarily"
        :aria-label="t('cookie_consent.close_banner')"
        :title="t('cookie_consent.close_banner')"
        class="cookie-banner-close"
      >
        <X class="w-4 h-4" />
      </button>

      <div class="cookie-banner-inner max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-8">
          <!-- Left: Icon + Copy -->
          <div class="flex items-start sm:items-center gap-3.5 flex-1 min-w-0 pr-8 lg:pr-0">
            <div class="cookie-banner-icon shrink-0">
              <Cookie class="w-5 h-5" />
            </div>

            <div class="flex-1 min-w-0">
              <h2
                id="cookie-consent-title"
                class="text-sm sm:text-[15px] font-bold text-white tracking-tight"
              >
                {{ t('cookie_consent.title') }}
              </h2>
              <p class="mt-1 text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-3xl">
                {{ t('cookie_consent.description') }}
              </p>
            </div>
          </div>

          <!-- Right: Manage Cookie + Accept All -->
          <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              @click="openPreferencesModal"
              class="cookie-btn-secondary inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <SlidersHorizontal class="w-3.5 h-3.5 shrink-0" />
              <span>{{ t('cookie_consent.manage_cookies') }}</span>
            </button>
            <button
              type="button"
              @click="acceptAll"
              class="cookie-btn-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Check class="w-4 h-4 shrink-0" />
              <span>{{ t('cookie_consent.accept_all') }}</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  </Transition>

  <CookiePreferencesModal />
</template>

<style scoped>
.cookie-banner {
  z-index: 1000010;
  background: rgba(11, 17, 32, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 2px solid #e3000f;
  box-shadow: 0 -10px 36px rgba(0, 0, 0, 0.36);
}

.cookie-banner-inner {
  padding-right: 3.25rem;
}

@media (min-width: 1360px) {
  .cookie-banner-inner {
    padding-right: 2rem;
  }
}

.cookie-banner-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(227, 0, 15, 0.14);
  border: 1px solid rgba(227, 0, 15, 0.35);
  color: #ff5a65;
}

.cookie-btn-secondary {
  height: 2.5rem;
  padding: 0 1.125rem;
  border-radius: 0.625rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.cookie-btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(226, 232, 240, 0.55);
  color: #ffffff;
}

.cookie-btn-primary {
  height: 2.5rem;
  padding: 0 1.25rem;
  border-radius: 0.625rem;
  border: 1px solid #e3000f;
  background: #e3000f;
  color: #ffffff;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(227, 0, 15, 0.35);
  transition: all 0.18s ease;
}

.cookie-btn-primary:hover {
  background: #c8000d;
  border-color: #c8000d;
  box-shadow: 0 6px 18px rgba(227, 0, 15, 0.48);
}

.cookie-banner-close {
  position: absolute;
  top: 0.625rem;
  right: 0.75rem;
  z-index: 2;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.18s ease;
}

.cookie-banner-close:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.14);
}
</style>

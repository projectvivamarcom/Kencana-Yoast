<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { X } from 'lucide-vue-next'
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
      class="cookie-banner fixed inset-x-0 bottom-0 font-sans"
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

      <div class="cookie-banner-inner max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-10">
          <!-- Left: Architectural Red Accent Bar + Clean Typography -->
          <div class="cookie-banner-copy flex-1 min-w-0 pr-8 lg:pr-0">
            <h2
              id="cookie-consent-title"
              class="text-sm sm:text-[15px] font-bold text-slate-900 tracking-tight"
            >
              {{ t('cookie_consent.title') }}
            </h2>
            <p class="mt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-2xl">
              {{ t('cookie_consent.description') }}
            </p>
          </div>

          <!-- Right: Crisp Corporate Actions -->
          <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              @click="openPreferencesModal"
              class="cookie-btn-secondary inline-flex items-center justify-center whitespace-nowrap"
            >
              {{ t('cookie_consent.manage_cookies') }}
            </button>
            <button
              type="button"
              @click="acceptAll"
              class="cookie-btn-primary inline-flex items-center justify-center whitespace-nowrap"
            >
              {{ t('cookie_consent.accept_all') }}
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
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid #e2e8f0;
  box-shadow: 0 -10px 36px rgba(15, 23, 42, 0.1);
}

.cookie-banner-inner {
  padding-right: 3.25rem;
}

@media (min-width: 1360px) {
  .cookie-banner-inner {
    padding-right: 2rem;
  }
}

.cookie-banner-copy {
  border-left: 3px solid #e3000f;
  padding-left: 0.875rem;
}

.cookie-btn-secondary {
  height: 2.375rem;
  padding: 0 1.125rem;
  border-radius: 0.375rem;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.cookie-btn-secondary:hover {
  background: #f8fafc;
  border-color: #94a3b8;
  color: #0f172a;
}

.cookie-btn-primary {
  height: 2.375rem;
  padding: 0 1.375rem;
  border-radius: 0.375rem;
  border: 1px solid #e3000f;
  background: #e3000f;
  color: #ffffff;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
}

.cookie-btn-primary:hover {
  background: #b3000b;
  border-color: #b3000b;
}

.cookie-banner-close {
  position: absolute;
  top: 0.75rem;
  right: 0.875rem;
  z-index: 2;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.16s ease;
}

.cookie-banner-close:hover {
  color: #0f172a;
  background: #f1f5f9;
}
</style>

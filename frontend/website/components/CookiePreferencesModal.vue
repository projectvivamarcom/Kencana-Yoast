<script setup lang="ts">
import { reactive, watch, onMounted, onUnmounted } from 'vue'
import { X, Lock } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useCookieConsent } from '~/composables/useCookieConsent'

const { t } = useI18n()
const {
  preferences,
  isPreferencesModalOpen,
  closePreferencesModal,
  savePreferences
} = useCookieConsent()

const draft = reactive({
  analytics: false,
  marketing: false
})

const syncDraft = () => {
  draft.analytics = Boolean(preferences.value.analytics)
  draft.marketing = Boolean(preferences.value.marketing)
}

watch(isPreferencesModalOpen, (open) => {
  if (open) {
    syncDraft()
    if (import.meta.client) {
      document.body.style.overflow = 'hidden'
    }
  } else if (import.meta.client) {
    document.body.style.overflow = ''
  }
})

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isPreferencesModalOpen.value) {
    closePreferencesModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})

const handleDone = () => {
  savePreferences({
    analytics: draft.analytics,
    marketing: draft.marketing
  })
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      leave-active-class="transition-opacity duration-150 ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isPreferencesModalOpen"
        class="cookie-modal-backdrop fixed inset-0 flex items-center justify-center p-4 sm:p-6 font-sans"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-modal-title"
        @click.self="closePreferencesModal"
      >
        <div class="cookie-modal-card w-full bg-white text-slate-800 rounded-xl flex flex-col overflow-hidden border border-slate-200">
          <!-- Header -->
          <div class="px-6 sm:px-7 py-5 flex items-start justify-between gap-4 border-b border-slate-200 bg-white shrink-0">
            <div class="cookie-modal-header-copy">
              <h2
                id="cookie-modal-title"
                class="text-base sm:text-lg font-bold text-slate-900 leading-snug"
              >
                {{ t('cookie_consent.modal_title') }}
              </h2>
              <p class="mt-0.5 text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                {{ t('cookie_consent.modal_subtitle') }}
              </p>
            </div>

            <button
              type="button"
              @click="closePreferencesModal"
              :aria-label="t('common.close')"
              class="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Body: Cookie Groups -->
          <div class="cookie-modal-body px-6 sm:px-7 py-5 space-y-3.5 bg-white">
            <!-- 1. ESSENTIAL -->
            <section class="cookie-group-card">
              <div class="flex items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-sm sm:text-[15px] font-bold text-slate-900">
                    {{ t('cookie_consent.groups.essential.title') }}
                  </h3>
                  <span class="cookie-pill cookie-pill--locked">
                    <Lock class="w-2.5 h-2.5" />
                    <span>{{ t('cookie_consent.always_active') }}</span>
                  </span>
                </div>

                <!-- Disabled Locked Toggle -->
                <button
                  type="button"
                  role="switch"
                  aria-checked="true"
                  disabled
                  :aria-label="t('cookie_consent.groups.essential.title')"
                  class="cookie-switch cookie-switch--locked shrink-0"
                >
                  <span aria-hidden="true" class="cookie-switch-knob cookie-switch-knob--on" />
                </button>
              </div>

              <p class="mt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {{ t('cookie_consent.groups.essential.description') }}
              </p>
            </section>

            <!-- 2. MARKETING -->
            <section class="cookie-group-card">
              <div class="flex items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-sm sm:text-[15px] font-bold text-slate-900">
                    {{ t('cookie_consent.groups.marketing.title') }}
                  </h3>
                  <span :class="['cookie-pill', draft.marketing ? 'cookie-pill--on' : 'cookie-pill--off']">
                    {{ draft.marketing ? t('cookie_consent.active') : t('cookie_consent.inactive') }}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  :aria-checked="draft.marketing"
                  :aria-label="t('cookie_consent.groups.marketing.title')"
                  @click="draft.marketing = !draft.marketing"
                  :class="['cookie-switch shrink-0', draft.marketing ? 'cookie-switch--on' : 'cookie-switch--off']"
                >
                  <span
                    aria-hidden="true"
                    :class="['cookie-switch-knob', draft.marketing ? 'cookie-switch-knob--on' : 'cookie-switch-knob--off']"
                  />
                </button>
              </div>

              <p class="mt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {{ t('cookie_consent.groups.marketing.description') }}
              </p>
            </section>

            <!-- 3. ANALYTICS -->
            <section class="cookie-group-card">
              <div class="flex items-center justify-between gap-4">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-sm sm:text-[15px] font-bold text-slate-900">
                    {{ t('cookie_consent.groups.analytics.title') }}
                  </h3>
                  <span :class="['cookie-pill', draft.analytics ? 'cookie-pill--on' : 'cookie-pill--off']">
                    {{ draft.analytics ? t('cookie_consent.active') : t('cookie_consent.inactive') }}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  :aria-checked="draft.analytics"
                  :aria-label="t('cookie_consent.groups.analytics.title')"
                  @click="draft.analytics = !draft.analytics"
                  :class="['cookie-switch shrink-0', draft.analytics ? 'cookie-switch--on' : 'cookie-switch--off']"
                >
                  <span
                    aria-hidden="true"
                    :class="['cookie-switch-knob', draft.analytics ? 'cookie-switch-knob--on' : 'cookie-switch-knob--off']"
                  />
                </button>
              </div>

              <p class="mt-2 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {{ t('cookie_consent.groups.analytics.description') }}
              </p>
            </section>
          </div>

          <!-- Footer CTA: Simpan Preferensi -->
          <div class="px-6 sm:px-7 py-4 border-t border-slate-200 bg-slate-50/70 shrink-0">
            <button
              type="button"
              @click="handleDone"
              class="cookie-done-btn w-full py-2.5 rounded-md text-white font-bold text-sm tracking-wide transition-colors cursor-pointer"
            >
              {{ t('cookie_consent.done') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cookie-modal-backdrop {
  z-index: 1000020;
  background-color: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.cookie-modal-card {
  max-width: 620px;
  max-height: 88vh;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
}

.cookie-modal-header-copy {
  border-left: 3px solid #e3000f;
  padding-left: 0.875rem;
}

.cookie-modal-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
}

.cookie-group-card {
  padding: 1rem 1.125rem;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  transition: border-color 0.15s ease;
}

.cookie-group-card:hover {
  border-color: #cbd5e1;
}

.cookie-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.6875rem;
  font-weight: 600;
}

.cookie-pill--locked {
  background-color: #f1f5f9;
  color: #475569;
}

.cookie-pill--on {
  background-color: rgba(227, 0, 15, 0.08);
  color: #b91c1c;
}

.cookie-pill--off {
  background-color: #f1f5f9;
  color: #64748b;
}

.cookie-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 44px;
  height: 24px;
  padding: 2px;
  border-radius: 9999px;
  border: 0;
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.cookie-switch--locked {
  background-color: #cbd5e1;
  cursor: not-allowed;
  opacity: 0.8;
}

.cookie-switch--off {
  background-color: #cbd5e1;
}

.cookie-switch--on {
  background-color: #e3000f;
}

.cookie-switch-knob {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);
  transition: transform 0.2s ease;
}

.cookie-switch-knob--off {
  transform: translateX(0);
}

.cookie-switch-knob--on {
  transform: translateX(20px);
}

.cookie-done-btn {
  background-color: #e3000f;
}

.cookie-done-btn:hover {
  background-color: #b3000b;
}

.cookie-done-btn:active {
  background-color: #990009;
}
</style>

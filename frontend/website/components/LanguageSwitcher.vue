<script setup lang="ts">
import { useI18n, type Locale } from '~/composables/useI18n'
import { Globe } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    isTransparent?: boolean
    variant?: 'navbar' | 'drawer' | 'footer'
  }>(),
  {
    isTransparent: false,
    variant: 'navbar'
  }
)

const { locale, setLocale } = useI18n()

const selectLocale = (code: Locale) => {
  if (locale.value !== code) {
    setLocale(code)
  }
}
</script>

<template>
  <!-- 1. Navbar Minimalist Mode: ID | EN -->
  <div 
    v-if="variant === 'navbar'"
    class="flex items-center select-none font-sans text-xs sm:text-[13px] tracking-wide"
    role="group"
    aria-label="Language Selector"
  >
    <!-- ID Button -->
    <button
      type="button"
      @click="selectLocale('id')"
      class="px-1 sm:px-1.5 py-1 transition-colors duration-200 cursor-pointer rounded focus:outline-none"
      :class="[
        locale === 'id'
          ? (isTransparent ? 'text-white font-extrabold' : 'text-[#E3000F] font-extrabold')
          : (isTransparent ? 'text-white/60 hover:text-white font-medium' : 'text-slate-400 hover:text-slate-800 font-medium')
      ]"
      :aria-pressed="locale === 'id'"
      title="Bahasa Indonesia"
    >
      ID
    </button>

    <!-- Separator -->
    <span 
      class="px-0.5 sm:px-1 text-xs transition-colors select-none"
      :class="isTransparent ? 'text-white/40' : 'text-slate-300'"
      aria-hidden="true"
    >
      |
    </span>

    <!-- EN Button -->
    <button
      type="button"
      @click="selectLocale('en')"
      class="px-1 sm:px-1.5 py-1 transition-colors duration-200 cursor-pointer rounded focus:outline-none"
      :class="[
        locale === 'en'
          ? (isTransparent ? 'text-white font-extrabold' : 'text-[#E3000F] font-extrabold')
          : (isTransparent ? 'text-white/60 hover:text-white font-medium' : 'text-slate-400 hover:text-slate-800 font-medium')
      ]"
      :aria-pressed="locale === 'en'"
      title="English"
    >
      EN
    </button>
  </div>

  <!-- 2. Mobile Drawer Menu Mode -->
  <div 
    v-else-if="variant === 'drawer'"
    class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700"
  >
    <div class="flex items-center gap-2 text-slate-600">
      <Globe class="w-4 h-4 text-slate-400" />
      <span>{{ locale === 'id' ? 'Bahasa / Language' : 'Language / Bahasa' }}</span>
    </div>

    <div class="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 shadow-sm">
      <button
        type="button"
        @click="selectLocale('id')"
        class="px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer"
        :class="locale === 'id' ? 'bg-[#E3000F] text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'"
      >
        ID
      </button>
      <button
        type="button"
        @click="selectLocale('en')"
        class="px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer"
        :class="locale === 'en' ? 'bg-[#E3000F] text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'"
      >
        EN
      </button>
    </div>
  </div>
</template>

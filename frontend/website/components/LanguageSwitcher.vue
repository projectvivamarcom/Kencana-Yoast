<script setup lang="ts">
import { useI18n, type Locale } from '~/composables/useI18n'
import { Globe, Check } from 'lucide-vue-next'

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

// Unique IDs for clipPaths to prevent collisions
const rawId = typeof useId === 'function' ? useId() : 'ls'
const idClipId = `id-circle-${rawId}`
const ukClipId = `uk-circle-${rawId}`
const idClipDrawer = `id-drawer-${rawId}`
const ukClipDrawer = `uk-drawer-${rawId}`

const selectLocale = (code: Locale) => {
  if (locale.value !== code) {
    setLocale(code)
  }
}
</script>

<template>
  <!-- 1. Navbar Minimalist Mode: Pure Circular Flag Coins (No bulky capsule, no thick border) -->
  <div 
    v-if="variant === 'navbar'"
    class="flex items-center space-x-1.5 sm:space-x-2 select-none"
    role="group"
    aria-label="Pilih Bahasa / Language Selector"
  >
    <!-- ID Button (Indonesia) -->
    <button
      type="button"
      @click="selectLocale('id')"
      class="group relative flex items-center justify-center p-0.5 rounded-full transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      :class="[
        locale === 'id'
          ? (isTransparent
              ? 'opacity-100 scale-105 ring-1.5 ring-white/90 ring-offset-1 ring-offset-slate-900/50 shadow-md'
              : 'opacity-100 scale-105 ring-1.5 ring-[#E3000F] ring-offset-1 ring-offset-white shadow-xs')
          : 'opacity-35 hover:opacity-100 hover:scale-105'
      ]"
      :aria-pressed="locale === 'id'"
      title="Bahasa Indonesia"
      aria-label="Ganti ke Bahasa Indonesia"
    >
      <span class="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
        <!-- SVG Flag Indonesia (Circular Merah Putih) -->
        <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath :id="idClipId">
              <circle cx="30" cy="30" r="30" />
            </clipPath>
          </defs>
          <g :clip-path="`url(#${idClipId})`">
            <rect width="60" height="30" fill="#E3000F" />
            <rect y="30" width="60" height="30" fill="#FFFFFF" />
          </g>
        </svg>
      </span>
    </button>

    <!-- Hairline Divider -->
    <span 
      class="w-px h-3.5 transition-colors duration-300 select-none"
      :class="isTransparent ? 'bg-white/20' : 'bg-slate-300/80'"
      aria-hidden="true"
    />

    <!-- EN Button (English / UK) -->
    <button
      type="button"
      @click="selectLocale('en')"
      class="group relative flex items-center justify-center p-0.5 rounded-full transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      :class="[
        locale === 'en'
          ? (isTransparent
              ? 'opacity-100 scale-105 ring-1.5 ring-white/90 ring-offset-1 ring-offset-slate-900/50 shadow-md'
              : 'opacity-100 scale-105 ring-1.5 ring-[#E3000F] ring-offset-1 ring-offset-white shadow-xs')
          : 'opacity-35 hover:opacity-100 hover:scale-105'
      ]"
      :aria-pressed="locale === 'en'"
      title="English"
      aria-label="Switch to English"
    >
      <span class="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
        <!-- SVG Flag UK (Circular Union Jack) -->
        <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath :id="ukClipId">
              <circle cx="30" cy="30" r="30" />
            </clipPath>
            <clipPath :id="`${ukClipId}-pinwheel`">
              <path d="M30,30 h30 v30 z v30 h-30 z h-30 v-30 z v-30 h30 z" />
            </clipPath>
          </defs>
          <g :clip-path="`url(#${ukClipId})`">
            <!-- Blue Background -->
            <rect width="60" height="60" fill="#012169" />
            <!-- White Diagonals -->
            <path d="M0,0 L60,60 M60,0 L0,60" stroke="#FFFFFF" stroke-width="8" />
            <!-- Red Diagonals -->
            <path d="M0,0 L60,60 M60,0 L0,60" :clip-path="`url(#${ukClipId}-pinwheel)`" stroke="#C8102E" stroke-width="5" />
            <!-- White Cross -->
            <path d="M30,0 v60 M0,30 h60" stroke="#FFFFFF" stroke-width="14" />
            <!-- Red Cross -->
            <path d="M30,0 v60 M0,30 h60" stroke="#C8102E" stroke-width="8" />
          </g>
        </svg>
      </span>
    </button>
  </div>

  <!-- 2. Mobile Drawer Menu Mode -->
  <div 
    v-else-if="variant === 'drawer'"
    class="flex items-center justify-between p-3 rounded-2xl bg-slate-50/80 border border-slate-100 text-xs font-semibold text-slate-700 select-none"
  >
    <div class="flex items-center gap-2 text-slate-600">
      <Globe class="w-4 h-4 text-slate-400" />
      <span>{{ locale === 'id' ? 'Bahasa' : 'Language' }}</span>
    </div>

    <div class="flex items-center bg-white p-1 rounded-xl border border-slate-200/90 shadow-xs gap-1">
      <button
        type="button"
        @click="selectLocale('id')"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
        :class="locale === 'id' 
          ? 'bg-red-50 text-red-600 font-bold shadow-xs border border-red-100' 
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
        title="Bahasa Indonesia"
      >
        <span class="w-4 h-4 rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
          <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <clipPath :id="idClipDrawer">
                <circle cx="30" cy="30" r="30" />
              </clipPath>
            </defs>
            <g :clip-path="`url(#${idClipDrawer})`">
              <rect width="60" height="30" fill="#E3000F" />
              <rect y="30" width="60" height="30" fill="#FFFFFF" />
            </g>
          </svg>
        </span>
        <span>Indonesia</span>
      </button>

      <button
        type="button"
        @click="selectLocale('en')"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
        :class="locale === 'en' 
          ? 'bg-red-50 text-red-600 font-bold shadow-xs border border-red-100' 
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
        title="English"
      >
        <span class="w-4 h-4 rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
          <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <clipPath :id="ukClipDrawer">
                <circle cx="30" cy="30" r="30" />
              </clipPath>
              <clipPath :id="`${ukClipDrawer}-pinwheel`">
                <path d="M30,30 h30 v30 z v30 h-30 z h-30 v-30 z v-30 h30 z" />
              </clipPath>
            </defs>
            <g :clip-path="`url(#${ukClipDrawer})`">
              <rect width="60" height="60" fill="#012169" />
              <path d="M0,0 L60,60 M60,0 L0,60" stroke="#FFFFFF" stroke-width="8" />
              <path d="M0,0 L60,60 M60,0 L0,60" :clip-path="`url(#${ukClipDrawer}-pinwheel)`" stroke="#C8102E" stroke-width="5" />
              <path d="M30,0 v60 M0,30 h60" stroke="#FFFFFF" stroke-width="14" />
              <path d="M30,0 v60 M0,30 h60" stroke="#C8102E" stroke-width="8" />
            </g>
          </svg>
        </span>
        <span>English</span>
      </button>
    </div>
  </div>

  <!-- 3. Fallback / Footer Mode -->
  <div 
    v-else
    class="flex items-center gap-2 select-none"
  >
    <button
      type="button"
      @click="selectLocale('id')"
      class="flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors cursor-pointer"
      :class="locale === 'id' ? 'font-bold text-[#E3000F]' : 'text-slate-500 hover:text-slate-800'"
      title="Bahasa Indonesia"
    >
      <span class="w-4 h-4 rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
        <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="id-footer-clip">
              <circle cx="30" cy="30" r="30" />
            </clipPath>
          </defs>
          <g clip-path="url(#id-footer-clip)">
            <rect width="60" height="30" fill="#E3000F" />
            <rect y="30" width="60" height="30" fill="#FFFFFF" />
          </g>
        </svg>
      </span>
      <span>ID</span>
    </button>
    <span class="text-slate-300 text-xs">|</span>
    <button
      type="button"
      @click="selectLocale('en')"
      class="flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors cursor-pointer"
      :class="locale === 'en' ? 'font-bold text-[#E3000F]' : 'text-slate-500 hover:text-slate-800'"
      title="English"
    >
      <span class="w-4 h-4 rounded-full overflow-hidden block shrink-0 shadow-xs ring-1 ring-black/15">
        <svg viewBox="0 0 60 60" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="uk-footer-clip">
              <circle cx="30" cy="30" r="30" />
            </clipPath>
            <clipPath id="uk-footer-pinwheel">
              <path d="M30,30 h30 v30 z v30 h-30 z h-30 v-30 z v-30 h30 z" />
            </clipPath>
          </defs>
          <g clip-path="url(#uk-footer-clip)">
            <rect width="60" height="60" fill="#012169" />
            <path d="M0,0 L60,60 M60,0 L0,60" stroke="#FFFFFF" stroke-width="8" />
            <path d="M0,0 L60,60 M60,0 L0,60" clip-path="url(#uk-footer-pinwheel)" stroke="#C8102E" stroke-width="5" />
            <path d="M30,0 v60 M0,30 h60" stroke="#FFFFFF" stroke-width="14" />
            <path d="M30,0 v60 M0,30 h60" stroke="#C8102E" stroke-width="8" />
          </g>
        </svg>
      </span>
      <span>EN</span>
    </button>
  </div>
</template>

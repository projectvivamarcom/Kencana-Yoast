<script setup lang="ts">
import { ref } from 'vue'
import { MapPin, Mail, Instagram, Facebook, Linkedin, Loader2, CheckCircle, AlertCircle } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { trackPixelLead } from '~/composables/useMetaPixel'
import { useCookieConsent } from '~/composables/useCookieConsent'

const { t, locale } = useI18n()
const { openPreferencesModal } = useCookieConsent()
const route = useRoute()
const config = useRuntimeConfig()
const apiBase = (config.public?.apiBase || '').replace(/\/$/, '')

const email = ref('')
const isLoading = ref(false)
const feedbackMessage = ref('')
const feedbackType = ref<'success' | 'warning' | 'error' | null>(null)

const subscribe = async () => {
  const trimmed = email.value.trim()
  if (!trimmed) return

  isLoading.value = true
  feedbackMessage.value = ''
  feedbackType.value = null

  try {
    const res = await $fetch<{
      status: 'success' | 'already_subscribed' | 'error'
      message: string
      data?: any
    }>(`${apiBase}/api/v1/public/newsletter/subscribe`, {
      method: 'POST',
      body: {
        email: trimmed,
        source_url: typeof window !== 'undefined' ? window.location.href : route.fullPath,
      },
    })

    if (res.status === 'success') {
      trackPixelLead({
        content_name: 'Footer Newsletter',
        content_category: 'Newsletter Penawaran'
      })
      feedbackType.value = 'success'
      feedbackMessage.value = res.message || t('footer.newsletter_thanks')
      email.value = ''
    } else if (res.status === 'already_subscribed') {
      feedbackType.value = 'warning'
      feedbackMessage.value = res.message
    } else {
      feedbackType.value = 'error'
      feedbackMessage.value = res.message || 'Terjadi kesalahan saat berlangganan.'
    }
  } catch (err: any) {
    feedbackType.value = 'error'
    const errorMsg = err?.data?.message || err?.data?.errors?.email?.[0] || 'Gagal mengirim. Pastikan email Anda valid dan coba lagi.'
    feedbackMessage.value = errorMsg
  } finally {
    isLoading.value = false
    setTimeout(() => {
      feedbackMessage.value = ''
      feedbackType.value = null
    }, 6000)
  }
}
</script>

<template>
  <footer class="w-full font-sans">
    <!-- 1. Red Main Footer Container with Official 188deg Gradient -->
    <div 
      class="text-white py-8 sm:py-12 lg:py-14 px-4 sm:px-6 lg:px-8"
      style="background: linear-gradient(188deg, #FF0909 0%, #7C0000 100%);"
    >
      <div class="max-w-[1200px] mx-auto space-y-6 sm:space-y-10 lg:space-y-12">
        <!-- Top Row: Logo Kencana + Mascot Left, Newsletter Subscribe Right -->
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-8 border-b border-white/20">
          <!-- Logo & Mascot Left -->
          <div class="flex items-center space-x-3 sm:space-x-4">
            <img 
              src="/assets/img/tpp.png" 
              alt="#tidak TIPU TIPU" 
              class="h-8 sm:h-10 lg:h-12 w-auto object-contain"
            />
          </div>

          <!-- Newsletter Form Right -->
          <div class="w-full sm:w-auto space-y-1.5 text-left">
            <p class="text-xs sm:text-sm font-semibold text-white">
              {{ t('footer.newsletter_title') }}
            </p>
            <form @submit.prevent="subscribe" class="flex items-center gap-2 max-w-md">
              <input 
                v-model="email"
                type="email" 
                required
                :disabled="isLoading"
                :placeholder="t('footer.newsletter_placeholder')" 
                class="flex-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md text-slate-900 bg-white text-base sm:text-sm focus:outline-none shadow-sm placeholder:text-slate-400 disabled:opacity-75"
              />
              <button 
                type="submit"
                :disabled="isLoading"
                class="px-4 py-1.5 sm:px-5 sm:py-2 rounded-md bg-black hover:bg-slate-900 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm cursor-pointer shrink-0 disabled:opacity-60 flex items-center gap-1.5"
              >
                <Loader2 v-if="isLoading" class="w-3.5 h-3.5 animate-spin" />
                <span>{{ isLoading ? 'Mengirim...' : t('footer.newsletter_btn') }}</span>
              </button>
            </form>
            <div v-if="feedbackMessage" class="flex items-center gap-1.5 text-xs transition-all pt-0.5">
              <CheckCircle v-if="feedbackType === 'success'" class="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <AlertCircle v-else-if="feedbackType === 'warning'" class="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <AlertCircle v-else class="w-3.5 h-3.5 text-red-200 shrink-0" />
              <span :class="{
                'text-emerald-200 font-medium': feedbackType === 'success',
                'text-amber-200 font-medium': feedbackType === 'warning',
                'text-red-200 font-medium': feedbackType === 'error'
              }">
                {{ feedbackMessage }}
              </span>
            </div>
          </div>
        </div>

        <!-- Main Footer Content Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 text-xs sm:text-[13px] leading-relaxed">
          <!-- Col 1: Kantor Pusat & Social Links -->
          <div class="space-y-3">
            <h3 class="text-sm sm:text-base font-bold text-white tracking-wide">
              {{ t('footer.head_office') }}
            </h3>
            <div class="space-y-1 text-white/95">
              <p class="font-bold text-white">PT Kencana Maju Bersama</p>
              <div class="flex items-start space-x-2 pt-0.5">
                <MapPin class="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <a href="https://www.google.com/maps/place/Gedung+KENCANA/@-7.2459844,112.7341673,17z/data=!4m15!1m8!3m7!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!2sGedung+KENCANA!8m2!3d-7.2459844!4d112.7367422!10e1!16s%2Fg%2F11pb1rsskq!3m5!1s0x2dd7f96f81e616a1:0x578107d6bd84db1!8m2!3d-7.2459844!4d112.7367422!16s%2Fg%2F11pb1rsskq?entry=ttu&g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D" target="_blank" class="hover:underline font-medium">
                  Jl. Bubutan No. 127-135 Surabaya
                </a>
              </div>
              <div class="flex items-center space-x-2">
                <Mail class="w-3.5 h-3.5 shrink-0" />
                <a href="mailto:info@kencanaindonesia.co.id" class="hover:underline">
                  info@kencanaindonesia.co.id
                </a>
              </div>
            </div>

            <!-- Social Links (Inline) -->
            <div class="pt-1.5 sm:pt-2 flex items-center gap-3">
              <span class="text-xs font-bold text-white shrink-0">
                {{ t('footer.find_us') }}
              </span>
              <div class="flex items-center space-x-2 text-white">
                <a 
                  href="https://www.facebook.com/ahlinyabajaringan/" 
                  target="_blank" 
                  rel="noopener"
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white hover:bg-white hover:text-red-600 flex items-center justify-center transition-colors" 
                  aria-label="Facebook"
                >
                  <Facebook class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
                <a 
                  href="https://www.instagram.com/kencana.bajaringan/?hl=en" 
                  target="_blank" 
                  rel="noopener"
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white hover:bg-white hover:text-red-600 flex items-center justify-center transition-colors" 
                  aria-label="Instagram"
                >
                  <Instagram class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
                <a 
                  href="https://www.linkedin.com/company/pt-kencana-maju-bersama/" 
                  target="_blank" 
                  rel="noopener"
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white hover:bg-white hover:text-red-600 flex items-center justify-center transition-colors" 
                  aria-label="LinkedIn"
                >
                  <Linkedin class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
                <a 
                  href="https://wa.me/6281131158000?text=Halo%20MiCan%2C%20saya%20mengunjungi%20website%20KENCANA%20dan%20ingin%20mendapatkan%20informasi%20mengenai%20produk%20KENCANA%20Baja%20Ringan." 
                  target="_blank" 
                  rel="noopener"
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white hover:bg-white hover:text-red-600 flex items-center justify-center transition-colors" 
                  aria-label="WhatsApp"
                >
                  <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.375-.422.5-.141.141-.281.297-.125.578.156.281.703 1.156 1.516 1.875 1.047.938 1.922 1.234 2.203 1.375.281.141.438.109.609-.078.172-.188.719-.844.906-1.125.188-.281.375-.234.641-.141.266.094 1.688.797 1.969.938.281.141.469.203.547.328.078.125.078.719-.172 1.422z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <!-- Navigation Links: 2-column subgrid on mobile (< md), regular 3 columns on lg -->
          <div class="col-span-1 md:col-span-1 lg:col-span-3 grid grid-cols-2 md:grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
            <!-- Col 2: Tentang Kami -->
            <div class="space-y-2 sm:space-y-3.5">
              <h3 class="text-sm sm:text-base font-bold text-white tracking-wide">
                {{ t('footer.about_us') }}
              </h3>
              <ul class="space-y-1.5 sm:space-y-2 text-white/95">
                <li><NuxtLink to="/perusahaan" class="hover:underline">{{ t('footer.our_company') }}</NuxtLink></li>
                <li><NuxtLink to="/berita" class="hover:underline">{{ t('footer.news_events') }}</NuxtLink></li>
                <li><NuxtLink to="/distributor-kencana" class="hover:underline">{{ t('footer.branches_title') }}</NuxtLink></li>
              </ul>
            </div>

            <!-- Col 3: Produk & Lainnya (in mobile second column) -->
            <div class="space-y-4 md:space-y-3.5">
              <div class="space-y-2 sm:space-y-3.5">
                <h3 class="text-sm sm:text-base font-bold text-white tracking-wide">
                  {{ t('footer.products_col') }}
                </h3>
                <ul class="space-y-1.5 sm:space-y-2 text-white/95">
                  <li><NuxtLink to="/proyek-kencana" class="hover:underline">{{ t('footer.project_portfolio') }}</NuxtLink></li>
                  <li><NuxtLink to="/kalkulator-kencana" class="hover:underline">{{ t('footer.cost_estimation') }}</NuxtLink></li>
                  <li><NuxtLink to="/penawaran" class="hover:underline">{{ t('footer.get_quote') }}</NuxtLink></li>
                </ul>
              </div>

              <!-- In mobile (< md), Lainnya sits under Produk in the 2nd column -->
              <div class="space-y-2 sm:space-y-3.5 md:hidden">
                <h3 class="text-sm font-bold text-white tracking-wide pt-2 border-t border-white/15">
                  {{ t('footer.other') }}
                </h3>
                <ul class="space-y-1.5 text-white/95">
                  <li><NuxtLink to="/#faqs" class="hover:underline">{{ t('footer.faqs') }}</NuxtLink></li>
                  <li><NuxtLink to="/distributor-kencana" class="hover:underline">{{ t('footer.branch_network') }}</NuxtLink></li>
                </ul>
              </div>
            </div>

            <!-- Col 4: Lainnya (visible on md & lg) -->
            <div class="hidden md:block space-y-3.5">
              <h3 class="text-sm sm:text-base font-bold text-white tracking-wide">
                {{ t('footer.other') }}
              </h3>
              <ul class="space-y-2 text-white/95">
                <li><NuxtLink to="/#faqs" class="hover:underline">{{ t('footer.faqs') }}</NuxtLink></li>
                <li><NuxtLink to="/distributor-kencana" class="hover:underline">{{ t('footer.branch_network') }}</NuxtLink></li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Certification Logos Strip: Clean horizontal compact banner -->
        <div class="pt-3 sm:pt-4 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div class="text-[11px] sm:text-xs text-white/80 font-medium">
            {{ locale === 'en' ? 'KENCANA Certified Quality & Standards' : 'Sertifikasi Standar Mutu & Kualitas KENCANA' }}
          </div>
          <img 
            src="/assets/img/Group-48096872.png" 
            alt="Sertifikasi SNI, UKAS, KAN, MAXI CAD" 
            class="h-6 sm:h-7 md:h-8 w-auto object-contain transition-opacity hover:opacity-100 opacity-90"
          />
        </div>
      </div>
    </div>

    <!-- 2. Solid Black Bottom Copyright Bar (Exact Match to Live Site) -->
    <div class="bg-black text-white/90 py-3 sm:py-4 px-4 sm:px-6 lg:px-8 text-xs select-none">
      <div class="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-center sm:text-left">
        <div>
          Copyright © 2025 <strong class="text-white font-bold">KENCANA</strong>, All rights reserved.
        </div>
        <div class="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 sm:gap-x-6 gap-y-1 text-[11px] sm:text-xs">
          <a href="https://wa.me/6281131158000" target="_blank" rel="noopener noreferrer" class="hover:text-white transition-colors">Halo KENCANA</a>
          <button type="button" @click="openPreferencesModal" class="hover:text-white transition-colors cursor-pointer">{{ t('cookie_consent.footer_settings') }}</button>
          <a href="#" @click.prevent class="hover:text-white transition-colors">Terms &amp; Conditions</a>
          <a href="#" @click.prevent class="hover:text-white transition-colors">Privacy Policy</a>
        </div>
      </div>
    </div>
  </footer>
</template>

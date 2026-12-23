<script setup lang="ts">
import { computed, onMounted } from 'vue'
import Navigation from '~/components/Navigation.vue'
import Footer from '~/components/Footer.vue'
import ChatbotWidget from '~/components/ChatbotWidget.vue'
import MemberAuthModal from '~/components/auth/MemberAuthModal.vue'
import MemberHistoryDrawer from '~/components/member/MemberHistoryDrawer.vue'
import CookieConsentBanner from '~/components/CookieConsentBanner.vue'
import { useMemberAuth } from '~/composables/useMemberAuth'

const route = useRoute()
const { initAuth } = useMemberAuth()

onMounted(() => {
  initAuth()
})

const overlayPages = [
  '/', 
  '/perusahaan', 
  '/about', 
  '/products', 
  '/proyek-kencana', 
  '/proyek', 
  '/berita', 
  '/articles', 
  '/distributor-kencana',
  '/branches', 
  '/cabang',
  '/karir', 
  '/careers', 
  '/produk-sub-page-dekoratif-louvre',
  '/products/dekoratif-louvre',
  '/detail-produk-dekoratif-louvre',
  '/produk-sub-page-dekoratif-ceilling',
  '/products/dekoratif-ceiling',
  '/detail-produk-dekoratif-ceilling',
  '/produk-sub-page-dekoratif-para-para',
  '/products/dekoratif-para-para',
  '/produk/dekoratif-para-para',
  '/detail-produk-dekoratif-para-para',
  '/produk-sub-dekoratif-pintu',
  '/produk-sub-page-dekoratif-pintu',
  '/produk-sub-page-dekoratif-pintu-km',
  '/detail-produk-dekoratif-pintu-ruangan'
]
const isOverlayPage = computed(() => {
  const p = (route.path || '').replace(/\/$/, '') || '/'
  if (p === '/produk' || p === '/produk/' || p === '/produk-dekoratif' || p.startsWith('/produk-sub-struktural')) return false
  return (
    overlayPages.includes(p) ||
    p.startsWith('/berita/') ||
    p.startsWith('/articles/') ||
    p.startsWith('/detail-produk-') ||
    (p.startsWith('/produk/') && p !== '/produk' && p !== '/produk/')
  )
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white w-full max-w-full">
    <Navigation />
    <main class="flex-grow" :class="{ 'pt-16 sm:pt-[4.5rem] lg:pt-20': !isOverlayPage }">
      <slot />
    </main>
    <Footer />
    <!-- MiCan Virtual Assistant Floating Chatbot -->
    <ClientOnly>
      <ChatbotWidget />
    </ClientOnly>

    <!-- Member Area Global Components -->
    <ClientOnly>
      <MemberAuthModal />
      <MemberHistoryDrawer />
      <CookieConsentBanner />
    </ClientOnly>
  </div>
</template>
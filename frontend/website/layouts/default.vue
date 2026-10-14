<script setup lang="ts">
import { computed, onMounted } from 'vue'
import Navigation from '~/components/Navigation.vue'
import Footer from '~/components/Footer.vue'
import ChatbotWidget from '~/components/ChatbotWidget.vue'
import MemberAuthModal from '~/components/auth/MemberAuthModal.vue'
import MemberHistoryDrawer from '~/components/member/MemberHistoryDrawer.vue'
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
  '/produk',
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
  '/kalkulator-baja-ringan-kencana',
  '/kalkulator-kencana', 
  '/kalkulator', 
  '/contact',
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
  '/produk-sub-dekoratif-pintu-classic',
  '/produk-sub-page-dekoratif-pintu-km',
  '/detail-produk-dekoratif-pintu-ruangan',
  '/produk-dekoratif'
]
const isOverlayPage = computed(() => {
  const p = route.path
  return (
    overlayPages.includes(p) ||
    p.startsWith('/berita/') ||
    p.startsWith('/articles/') ||
    p.startsWith('/produk-sub-') ||
    p.startsWith('/detail-produk-') ||
    p.startsWith('/products/') ||
    p.startsWith('/produk/')
  )
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white overflow-x-clip w-full max-w-full">
    <Navigation />
    <main class="flex-grow" :class="{ 'pt-16 sm:pt-18 lg:pt-20': !isOverlayPage }">
      <slot />
    </main>
    <Footer />
    <!-- MiCan Virtual Assistant Floating Chatbot -->
    <ChatbotWidget />

    <!-- Member Area Global Components -->
    <MemberAuthModal />
    <MemberHistoryDrawer />
  </div>
</template>
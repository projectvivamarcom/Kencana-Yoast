<script setup lang="ts">
import { computed } from 'vue'
import Navigation from '~/components/Navigation.vue'
import Footer from '~/components/Footer.vue'
import ChatbotWidget from '~/components/ChatbotWidget.vue'

const route = useRoute()

const overlayPages = [
  '/', 
  '/about', 
  '/perusahaan', 
  '/products', 
  '/proyek', 
  '/proyek-kencana', 
  '/articles', 
  '/branches', 
  '/karir', 
  '/careers', 
  '/kalkulator', 
  '/kalkulator-kencana', 
  '/contact',
  '/produk-sub-page-dekoratif-louvre',
  '/products/dekoratif-louvre',
  '/detail-produk-dekoratif-louvre',
  '/produk-sub-page-dekoratif-ceilling',
  '/products/dekoratif-ceiling',
  '/detail-produk-dekoratif-ceilling',
  '/produk-dekoratif'
]
const isOverlayPage = computed(() => overlayPages.includes(route.path) || route.path.startsWith('/articles/'))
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
  </div>
</template>
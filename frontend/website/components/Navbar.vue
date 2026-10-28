<script setup lang="ts">
import { ref } from 'vue'
import { Menu, X, ShieldCheck, PhoneCall, ExternalLink, ChevronDown } from 'lucide-vue-next'

const isMobileOpen = ref(false)
const isPerusahaanOpen = ref(false)

const navLinks = [
  { name: 'Beranda', path: '/' },
  { name: 'Produk SNI', path: '/produk' },
  { name: 'Artikel & Edukasi', path: '/berita' },
]

// Dropdown "Perusahaan"
const perusahaanLink = { name: 'Perusahaan', path: '/perusahaan' }
const perusahaanSubmenu = [
  { name: 'Profil Perusahaan', path: '/perusahaan' },
  { name: 'Sejarah Singkat', path: '/perusahaan#sejarah' },
  { name: 'Visi & Misi', path: '/perusahaan#visi-misi' },
  { name: 'Keunggulan Produk', path: '/perusahaan#keunggulan' },
  { name: 'CABANG Kencana', path: '/distributor-kencana' },
  { name: 'Karir', path: '/karir' },
]

// Helper otomatis melampirkan riwayat chat MiCan saat klik Konsultasi Gratis
const getWhatsAppConsultationUrl = () => {
  const defaultMsg = `Halo KENCANA 👋\n\nSaya ingin berkonsultasi mengenai produk KENCANA yang saya temukan melalui website dan mendapatkan penawaran harga resmi.\n\nMohon informasi mengenai harga produk, ketersediaan stok, serta promo atau diskon untuk kebutuhan proyek saya.\n\nTerima kasih!`

  if (typeof window === 'undefined') return `https://api.whatsapp.com/send/?phone=6281131158000&text=${encodeURIComponent(defaultMsg)}`
  try {
    const raw = localStorage.getItem('mican_chat_history_v1')
    if (raw) {
      const messages = JSON.parse(raw)
      const userInteractions = Array.isArray(messages)
        ? messages.filter((m: any) => m.id !== 'msg-welcome-1')
        : []
      if (userInteractions.length > 0) {
        let msg = `Halo KENCANA 👋\n\nSaya ingin berkonsultasi mengenai produk KENCANA yang saya temukan melalui website dan mendapatkan penawaran harga resmi.\n\n`
        msg += `📋 *RIWAYAT KONSULTASI SAYA DI CHATBOT MICAN:*\n`
        const recent = userInteractions.slice(-8)
        recent.forEach((item: any) => {
          const isBot = item.role === 'assistant'
          const cleanContent = (item.content || '')
            .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/<\/?[^>]+(>|$)/g, '')
            .replace(/^#{1,6}\s*/gm, '')
            .trim()
          if (!isBot) {
            const shortUser = cleanContent.length > 180 ? `${cleanContent.slice(0, 180)}...` : cleanContent
            msg += `👤 *User*: ${shortUser}\n`
          } else {
            const shortBot = cleanContent.length > 140 ? `${cleanContent.slice(0, 140)}...` : cleanContent
            msg += `🤖 *MiCan*: ${shortBot}\n`
          }
        })
        msg += `\nMohon informasi mengenai harga produk, ketersediaan stok, serta promo atau diskon untuk kebutuhan proyek saya.\n\nTerima kasih!`
        return `https://api.whatsapp.com/send/?phone=6281131158000&text=${encodeURIComponent(msg)}`
      }
    }
  } catch (e) {
    console.warn('Gagal membaca riwayat chat:', e)
  }
  return `https://api.whatsapp.com/send/?phone=6281131158000&text=${encodeURIComponent(defaultMsg)}`
}

const handleWaClick = (e: MouseEvent) => {
  const target = (e.currentTarget || e.target) as HTMLAnchorElement | null
  if (target) {
    target.href = getWhatsAppConsultationUrl()
  }
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
    <!-- Top info bar -->
    <div class="bg-slate-900 text-slate-300 text-[11px] py-1 px-4 hidden md:block">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <span class="flex items-center space-x-1">
            <ShieldCheck class="w-3.5 h-3.5 text-blue-400" />
            <span>Produsen Baja Ringan Berstandar SNI 4096:2007 Terpercaya Indonesia</span>
          </span>
        </div>
        <div class="flex items-center space-x-4">
          <a href="tel:0800100200" class="hover:text-white flex items-center space-x-1">
            <PhoneCall class="w-3 h-3 text-amber-400" />
            <span>Hotline Bebas Pulsa: 0800-100-200</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <!-- Brand Logo -->
      <NuxtLink to="/" class="flex items-center space-x-3 group">
        <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-700 to-indigo-900 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
          K
        </div>
        <div class="flex flex-col">
          <span class="text-lg font-bold tracking-tight text-slate-900 leading-tight">KENCANA</span>
          <span class="text-[10px] font-semibold text-blue-700 tracking-wider leading-none">Baja Ringan &amp; Properti</span>
        </div>
      </NuxtLink>

      <!-- Desktop Links -->
      <div class="hidden lg:flex items-center space-x-1 text-sm font-medium text-slate-700">
        <NuxtLink 
          to="/"
          class="px-3 py-2 rounded-lg hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
          active-class="text-blue-700 font-semibold bg-blue-50/80"
        >
          Beranda
        </NuxtLink>

        <!-- "Perusahaan" Dropdown -->
        <div 
          class="relative"
          @mouseenter="isPerusahaanOpen = true"
          @mouseleave="isPerusahaanOpen = false"
        >
          <NuxtLink 
            :to="perusahaanLink.path"
            class="px-3 py-2 rounded-lg hover:text-blue-600 hover:bg-blue-50/50 transition-colors flex items-center gap-1"
            active-class="text-blue-700 font-semibold bg-blue-50/80"
          >
            {{ perusahaanLink.name }}
            <ChevronDown class="w-3.5 h-3.5" :class="{ 'rotate-180': isPerusahaanOpen }" />
          </NuxtLink>

          <!-- Dropdown Panel -->
          <div 
            v-show="isPerusahaanOpen"
            class="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-slate-100 py-2 z-50"
          >
            <NuxtLink 
              v-for="item in perusahaanSubmenu"
              :key="item.path"
              :to="item.external ? undefined : item.path"
              :href="item.external ? item.path : undefined"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              class="block px-4 py-2 text-sm text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
            >
              {{ item.name }}
            </NuxtLink>
          </div>
        </div>

        <NuxtLink 
          v-for="link in navLinks.filter(l => l.name !== 'Beranda')" 
          :key="link.path"
          :to="link.path"
          class="px-3 py-2 rounded-lg hover:text-blue-600 hover:bg-blue-50/50 transition-colors"
          active-class="text-blue-700 font-semibold bg-blue-50/80"
        >
          {{ link.name }}
        </NuxtLink>
      </div>

      <!-- Action Button -->
      <div class="hidden sm:flex items-center space-x-3">
        <a 
          href="https://wa.me/6281131158000" 
          target="_blank" 
          rel="noopener noreferrer"
          @click="handleWaClick"
          class="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm hover:shadow transition-all"
        >
          Konsultasi Gratis
        </a>
      </div>

      <!-- Mobile Menu Button -->
      <div class="lg:hidden flex items-center">
        <button 
          @click="isMobileOpen = !isMobileOpen"
          class="p-2 text-slate-600 hover:text-slate-900 focus:outline-none"
          aria-label="Toggle Navigation"
        >
          <X v-if="isMobileOpen" class="w-6 h-6" />
          <Menu v-else class="w-6 h-6" />
        </button>
      </div>
    </nav>

    <!-- Mobile Navigation Drawer -->
    <div 
      v-if="isMobileOpen"
      class="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2 shadow-lg max-h-[80vh] overflow-y-auto"
    >
      <NuxtLink 
        to="/"
        @click="isMobileOpen = false"
        class="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50"
      >
        Beranda
      </NuxtLink>

      <!-- Perusahaan + submenu (mobile, always expanded) -->
      <div class="border-t border-slate-100 pt-2">
        <NuxtLink 
          to="/perusahaan"
          @click="isMobileOpen = false"
          class="block px-3 py-2 rounded-md text-sm font-bold text-slate-900"
        >
          Perusahaan
        </NuxtLink>
        <div class="pl-4 space-y-1">
          <NuxtLink 
            v-for="item in perusahaanSubmenu"
            :key="item.path"
            :to="item.external ? undefined : item.path"
            :href="item.external ? item.path : undefined"
            :target="item.external ? '_blank' : undefined"
            @click="isMobileOpen = false"
            class="block px-3 py-1.5 rounded-md text-xs text-slate-600 hover:text-blue-600 hover:bg-slate-50"
          >
            {{ item.name }}
          </NuxtLink>
        </div>
      </div>

      <NuxtLink 
        v-for="link in navLinks.filter(l => l.name !== 'Beranda')" 
        :key="link.path"
        :to="link.path"
        @click="isMobileOpen = false"
        class="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50"
      >
        {{ link.name }}
      </NuxtLink>

      <div class="pt-4 border-t border-slate-100 flex flex-col space-y-2">
        <a 
          href="https://wa.me/6281131158000"
          target="_blank"
          rel="noopener noreferrer"
          @click="(e) => { handleWaClick(e); isMobileOpen = false; }"
          class="w-full text-center px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 rounded-lg"
        >
          Hubungi Tim Sales
        </a>
      </div>
    </div>
  </header>
</template>
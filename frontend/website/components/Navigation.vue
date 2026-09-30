<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { 
  Menu, 
  X, 
  ChevronDown, 
  Search, 
  User, 
  CircleUser,
  ExternalLink,
  Calculator,
  Briefcase,
  LogOut,
  Sparkles
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'

const route = useRoute()
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)
const isSearchOpen = ref(false)
const searchQuery = ref('')
const activeDropdown = ref<string | null>(null)
const isUserMenuOpen = ref(false)

let dropdownTimer: any = null

const handleMouseEnter = (name: string) => {
  if (dropdownTimer) clearTimeout(dropdownTimer)
  activeDropdown.value = name
}

const handleMouseLeave = () => {
  dropdownTimer = setTimeout(() => {
    activeDropdown.value = null
  }, 150)
}

const { user, isLoggedIn, openAuthModal, openHistoryDrawer, logout } = useMemberAuth()

const handleScroll = () => {
  isScrolled.value = window.scrollY > 40
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  if (dropdownTimer) clearTimeout(dropdownTimer)
  window.removeEventListener('scroll', handleScroll)
})

const toggleDropdown = (name: string) => {
  activeDropdown.value = activeDropdown.value === name ? null : name
}

const perusahaanColumns = [
  [
    { name: 'Sejarah Singkat', href: '/about#sejarah' },
    { name: 'Visi & Misi', href: '/about#visi-misi' },
    { name: 'Keunggulan Produk', href: '/about#keunggulan' }
  ],
  [
    { name: 'CABANG Kencana', href: '/branches' },
    { name: 'KENCANA Store', href: 'https://kencanaindonesia.co.id/kencana-store', external: true }
  ]
]

const perusahaanItems = [
  { name: 'Sejarah Singkat', href: '/about#sejarah' },
  { name: 'Visi & Misi', href: '/about#visi-misi' },
  { name: 'Keunggulan Produk', href: '/about#keunggulan' },
  { name: 'CABANG Kencana', href: '/branches' },
  { name: 'KENCANA Store', href: 'https://kencanaindonesia.co.id/kencana-store', external: true }
]

const produkCategories = [
  {
    title: 'Dekoratif/Arsitektural',
    href: '/produk-dekoratif',
    items: [
      { name: 'Ceiling', href: '/produk-sub-page-dekoratif-ceilling' },
      { name: 'Louvre', href: '/produk-sub-page-dekoratif-louvre' },
      { name: 'Pintu', href: '/produk-sub-dekoratif-pintu-classic' },
      { name: 'Para - para', href: '/produk-sub-page-dekoratif-para-para' }
    ]
  },
  {
    title: 'Roofing & Walling',
    href: '/produk-roofing-wailling-2',
    items: [
      { name: 'Atap', href: '/produk-roofing-wailling-atap' },
      { name: 'Genteng', href: '/products?cat=genteng' },
      { name: 'Aksesoris', href: '/products?cat=aksesoris' },
    ]
  },
    {
    title: 'Kerangka Green House',
    href: '/products?cat=greenhouse',
    items: [
      { name: 'Spring Clip', href: '/products?cat=greenhouse' },
    ]
  },
  {
    title: 'Struktural',
    href: '/produk-struktural-2',
    items: [
      { name: 'Rangka Baja Ringan', href: '/products?cat=rangka-baja-ringan' },
      { name: 'Rangka Baja Berat', href: '/products?cat=rangka-baja-berat' },
      { name: 'Rangka Partisi', href: '/products?cat=rangka-partisi' },
      { name: 'Rangka Plafon', href: '/products?cat=rangka-plafon' },
      { name: 'Struktural Decking', href: '/products?cat=struktural-decking' },
      { name: 'Pipa Galvanis', href: '/products?cat=pipa-galvanis' }
    ]
  },
  {
    title: 'Pendukung',
    href: '/produk-pendukung',
    items: [
      { name: 'Talang', href: '/products?cat=talang' },
      { name: 'Baut', href: '/products?cat=baut' },
      { name: 'Insulasi', href: '/products?cat=insulasi' }
    ]
  }
]
const overlayPaths = [
  '/', 
  '/perusahaan', 
  '/about', 
  '/products', 
  '/proyek', 
  '/proyek-kencana', 
  '/articles', 
  '/branches', 
  '/distributor-kencana',
  '/cabang',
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
  '/produk-sub-page-dekoratif-pintu',
  '/products/dekoratif-pintu',
  '/produk-sub-page-dekoratif-para-para',
  '/products/dekoratif-para-para',
  '/produk/dekoratif-para-para',
  '/detail-produk-dekoratif-para-para',
  '/produk-sub-page-dekoratif-pintu',
  '/produk-sub-dekoratif-pintu-classic',
  '/produk-sub-page-dekoratif-pintu-km',
  '/detail-produk-dekoratif-pintu-ruangan',
  '/produk-dekoratif'
]
const isOverlayHero = computed(() => {
  const p = route.path
  return (
    overlayPaths.includes(p) ||
    p.startsWith('/articles/') ||
    p.startsWith('/produk-sub-') ||
    p.startsWith('/detail-produk-') ||
    p.startsWith('/products/') ||
    p.startsWith('/produk/')
  )
})
const isTransparent = computed(() => isOverlayHero.value && !isScrolled.value && !isMobileMenuOpen.value)

// Search Results Quick Data
const searchableItems = [
  { name: 'Portofolio Proyek Kencana Baja Ringan', type: 'Proyek', link: '/proyek' },
  { name: 'Atap Baja Ringan Spandek', type: 'Produk', link: '/products?cat=atap' },
  { name: 'Genteng Metal Pasir & Polos', type: 'Produk', link: '/products?cat=genteng' },
  { name: 'Truss & Reng Baja Ringan SNI', type: 'Produk', link: '/products?cat=rangka-baja-ringan' },
  { name: 'Hollow Plafon & Furing', type: 'Produk', link: '/products?cat=rangka-plafon' },
  { name: 'Kalkulator Baja Ringan Kencana', type: 'Kalkulator', link: '/kalkulator-kencana' },
  { name: 'Lowongan Kerja PT Kencana Maju Bersama', type: 'Karir', link: '/karir' },
  { name: 'Daftar 50+ Cabang Kencana di Indonesia', type: 'Cabang', link: '/branches' },
  { name: 'Profil PT Kencana Maju Bersama', type: 'Tentang Kami', link: '/about' }
]

const searchResults = computed(() => {
  if (!searchQuery.value.trim()) return []
  const q = searchQuery.value.toLowerCase()
  return searchableItems.filter(item => item.name.toLowerCase().includes(q) || item.type.toLowerCase().includes(q))
})
</script>

<template>
  <header 
    class="fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-sans"
    :class="[
      isTransparent 
        ? 'bg-gradient-to-b from-black/80 via-black/40 to-transparent text-white' 
        : 'bg-white/95 backdrop-blur-md shadow-md text-slate-900 border-b border-slate-100'
    ]"
  >
    <div class="w-full max-w-[1450px] 2xl:max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
      <div class="flex items-center justify-between h-16 sm:h-18 lg:h-20 transition-all duration-300">
        <!-- Brand Logo (White Logo when at top, Red Logo when scrolled) -->
        <NuxtLink to="/" class="flex items-center transition-transform hover:opacity-95 shrink-0">
          <img 
            v-if="isTransparent"
            src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan-putih.webp" 
            alt="Kencana Ahlinya Baja Ringan" 
            class="h-7 sm:h-8 lg:h-9 xl:h-10 w-auto max-w-[130px] sm:max-w-[150px] lg:max-w-[165px] object-contain transition-all duration-300"
          />
          <img 
            v-else
            src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp" 
            alt="Kencana Ahlinya Baja Ringan" 
            class="h-7 sm:h-8 lg:h-9 xl:h-10 w-auto max-w-[130px] sm:max-w-[150px] lg:max-w-[165px] object-contain transition-all duration-300"
          />
        </NuxtLink>

        <!-- Desktop Menu Links -->
        <!-- Desktop Menu Links -->
        <nav class="hidden lg:flex items-center space-x-4 xl:space-x-6 2xl:space-x-7 text-[13px] xl:text-[14px] 2xl:text-[15px] font-medium tracking-normal h-full">
          <!-- Produk Mega Menu Trigger -->
          <div 
            class="h-full flex items-center" 
            @mouseenter="handleMouseEnter('produk')" 
            @mouseleave="handleMouseLeave"
          >
            <NuxtLink 
              to="/produk"
              class="py-2 transition-colors cursor-pointer"
              :class="[
                activeDropdown === 'produk' || route.path.startsWith('/produk') || route.path.startsWith('/products')
                  ? 'text-[#E3000F] font-bold'
                  : (isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]')
              ]"
            >
              <span>Produk</span>
            </NuxtLink>
          </div>   

          <!-- Perusahaan Trigger -->
          <div 
            class="h-full flex items-center" 
            @mouseenter="handleMouseEnter('perusahaan')" 
            @mouseleave="handleMouseLeave"
          >
            <NuxtLink 
              to="/about"
              class="py-2 transition-colors font-medium cursor-pointer"
              :class="[
                (activeDropdown === 'perusahaan' || route.path === '/about' || route.path.startsWith('/perusahaan'))
                  ? 'text-[#E3000F] font-bold'
                  : (isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]')
              ]"
            >
              <span>Perusahaan</span>
            </NuxtLink>
          </div>

          <!-- Katalog Link (Internal Interactive Flipbook Reader) -->
          <NuxtLink 
            to="/katalog" 
            class="py-2 transition-colors"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F] font-bold"
          >
            Katalog
          </NuxtLink>

          <!-- Berita Link -->
          <NuxtLink 
            to="/articles" 
            class="py-2 transition-colors"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            Berita
          </NuxtLink>

          <!-- Proyek Link -->
          <NuxtLink 
            to="/proyek" 
            class="py-2 transition-colors"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            Proyek
          </NuxtLink>

          <!-- Kalkulator Link -->
          <NuxtLink 
            to="/kalkulator-kencana" 
            class="py-2 transition-colors"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            Kalkulator
          </NuxtLink>

          <!-- Karir Link -->
          <NuxtLink 
            to="/karir" 
            class="py-2 transition-colors"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            Karir
          </NuxtLink>
        </nav>

        <!-- Right Side: Search Icon & User Icon -->
        <div class="flex items-center space-x-2 sm:space-x-3">
          <!-- Search Icon Button -->
          <button 
            type="button"
            @click="isSearchOpen = true"
            class="p-2 rounded-full transition-colors cursor-pointer"
            :class="isTransparent ? 'text-white hover:text-[#E3000F] hover:bg-white/10' : 'text-slate-800 hover:text-[#E3000F] hover:bg-slate-100'"
            aria-label="Cari produk atau informasi"
          >
            <Search class="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
          </button>

          <!-- Member Area Account Menu (Logged In vs Guest) -->
          <div class="relative">
            <!-- Guest: Open Auth Modal -->
            <button 
              v-if="!isLoggedIn"
              type="button"
              @click="openAuthModal({ mode: 'login' })"
              class="p-2 rounded-full transition-colors cursor-pointer"
              :class="isTransparent ? 'text-white hover:text-[#E3000F] hover:bg-white/10' : 'text-slate-800 hover:text-[#E3000F] hover:bg-slate-100'"
              title="Masuk atau Daftar Akun Member Kencana"
              aria-label="Akun Member"
            >
              <CircleUser class="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </button>

            <!-- Logged In: Member Profile Avatar & Dropdown -->
            <button 
              v-else
              type="button"
              @click="isUserMenuOpen = !isUserMenuOpen"
              class="p-2 rounded-full transition-colors cursor-pointer relative"
              :class="isTransparent ? 'text-white hover:text-[#E3000F] hover:bg-white/10' : 'text-slate-800 hover:text-[#E3000F] hover:bg-slate-100'"
              aria-label="Menu Akun Member"
            >
              <CircleUser class="w-5 h-5 sm:w-[22px] sm:h-[22px] text-red-600" />
              <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white"></span>
            </button>

            <!-- Dropdown Menu -->
            <div 
              v-show="isLoggedIn && isUserMenuOpen"
              class="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 divide-y divide-slate-100 text-slate-800 z-50 animate-fadeIn"
              @mouseleave="isUserMenuOpen = false"
            >
              <!-- User Info Header -->
              <div class="px-4 py-2.5 bg-slate-50/70">
                <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name }}</p>
                <p class="text-[11px] text-slate-500 truncate">{{ user?.email }}</p>
                <p v-if="user?.phone" class="text-[10px] text-red-600 font-semibold">{{ user?.phone }}</p>
              </div>

              <!-- Menu Links -->
              <div class="py-1 text-xs">
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('estimations')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Calculator class="w-4 h-4 text-red-500" />
                  <span>Riwayat Estimasi Atap</span>
                </button>
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('applications')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Briefcase class="w-4 h-4 text-red-500" />
                  <span>Lamaran Karir Saya</span>
                </button>
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('profile')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <User class="w-4 h-4 text-red-500" />
                  <span>Profil & Kata Sandi</span>
                </button>
              </div>

              <!-- Logout -->
              <div class="py-1 text-xs">
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; logout()"
                  class="w-full px-4 py-2 text-left font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <LogOut class="w-4 h-4" />
                  <span>Keluar Akun</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Mobile Hamburger Menu Button -->
          <button 
            type="button"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="p-2 lg:hidden focus:outline-none transition-colors"
            :class="isTransparent ? 'text-white hover:text-red-400' : 'text-slate-900 hover:text-kencana-red'"
            aria-label="Buka Menu"
          >
            <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6 text-kencana-red" />
          </button>
        </div>
      </div>
    </div>

    <!-- Desktop Mega Menu Dropdown (Full Width Edge-to-Edge) -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div 
        v-show="activeDropdown === 'produk'"
        class="hidden lg:block w-full bg-white text-slate-800 shadow-2xl border-t border-slate-100"
        @mouseenter="handleMouseEnter('produk')"
        @mouseleave="handleMouseLeave"
      >
        <div class="w-full max-w-[1450px] 2xl:max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-10">
          <div class="grid grid-cols-5 gap-6 xl:gap-8 2xl:gap-10">
            <div v-for="cat in produkCategories" :key="cat.title" class="space-y-3.5">
              <!-- Category Header with solid dark underline -->
              <div>
                <NuxtLink 
                  v-if="cat.href" 
                  :to="cat.href" 
                  @click="activeDropdown = null"
                  class="text-[13px] sm:text-sm font-bold text-slate-900 hover:text-[#E3000F] border-b border-slate-900 pb-1.5 inline-block transition-colors"
                >
                  {{ cat.title }}
                </NuxtLink>
                <div 
                  v-else 
                  class="text-[13px] sm:text-sm font-bold text-slate-900 border-b border-slate-900 pb-1.5 inline-block"
                >
                  {{ cat.title }}
                </div>
              </div>

              <!-- Sub-items List -->
              <ul class="space-y-2 text-xs sm:text-[13px] text-slate-600">
                <li v-for="item in cat.items" :key="item.name">
                  <NuxtLink 
                    :to="item.href" 
                    @click="activeDropdown = null"
                    class="hover:text-[#E3000F] transition-colors block py-0.5 font-normal leading-normal"
                  >
                    {{ item.name }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Desktop Perusahaan Mega Menu Dropdown (Full Width Edge-to-Edge) -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div 
        v-show="activeDropdown === 'perusahaan'"
        class="hidden lg:block w-full bg-white text-slate-800 shadow-2xl border-t border-slate-100"
        @mouseenter="handleMouseEnter('perusahaan')"
        @mouseleave="handleMouseLeave"
      >
        <div class="w-full max-w-[1450px] 2xl:max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 py-8 sm:py-10">
          <div class="grid grid-cols-5 gap-6 xl:gap-8 2xl:gap-10">
            <!-- Profil Perusahaan spanning Column 1 and Column 2 -->
            <div class="col-span-2 space-y-3.5">
              <!-- Category Header with solid dark underline spanning Col 1 and Col 2 -->
              <div>
                <NuxtLink 
                  to="/about" 
                  @click="activeDropdown = null"
                  class="text-[13px] sm:text-sm font-bold text-slate-900 hover:text-[#E3000F] border-b border-slate-900 pb-1.5 block w-full transition-colors"
                >
                  Profil Perusahaan
                </NuxtLink>
              </div>

              <!-- 2 Sub-Columns matching Column 1 and Column 2 widths -->
              <div class="grid grid-cols-2 gap-6 xl:gap-8 2xl:gap-10 pt-1">
                <ul class="space-y-2 text-xs sm:text-[13px] text-slate-600">
                  <li v-for="item in perusahaanColumns[0]" :key="item.name">
                    <NuxtLink 
                      :to="item.href" 
                      @click="activeDropdown = null"
                      class="hover:text-[#E3000F] transition-colors block py-0.5 font-normal leading-normal"
                    >
                      {{ item.name }}
                    </NuxtLink>
                  </li>
                </ul>

                <ul class="space-y-2 text-xs sm:text-[13px] text-slate-600">
                  <li v-for="item in perusahaanColumns[1]" :key="item.name">
                    <a
                      v-if="item.external"
                      :href="item.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      @click="activeDropdown = null"
                      class="hover:text-[#E3000F] transition-colors block py-0.5 font-normal leading-normal"
                    >
                      {{ item.name }}
                    </a>
                    <NuxtLink 
                      v-else
                      :to="item.href" 
                      @click="activeDropdown = null"
                      class="hover:text-[#E3000F] transition-colors block py-0.5 font-normal leading-normal"
                    >
                      {{ item.name }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Mobile Drawer Menu -->
    <div 
      v-show="isMobileMenuOpen"
      class="lg:hidden bg-white text-slate-900 border-t border-slate-100 px-6 py-5 space-y-3 shadow-2xl max-h-[85vh] overflow-y-auto animate-fadeIn"
    >
      <!-- Mobile Member Profile / Login Card -->
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2">
        <div v-if="isLoggedIn" class="space-y-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-sm shadow-md">
              {{ user?.name ? user.name.charAt(0).toUpperCase() : 'M' }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name }}</p>
              <p class="text-[11px] text-slate-500 truncate">{{ user?.email }}</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs font-semibold">
            <button 
              type="button" 
              @click="isMobileMenuOpen = false; openHistoryDrawer('estimations')"
              class="py-2 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-red-600 text-center truncate flex items-center justify-center gap-1.5"
            >
              <Calculator class="w-3.5 h-3.5 text-red-500" />
              <span>Estimasi</span>
            </button>
            <button 
              type="button" 
              @click="isMobileMenuOpen = false; openHistoryDrawer('applications')"
              class="py-2 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-red-600 text-center truncate flex items-center justify-center gap-1.5"
            >
              <Briefcase class="w-3.5 h-3.5 text-red-500" />
              <span>Lamaran</span>
            </button>
          </div>
          <button 
            type="button" 
            @click="isMobileMenuOpen = false; logout()"
            class="w-full text-center text-xs font-bold text-red-600 hover:underline pt-1 cursor-pointer"
          >
            Keluar dari Akun
          </button>
        </div>
        <div v-else class="text-center space-y-2">
          <p class="text-xs text-slate-600">Masuk untuk melihat riwayat estimasi & melamar karir</p>
          <button 
            type="button"
            @click="isMobileMenuOpen = false; openAuthModal({ mode: 'login' })"
            class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <User class="w-4 h-4" />
            <span>Masuk / Daftar Akun Member</span>
          </button>
        </div>
      </div>

      <NuxtLink to="/" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Beranda
      </NuxtLink>

      <!-- Mobile Produk Accordion -->
      <div class="py-1 border-b border-slate-50">
        <div class="flex items-center justify-between w-full min-h-[44px]">
          <NuxtLink 
            to="/produk" 
            @click="isMobileMenuOpen = false" 
            class="flex-1 py-2.5 text-sm font-bold text-slate-900 hover:text-kencana-red"
          >
            Produk
          </NuxtLink>
          <button 
            type="button" 
            @click="toggleDropdown('mobile-produk')"
            class="p-2.5 text-slate-500 hover:text-slate-900 focus:outline-none"
            aria-label="Toggle Sub-menu Produk"
          >
            <ChevronDown class="w-4 h-4 transition-transform" :class="activeDropdown === 'mobile-produk' ? 'rotate-180' : ''" />
          </button>
        </div>
        <div v-show="activeDropdown === 'mobile-produk'" class="pl-4 py-2 space-y-3 text-xs">
          <div v-for="cat in produkCategories" :key="cat.title" class="space-y-1">
            <div class="font-bold text-kencana-red">{{ cat.title }}</div>
            <div class="pl-2 space-y-1">
              <NuxtLink 
                v-for="item in cat.items" 
                :key="item.name" 
                :to="item.href"
                @click="isMobileMenuOpen = false"
                class="block py-1.5 text-slate-600 hover:text-kencana-red min-h-[36px] flex items-center"
              >
                {{ item.name }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile Perusahaan Accordion -->
      <div class="py-1 border-b border-slate-50">
        <div class="flex items-center justify-between w-full min-h-[44px]">
          <NuxtLink 
            to="/about" 
            @click="isMobileMenuOpen = false" 
            class="flex-1 py-2.5 text-sm font-bold text-slate-900 hover:text-kencana-red"
          >
            Perusahaan
          </NuxtLink>
          <button 
            type="button"
            @click="toggleDropdown('mobile-perusahaan')"
            class="p-2.5 text-slate-500 hover:text-slate-900 focus:outline-none"
            aria-label="Toggle submenu Perusahaan"
          >
            <ChevronDown class="w-4 h-4 transition-transform" :class="activeDropdown === 'mobile-perusahaan' ? 'rotate-180' : ''" />
          </button>
        </div>
        <div v-show="activeDropdown === 'mobile-perusahaan'" class="pl-4 py-1 space-y-1 text-xs">
          <template v-for="item in perusahaanItems" :key="item.name">
            <a
              v-if="item.external"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              @click="isMobileMenuOpen = false"
              class="block py-1.5 text-slate-600 hover:text-kencana-red min-h-[36px] flex items-center"
            >
              {{ item.name }}
            </a>
            <NuxtLink 
              v-else
              :to="item.href"
              @click="isMobileMenuOpen = false"
              class="block py-1.5 text-slate-600 hover:text-kencana-red min-h-[36px] flex items-center"
            >
              {{ item.name }}
            </NuxtLink>
          </template>
        </div>
      </div>

      <NuxtLink to="/katalog" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Katalog
      </NuxtLink>
      <NuxtLink to="/articles" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Berita
      </NuxtLink>
      <NuxtLink to="/proyek" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Proyek
      </NuxtLink>
      <NuxtLink to="/kalkulator-kencana" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Kalkulator
      </NuxtLink>
      <NuxtLink to="/karir" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Karir
      </NuxtLink>
      <NuxtLink to="/branches" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        Cabang
      </NuxtLink>
      <NuxtLink to="/contact" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 min-h-[44px] flex items-center">
        Kontak
      </NuxtLink>

    </div>

    <!-- Search Modal Popup -->
    <div 
      v-if="isSearchOpen"
      class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-fadeIn"
      @click.self="isSearchOpen = false"
    >
      <div class="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100">
        <!-- Search Input Bar -->
        <div class="p-4 sm:p-6 border-b border-slate-100 flex items-center space-x-3">
          <Search class="w-5 h-5 text-slate-400 shrink-0" />
          <input 
            v-model="searchQuery"
            type="text"
            autofocus
            placeholder="Cari produk, artikel, cabang, atau dokumen..."
            class="flex-1 text-slate-900 text-sm sm:text-base focus:outline-none"
          />
          <button 
            type="button" 
            @click="isSearchOpen = false" 
            class="p-1 rounded-full text-slate-400 hover:text-slate-800"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Search Results List -->
        <div class="max-h-80 overflow-y-auto p-4 sm:p-6">
          <div v-if="searchResults.length > 0" class="space-y-2">
            <NuxtLink 
              v-for="item in searchResults" 
              :key="item.name"
              :to="item.link"
              @click="isSearchOpen = false; searchQuery = ''"
              class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group"
            >
              <span class="text-sm font-semibold text-slate-800 group-hover:text-kencana-red transition-colors">
                {{ item.name }}
              </span>
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                {{ item.type }}
              </span>
            </NuxtLink>
          </div>

          <div v-else-if="searchQuery.trim()" class="text-center py-8 text-xs text-slate-400">
            Tidak ditemukan hasil untuk "{{ searchQuery }}"
          </div>

          <div v-else class="space-y-3">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Paling Sering Dicari:</p>
            <div class="flex flex-wrap gap-2">
              <NuxtLink 
                v-for="tag in ['Kalkulator Baja Ringan', 'Atap Spandek', 'Genteng Metal', 'Karir', 'Cabang', 'MaxiCAD']"
                :key="tag"
                :to="tag === 'Karir' ? '/karir' : tag === 'Kalkulator Baja Ringan' ? '/kalkulator-kencana' : '/products'"
                @click="isSearchOpen = false"
                class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-kencana-red text-xs font-semibold text-slate-700 transition-colors"
              >  
                {{ tag }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
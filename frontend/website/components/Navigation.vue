<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { 
  Menu, 
  X, 
  ChevronDown, 
  Search, 
  User, 
  CircleUser, 
  Calculator,
  Briefcase,
  LogOut,
  Sparkles
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'
import { useI18n } from '~/composables/useI18n'
import { useNavbarState } from '~/composables/useNavbarState'
import LanguageSwitcher from '~/components/LanguageSwitcher.vue'

const route = useRoute()
const { t, locale } = useI18n()
const { isNavbarVisible } = useNavbarState()
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)
const isSearchOpen = ref(false)
const searchQuery = ref('')
const activeDropdown = ref<string | null>(null)
const isUserMenuOpen = ref(false)

let dropdownTimer: any = null
let lastScrollY = 0

const handleMouseEnter = (name: string) => {
  if (dropdownTimer) clearTimeout(dropdownTimer)
  activeDropdown.value = name
}

const handleMouseLeave = () => {
  dropdownTimer = setTimeout(() => {
    activeDropdown.value = null
  }, 200)
}

const handleDropdownEnter = () => {
  if (dropdownTimer) clearTimeout(dropdownTimer)
}

const isDesktopDropdownOpen = computed(() => {
  return activeDropdown.value === 'produk' || activeDropdown.value === 'perusahaan'
})

const { user, isLoggedIn, openAuthModal, openHistoryDrawer, logout } = useMemberAuth()

const userInitial = computed(() => {
  if (user.value?.name && user.value.name.trim().length > 0) {
    return user.value.name.trim().charAt(0).toUpperCase()
  }
  if (user.value?.username && user.value.username.trim().length > 0) {
    return user.value.username.trim().charAt(0).toUpperCase()
  }
  return 'M'
})

const userFirstName = computed(() => {
  if (user.value?.name && user.value.name.trim().length > 0) {
    return user.value.name.trim().split(' ')[0]
  }
  if (user.value?.username && user.value.username.trim().length > 0) {
    return user.value.username.trim()
  }
  return 'Member'
})

const handleScroll = () => {
  if (typeof window === 'undefined') return
  const currentScrollY = Math.max(0, window.scrollY || window.pageYOffset)
  
  isScrolled.value = currentScrollY > 40

  // Always show navbar when near the very top of the page
  if (currentScrollY <= 40) {
    isNavbarVisible.value = true
    lastScrollY = currentScrollY
    return
  }

  // If mobile menu or search modal is open, keep navbar visible
  if (isMobileMenuOpen.value || isSearchOpen.value) {
    isNavbarVisible.value = true
    lastScrollY = currentScrollY
    return
  }

  const delta = currentScrollY - lastScrollY

  // Jitter threshold: ignore small movements (< 8px)
  if (Math.abs(delta) < 8) {
    return
  }

  if (delta > 0 && currentScrollY > 80) {
    // Scrolling down -> hide navbar
    isNavbarVisible.value = false
    activeDropdown.value = null
    isUserMenuOpen.value = false
  } else if (delta < 0) {
    // Scrolling up -> show navbar
    isNavbarVisible.value = true
  }

  lastScrollY = currentScrollY
}

watch(() => route.fullPath, () => {
  isNavbarVisible.value = true
  isMobileMenuOpen.value = false
  activeDropdown.value = null
  isUserMenuOpen.value = false
  if (typeof window !== 'undefined') {
    lastScrollY = Math.max(0, window.scrollY || 0)
    handleScroll()
  }
})

let isScrollingFrame = false
const onWindowScroll = () => {
  if (!isScrollingFrame) {
    isScrollingFrame = true
    window.requestAnimationFrame(() => {
      handleScroll()
      isScrollingFrame = false
    })
  }
}

onMounted(() => {
  lastScrollY = typeof window !== 'undefined' ? Math.max(0, window.scrollY || 0) : 0
  handleScroll()
  window.addEventListener('scroll', onWindowScroll, { passive: true })
})

onUnmounted(() => {
  if (dropdownTimer) clearTimeout(dropdownTimer)
  window.removeEventListener('scroll', onWindowScroll)
})

const toggleDropdown = (name: string) => {
  activeDropdown.value = activeDropdown.value === name ? null : name
}

const perusahaanColumns = computed(() => [
  [
    { name: t('nav.history_brief'), href: '/perusahaan#sejarah' },
    { name: t('nav.vision_mission'), href: '/perusahaan#visi-misi' },
    { name: t('nav.product_advantages'), href: '/perusahaan#keunggulan' }
  ],
  [
    { name: t('nav.kencana_branches'), href: '/distributor-kencana' }
  ]
])

const perusahaanItems = computed(() => [
  { name: t('nav.history_brief'), href: '/perusahaan#sejarah' },
  { name: t('nav.vision_mission'), href: '/perusahaan#visi-misi' },
  { name: t('nav.product_advantages'), href: '/perusahaan#keunggulan' },
  { name: t('nav.kencana_branches'), href: '/distributor-kencana' }
])

const produkCategories = computed(() => [
  {
    title: t('nav.cat_decorative'),
    href: '/produk-dekoratif',
    items: [
      { name: t('nav.sub_ceiling'), href: '/produk-sub-page-dekoratif-ceilling' },
      { name: t('nav.sub_louvre'), href: '/produk-sub-page-dekoratif-louvre' },
      { name: t('nav.sub_doors'), href: '/produk-sub-dekoratif-pintu' },
      { name: t('nav.sub_parapara'), href: '/detail-produk-dekoratif-para-para' }
    ]
  },
  {
    title: t('nav.cat_roofing_walling'),
    href: '/produk-roofing-wailling-2',
    items: [
      { name: t('nav.sub_roof'), href: '/produk-roofing-wailling-atap' },
      { name: t('nav.sub_tiles'), href: '/sub-produk-roofing-wailling-genteng' },
      { name: t('nav.sub_accessories'), href: '/sub-produk-roofing-wailling-aksesoris' },
    ]
  },
  {
    title: t('nav.cat_greenhouse'),
    href: '/detail-produk-struktural-green-house-spring-clip',
    items: [
      { name: t('nav.sub_springclip'), href: '/detail-produk-struktural-green-house-spring-clip' },
    ]
  },
  {
    title: t('nav.cat_structural'),
    href: '/produk-struktural-2',
    items: [
      { name: t('nav.sub_truss'), href: '/produk-struktural-rangkaatap' },
      { name: t('nav.sub_heavy_steel'), href: '/produk-sub-struktural-rangka-baja-berat' },
      { name: t('nav.sub_partition'), href: '/produk-sub-struktural-rangka-partisi' },
      { name: t('nav.sub_ceiling_frame'), href: '/produk-sub-struktural-rangka-plafon' },
      { name: t('nav.sub_decking'), href: '/produk-sub-struktural-struktural-decking' },
      { name: t('nav.sub_galvanized_pipe'), href: '/detail-produk-struktural-pipa-galvanis' }
    ]
  },
  {
    title: t('nav.cat_supporting'),
    href: '/produk-pendukung',
    items: [
      { name: t('nav.sub_gutters'), href: '/detail-produk-pendukung-talang' },
      { name: t('nav.sub_screws'), href: '/detail-produk-pendukung-baut' },
      { name: t('nav.sub_insulation'), href: '/detail-produk-pendukung-bubble-insulation' }
    ]
  }
])
const overlayPaths = [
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
  '/produk-sub-page-dekoratif-pintu',
  '/products/dekoratif-pintu',
  '/produk-sub-page-dekoratif-para-para',
  '/products/dekoratif-para-para',
  '/produk/dekoratif-para-para',
  '/detail-produk-dekoratif-para-para',
  '/produk-sub-dekoratif-pintu',
  '/produk-sub-dekoratif-pintu-classic',
  '/produk-sub-page-dekoratif-pintu-km',
  '/detail-produk-dekoratif-pintu-ruangan',
  '/produk-dekoratif'
]
const isOverlayHero = computed(() => {
  const p = route.path
  return (
    overlayPaths.includes(p) ||
    p.startsWith('/berita/') ||
    p.startsWith('/articles/') ||
    p.startsWith('/produk-sub-') ||
    p.startsWith('/detail-produk-') ||
    p.startsWith('/products/') ||
    p.startsWith('/produk/')
  )
})
const isTransparent = computed(() => isOverlayHero.value && !isScrolled.value && !isMobileMenuOpen.value)

// Search Results Quick Data
const searchableItems = computed(() => [
  { name: 'Portofolio Proyek Kencana Baja Ringan', type: t('nav.projects'), link: '/proyek-kencana' },
  { name: 'Atap Baja Ringan Spandek', type: t('nav.products'), link: '/produk-roofing-wailling-atap' },
  { name: 'Genteng Metal Pasir & Polos', type: t('nav.products'), link: '/sub-produk-roofing-wailling-genteng' },
  { name: 'Truss & Reng Baja Ringan SNI', type: t('nav.products'), link: '/produk-struktural-rangkaatap' },
  { name: 'Hollow Plafon & Furing', type: t('nav.products'), link: '/produk-sub-struktural-rangka-plafon' },
  { name: 'Kalkulator Baja Ringan Kencana', type: t('nav.calculator'), link: '/kalkulator-kencana' },
  { name: 'Lowongan Kerja PT Kencana Maju Bersama', type: t('nav.careers'), link: '/karir' },
  { name: 'Daftar 50+ Cabang Kencana di Indonesia', type: t('nav.branches'), link: '/distributor-kencana' },
  { name: 'Profil PT Kencana Maju Bersama', type: t('nav.company'), link: '/perusahaan' }
])

const searchResults = computed(() => {
  if (!searchQuery.value.trim()) return []
  const q = searchQuery.value.toLowerCase()
  return searchableItems.value.filter(item => item.name.toLowerCase().includes(q) || item.type.toLowerCase().includes(q))
})
</script>

<template>
  <header 
    class="fixed top-0 left-0 right-0 z-50 font-sans transition-transform duration-300 ease-in-out transform-gpu will-change-transform"
    :class="[
      isNavbarVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
    ]"
  >
    <!-- Navbar Bar Surface (Header Backgrounds & Unified Bottom Border) -->
    <div class="relative w-full">
      <!-- 1. Top Hero Transparent Dark Gradient (Fades out when scrolled) -->
      <div 
        class="absolute inset-0 pointer-events-none transition-opacity duration-300 ease-in-out bg-gradient-to-b from-black/80 via-black/40 to-transparent"
        :class="isTransparent ? 'opacity-100' : 'opacity-0'"
        aria-hidden="true"
      />

      <!-- 2. Scrolled Solid White Surface with Unified Bottom Border & Shadow (Fades in when scrolled) -->
      <div 
        class="absolute inset-0 pointer-events-none transition-opacity duration-300 ease-in-out bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs"
        :class="!isTransparent ? 'opacity-100' : 'opacity-0'"
        aria-hidden="true"
      />

      <!-- 3. Header Interactive Content -->
      <div class="relative z-10 w-full max-w-[1240px] xl:max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 lg:h-[72px]">
          <!-- Brand Logo (Smooth Crossfade without pop/delay) -->
          <NuxtLink to="/" class="relative flex items-center transition-transform hover:opacity-95 shrink-0 h-7 sm:h-8 lg:h-9 w-[130px] sm:w-[145px] lg:w-[155px]">
            <img 
              src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan-putih.webp" 
              alt="Kencana Ahlinya Baja Ringan" 
              class="absolute inset-0 h-full w-auto max-w-[130px] sm:max-w-[145px] lg:max-w-[155px] object-contain transition-opacity duration-300 pointer-events-none"
              :class="isTransparent ? 'opacity-100' : 'opacity-0'"
            />
            <img 
              src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp" 
              alt="Kencana Ahlinya Baja Ringan" 
              class="absolute inset-0 h-full w-auto max-w-[130px] sm:max-w-[145px] lg:max-w-[155px] object-contain transition-opacity duration-300 pointer-events-none"
              :class="!isTransparent ? 'opacity-100' : 'opacity-0'"
            />
          </NuxtLink>

        <!-- Desktop Menu Links -->
        <nav class="hidden lg:flex items-center space-x-3.5 xl:space-x-5 2xl:space-x-6 text-[13px] xl:text-[14px] font-medium tracking-normal h-full">
          <!-- Produk Mega Menu Trigger -->
          <div 
            class="h-full flex items-center" 
            @mouseenter="handleMouseEnter('produk')" 
            @mouseleave="handleMouseLeave"
          >
            <NuxtLink 
              to="/produk"
              class="py-2 transition-colors duration-300 cursor-pointer"
              :class="[
                activeDropdown === 'produk' || route.path.startsWith('/produk') || route.path.startsWith('/products')
                  ? 'text-[#E3000F] font-bold'
                  : (isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]')
              ]"
            >
              <span>{{ t('nav.products') }}</span>
            </NuxtLink>
          </div>   

          <!-- Perusahaan Trigger -->
          <div 
            class="h-full flex items-center" 
            @mouseenter="handleMouseEnter('perusahaan')" 
            @mouseleave="handleMouseLeave"
          >
            <NuxtLink 
              to="/perusahaan"
              class="py-2 transition-colors duration-300 font-medium cursor-pointer"
              :class="[
                (activeDropdown === 'perusahaan' || route.path === '/perusahaan' || route.path.startsWith('/perusahaan') || route.path === '/about')
                  ? 'text-[#E3000F] font-bold'
                  : (isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]')
              ]"
            >
              <span>{{ t('nav.company') }}</span>
            </NuxtLink>
          </div>

          <!-- Katalog Link (Internal Interactive Flipbook Reader) -->
          <NuxtLink 
            to="/katalog" 
            class="py-2 transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F] font-bold"
          >
            {{ t('nav.catalog') }}
          </NuxtLink>

          <!-- Berita Link -->
          <NuxtLink 
            to="/berita" 
            class="py-2 transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            {{ t('nav.news') }}
          </NuxtLink>

          <!-- Proyek Link -->
          <NuxtLink 
            to="/proyek-kencana" 
            class="py-2 transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            {{ t('nav.projects') }}
          </NuxtLink>

          <!-- Kalkulator Link -->
          <NuxtLink 
            to="/kalkulator-kencana" 
            class="py-2 transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            {{ t('nav.calculator') }}
          </NuxtLink>

          <!-- Karir Link -->
          <NuxtLink 
            to="/karir" 
            class="py-2 transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-[#E3000F]' : 'text-slate-900 hover:text-[#E3000F]'"
            active-class="!text-[#E3000F]"
          >
            {{ t('nav.careers') }}
          </NuxtLink>
        </nav>

        <!-- Right Side: Search Icon & User Icon -->
        <div class="flex items-center space-x-2 sm:space-x-3">
          <!-- Language Switcher: Flag Icons (ID / EN) -->
          <LanguageSwitcher :is-transparent="isTransparent" class="mr-0.5 sm:mr-1" />

          <!-- Search Icon Button -->
          <button 
            type="button"
            @click="isSearchOpen = true"
            class="p-2 rounded-full transition-colors duration-300 cursor-pointer"
            :class="isTransparent ? 'text-white hover:text-[#E3000F] hover:bg-white/10' : 'text-slate-800 hover:text-[#E3000F] hover:bg-slate-100'"
            :aria-label="t('nav.search_aria')"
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
              class="p-2 rounded-full transition-colors duration-300 cursor-pointer"
              :class="isTransparent ? 'text-white hover:text-[#E3000F] hover:bg-white/10' : 'text-slate-800 hover:text-[#E3000F] hover:bg-slate-100'"
              :title="t('nav.account_guest_title')"
              :aria-label="t('nav.account_member_aria')"
            >
              <CircleUser class="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </button>

            <!-- Logged In: Member Profile Capsule Pill & Dropdown -->
            <button 
              v-else
              type="button"
              @click="isUserMenuOpen = !isUserMenuOpen"
              class="group relative inline-flex items-center gap-2 pl-1 pr-1 sm:pr-2.5 py-1 rounded-full transition-all duration-300 cursor-pointer select-none focus:outline-none"
              :class="[
                isTransparent 
                  ? 'bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 shadow-sm' 
                  : 'bg-slate-100 hover:bg-slate-200/90 text-slate-800 border border-slate-200/70 shadow-sm',
                isUserMenuOpen 
                  ? (isTransparent ? 'ring-2 ring-white/40 bg-white/25' : 'ring-2 ring-[#E3000F]/20 bg-slate-200/90 border-[#E3000F]/30') 
                  : ''
              ]"
              :aria-label="t('nav.account_member_aria')"
            >
              <!-- Avatar Circle with Initial -->
              <div class="relative shrink-0">
                <div 
                  class="w-7 h-7 sm:w-[29px] sm:h-[29px] rounded-full bg-gradient-to-br from-[#E3000F] to-[#B8000C] text-white font-black flex items-center justify-center text-xs shadow-sm ring-1.5 transition-transform duration-200 group-hover:scale-105"
                  :class="isTransparent ? 'ring-white/80' : 'ring-white'"
                >
                  {{ userInitial }}
                </div>
                <!-- Online Status Dot -->
                <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              </div>

              <!-- Member Name (First Name) -->
              <span 
                class="hidden sm:inline-block text-xs sm:text-[13px] font-bold tracking-tight truncate max-w-[85px] md:max-w-[110px] transition-colors"
                :class="isTransparent ? 'text-white' : 'text-slate-800 group-hover:text-[#E3000F]'"
              >
                {{ userFirstName }}
              </span>

              <!-- Chevron Down Caret -->
              <ChevronDown 
                class="hidden sm:inline-block w-3.5 h-3.5 transition-transform duration-300 shrink-0"
                :class="[
                  isUserMenuOpen ? 'rotate-180' : '',
                  isTransparent ? 'text-white/70 group-hover:text-white' : 'text-slate-400 group-hover:text-[#E3000F]'
                ]"
              />
            </button>

            <!-- Dropdown Menu -->
            <div 
              v-show="isLoggedIn && isUserMenuOpen"
              class="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 divide-y divide-slate-100 text-slate-800 z-50 animate-fadeIn"
              @mouseleave="isUserMenuOpen = false"
            >
              <!-- User Info Header -->
              <div class="px-4 py-3 bg-slate-50/80 flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-[#E3000F] text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
                  {{ userInitial }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name || user?.username }}</p>
                  <p class="text-[11px] text-slate-500 truncate">{{ user?.email }}</p>
                  <p v-if="user?.phone" class="text-[10px] text-[#E3000F] font-semibold truncate">{{ user?.phone }}</p>
                </div>
              </div>

              <!-- Menu Links -->
              <div class="py-1 text-xs">
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('estimations')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Calculator class="w-4 h-4 text-red-500" />
                  <span>{{ t('nav.account_history_est') }}</span>
                </button>
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('applications')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Briefcase class="w-4 h-4 text-red-500" />
                  <span>{{ t('nav.account_history_jobs') }}</span>
                </button>
                <button 
                  type="button"
                  @click="isUserMenuOpen = false; openHistoryDrawer('profile')"
                  class="w-full px-4 py-2.5 text-left font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <User class="w-4 h-4 text-red-500" />
                  <span>{{ t('nav.account_profile') }}</span>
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
                  <span>{{ t('nav.account_logout') }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Mobile Hamburger Menu Button -->
          <button 
            type="button"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="p-2 lg:hidden focus:outline-none transition-colors duration-300"
            :class="isTransparent ? 'text-white hover:text-red-400' : 'text-slate-900 hover:text-kencana-red'"
            aria-label="Buka Menu"
          >
            <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6 text-kencana-red" />
          </button>
        </div>
      </div>
    </div>
  </div>

    <!-- Desktop Mega Menu Dropdown (Compact Bounded Panel) -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div 
        v-show="isDesktopDropdownOpen"
        class="hidden lg:block w-full pt-1.5 pb-4 pointer-events-auto"
        @mouseenter="handleDropdownEnter"
        @mouseleave="handleMouseLeave"
      >
        <div class="w-full max-w-[1080px] xl:max-w-[1140px] mx-auto px-4 sm:px-6">
          <div class="bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-100/90 py-5 sm:py-6 px-6 sm:px-8">
            <!-- Produk Mega Menu Content -->
            <div v-if="activeDropdown === 'produk'" class="grid grid-cols-5 gap-5 xl:gap-6">
              <div v-for="cat in produkCategories" :key="cat.title" class="space-y-2.5">
                <!-- Category Header with solid dark underline -->
                <div>
                  <NuxtLink 
                    v-if="cat.href" 
                    :to="cat.href" 
                    @click="activeDropdown = null"
                    class="text-[12.5px] sm:text-[13px] font-bold text-slate-900 hover:text-[#E3000F] border-b border-slate-900 pb-1 inline-block transition-colors"
                  >
                    {{ cat.title }}
                  </NuxtLink>
                  <div 
                    v-else 
                    class="text-[12.5px] sm:text-[13px] font-bold text-slate-900 border-b border-slate-900 pb-1 inline-block"
                  >
                    {{ cat.title }}
                  </div>
                </div>

                <!-- Sub-items List -->
                <ul class="space-y-1.5 text-xs text-slate-600">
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

            <!-- Perusahaan Dropdown Content -->
            <div v-else-if="activeDropdown === 'perusahaan'" class="grid grid-cols-5 gap-5 xl:gap-6">
              <!-- Profil Perusahaan spanning Column 1 and Column 2 matching Produk columns layout -->
              <div class="col-span-2 space-y-2.5">
                <!-- Category Header with solid dark underline spanning Col 1 and Col 2 -->
                <div>
                  <NuxtLink 
                    to="/perusahaan" 
                    @click="activeDropdown = null"
                    class="text-[12.5px] sm:text-[13px] font-bold text-slate-900 hover:text-[#E3000F] border-b border-slate-900 pb-1 block w-full transition-colors"
                  >
                    {{ t('nav.company_profile') }}
                  </NuxtLink>
                </div>

                <!-- 2 Sub-Columns matching Column 1 and Column 2 widths -->
                <div class="grid grid-cols-2 gap-5 xl:gap-6 pt-0.5">
                  <ul class="space-y-1.5 text-xs text-slate-600">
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

                  <ul class="space-y-1.5 text-xs text-slate-600">
                    <li v-for="item in perusahaanColumns[1]" :key="item.name">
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
        </div>
      </div>
    </transition>

    <!-- Mobile Drawer Menu -->
    <div 
      v-show="isMobileMenuOpen"
      class="lg:hidden bg-white text-slate-900 border-t border-slate-100 px-6 py-5 space-y-3 shadow-2xl max-h-[85vh] overflow-y-auto animate-fadeIn"
    >
      <!-- Mobile Language Switcher -->
      <LanguageSwitcher variant="drawer" class="mb-3" />

      <!-- Mobile Member Profile / Login Card -->
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2">
        <div v-if="isLoggedIn" class="space-y-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[#E3000F] text-white font-bold flex items-center justify-center text-sm shadow-md shrink-0">
              {{ userInitial }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-slate-900 truncate">{{ user?.name || user?.username }}</p>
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
              <span>{{ t('nav.account_estimations_short') }}</span>
            </button>
            <button 
              type="button" 
              @click="isMobileMenuOpen = false; openHistoryDrawer('applications')"
              class="py-2 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-red-600 text-center truncate flex items-center justify-center gap-1.5"
            >
              <Briefcase class="w-3.5 h-3.5 text-red-500" />
              <span>{{ t('nav.account_applications_short') }}</span>
            </button>
          </div>
          <button 
            type="button" 
            @click="isMobileMenuOpen = false; logout()"
            class="w-full text-center text-xs font-bold text-red-600 hover:underline pt-1 cursor-pointer"
          >
            {{ t('nav.account_logout_mobile') }}
          </button>
        </div>
        <div v-else class="text-center space-y-2">
          <p class="text-xs text-slate-600">{{ t('nav.account_login_prompt') }}</p>
          <button 
            type="button" 
            @click="isMobileMenuOpen = false; openAuthModal({ mode: 'login' })"
            class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <User class="w-4 h-4" />
            <span>{{ t('nav.account_login_btn') }}</span>
          </button>
        </div>
      </div>

      <NuxtLink to="/" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.home') }}
      </NuxtLink>

      <!-- Mobile Produk Accordion -->
      <div class="py-1 border-b border-slate-50">
        <div class="flex items-center justify-between w-full min-h-[44px]">
          <NuxtLink 
            to="/produk" 
            @click="isMobileMenuOpen = false" 
            class="flex-1 py-2.5 text-sm font-bold text-slate-900 hover:text-kencana-red"
          >
            {{ t('nav.products') }}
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
            to="/perusahaan" 
            @click="isMobileMenuOpen = false" 
            class="flex-1 py-2.5 text-sm font-bold text-slate-900 hover:text-kencana-red"
          >
            {{ t('nav.company') }}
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
          <NuxtLink 
            v-for="item in perusahaanItems" 
            :key="item.name"
            :to="item.href"
            @click="isMobileMenuOpen = false"
            class="block py-1.5 text-slate-600 hover:text-kencana-red min-h-[36px] flex items-center"
          >
            {{ item.name }}
          </NuxtLink>
        </div>
      </div>

      <NuxtLink to="/katalog" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.catalog') }}
      </NuxtLink>
      <NuxtLink to="/berita" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.news') }}
      </NuxtLink>
      <NuxtLink to="/proyek-kencana" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.projects') }}
      </NuxtLink>
      <NuxtLink to="/kalkulator-kencana" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.calculator') }}
      </NuxtLink>
      <NuxtLink to="/karir" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.careers') }}
      </NuxtLink>
      <NuxtLink to="/distributor-kencana" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 border-b border-slate-50 min-h-[44px] flex items-center">
        {{ t('nav.branches') }}
      </NuxtLink>
      <NuxtLink to="/contact" @click="isMobileMenuOpen = false" class="block py-2.5 text-sm font-bold text-slate-900 min-h-[44px] flex items-center">
        {{ t('nav.contact') }}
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
            :placeholder="t('nav.search_placeholder')"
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
            {{ t('nav.search_no_results', { query: searchQuery }) }}
          </div>

          <div v-else class="space-y-3">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">{{ t('nav.search_popular') }}</p>
            <div class="flex flex-wrap gap-2">
              <NuxtLink 
                v-for="tag in [
                  { label: t('nav.search_tag_calculator'), link: '/kalkulator-kencana' },
                  { label: t('nav.search_tag_spandek'), link: '/produk-roofing-wailling-atap' },
                  { label: t('nav.search_tag_genteng'), link: '/sub-produk-roofing-wailling-genteng' },
                  { label: t('nav.search_tag_careers'), link: '/karir' },
                  { label: t('nav.search_tag_branches'), link: '/distributor-kencana' },
                  { label: t('nav.search_tag_maxicad'), link: '/produk' }
                ]"
                :key="tag.label"
                :to="tag.link"
                @click="isSearchOpen = false"
                class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-kencana-red text-xs font-semibold text-slate-700 transition-colors"
              >  
                {{ tag.label }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
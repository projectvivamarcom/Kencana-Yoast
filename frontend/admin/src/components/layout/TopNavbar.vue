<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Globe, 
  Plus, 
  Menu, 
  BarChart2,
  ExternalLink,
  ChevronDown,
  LogOut,
  User,
  Shield,
  Briefcase,
  Package,
  FileText,
  Image as ImageIcon,
  MapPin,
  Settings as SettingsIcon,
  Bell,
  CheckCheck,
  Calendar,
  Share2
} from 'lucide-vue-next'
import { usePostStore } from '../../stores/postStore'
import { useAuthStore } from '../../stores/authStore'
import { socmedApi } from '../../services/socmedApi'
import eventService from '../../services/eventService'
import ThemeToggle from '../common/ThemeToggle.vue'

defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'toggleSidebar'): void
}>()

const router = useRouter()
const postStore = usePostStore()
const authStore = useAuthStore()

const logoLight = '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
const logoDark = '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan-putih.webp'

function handleLogoError(e: Event, isDark: boolean) {
  const target = e.target as HTMLImageElement
  if (!target) return
  const fallback = isDark ? '/images/logo/logo-kencana-white.webp' : '/images/logo/logo-kencana.webp'
  if (target.src && !target.src.includes(fallback)) {
    target.src = fallback
  }
}

const showUserDropdown = ref(false)
const showNewDropdown = ref(false)
const showNotificationsDropdown = ref(false)
const socmedNotifications = ref<any[]>([])
const eventNotifications = ref<any[]>([])
const loadingNotifications = ref(false)
const activeNotifTab = ref<'all' | 'socmed' | 'event'>('all')

const canViewEvent = computed(() => {
  if (authStore.isSocmedOnlyUser) return false
  return authStore.isSuperAdmin || authStore.isAdmin || authStore.isEventPic || authStore.isEventStaff || authStore.isEventDireksi
})

const canViewSocmed = computed(() => {
  if (authStore.isEventOnlyUser) return false
  return authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst || authStore.isProductionTeam
})

const unreadSocmedCount = computed(() => socmedNotifications.value.filter(n => !n.is_read).length)
const unreadEventCount = computed(() => eventNotifications.value.filter(n => !n.is_read).length)

const totalUnreadCount = computed(() => {
  let count = 0
  if (canViewSocmed.value) count += unreadSocmedCount.value
  if (canViewEvent.value) count += unreadEventCount.value
  return count
})

const currentTabUnreadCount = computed(() => {
  if (activeNotifTab.value === 'socmed') return unreadSocmedCount.value
  if (activeNotifTab.value === 'event') return unreadEventCount.value
  return totalUnreadCount.value
})

const displayedNotifications = computed(() => {
  if (activeNotifTab.value === 'socmed') {
    return socmedNotifications.value
  }
  if (activeNotifTab.value === 'event') {
    return eventNotifications.value
  }
  const list = []
  if (canViewSocmed.value) list.push(...socmedNotifications.value)
  if (canViewEvent.value) list.push(...eventNotifications.value)
  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
})

async function fetchNotifications() {
  if (!authStore.isAuthenticated) return
  loadingNotifications.value = true

  const promises: Promise<any>[] = []
  if (canViewSocmed.value) {
    promises.push(
      socmedApi.getNotifications()
        .then(data => {
          const list = Array.isArray(data) ? data : (data?.notifications || [])
          socmedNotifications.value = list.map((item: any) => ({ ...item, module: 'socmed' }))
        })
        .catch(() => {})
    )
  }
  if (canViewEvent.value) {
    promises.push(
      eventService.getNotifications()
        .then(data => {
          const list = Array.isArray(data) ? data : (data?.notifications || [])
          eventNotifications.value = list.map((item: any) => ({ ...item, module: 'event' }))
        })
        .catch(() => {})
    )
  }

  await Promise.allSettled(promises)
  loadingNotifications.value = false
}

async function markAllNotifications() {
  try {
    if (activeNotifTab.value === 'socmed') {
      await socmedApi.markAllNotificationsRead()
      socmedNotifications.value.forEach(n => n.is_read = true)
    } else if (activeNotifTab.value === 'event') {
      await eventService.markAllNotificationsRead()
      eventNotifications.value.forEach(n => n.is_read = true)
    } else {
      const calls: Promise<any>[] = []
      if (canViewSocmed.value) {
        calls.push(socmedApi.markAllNotificationsRead().then(() => {
          socmedNotifications.value.forEach(n => n.is_read = true)
        }))
      }
      if (canViewEvent.value) {
        calls.push(eventService.markAllNotificationsRead().then(() => {
          eventNotifications.value.forEach(n => n.is_read = true)
        }))
      }
      await Promise.allSettled(calls)
    }
  } catch (e) {
    console.error(e)
  }
}

async function handleNotificationClick(n: any) {
  if (!n.is_read) {
    try {
      if (n.module === 'event') {
        await eventService.markNotificationRead(n.id)
      } else {
        await socmedApi.markNotificationRead(n.id)
      }
      n.is_read = true
    } catch (e) {}
  }
  showNotificationsDropdown.value = false
  const targetUrl = n.action_url || n.link
  if (targetUrl) {
    router.push(targetUrl)
  }
}

const publicWebsiteUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000'
    }
    return window.location.origin
  }
  return 'https://kencanaindonesia.co.id'
})

const roleBadgeClass = computed(() => {
  switch (authStore.role) {
    case 'super_admin': return 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60'
    case 'admin': return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60'
    case 'content_writer': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
    case 'hr': return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
    case 'event_pic': return 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/60'
    case 'event_marketing': return 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60'
    case 'event_direksi': return 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 border-red-200 dark:border-red-800/60'
    default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
  }
})

const brandHomeLink = computed(() => {
  if (authStore.isEventPic) return '/events'
  if (authStore.isEventStaff || authStore.isEventDireksi) return '/events/dashboard'
  return '/dashboard'
})

async function handleLogout() {
  showUserDropdown.value = false
  await authStore.logout()
}

function handleGlobalClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('[data-dropdown="quick-new"]')) {
    showNewDropdown.value = false
  }
  if (!target.closest('[data-dropdown="user-menu"]')) {
    showUserDropdown.value = false
  }
  if (!target.closest('[data-dropdown="notifications"]')) {
    showNotificationsDropdown.value = false
  }
}

onMounted(() => {
  window.addEventListener('click', handleGlobalClick)
  if (authStore.isEventOnlyUser) {
    activeNotifTab.value = 'event'
  } else if (authStore.isSocmedOnlyUser) {
    activeNotifTab.value = 'socmed'
  } else if (router.currentRoute.value.path.startsWith('/events')) {
    activeNotifTab.value = 'event'
  } else if (router.currentRoute.value.path.startsWith('/socmed')) {
    activeNotifTab.value = 'socmed'
  } else {
    activeNotifTab.value = 'all'
  }
  fetchNotifications()
})

onUnmounted(() => {
  window.removeEventListener('click', handleGlobalClick)
})

function triggerQuickAction(action: 'article' | 'product' | 'career' | 'branch' | 'media') {
  showNewDropdown.value = false
  
  if (action === 'article') {
    router.push('/posts/new')
  } else if (action === 'career') {
    if (router.currentRoute.value.path === '/careers') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-career'))
    } else {
      router.push({ path: '/careers', query: { action: 'new' } })
    }
  } else if (action === 'product') {
    if (router.currentRoute.value.path === '/products') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-product'))
    } else {
      router.push({ path: '/products', query: { action: 'new' } })
    }
  } else if (action === 'branch') {
    if (router.currentRoute.value.path === '/branches') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-branch'))
    } else {
      router.push({ path: '/branches', query: { action: 'new' } })
    }
  } else if (action === 'media') {
    if (router.currentRoute.value.path === '/media') {
      window.dispatchEvent(new CustomEvent('kencana:open-upload-media'))
    } else {
      router.push({ path: '/media', query: { action: 'upload' } })
    }
  }
}

</script>

<template>
  <header class="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 fixed top-0 left-0 right-0 z-50 select-none px-3 sm:px-6 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none print:hidden">
    <div class="h-full flex items-center justify-between">
      <!-- Left Section -->
      <div class="flex items-center space-x-3 sm:space-x-4">
        <!-- Mobile menu toggle -->
        <button 
          @click="emit('toggleSidebar')" 
          class="md:hidden text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors focus:outline-none"
          aria-label="Toggle navigation"
        >
          <Menu class="w-5 h-5" />
        </button>

        <!-- Brand / Logo -->
        <router-link :to="brandHomeLink" class="flex items-center space-x-2.5 sm:space-x-3 group py-1">
          <!-- Official Kencana Logo (Light & Dark Mode) -->
          <div class="h-8 sm:h-9 flex items-center">
            <img 
              :src="logoLight"
              @error="(e) => handleLogoError(e, false)" 
              alt="Kencana" 
              class="h-7 sm:h-8 w-auto object-contain dark:hidden transition-transform group-hover:scale-[1.02]"
            />
            <img 
              :src="logoDark"
              @error="(e) => handleLogoError(e, true)" 
              alt="Kencana" 
              class="h-7 sm:h-8 w-auto object-contain hidden dark:block transition-transform group-hover:scale-[1.02]"
            />
          </div>

          <!-- Sub Judul "Admin Portal" -->
          <div class="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

          <div class="hidden sm:flex flex-col">
            <span class="inline-flex items-center text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/60 text-[#E30613] dark:text-red-400 border border-red-200/60 dark:border-red-900/60">
              Admin Portal
            </span>
          </div>
        </router-link>

        <div class="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

        <!-- Quick "+ New" Dropdown (Permission-Aware) -->
        <div 
          v-if="authStore.hasPermission('articles.create') || authStore.hasPermission('products.create') || authStore.hasPermission('careers.create') || authStore.hasPermission('branches.create') || authStore.hasPermission('media.create')"
          class="relative hidden md:block"
          data-dropdown="quick-new"
        >
          <button 
            type="button"
            @click.stop="showNewDropdown = !showNewDropdown"
            class="inline-flex items-center gap-1.5 bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs shadow-red-500/20 transition-all cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Buat Baru</span>
            <ChevronDown class="w-3 h-3 opacity-80" />
          </button>

          <!-- Dropdown Menu -->
          <div 
            v-if="showNewDropdown"
            class="absolute top-full left-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 py-1.5 text-xs z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div class="py-1">
              <!-- Artikel -->
              <button 
                v-if="authStore.hasPermission('articles.create')" 
                type="button"
                @click="triggerQuickAction('article')" 
                class="w-full text-left flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#E30613] dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                <div class="w-6 h-6 rounded-md bg-red-100/60 dark:bg-red-950/50 text-[#E30613] dark:text-red-400 flex items-center justify-center shrink-0">
                  <FileText class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Artikel Edukasi</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Tulis postingan baru</div>
                </div>
              </button>

              <!-- Produk -->
              <button 
                v-if="authStore.hasPermission('products.create')" 
                type="button"
                @click="triggerQuickAction('product')" 
                class="w-full text-left flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <div class="w-6 h-6 rounded-md bg-blue-100/60 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Package class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Produk SNI</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Tambah katalog produk</div>
                </div>
              </button>

              <!-- Karir -->
              <button 
                v-if="authStore.hasPermission('careers.create')" 
                type="button"
                @click="triggerQuickAction('career')" 
                class="w-full text-left flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/30 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
              >
                <div class="w-6 h-6 rounded-md bg-amber-100/60 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Briefcase class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Lowongan Karir</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Buka lowongan kerja baru</div>
                </div>
              </button>

              <!-- Cabang -->
              <button 
                v-if="authStore.hasPermission('branches.create')" 
                type="button"
                @click="triggerQuickAction('branch')" 
                class="w-full text-left flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <div class="w-6 h-6 rounded-md bg-emerald-100/60 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MapPin class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Cabang Baru</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Tambah titik cabang</div>
                </div>
              </button>

              <!-- Media -->
              <button 
                v-if="authStore.hasPermission('media.create')" 
                type="button"
                @click="triggerQuickAction('media')" 
                class="w-full text-left flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer"
              >
                <div class="w-6 h-6 rounded-md bg-purple-100/60 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <ImageIcon class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Berkas Media</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Unggah gambar/dokumen</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Section: Theme Toggle, Role Tag & User Menu -->
      <div class="flex items-center space-x-2 sm:space-x-3">
        <!-- In-App Notification Bell -->
        <div class="relative" data-dropdown="notifications">
          <button
            type="button"
            @click.stop="showNotificationsDropdown = !showNotificationsDropdown"
            class="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center justify-center"
            title="Notifikasi Sistem"
          >
            <Bell class="w-4 h-4" />
            <span
              v-if="totalUnreadCount > 0"
              class="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E30613] text-white text-[10px] font-bold flex items-center justify-center leading-none border-2 border-white dark:border-slate-900 shadow-sm pointer-events-none"
            >
              {{ totalUnreadCount > 9 ? '9+' : totalUnreadCount }}
            </span>
          </button>

          <!-- Notifications Dropdown Menu -->
          <div
            v-if="showNotificationsDropdown"
            class="fixed sm:absolute top-16 sm:top-full left-3 sm:left-auto right-3 sm:right-0 mt-2 w-auto sm:w-[420px] bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 text-xs z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <!-- Dropdown Header -->
            <div class="px-4 py-2.5 flex items-center justify-between">
              <div class="flex items-center space-x-1.5">
                <span class="font-bold text-slate-900 dark:text-white text-xs">Pemberitahuan</span>
                <span v-if="totalUnreadCount > 0" class="px-1.5 py-0.2 bg-red-100 text-[#E30613] dark:bg-red-950/40 dark:text-red-400 rounded-full text-[10px] font-bold">
                  {{ totalUnreadCount }} baru
                </span>
              </div>
              <button
                v-if="currentTabUnreadCount > 0"
                @click="markAllNotifications"
                class="text-[10px] text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <CheckCheck class="w-3 h-3" />
                <span>Tandai dibaca</span>
              </button>
            </div>

            <!-- Tab Switcher (Segregated between Sosmed & Event) -->
            <div v-if="canViewEvent && canViewSocmed" class="px-3 py-1.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
              <div class="flex p-0.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 gap-1 text-[11px]">
                <button
                  type="button"
                  @click="activeNotifTab = 'all'"
                  :class="[
                    'flex-1 py-1 px-2 font-medium rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                    activeNotifTab === 'all'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  ]"
                >
                  <span>Semua</span>
                  <span v-if="totalUnreadCount > 0" class="min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center bg-red-100 text-[#E30613] dark:bg-red-950 dark:text-red-400">
                    {{ totalUnreadCount }}
                  </span>
                </button>
                <button
                  type="button"
                  @click="activeNotifTab = 'socmed'"
                  :class="[
                    'flex-1 py-1 px-2 font-medium rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                    activeNotifTab === 'socmed'
                      ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  ]"
                >
                  <Share2 class="w-3 h-3 shrink-0" />
                  <span>Sosmed & Produksi</span>
                  <span v-if="unreadSocmedCount > 0" class="min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400">
                    {{ unreadSocmedCount }}
                  </span>
                </button>
                <button
                  type="button"
                  @click="activeNotifTab = 'event'"
                  :class="[
                    'flex-1 py-1 px-2 font-medium rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                    activeNotifTab === 'event'
                      ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  ]"
                >
                  <Calendar class="w-3 h-3 shrink-0" />
                  <span>Event</span>
                  <span v-if="unreadEventCount > 0" class="min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                    {{ unreadEventCount }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Notifications List -->
            <div class="max-h-80 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800/60">
              <div v-if="displayedNotifications.length === 0" class="p-8 text-center text-slate-400 text-xs">
                Tidak ada notifikasi {{ activeNotifTab === 'socmed' ? 'sosmed & produksi' : activeNotifTab === 'event' ? 'event marketing' : '' }} saat ini.
              </div>
              <div
                v-for="n in displayedNotifications"
                :key="`${n.module || 'item'}_${n.id}`"
                @click="handleNotificationClick(n)"
                :class="[
                  'p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer space-y-1',
                  !n.is_read ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                ]"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span
                      v-if="n.type === 'event_reminder_report'"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 shrink-0"
                    >
                      Event H+7
                    </span>
                    <span
                      v-else-if="n.type === 'event_reminder_sales'"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 shrink-0"
                    >
                      Event H+90
                    </span>
                    <span
                      v-else-if="n.type === 'socmed_reminder_post'"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 shrink-0"
                    >
                      Posting
                    </span>
                    <span
                      v-else-if="n.type === 'socmed_reminder_deadline'"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 shrink-0"
                    >
                      Deadline
                    </span>
                    <span
                      v-else-if="n.type === 'socmed_reminder_kol_meeting'"
                      class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0"
                    >
                      Meeting KOL
                    </span>
                    <span class="font-bold text-slate-800 dark:text-slate-200 text-xs truncate">{{ n.title }}</span>
                  </div>
                  <span class="text-[10px] text-slate-400 shrink-0">{{ new Date(n.created_at).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' }) }}</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{{ n.message }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Theme Toggle (Dark/Light Mode) -->
        <ThemeToggle />

        <!-- User Profile Dropdown -->
        <div class="relative" data-dropdown="user-menu">
          <button 
            @click="showUserDropdown = !showUserDropdown"
            class="flex items-center space-x-2.5 p-1 sm:px-2 sm:py-1 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
          >
            <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E30613] to-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-xs">
              {{ authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'A' }}
            </div>
            <div class="hidden sm:flex flex-col text-left">
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight truncate max-w-[120px]">
                {{ authStore.user?.name || 'Admin Kencana' }}
              </span>
              <span class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                {{ authStore.user?.role_label || 'User' }}
              </span>
            </div>
            <ChevronDown class="w-3.5 h-3.5 text-slate-400" />
          </button>

          <!-- User Dropdown Menu -->
          <div 
            v-if="showUserDropdown"
            @click="showUserDropdown = false"
            class="absolute top-full right-0 mt-2 w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 text-xs z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div class="px-4 py-3">
              <p class="font-bold text-slate-900 dark:text-white truncate text-sm">{{ authStore.user?.name || 'Admin Kencana' }}</p>
              <p class="text-slate-500 dark:text-slate-400 text-[11px] truncate mt-0.5">{{ authStore.user?.email || 'admin@kencanaindonesia.co.id' }}</p>
              <div class="mt-2">
                <span class="text-[10px] px-2 py-0.5 rounded-full font-semibold border inline-flex items-center gap-1" :class="roleBadgeClass">
                  <Shield class="w-2.5 h-2.5" />
                  {{ authStore.user?.role_label || authStore.role }}
                </span>
              </div>
            </div>
            
            <div class="py-1">
              <router-link 
                v-if="authStore.hasPermission('settings.view')" 
                to="/settings" 
                class="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <SettingsIcon class="w-4 h-4 text-slate-400" />
                <span class="font-medium">Pengaturan Sistem</span>
              </router-link>

              <!-- Lihat Website -->
              <a
                :href="publicWebsiteUrl"
                target="_blank"
                rel="noopener"
                class="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <Globe class="w-4 h-4 text-slate-400" />
                <span class="font-medium">Lihat Website</span>
                <ExternalLink class="w-3 h-3 text-slate-400 ml-auto opacity-70" />
              </a>

              <!-- SEO Engine -->
              <router-link
                v-if="authStore.hasPermission('seo.analyze')"
                to="/seo-audit"
                class="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <BarChart2 class="w-4 h-4 text-blue-500" />
                <span class="font-medium">SEO Engine</span>
              </router-link>
            </div>

            <div class="py-1">
              <button 
                @click="handleLogout" 
                class="w-full text-left px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center space-x-2.5 font-medium cursor-pointer transition-colors"
              >
                <LogOut class="w-4 h-4 text-red-500 dark:text-red-400" />
                <span>Keluar (Logout)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

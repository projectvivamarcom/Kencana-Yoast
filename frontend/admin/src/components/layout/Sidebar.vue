<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  LayoutDashboard,
  Pin,
  Package,
  Briefcase,
  MapPin,
  Calculator,
  Image as ImageIcon,
  FolderTree,
  Tag as TagIcon,
  BarChart2,
  Settings as SettingsIcon,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  Feather,
  Users,
  Sparkles,
  Mail,
  Bot,
  CalendarCheck,
  QrCode,
  Award
} from 'lucide-vue-next'
import { usePostStore } from '../../stores/postStore'
import { useAuthStore } from '../../stores/authStore'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const route = useRoute()
const postStore = usePostStore()
const authStore = useAuthStore()

// State for expandable submenus
const postsSubmenuOpen = ref(true)
const productsOpen = ref(true)

const isPostsActive = computed(() => {
  return route.path.startsWith('/posts') || route.path === '/categories' || route.path === '/tags'
})

const roleBadgeColor = computed(() => {
  switch (authStore.role) {
    case 'super_admin': return 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60'
    case 'admin': return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60'
    case 'content_writer': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
    case 'hr': return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
    case 'telemarketing': return 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/60'
    case 'event_pic': return 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/60'
    case 'event_marketing': return 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60'
    case 'event_direksi': return 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 border-red-200 dark:border-red-800/60'
    default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
  }
})
</script>

<template>
  <aside
    class="w-64 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 select-none fixed top-16 bottom-0 left-0 z-40 transition-transform duration-200 ease-in-out border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between shadow-[2px_0_8px_rgba(0,0,0,0.02)] dark:shadow-none"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
  >
    <!-- Navigation List -->
    <nav class="p-3 overflow-y-auto flex-1 space-y-4">
      <!-- Section: Utama (Website Admin Dashboard - disembunyikan untuk role Event) -->
      <div v-if="authStore.hasPermission('dashboard.view') && !authStore.isEventOnlyUser">
        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-1">
          Menu Utama
        </p>
        <ul class="space-y-1">
          <!-- 1. Dashboard (All Roles with permission) -->
          <li v-if="authStore.hasPermission('dashboard.view')">
            <router-link
              to="/dashboard"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/dashboard' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <LayoutDashboard 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/dashboard' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'" 
              />
              <span>Dashboard</span>
              <span
                v-if="route.path === '/dashboard'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Konten & Katalog -->
      <div v-if="authStore.hasPermission('articles.view') || authStore.hasPermission('products.view') || authStore.hasPermission('media.view')">
        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-1">
          Konten &amp; Katalog
        </p>
        <ul class="space-y-1">
          <!-- 2. Posts (Parent with Submenu - Content Writer & Super Admin) -->
          <li v-if="authStore.hasPermission('articles.view')">
            <div
              @click="postsSubmenuOpen = !postsSubmenuOpen"
              class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer group"
              :class="isPostsActive 
                ? 'bg-red-50/60 dark:bg-red-950/30 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <div class="flex items-center space-x-2.5">
                <Pin 
                  class="w-4 h-4 rotate-45 transition-colors" 
                  :class="isPostsActive ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
                />
                <span>Artikel Edukasi</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <span class="bg-slate-100 dark:bg-slate-800 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 text-[10px] px-1.5 py-0.5 rounded-full text-slate-600 dark:text-slate-300 font-semibold transition-colors">
                  {{ postStore.posts.length }}
                </span>
                <ChevronDown v-if="postsSubmenuOpen" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                <ChevronRight v-else class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              </div>
            </div>

            <!-- Submenu -->
            <ul v-show="postsSubmenuOpen" class="border-l-2 border-red-100 dark:border-red-950/60 ml-4 pl-2 space-y-0.5 mt-1">
              <li>
                <router-link
                  to="/posts"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="route.path === '/posts' 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  Semua Artikel
                </router-link>
              </li>
              <li v-if="authStore.hasPermission('articles.create')">
                <router-link
                  to="/posts/new"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="route.path === '/posts/new' 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  + Tulis Artikel Baru
                </router-link>
              </li>
              <li v-if="authStore.hasPermission('articles.view')">
                <router-link
                  to="/categories"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="(route.path === '/categories' || route.path === '/posts/categories') 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  Kategori
                </router-link>
              </li>
              <li v-if="authStore.hasPermission('articles.view')">
                <router-link
                  to="/tags"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="(route.path === '/tags' || route.path === '/posts/tags') 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  Tag
                </router-link>
              </li>
            </ul>
          </li>

          <!-- 3. Products (Admin & Super Admin) -->
          <li v-if="authStore.hasPermission('products.view')">
            <div
              class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer group"
              :class="route.path.startsWith('/products') 
                ? 'bg-red-50/60 dark:bg-red-950/30 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
              @click="productsOpen = !productsOpen"
            >
              <div class="flex items-center space-x-2.5">
                <Package 
                  class="w-4 h-4 transition-colors" 
                  :class="route.path.startsWith('/products') ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
                />
                <span>Produk SNI</span>
              </div>
              <ChevronDown v-if="productsOpen" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <ChevronRight v-else class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            </div>

            <!-- Submenu -->
            <ul v-show="productsOpen" class="border-l-2 border-red-100 dark:border-red-950/60 ml-4 pl-2 space-y-0.5 mt-1">
              <li>
                <router-link
                  to="/products"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="route.path === '/products' 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  Semua Produk
                </router-link>
              </li>
              <li>
                <router-link
                  to="/products/categories"
                  @click="emit('close')"
                  class="block px-2.5 py-1.5 rounded-lg text-xs transition-colors"
                  :class="route.path === '/products/categories' 
                    ? 'text-[#E30613] dark:text-red-400 font-semibold bg-red-50/80 dark:bg-red-950/40' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
                >
                  Kategori Produk
                </router-link>
              </li>
            </ul>
          </li>

          <!-- 6. Media (Admin, Super Admin, Content Writer) -->
          <li v-if="authStore.hasPermission('media.view')">
            <router-link
              to="/media"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/media' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <ImageIcon 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/media' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Pustaka Media</span>
              <span
                v-if="route.path === '/media'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Operasional -->
      <div v-if="authStore.hasPermission('careers.view') || authStore.hasPermission('branches.view') || authStore.hasPermission('estimations.view') || authStore.hasPermission('subscribers.view') || authStore.hasRole(['super_admin', 'admin'])">
        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-1">
          Operasional
        </p>
        <ul class="space-y-1">
          <!-- 4. Careers (HR & Super Admin) -->
          <li v-if="authStore.hasPermission('careers.view')">
            <router-link
              to="/careers"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/careers' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Briefcase 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/careers' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Karir &amp; Rekrutmen</span>
              <span
                v-if="route.path === '/careers'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 5. Jaringan Cabang (Admin & Super Admin) -->
          <li v-if="authStore.hasPermission('branches.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link
              to="/branches"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/branches' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <MapPin 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/branches' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Jaringan Cabang</span>
              <span
                v-if="route.path === '/branches'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- Estimasi & Leads (Telemarketing, Admin, Super Admin) -->
          <li v-if="authStore.hasPermission('estimations.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link
              to="/estimations"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/estimations' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Calculator 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/estimations' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'" 
              />
              <span>Estimasi &amp; Leads</span>
              <span
                v-if="route.path === '/estimations'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- Pelanggan Newsletter (Admin & Super Admin) -->
          <li v-if="authStore.hasPermission('subscribers.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link
              to="/subscribers"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/subscribers' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Mail 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/subscribers' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Pelanggan Newsletter</span>
              <span
                v-if="route.path === '/subscribers'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- Percakapan MiCan AI (Operasional) -->
          <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin', 'telemarketing'])">
            <router-link
              to="/mican-chats"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path.startsWith('/mican') 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Bot 
                class="w-4 h-4 transition-colors" 
                :class="route.path.startsWith('/mican') ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Percakapan MiCan AI</span>
              <span
                v-if="route.path.startsWith('/mican')"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Event Marketing Kencana -->
      <div v-if="authStore.hasPermission('events.view') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing', 'event_direksi'])">
        <p class="text-[10px] font-bold uppercase tracking-wider text-[#E30613] dark:text-red-400 px-3 mb-1 flex items-center justify-between">
          <span>Event Marketing</span>
          <span class="text-[9px] px-1.5 py-0.2 rounded font-mono bg-red-100 dark:bg-red-950/60 text-[#E30613]">Event</span>
        </p>
        <ul class="space-y-1">
          <!-- 1. Dashboard Evaluasi (Sheet 04) -->
          <li>
            <router-link
              to="/events/dashboard"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/events/dashboard' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Award 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/events/dashboard' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Dashboard Evaluasi</span>
              <span
                v-if="route.path === '/events/dashboard'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 2. Master Daftar Event -->
          <li>
            <router-link
              to="/events"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/events' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <CalendarCheck 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/events' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Master Event</span>
              <span
                v-if="route.path === '/events'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 3. Tautan & QR Survei (Sheet 08) -->
          <li v-if="authStore.hasPermission('events.manage') || authStore.hasRole(['super_admin', 'admin', 'event_marketing'])">
            <router-link
              to="/events/links"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/events/links' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <QrCode 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/events/links' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Tautan &amp; QR Survei</span>
              <span
                v-if="route.path === '/events/links'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Optimasi & Sistem -->
      <div v-if="authStore.hasPermission('seo.analyze') || authStore.hasPermission('users.view') || authStore.hasPermission('settings.view') || authStore.hasRole(['super_admin', 'admin'])">
        <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-1">
          Optimasi &amp; Sistem
        </p>
        <ul class="space-y-1">
          <!-- 9. Kencana SEO (Content Writer & Super Admin) -->
          <li v-if="authStore.hasPermission('seo.analyze')">
            <router-link
              to="/seo-audit"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/seo-audit' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <BarChart2 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/seo-audit' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Kencana SEO</span>
              <span
                v-if="route.path === '/seo-audit'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 10. Pengguna & Role (Admin & Super Admin) -->
          <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link
              to="/users"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/users' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Users 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/users' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Pengguna &amp; Role</span>
              <span
                v-if="route.path === '/users'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 11. Settings (Admin & Super Admin) -->
          <li v-if="authStore.hasPermission('settings.view')">
            <router-link
              to="/settings"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/settings' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <SettingsIcon 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/settings' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>Pengaturan</span>
              <span
                v-if="route.path === '/settings'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Sidebar Footer / Role Information -->
    <div class="p-3 m-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
      <div class="flex items-center justify-between mb-1">
        <span class="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">Role Aktif</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-2xs" :class="roleBadgeColor">
          {{ authStore.user?.role_label || authStore.role || 'Super Admin' }}
        </span>
      </div>
      <div class="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center space-x-1.5 mt-1.5">
        <span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
        <span class="font-medium text-slate-600 dark:text-slate-300">Sistem RBAC Aktif</span>
      </div>
    </div>
  </aside>
</template>

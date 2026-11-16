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
  Award,
  Share2,
  Calendar,
  Layers,
  Lightbulb,
  FileText,
  TrendingUp,
  FileCheck2,
  Flame,
  Radio,
  Wallet,
  CircleDollarSign,
  Receipt,
  FileSpreadsheet,
  CreditCard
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
const socmedOpen = ref(true)
const budgetOpen = ref(true)

const isPostsActive = computed(() => {
  return route.path.startsWith('/posts') || route.path === '/categories' || route.path === '/tags'
})

const isSocmedActive = computed(() => {
  return route.path.startsWith('/socmed')
})

const isBudgetActive = computed(() => {
  return route.path.startsWith('/budget')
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
    case 'social_media_analyst': return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
    case 'production_team': return 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60'
    case 'budget_admin': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
    case 'branding': return 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800/60'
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
      <!-- Section: Utama (Website Admin Dashboard - disembunyikan untuk role Event dan Sosmed) -->
      <div v-if="authStore.hasPermission('dashboard.view') && !authStore.isEventOnlyUser && !authStore.isSocmedOnlyUser">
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
      <div v-if="!authStore.isSocmedOnlyUser && (authStore.hasPermission('articles.view') || authStore.hasPermission('products.view') || authStore.hasPermission('media.view'))">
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
      <div v-if="!authStore.isSocmedOnlyUser && (authStore.hasPermission('careers.view') || authStore.hasPermission('branches.view') || authStore.hasPermission('estimations.view') || authStore.hasPermission('subscribers.view') || authStore.hasRole(['super_admin', 'admin']))">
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

      <!-- Section: Sosial Media PT Kencana -->
      <div v-if="authStore.hasPermission('socmed.view') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst || authStore.isProductionTeam">
        <p class="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 px-3 mb-1 flex items-center justify-between">
          <span class="flex items-center space-x-1.5">
            <Share2 class="w-3.5 h-3.5" />
            <span>Sosial Media Marketing</span>
          </span>
          <span class="text-[9px] px-1.5 py-0.2 rounded font-mono bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">Sosmed</span>
        </p>
        <ul class="space-y-1">
          <!-- 1. Overview -->
          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/overview"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/overview' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <LayoutDashboard class="w-4 h-4 transition-colors" :class="route.path === '/socmed/overview' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>1. Overview</span>
              <span v-if="route.path === '/socmed/overview'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 2. Content Planning -->
          <li v-if="authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/planning"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/planning' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FileText class="w-4 h-4 transition-colors" :class="route.path === '/socmed/planning' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>2. Content Planning</span>
              <span v-if="route.path === '/socmed/planning'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 3. Request Produksi -->
          <li>
            <router-link
              to="/socmed/requests"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/requests' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Layers class="w-4 h-4 transition-colors" :class="route.path === '/socmed/requests' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>3. Request Produksi</span>
              <span v-if="route.path === '/socmed/requests'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 4. Kalender Konten -->
          <li>
            <router-link
              to="/socmed/calendar"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/calendar' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Calendar class="w-4 h-4 transition-colors" :class="route.path === '/socmed/calendar' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>4. Kalender Konten</span>
              <span v-if="route.path === '/socmed/calendar'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 5. Insight Konten -->
          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/insights"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path.startsWith('/socmed/insights') 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <TrendingUp class="w-4 h-4 transition-colors" :class="route.path.startsWith('/socmed/insights') ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>5. Insight Konten</span>
              <span v-if="route.path.startsWith('/socmed/insights')" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 6. Analytics Akun -->
          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/analytics"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/analytics' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <BarChart2 class="w-4 h-4 transition-colors" :class="route.path === '/socmed/analytics' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>6. Analytics Akun</span>
              <span v-if="route.path === '/socmed/analytics'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 7. Bank Ide -->
          <li>
            <router-link
              to="/socmed/ideas"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/ideas' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Lightbulb class="w-4 h-4 transition-colors" :class="route.path === '/socmed/ideas' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>7. Bank Ide</span>
              <span v-if="route.path === '/socmed/ideas'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 8. Endorsement -->
          <li v-if="authStore.hasPermission('socmed.endorsement') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/endorsements"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path.startsWith('/socmed/endorsements') 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Flame class="w-4 h-4 transition-colors" :class="route.path.startsWith('/socmed/endorsements') ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>8. Endorsement</span>
              <span v-if="route.path.startsWith('/socmed/endorsements')" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 9. Database KOL -->
          <li v-if="authStore.hasPermission('socmed.endorsement') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/kols"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/kols' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Users class="w-4 h-4 transition-colors" :class="route.path === '/socmed/kols' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>9. Database KOL</span>
              <span v-if="route.path === '/socmed/kols'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 10. Laporan -->
          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/reports"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/reports' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FileCheck2 class="w-4 h-4 transition-colors" :class="route.path === '/socmed/reports' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>10. Laporan</span>
              <span v-if="route.path === '/socmed/reports'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>

          <!-- 11. Master Data -->
          <li v-if="authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst">
            <router-link
              to="/socmed/master"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/socmed/master' 
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FolderTree class="w-4 h-4 transition-colors" :class="route.path === '/socmed/master' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>11. Master Data</span>
              <span v-if="route.path === '/socmed/master'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Budget Marketing Kencana -->
      <div v-if="!authStore.isSocmedOnlyUser && !authStore.isEventOnlyUser && (authStore.hasPermission('budget.view') || authStore.isSuperAdmin || authStore.isBudgetAdmin || authStore.isBranding)">
        <p class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 px-3 mb-1 flex items-center justify-between">
          <span class="flex items-center space-x-1.5">
            <Wallet class="w-3.5 h-3.5" />
            <span>Budget Marketing</span>
          </span>
          <span class="text-[9px] px-1.5 py-0.2 rounded font-mono bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">Budget</span>
        </p>
        <ul class="space-y-1">
          <!-- 1. Dashboard Budget -->
          <li>
            <router-link
              to="/budget/dashboard"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/dashboard' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <LayoutDashboard class="w-4 h-4 transition-colors" :class="route.path === '/budget/dashboard' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>1. Dashboard Budget</span>
              <span v-if="route.path === '/budget/dashboard'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 2. Master Data (Divisi, Sub Divisi, Program) -->
          <li v-if="authStore.hasPermission('budget.master') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link
              to="/budget/master"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/master' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FolderTree class="w-4 h-4 transition-colors" :class="route.path === '/budget/master' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>2. Master Data</span>
              <span v-if="route.path === '/budget/master'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 3. Rumus Pajak -->
          <li v-if="authStore.hasPermission('budget.master') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link
              to="/budget/tax-rules"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/tax-rules' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Calculator class="w-4 h-4 transition-colors" :class="route.path === '/budget/tax-rules' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>3. Rumus Pajak</span>
              <span v-if="route.path === '/budget/tax-rules'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 4. Budget Tahunan -->
          <li v-if="authStore.hasPermission('budget.plan') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link
              to="/budget/annual"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/annual' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Layers class="w-4 h-4 transition-colors" :class="route.path === '/budget/annual' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>4. Budget Tahunan</span>
              <span v-if="route.path === '/budget/annual'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 5. Pengajuan Kegiatan -->
          <li>
            <router-link
              to="/budget/requests"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/requests' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FileCheck2 class="w-4 h-4 transition-colors" :class="route.path === '/budget/requests' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>5. Pengajuan Kegiatan</span>
              <span v-if="route.path === '/budget/requests'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 6. Invoice -->
          <li>
            <router-link
              to="/budget/invoices"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/invoices' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Receipt class="w-4 h-4 transition-colors" :class="route.path === '/budget/invoices' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>6. Invoice Vendor</span>
              <span v-if="route.path === '/budget/invoices'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 7. Pembayaran -->
          <li v-if="authStore.hasPermission('budget.payment') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link
              to="/budget/payments"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/payments' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <CreditCard class="w-4 h-4 transition-colors" :class="route.path === '/budget/payments' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>7. Pembayaran</span>
              <span v-if="route.path === '/budget/payments'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>

          <!-- 8. Laporan & Export -->
          <li v-if="authStore.hasPermission('budget.export') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link
              to="/budget/reports"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/budget/reports' 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <FileSpreadsheet class="w-4 h-4 transition-colors" :class="route.path === '/budget/reports' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600'" />
              <span>8. Laporan &amp; Export</span>
              <span v-if="route.path === '/budget/reports'" class="absolute right-2 w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Section: Event Marketing Kencana -->
      <div v-if="!authStore.isSocmedOnlyUser && (authStore.hasPermission('events.view') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing', 'event_direksi']))">
        <p class="text-[10px] font-bold uppercase tracking-wider text-[#E30613] dark:text-red-400 px-3 mb-1 flex items-center justify-between">
          <span class="flex items-center space-x-1.5">
            <CalendarCheck class="w-3.5 h-3.5" />
            <span>Event Marketing</span>
          </span>
          <span class="text-[9px] px-1.5 py-0.2 rounded font-mono bg-red-100 dark:bg-red-950/60 text-[#E30613] dark:text-red-400">Event</span>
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
              <span>1. Dashboard Evaluasi</span>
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
              <span>2. Master Event</span>
              <span
                v-if="route.path === '/events'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 3. Kalender Event -->
          <li>
            <router-link
              to="/events/calendar"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/events/calendar' 
                ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <Calendar 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/events/calendar' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>3. Kalender Event</span>
              <span
                v-if="route.path === '/events/calendar'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#E30613]"
              ></span>
            </router-link>
          </li>

          <!-- 4. Tautan & QR Survei (Sheet 08) -->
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
              <span>4. Tautan &amp; QR Survei</span>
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

          <!-- 10b. PIC Cabang -->
          <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link
              to="/users/pic"
              @click="emit('close')"
              class="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative"
              :class="route.path === '/users/pic' 
                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70'"
            >
              <UserCheck 
                class="w-4 h-4 transition-colors" 
                :class="route.path === '/users/pic' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'"
              />
              <span>PIC Cabang</span>
              <span
                v-if="route.path === '/users/pic'"
                class="absolute right-2 w-1.5 h-1.5 rounded-full bg-blue-600"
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

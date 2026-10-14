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
  Users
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
    case 'super_admin': return 'bg-purple-500/20 text-purple-300 border-purple-500/40'
    case 'admin': return 'bg-blue-500/20 text-blue-300 border-blue-500/40'
    case 'content_writer': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    case 'hr': return 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    default: return 'bg-gray-700/40 text-gray-300 border-gray-600'
  }
})
</script>

<template>
  <aside
    class="w-48 bg-wp-dark text-gray-300 select-none fixed top-8 bottom-0 left-0 z-40 transition-transform duration-200 ease-in-out border-r border-[#131619] flex flex-col justify-between"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
  >
    <!-- Navigation List -->
    <nav class="py-2 overflow-y-auto flex-1">
      <ul class="space-y-0.5 text-[13px]">
        <!-- 1. Dashboard (All Roles) -->
        <li v-if="authStore.hasPermission('dashboard.view')">
          <router-link
            to="/dashboard"
            @click="emit('close')"
            class="flex items-center space-x-2.5 px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/dashboard' }"
          >
            <LayoutDashboard class="w-4 h-4 opacity-90" />
            <span>Dashboard</span>
            <span
              v-if="route.path === '/dashboard'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- Divider -->
        <li class="h-[1px] bg-[#2c3338] my-1 mx-2"></li>

        <!-- 2. Posts (Parent with Submenu - Content Writer & Super Admin) -->
        <li v-if="authStore.hasPermission('articles.view')">
          <div
            @click="postsSubmenuOpen = !postsSubmenuOpen"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors cursor-pointer relative"
            :class="{ 'bg-[#131619] text-white': isPostsActive }"
          >
            <div class="flex items-center space-x-2.5">
              <Pin class="w-4 h-4 opacity-90 rotate-45" />
              <span>Posts</span>
            </div>
            <div class="flex items-center space-x-1">
              <span class="bg-[#2c3338] text-[10px] px-1.5 py-0.2 rounded-full text-gray-300">
                {{ postStore.posts.length }}
              </span>
              <ChevronDown v-if="postsSubmenuOpen" class="w-3 h-3 text-gray-400" />
              <ChevronRight v-else class="w-3 h-3 text-gray-400" />
            </div>
          </div>

          <!-- Submenu -->
          <ul v-show="postsSubmenuOpen" class="bg-[#131619] py-1 text-xs border-l-2 border-[#2271b1] ml-2 pl-1 space-y-0.5">
            <li>
              <router-link
                to="/posts"
                @click="emit('close')"
                class="block px-3 py-1.5 text-gray-300 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-semibold bg-[#2271b1]/40 rounded-sm': route.path === '/posts' }"
              >
                All Posts
              </router-link>
            </li>
            <li v-if="authStore.hasPermission('articles.create')">
              <router-link
                to="/posts/new"
                @click="emit('close')"
                class="block px-3 py-1.5 text-gray-300 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-semibold bg-[#2271b1]/40 rounded-sm': route.path === '/posts/new' }"
              >
                Add New Post
              </router-link>
            </li>
            <li v-if="authStore.hasPermission('articles.view')">
              <router-link
                to="/categories"
                @click="emit('close')"
                class="block px-3 py-1.5 text-gray-300 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-semibold bg-[#2271b1]/40 rounded-sm': route.path === '/categories' || route.path === '/posts/categories' }"
              >
                Categories
              </router-link>
            </li>
            <li v-if="authStore.hasPermission('articles.view')">
              <router-link
                to="/tags"
                @click="emit('close')"
                class="block px-3 py-1.5 text-gray-300 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-semibold bg-[#2271b1]/40 rounded-sm': route.path === '/tags' || route.path === '/posts/tags' }"
              >
                Tags
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 3. Products (Admin & Super Admin) -->
        <li v-if="authStore.hasPermission('products.view')">
          <!-- Parent: Products -->
          <div
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors cursor-pointer"
            :class="{ 'bg-wp-blue text-white font-medium': route.path.startsWith('/products') }"
            @click="productsOpen = !productsOpen"
          >
            <div class="flex items-center space-x-2.5">
              <Package class="w-4 h-4 opacity-90" />
              <span>Produk</span>
            </div>
            <svg
              class="w-3 h-3 transition-transform"
              :class="{ 'rotate-90': productsOpen }"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <!-- Submenu -->
          <ul v-if="productsOpen" class="bg-black/20 border-l border-wp-blue/30 ml-4">
            <li>
              <router-link
                to="/products"
                @click="emit('close')"
                class="flex items-center px-4 py-1.5 text-xs text-gray-400 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-medium': route.path === '/products' }"
              >
                Semua Produk
              </router-link>
            </li>
            <li>
              <router-link
                to="/products/categories"
                @click="emit('close')"
                class="flex items-center px-4 py-1.5 text-xs text-gray-400 hover:text-[#72aee6] transition-colors"
                :class="{ 'text-white font-medium': route.path === '/products/categories' }"
              >
                Kategori Produk
              </router-link>
            </li>
          </ul>
        </li>


        <!-- 4. Careers (HR & Super Admin) -->
        <li v-if="authStore.hasPermission('careers.view')">
          <router-link
            to="/careers"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/careers' }"
          >
            <div class="flex items-center space-x-2.5">
              <Briefcase class="w-4 h-4 opacity-90" />
              <span>Careers</span>
            </div>
            <span
              v-if="route.path === '/careers'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- 5. Cabang & Depo (Admin & Super Admin) -->
        <li v-if="authStore.hasRole(['super_admin', 'admin']) || authStore.hasPermission('branches.view')">
          <router-link
            to="/branches"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/branches' }"
          >
            <div class="flex items-center space-x-2.5">
              <MapPin class="w-4 h-4 opacity-90 text-red-400" />
              <span>Cabang &amp; Depo</span>
            </div>
            <span
              v-if="route.path === '/branches'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- 5. Estimasi & Leads (Admin & Super Admin) -->
        <li v-if="authStore.hasRole(['super_admin', 'admin'])">
          <router-link
            to="/estimations"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/estimations' }"
          >
            <div class="flex items-center space-x-2.5">
              <Calculator class="w-4 h-4 opacity-90 text-amber-400" />
              <span>Estimasi &amp; Leads</span>
            </div>
            <span
              v-if="route.path === '/estimations'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- 6. Media (Admin, Super Admin) -->
        <li v-if="authStore.hasPermission('media.view')">
          <router-link
            to="/media"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/media' }"
          >
            <div class="flex items-center space-x-2.5">
              <ImageIcon class="w-4 h-4 opacity-90" />
              <span>Media</span>
            </div>
            <span
              v-if="route.path === '/media'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>


        <!-- Divider -->
        <li v-if="authStore.hasPermission('seo.analyze') || authStore.hasPermission('settings.view')" class="h-[1px] bg-[#2c3338] my-1.5 mx-2"></li>

        <!-- 9. Kencana SEO (Content Writer & Super Admin) -->
        <li v-if="authStore.hasPermission('seo.analyze')">
          <router-link
            to="/seo-audit"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/seo-audit' }"
          >
            <div class="flex items-center space-x-2.5">
              <BarChart2 class="w-4 h-4 opacity-90 text-blue-400" />
              <span class="font-medium text-white">Kencana SEO</span>
            </div>
            <span
              v-if="route.path === '/seo-audit'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- 10. Pengguna & Role (Admin & Super Admin) -->
        <li v-if="authStore.hasRole(['super_admin', 'admin']) || authStore.hasPermission('settings.view')">
          <router-link
            to="/users"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/users' }"
          >
            <div class="flex items-center space-x-2.5">
              <Users class="w-4 h-4 opacity-90 text-red-400" />
              <span>Pengguna &amp; Role</span>
            </div>
            <span
              v-if="route.path === '/users'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>

        <!-- 11. Settings (Admin & Super Admin) -->
        <li v-if="authStore.hasPermission('settings.view')">
          <router-link
            to="/settings"
            @click="emit('close')"
            class="flex items-center justify-between px-3 py-2 text-gray-300 hover:bg-wp-sidebarHover hover:text-[#72aee6] transition-colors relative"
            :class="{ 'bg-wp-blue text-white font-medium': route.path === '/settings' }"
          >
            <div class="flex items-center space-x-2.5">
              <SettingsIcon class="w-4 h-4 opacity-90" />
              <span>Settings</span>
            </div>
            <span
              v-if="route.path === '/settings'"
              class="absolute right-0 top-0 bottom-0 w-1 bg-white"
            ></span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- Sidebar Footer / Role Information -->
    <div class="p-3 bg-[#131619] border-t border-[#2c3338] text-[11px] text-gray-400">
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Active Role</span>
        <span class="text-[10.5px] font-bold px-1.5 py-0.5 rounded border" :class="roleBadgeColor">
          {{ authStore.user?.role_label || authStore.role || 'Super Admin' }}
        </span>
      </div>
      <div class="text-[10px] text-gray-400 flex items-center space-x-1.5">
        <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>Sanctum RBAC</span>
        <span class="text-emerald-400 font-medium">● Enforced</span>
      </div>
    </div>
  </aside>
</template>

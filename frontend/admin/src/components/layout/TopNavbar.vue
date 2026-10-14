<script setup lang="ts">
import { ref, computed } from 'vue'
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
  Settings as SettingsIcon
} from 'lucide-vue-next'
import { usePostStore } from '../../stores/postStore'
import { useAuthStore } from '../../stores/authStore'

defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'toggleSidebar'): void
}>()

const router = useRouter()
const postStore = usePostStore()
const authStore = useAuthStore()

const showUserDropdown = ref(false)
const showNewDropdown = ref(false)

const roleBadgeClass = computed(() => {
  switch (authStore.role) {
    case 'super_admin': return 'bg-purple-50 text-purple-700 border-purple-200'
    case 'admin': return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'content_writer': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'hr': return 'bg-amber-50 text-amber-700 border-amber-200'
    default: return 'bg-slate-100 text-slate-700 border-slate-200'
  }
})

async function handleLogout() {
  showUserDropdown.value = false
  await authStore.logout()
}
</script>

<template>
  <header class="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 fixed top-0 left-0 right-0 z-50 select-none px-4 sm:px-6 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
    <div class="h-full flex items-center justify-between">
      <!-- Left Section -->
      <div class="flex items-center space-x-3 sm:space-x-4">
        <!-- Mobile menu toggle -->
        <button 
          @click="emit('toggleSidebar')" 
          class="md:hidden text-slate-600 hover:text-slate-900 hover:bg-slate-100 p-2 rounded-lg transition-colors focus:outline-none"
          aria-label="Toggle navigation"
        >
          <Menu class="w-5 h-5" />
        </button>

        <!-- Brand / Logo -->
        <router-link to="/dashboard" class="flex items-center space-x-3 group py-1">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E30613] to-[#C90510] text-white flex items-center justify-center font-black text-lg shadow-sm shadow-red-500/20 group-hover:scale-105 transition-transform">
            K
          </div>
          <div class="hidden sm:flex flex-col">
            <span class="font-extrabold text-sm tracking-tight text-slate-900 leading-none">
              KENCANA<span class="text-[#E30613]">®</span>
            </span>
            <span class="text-[10px] uppercase font-semibold tracking-wider text-slate-400 mt-0.5">
              Admin Portal
            </span>
          </div>
        </router-link>

        <div class="h-5 w-px bg-slate-200 hidden sm:block"></div>

        <!-- Visit Site Link -->
        <a 
          href="http://localhost:3000" 
          target="_blank" 
          rel="noopener" 
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
          title="Buka Website Publik Kencana"
        >
          <Globe class="w-3.5 h-3.5 text-slate-400" />
          <span>Lihat Website</span>
          <ExternalLink class="w-3 h-3 text-slate-400 opacity-70" />
        </a>

        <!-- Quick "+ New" Dropdown (Permission-Aware) -->
        <div 
          v-if="authStore.hasPermission('articles.create') || authStore.hasPermission('products.create') || authStore.hasPermission('careers.create') || authStore.hasPermission('media.create')"
          class="relative hidden md:block"
        >
          <button 
            @click="showNewDropdown = !showNewDropdown"
            class="inline-flex items-center gap-1.5 bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs shadow-red-500/20 transition-all cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Buat Baru</span>
            <ChevronDown class="w-3 h-3 opacity-80" />
          </button>

          <!-- Dropdown Menu -->
          <div 
            v-if="showNewDropdown"
            @click="showNewDropdown = false"
            class="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 text-xs z-50 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div class="py-1">
              <router-link 
                v-if="authStore.hasPermission('articles.create')" 
                to="/posts/new" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E30613] transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-red-100/60 text-[#E30613] flex items-center justify-center">
                  <FileText class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Artikel Edukasi</div>
                  <div class="text-[10px] text-slate-400 font-normal">Tulis postingan baru</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('products.create')" 
                to="/products" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E30613] transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-blue-100/60 text-blue-600 flex items-center justify-center">
                  <Package class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Produk SNI</div>
                  <div class="text-[10px] text-slate-400 font-normal">Katalog produk baru</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('careers.create')" 
                to="/careers" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E30613] transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-amber-100/60 text-amber-600 flex items-center justify-center">
                  <Briefcase class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Lowongan Karir</div>
                  <div class="text-[10px] text-slate-400 font-normal">Rekrutmen tenaga kerja</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('media.create')" 
                to="/media" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 hover:bg-red-50 hover:text-[#E30613] transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-purple-100/60 text-purple-600 flex items-center justify-center">
                  <ImageIcon class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Berkas Media</div>
                  <div class="text-[10px] text-slate-400 font-normal">Unggah gambar/dokumen</div>
                </div>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Section: Role Tag & User Menu -->
      <div class="flex items-center space-x-3">
        <!-- SEO Engine Quick Tag (if permitted) -->
        <router-link 
          v-if="authStore.hasPermission('seo.analyze')"
          to="/seo-audit" 
          class="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-100"
          title="Kencana SEO Engine Active"
        >
          <BarChart2 class="w-3.5 h-3.5 text-blue-600" />
          <span>SEO Engine</span>
        </router-link>

        <!-- Role Badge -->
        <div 
          class="hidden md:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-2xs"
          :class="roleBadgeClass"
        >
          <Shield class="w-3 h-3 opacity-80" />
          <span>{{ authStore.user?.role_label || 'User' }}</span>
        </div>

        <div class="h-6 w-px bg-slate-200 hidden sm:block"></div>

        <!-- User Profile Dropdown -->
        <div class="relative">
          <button 
            @click="showUserDropdown = !showUserDropdown"
            class="flex items-center space-x-2.5 p-1 sm:px-2 sm:py-1 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none"
          >
            <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#E30613] to-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-xs">
              {{ authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'A' }}
            </div>
            <div class="hidden sm:flex flex-col text-left">
              <span class="text-xs font-semibold text-slate-800 leading-tight truncate max-w-[120px]">
                {{ authStore.user?.name || 'Admin Kencana' }}
              </span>
              <span class="text-[10px] text-slate-400 font-medium">
                {{ authStore.user?.role_label || 'User' }}
              </span>
            </div>
            <ChevronDown class="w-3.5 h-3.5 text-slate-400" />
          </button>

          <!-- User Dropdown Menu -->
          <div 
            v-if="showUserDropdown"
            @click="showUserDropdown = false"
            class="absolute top-full right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 text-xs z-50 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div class="px-4 py-3">
              <p class="font-bold text-slate-900 truncate text-sm">{{ authStore.user?.name || 'Admin Kencana' }}</p>
              <p class="text-slate-500 text-[11px] truncate mt-0.5">{{ authStore.user?.email || 'admin@kencanaindonesia.co.id' }}</p>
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
                class="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                <SettingsIcon class="w-4 h-4 text-slate-400" />
                <span class="font-medium">Pengaturan Sistem</span>
              </router-link>
            </div>

            <div class="py-1">
              <button 
                @click="handleLogout" 
                class="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 flex items-center space-x-2.5 font-medium cursor-pointer transition-colors"
              >
                <LogOut class="w-4 h-4 text-red-500" />
                <span>Keluar (Logout)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

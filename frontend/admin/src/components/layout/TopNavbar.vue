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

const showUserDropdown = ref(false)
const showNewDropdown = ref(false)

const roleBadgeClass = computed(() => {
  switch (authStore.role) {
    case 'super_admin': return 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60'
    case 'admin': return 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60'
    case 'content_writer': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
    case 'hr': return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
    default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
  }
})

async function handleLogout() {
  showUserDropdown.value = false
  await authStore.logout()
}
</script>

<template>
  <header class="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 fixed top-0 left-0 right-0 z-50 select-none px-4 sm:px-6 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:shadow-none">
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
        <router-link to="/dashboard" class="flex items-center space-x-2.5 sm:space-x-3 group py-1">
          <!-- Official Kencana Logo (Light & Dark Mode) -->
          <div class="h-8 sm:h-9 flex items-center">
            <img 
              src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp" 
              alt="Kencana" 
              class="h-7 sm:h-8 w-auto object-contain dark:hidden transition-transform group-hover:scale-[1.02]"
            />
            <img 
              src="/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan-putih.webp" 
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

        <!-- Visit Site Link -->
        <a 
          href="http://localhost:3000" 
          target="_blank" 
          rel="noopener" 
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors"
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
            class="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-100 dark:border-slate-800 py-1.5 text-xs z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in slide-in-from-top-1 duration-150"
          >
            <div class="py-1">
              <router-link 
                v-if="authStore.hasPermission('articles.create')" 
                to="/posts/new" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#E30613] dark:hover:text-red-400 transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-red-100/60 dark:bg-red-950/50 text-[#E30613] dark:text-red-400 flex items-center justify-center">
                  <FileText class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Artikel Edukasi</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Tulis postingan baru</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('products.create')" 
                to="/products" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#E30613] dark:hover:text-red-400 transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-blue-100/60 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Package class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Produk SNI</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Katalog produk baru</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('careers.create')" 
                to="/careers" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#E30613] dark:hover:text-red-400 transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-amber-100/60 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Briefcase class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Lowongan Karir</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Rekrutmen tenaga kerja</div>
                </div>
              </router-link>

              <router-link 
                v-if="authStore.hasPermission('media.create')" 
                to="/media" 
                class="flex items-center space-x-2.5 px-3.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#E30613] dark:hover:text-red-400 transition-colors"
              >
                <div class="w-6 h-6 rounded-md bg-purple-100/60 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <ImageIcon class="w-3.5 h-3.5" />
                </div>
                <div>
                  <div class="font-medium">Berkas Media</div>
                  <div class="text-[10px] text-slate-400 dark:text-slate-500 font-normal">Unggah gambar/dokumen</div>
                </div>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Section: Theme Toggle, Role Tag & User Menu -->
      <div class="flex items-center space-x-2 sm:space-x-3">
        <!-- Theme Toggle (Dark/Light Mode) -->
        <ThemeToggle />

        <!-- SEO Engine Quick Tag (if permitted) -->
        <router-link 
          v-if="authStore.hasPermission('seo.analyze')"
          to="/seo-audit" 
          class="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors border border-transparent hover:border-blue-100 dark:hover:border-blue-900/40"
          title="Kencana SEO Engine Active"
        >
          <BarChart2 class="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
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

        <div class="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

        <!-- User Profile Dropdown -->
        <div class="relative">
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
            class="absolute top-full right-0 mt-2 w-60 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 text-xs z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in slide-in-from-top-1 duration-150"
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

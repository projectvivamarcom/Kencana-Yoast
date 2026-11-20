<script setup lang="ts">
import { Plus, Package, Briefcase, Sparkles, Calculator } from 'lucide-vue-next'
import type { User } from '../../../types/auth'

defineProps<{
  user: User | null
  isSuperAdmin: boolean
  isAdmin: boolean
  isContentWriter: boolean
  isHR: boolean
  isTelemarketing?: boolean
  hasPermission: (perm: string) => boolean
}>()
</script>

<template>
  <div class="relative bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs overflow-hidden">
    <!-- Subtle architectural brand accent line on the left or top -->
    <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#E30613] via-[#ff4d58] to-slate-200 dark:to-slate-800"></div>

    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
      <div class="min-w-0">
        <div class="flex items-center space-x-2 mb-1.5 flex-wrap gap-y-1">
          <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 border border-red-100 dark:border-red-900/60 shrink-0">
            <Sparkles class="w-3 h-3" />
            {{ user?.role_label || 'Administrator' }}
          </span>
          <span class="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">&bull;</span>
          <span class="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-[200px] sm:max-w-md">{{ user?.email }}</span>
        </div>

        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          Selamat Datang, {{ user?.name }}! 👋
        </h2>

        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
          <template v-if="isSuperAdmin">
            Anda memiliki hak akses penuh ke seluruh modul sistem (Katalog Produk SNI, Artikel Edukasi, Lowongan Karir, Kencana SEO Engine, Media, dan Pengaturan Sistem).
          </template>
          <template v-else-if="isAdmin">
            Anda mengelola modul Homepage, Katalog Produk SNI, Kantor Cabang, FAQ, Brosur Katalog, dan Media.
          </template>
          <template v-else-if="isContentWriter">
            Anda mengelola modul Artikel Edukasi &amp; Analisis Kencana SEO Engine.
          </template>
          <template v-else-if="isHR">
            Anda mengelola modul Lowongan Karir &amp; Perekrutan Tenaga Kerja Kencana.
          </template>
          <template v-else-if="isTelemarketing">
            Anda mengelola modul Estimasi &amp; Leads, verifikasi data penawaran kalkulator atap website publik, follow-up prospek pelanggan, dan pencatatan Surat Pesanan (SP).
          </template>
        </p>
      </div>

      <!-- Role Action Button -->
      <div class="shrink-0 flex items-center flex-wrap gap-2 w-full sm:w-auto">
        <router-link
          v-if="isTelemarketing"
          to="/estimations"
          class="w-full sm:w-auto justify-center px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center space-x-2 hover:scale-[1.02]"
        >
          <Calculator class="w-4 h-4" />
          <span>Kelola Estimasi &amp; Leads</span>
        </router-link>
        <router-link
          v-if="hasPermission('articles.create')"
          to="/posts/new"
          class="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold rounded-xl shadow-xs shadow-red-500/20 transition-all flex items-center space-x-2 hover:scale-[1.02]"
        >
          <Plus class="w-4 h-4" />
          <span>Tulis Artikel Baru</span>
        </router-link>

        <router-link
          v-if="hasPermission('products.view') && !hasPermission('articles.create')"
          to="/products"
          class="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#E30613] hover:bg-[#C90510] text-white text-xs font-semibold rounded-xl shadow-xs shadow-red-500/20 transition-all flex items-center space-x-2 hover:scale-[1.02]"
        >
          <Package class="w-4 h-4" />
          <span>Lihat Produk SNI</span>
        </router-link>

        <router-link
          v-if="isHR"
          to="/careers"
          class="w-full sm:w-auto justify-center px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center space-x-2 hover:scale-[1.02]"
        >
          <Briefcase class="w-4 h-4" />
          <span>Kelola Lowongan Karir</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

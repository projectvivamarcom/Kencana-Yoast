<script setup lang="ts">
import { Plus, Package, Briefcase } from 'lucide-vue-next'
import type { User } from '../../../types/auth'

defineProps<{
  user: User | null
  isSuperAdmin: boolean
  isAdmin: boolean
  isContentWriter: boolean
  isHR: boolean
  hasPermission: (perm: string) => boolean
}>()
</script>

<template>
  <div class="bg-gradient-to-r from-gray-900 via-[#171b22] to-gray-900 text-white rounded-xl p-5 border border-gray-800 shadow-md">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2 mb-1">
          <span class="text-xs font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
            {{ user?.role_label }}
          </span>
          <span class="text-xs text-gray-400">&bull; {{ user?.email }}</span>
        </div>
        <h2 class="text-lg font-bold text-white">Selamat Datang, {{ user?.name }}!</h2>
        <p class="text-xs text-gray-300 mt-1 max-w-2xl leading-relaxed">
          <template v-if="isSuperAdmin">
            Anda memiliki hak akses penuh ke seluruh modul sistem (Katalog Produk, Artikel Edukasi, Lowongan Karir, Kencana SEO Engine, Media, dan Pengaturan Sistem).
          </template>
          <template v-else-if="isAdmin">
            Anda mengelola modul Homepage, Katalog Produk SNI, Depo Cabang, FAQ, Brosur Katalog, dan Media. (Akses Artikel &amp; Karir dibatasi).
          </template>
          <template v-else-if="isContentWriter">
            Anda mengelola modul Artikel Edukasi &amp; Analisis Kencana SEO Engine. (Akses modul lain dibatasi).
          </template>
          <template v-else-if="isHR">
            Anda mengelola modul Lowongan Karir &amp; Perekrutan Tenaga Kerja Kencana. (Akses modul lain dibatasi).
          </template>
        </p>
      </div>

      <!-- Role Action Button -->
      <div class="shrink-0 flex items-center space-x-2">
        <router-link
          v-if="hasPermission('articles.create')"
          to="/posts/new"
          class="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center space-x-1.5"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Tulis Artikel Baru</span>
        </router-link>

        <router-link
          v-if="hasPermission('products.view') && !hasPermission('articles.create')"
          to="/products"
          class="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center space-x-1.5"
        >
          <Package class="w-3.5 h-3.5" />
          <span>Lihat Produk SNI</span>
        </router-link>

        <router-link
          v-if="isHR"
          to="/careers"
          class="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center space-x-1.5"
        >
          <Briefcase class="w-3.5 h-3.5" />
          <span>Kelola Lowongan Karir</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  Package, 
  FileText, 
  Briefcase, 
  MapPin, 
  BarChart2, 
  HelpCircle, 
  FolderDown, 
  CheckCircle2, 
  Users, 
  Layers, 
  Sparkles 
} from 'lucide-vue-next'

defineProps<{
  hasPermission: (perm: string) => boolean
  isSuperAdmin: boolean
  postsCount: number
  seoStats: { averageScore: number }
}>()
</script>

<template>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- 1. Products Metric (Super Admin & Admin) -->
    <div 
      v-if="hasPermission('products.view')" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-blue-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Produk SNI</span>
        <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Package class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">24</div>
      <div class="text-[11px] text-emerald-600 font-medium mt-1 flex items-center space-x-1">
        <CheckCircle2 class="w-3 h-3" />
        <span>Katalog Siap Website</span>
      </div>
    </div>

    <!-- 2. Articles Metric (Super Admin & Content Writer) -->
    <div 
      v-if="hasPermission('articles.view')" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-emerald-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Artikel Edukasi</span>
        <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <FileText class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{{ postsCount }}</div>
      <div class="text-[11px] text-emerald-600 font-medium mt-1 flex items-center space-x-1">
        <CheckCircle2 class="w-3 h-3" />
        <span>Yoast SEO Integrated</span>
      </div>
    </div>

    <!-- 3. Careers Metric (Super Admin & HR) -->
    <div 
      v-if="hasPermission('careers.view')" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-amber-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Lowongan Aktif</span>
        <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <Briefcase class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">6</div>
      <div class="text-[11px] text-amber-600 font-medium mt-1 flex items-center space-x-1">
        <Users class="w-3 h-3" />
        <span>12 Pelamar Baru</span>
      </div>
    </div>

    <!-- 4. Depo & Cabang Metric (Super Admin & Admin) -->
    <div 
      v-if="hasPermission('branches.view')" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-purple-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Depo &amp; Cabang</span>
        <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
          <MapPin class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">15</div>
      <div class="text-[11px] text-purple-600 font-medium mt-1 flex items-center space-x-1">
        <Layers class="w-3 h-3" />
        <span>Jawa, Bali, Sumatera</span>
      </div>
    </div>

    <!-- 5. Kencana SEO Avg Score (Content Writer & Super Admin) -->
    <div 
      v-if="hasPermission('seo.analyze')" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-blue-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Rata-rata SEO Score</span>
        <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <BarChart2 class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">{{ seoStats.averageScore }} <span class="text-xs text-gray-400">/ 100</span></div>
      <div class="text-[11px] text-blue-600 font-medium mt-1 flex items-center space-x-1">
        <Sparkles class="w-3 h-3" />
        <span>FastAPI Engine Online</span>
      </div>
    </div>

    <!-- 6. Total FAQ (Admin) -->
    <div 
      v-if="hasPermission('faq.view') && !isSuperAdmin" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-cyan-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Daftar FAQ</span>
        <div class="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center">
          <HelpCircle class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">12</div>
      <div class="text-[11px] text-cyan-600 font-medium mt-1">4 Kategori Bantuan</div>
    </div>

    <!-- 7. E-Katalog Brosur (Admin) -->
    <div 
      v-if="hasPermission('catalog.view') && !isSuperAdmin" 
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:border-amber-300 transition-colors"
    >
      <div class="flex items-center justify-between text-gray-500 mb-2">
        <span class="text-xs font-medium">Katalog Brosur</span>
        <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <FolderDown class="w-4 h-4" />
        </div>
      </div>
      <div class="text-2xl font-bold text-gray-900">8</div>
      <div class="text-[11px] text-amber-600 font-medium mt-1">PDF Siap Unduh</div>
    </div>
  </div>
</template>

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
  Sparkles,
  Calculator,
  ArrowUpRight,
  UserCheck,
  Clock,
  Award,
  PhoneForwarded,
  ShoppingCart,
  ArrowRightCircle,
  AlertCircle
} from 'lucide-vue-next'

defineProps<{
  hasPermission: (perm: string) => boolean
  isSuperAdmin: boolean
  isHR?: boolean
  isTelemarketing?: boolean
  counts: {
    products: number
    articles: number
    articles_published: number
    articles_draft: number
    jobs: number
    jobs_active: number
    applications: number
    applications_recent: number
    applications_in_process?: number
    applications_accepted?: number
    applications_pending?: number
    applications_interview?: number
    branches: number
    estimations: number
    estimations_pending?: number
    estimations_inbound_cs?: number
    estimations_follow_up?: number
    estimations_escalated?: number
    estimations_completed?: number
    estimations_order?: number
    estimations_recent?: number
    estimations_today?: number
    estimations_types?: Record<string, number>
    users: number
    media: number
    seo_avg: number
  }
  seoStats: { averageScore: number }
}>()
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- HR ROLE SPECIALIZED 4-CARD ATS SUITE -->
    <template v-if="isHR">
      <!-- 1. Lowongan Karir -->
      <router-link 
        to="/careers?tab=jobs"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 transition-colors truncate">
            Lowongan Karir
          </span>
          <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Briefcase class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.jobs }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-amber-500 transition-colors" />
        </div>
        <div class="text-xs text-amber-600 dark:text-amber-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">{{ counts.jobs_active }} Posisi Aktif &bull; Kelola</span>
        </div>
      </router-link>

      <!-- 2. Berkas Pelamar Masuk -->
      <router-link 
        to="/careers?tab=applicants"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-blue-600 transition-colors truncate">
            Total Berkas Pelamar
          </span>
          <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.applications }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
        </div>
        <div class="text-xs text-blue-600 dark:text-blue-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <UserCheck class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">+{{ counts.applications_recent }} Pelamar Baru Bulan Ini</span>
        </div>
      </router-link>

      <!-- 3. Kandidat Sedang Diproses (In-Process) -->
      <router-link 
        to="/careers?tab=applicants&status=in_process"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-purple-600 transition-colors truncate">
            Kandidat Diproses
          </span>
          <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.applications_in_process || counts.applications }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
        </div>
        <div class="text-xs text-purple-600 dark:text-purple-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <Sparkles class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">Review, Wawancara &amp; Offering</span>
        </div>
      </router-link>

      <!-- 4. Kandidat Diterima (Hired) -->
      <router-link 
        to="/careers?tab=applicants&status=accepted"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 transition-colors truncate">
            Diterima (Hired)
          </span>
          <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <CheckCircle2 class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.applications_accepted ?? 0 }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </div>
        <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <Award class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">Resmi Bergabung di Tim KMB</span>
        </div>
      </router-link>
    </template>

    <!-- TELEMARKETING ROLE SPECIALIZED 4-CARD CRM & LEADS SUITE -->
    <template v-else-if="isTelemarketing">
      <!-- 1. Total Leads & Estimasi Masuk -->
      <router-link 
        to="/estimations"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-cyan-300 dark:hover:border-cyan-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-cyan-600 transition-colors truncate">
            Total Leads &amp; Estimasi
          </span>
          <div class="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calculator class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.estimations }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-cyan-500 transition-colors" />
        </div>
        <div class="text-xs text-cyan-600 dark:text-cyan-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">{{ counts.estimations_recent || counts.estimations }} Leads Bulan Ini &bull; Kelola</span>
        </div>
      </router-link>

      <!-- 2. Belum Dihubungi (Pending) -->
      <router-link 
        to="/estimations?contact_status=pending"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 transition-colors truncate">
            Belum Dihubungi (Pending)
          </span>
          <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.estimations_pending ?? 0 }}</div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-amber-500 transition-colors" />
        </div>
        <div class="text-xs text-amber-600 dark:text-amber-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <Clock class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">Prospek Baru Menunggu Respon</span>
        </div>
      </router-link>

      <!-- 3. Dalam Follow-up & Dialihkan -->
      <router-link 
        to="/estimations?contact_status=follow_up"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-sky-300 dark:hover:border-sky-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-sky-600 transition-colors truncate">
            Halo Kencana &amp; Follow-Up
          </span>
          <div class="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <PhoneForwarded class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {{ (counts.estimations_inbound_cs ?? 0) + (counts.estimations_follow_up ?? 0) }}
          </div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-sky-500 transition-colors" />
        </div>
        <div class="text-xs text-sky-600 dark:text-sky-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <Sparkles class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">{{ counts.estimations_inbound_cs ?? 0 }} Dialihkan &bull; {{ counts.estimations_follow_up ?? 0 }} Follow-up</span>
        </div>
      </router-link>

      <!-- 4. Closing Order (SP) & Selesai -->
      <router-link 
        to="/estimations?contact_status=order"
        class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 group block relative cursor-pointer"
      >
        <div class="flex items-center justify-between text-slate-500 mb-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 transition-colors truncate">
            Closing Order (SP)
          </span>
          <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <ShoppingCart class="w-5 h-5" />
          </div>
        </div>
        <div class="flex items-baseline justify-between">
          <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {{ (counts.estimations_order ?? 0) + (counts.estimations_completed ?? 0) }}
          </div>
          <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </div>
        <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
          <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
          <span class="truncate">{{ counts.estimations_order ?? 0 }} SP Terbit &bull; {{ counts.estimations_completed ?? 0 }} Selesai Deal</span>
        </div>
      </router-link>
    </template>

    <template v-else>
    <!-- 1. Products Metric (Clickable to /products) -->
    <router-link 
      v-if="hasPermission('products.view')" 
      to="/products"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
          Produk SNI
        </span>
        <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <Package class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.products }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
      </div>
      <div class="text-xs text-blue-600 dark:text-blue-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">Katalog Siap Website &bull; Kelola</span>
      </div>
    </router-link>

    <!-- 2. Articles Metric (Clickable to /posts) -->
    <router-link 
      v-if="hasPermission('articles.view')" 
      to="/posts"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
          Artikel Edukasi
        </span>
        <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <FileText class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.articles }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
      </div>
      <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">{{ counts.articles_published }} Live &bull; {{ counts.articles_draft }} Draft</span>
      </div>
    </router-link>

    <!-- 3. Careers Metric (Clickable to /careers) -->
    <router-link 
      v-if="hasPermission('careers.view')" 
      to="/careers"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
          Lowongan Karir
        </span>
        <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <Briefcase class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.jobs }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-amber-500 transition-colors" />
      </div>
      <div class="text-xs text-amber-600 dark:text-amber-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <Users class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">{{ counts.applications }} Total Pelamar &bull; Kelola</span>
      </div>
    </router-link>

    <!-- 4. Cabang Metric (Clickable to /branches) -->
    <router-link 
      v-if="hasPermission('branches.view') || isSuperAdmin" 
      to="/branches"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
          Jaringan Cabang
        </span>
        <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <MapPin class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.branches }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
      </div>
      <div class="text-xs text-purple-600 dark:text-purple-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <Layers class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">Jaringan Distribusi Nasional</span>
      </div>
    </router-link>

    <!-- 5. Kencana SEO Avg Score (Clickable to /seo-audit) -->
    <router-link 
      v-if="hasPermission('seo.analyze')" 
      to="/seo-audit"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-[#E30613] dark:group-hover:text-red-400 transition-colors truncate">
          Rata-rata SEO
        </span>
        <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 text-[#E30613] dark:text-red-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <BarChart2 class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {{ counts.seo_avg }} <span class="text-sm font-normal text-slate-400">/ 100</span>
        </div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-[#E30613] transition-colors" />
      </div>
      <div class="text-xs text-[#E30613] dark:text-red-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <Sparkles class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">FastAPI Engine Online &bull; Audit</span>
      </div>
    </router-link>

    <!-- 6. Estimasi & Leads Metric (Clickable to /estimations) -->
    <router-link 
      v-if="isSuperAdmin || hasPermission('estimations.view')" 
      to="/estimations"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-cyan-300 dark:hover:border-cyan-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors truncate">
          Estimasi &amp; Leads
        </span>
        <div class="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <Calculator class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.estimations }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-cyan-500 transition-colors" />
      </div>
      <div class="text-xs text-cyan-600 dark:text-cyan-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">Kalkulasi Proyek &bull; Cek Leads</span>
      </div>
    </router-link>

    <!-- 7. Pelamar Masuk Metric (Clickable to /careers) -->
    <router-link 
      v-if="isSuperAdmin || hasPermission('careers.view')" 
      to="/careers"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
          Berkas Pelamar
        </span>
        <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <UserCheck class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.applications }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
      </div>
      <div class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">{{ counts.applications_recent }} Pelamar Baru Bulan Ini</span>
      </div>
    </router-link>

    <!-- 8. Pengguna & Member Metric (Clickable to /users) -->
    <router-link 
      v-if="isSuperAdmin || hasPermission('settings.view')" 
      to="/users"
      class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 group block relative cursor-pointer"
    >
      <div class="flex items-center justify-between text-slate-500 mb-3">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
          Pengguna &amp; Member
        </span>
        <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
          <Users class="w-5 h-5" />
        </div>
      </div>
      <div class="flex items-baseline justify-between">
        <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ counts.users }}</div>
        <ArrowUpRight class="w-4 h-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
      </div>
      <div class="text-xs text-purple-600 dark:text-purple-400 font-medium mt-2 flex items-center space-x-1.5 truncate">
        <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
        <span class="truncate">Member &amp; Staf RBAC Terdaftar</span>
      </div>
    </router-link>
    </template>
  </div>
</template>

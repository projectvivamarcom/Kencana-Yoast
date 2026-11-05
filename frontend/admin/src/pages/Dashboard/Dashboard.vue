<script setup lang="ts">
import { 
  Shield, 
  RefreshCw, 
  Plus, 
  Package, 
  Briefcase, 
  Calculator, 
  Users, 
  BarChart2, 
  Globe,
  UserCheck,
  Clock,
  ArrowRightCircle,
  AlertCircle,
  ShoppingCart,
  PhoneForwarded
} from 'lucide-vue-next'
import { useDashboard } from './composables/useDashboard'
import DashboardWelcomeBanner from './components/DashboardWelcomeBanner.vue'
import DashboardStatsCards from './components/DashboardStatsCards.vue'
import DashboardSeoOverview from './components/DashboardSeoOverview.vue'
import DashboardQuickDraft from './components/DashboardQuickDraft.vue'
import DashboardLiveActivity from './components/DashboardLiveActivity.vue'
import DashboardProductsSection from './components/DashboardProductsSection.vue'
import DashboardHrSection from './components/DashboardHrSection.vue'
import DashboardTelemarketingOverview from './components/DashboardTelemarketingOverview.vue'
import DashboardAnalyticsSection from './components/DashboardAnalyticsSection.vue'

const {
  postStore,
  authStore,
  counts,
  isLoadingStats,
  isSavingDraft,
  quickDraftTitle,
  quickDraftContent,
  draftNotice,
  saveQuickDraft,
  loadStats,
  seoStats,
  recentArticles,
  recentProducts,
  recentJobs,
  recentApplications,
  recentEstimations
} = useDashboard()
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header with Live Refresh Button -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 gap-3">
      <div>
        <div class="flex items-center space-x-2 text-xs text-slate-400 dark:text-slate-500 mb-1">
          <span>Kencana</span>
          <span>/</span>
          <span class="text-slate-600 dark:text-slate-300 font-medium">Dashboard Overview</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {{ authStore.isHR ? 'Dashboard Rekrutmen & Karir' : authStore.isTelemarketing ? 'Dashboard Telemarketing & Estimasi' : 'Dashboard Admin' }}
        </h1>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {{ authStore.isHR 
            ? 'Pusat kendali lowongan karir, seleksi pelamar, dan manajemen rekrutmen PT Kencana Maju Bersama.' 
            : authStore.isTelemarketing
              ? 'Pusat kendali follow-up leads, penawaran estimasi kalkulator proyek, dan closing penjualan Kencana.'
              : 'Pusat kendali operasional, katalog produk SNI, artikel edukasi, karir, dan estimasi Kencana.' }}
        </p>
      </div>

      <!-- Controls: Refresh Data & Role Badge -->
      <div class="flex items-center space-x-2.5 shrink-0">
        <!-- Live Refresh Button -->
        <button
          @click="loadStats"
          :disabled="isLoadingStats"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
          title="Sinkronisasi data database terbaru"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin text-[#E30613]': isLoadingStats }" />
          <span>{{ isLoadingStats ? 'Memuat Data...' : 'Segarkan Data' }}</span>
        </button>

        <!-- Role Badge -->
        <div 
          class="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-2xs"
          :class="authStore.role === 'super_admin' ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60' :
                  authStore.role === 'admin' ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60' :
                  authStore.role === 'content_writer' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60' :
                  authStore.role === 'telemarketing' ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/60' :
                  'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'"
        >
          <Shield class="w-3.5 h-3.5" />
          <span>{{ authStore.user?.role_label || authStore.role }}</span>
        </div>
      </div>
    </div>

    <!-- Role Welcome Banner -->
    <DashboardWelcomeBanner
      :user="authStore.user"
      :is-super-admin="authStore.isSuperAdmin"
      :is-admin="authStore.isAdmin"
      :is-content-writer="authStore.isContentWriter"
      :is-h-r="authStore.isHR"
      :is-telemarketing="authStore.isTelemarketing"
      :has-permission="authStore.hasPermission"
    />

    <!-- Quick Workflow Action Buttons -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
      <div class="flex items-center justify-between mb-3 text-xs">
        <span class="font-bold text-slate-800 dark:text-slate-100">Pintasan Aksi Cepat (Quick Actions)</span>
        <span class="text-slate-400 dark:text-slate-500 text-[11px]">Akses langsung modul kerja</span>
      </div>
      <!-- HR Specific Quick Workflow Actions -->
      <div v-if="authStore.isHR" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <!-- 1. Daftar Lowongan -->
        <router-link
          to="/careers?tab=jobs"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-900/60 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-amber-100/60 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Briefcase class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Daftar Lowongan</div>
            <div class="text-[10px] text-slate-400 font-normal">Kelola posisi karir</div>
          </div>
        </router-link>

        <!-- 2. Review Pelamar -->
        <router-link
          to="/careers?tab=applicants"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-900/60 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-blue-100/60 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <UserCheck class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Daftar Pelamar</div>
            <div class="text-[10px] text-slate-400 font-normal">Seleksi berkas &amp; review</div>
          </div>
        </router-link>

        <!-- 3. Buat Lowongan Baru -->
        <router-link
          to="/careers?action=create"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-red-300 dark:hover:border-red-900/60 hover:bg-red-50/50 dark:hover:bg-red-950/30 text-slate-700 dark:text-slate-200 hover:text-[#E30613] dark:hover:text-red-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-red-100/60 dark:bg-red-950/50 text-[#E30613] dark:text-red-400 flex items-center justify-center shrink-0">
            <Plus class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Buat Lowongan</div>
            <div class="text-[10px] text-slate-400 font-normal">Buka lowongan baru</div>
          </div>
        </router-link>

        <!-- 4. Analisis Rekrutmen -->
        <router-link
          to="/careers?tab=analytics"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-900/60 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-purple-100/60 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <BarChart2 class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Analisis Rekrutmen</div>
            <div class="text-[10px] text-slate-400 font-normal">Statistik &amp; konversi ATS</div>
          </div>
        </router-link>
      </div>

      <!-- Telemarketing Specific Quick Workflow Actions -->
      <div v-else-if="authStore.isTelemarketing" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <!-- 1. Semua Leads & Estimasi -->
        <router-link
          to="/estimations"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-300 dark:hover:border-cyan-900/60 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/30 text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-cyan-100/60 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Calculator class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Semua Leads</div>
            <div class="text-[10px] text-slate-400 font-normal">Daftar penawaran masuk</div>
          </div>
        </router-link>

        <!-- 2. Belum Dihubungi (Pending) -->
        <router-link
          to="/estimations?contact_status=pending"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-900/60 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-amber-100/60 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Belum Dihubungi</div>
            <div class="text-[10px] text-slate-400 font-normal">Prospek baru menunggu</div>
          </div>
        </router-link>

        <!-- 3. Follow-Up Tambahan -->
        <router-link
          to="/estimations?contact_status=follow_up"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-900/60 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-purple-100/60 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <ArrowRightCircle class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Perlu Follow-up</div>
            <div class="text-[10px] text-slate-400 font-normal">Prospek belum respon</div>
          </div>
        </router-link>

        <!-- 4. Eskalasi ke Cabang/Sales -->
        <router-link
          to="/estimations?contact_status=escalated"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-900/60 hover:bg-orange-50/50 dark:hover:bg-orange-950/30 text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-orange-100/60 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <AlertCircle class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Eskalasi Cabang</div>
            <div class="text-[10px] text-slate-400 font-normal">Dialihkan ke kantor cabang</div>
          </div>
        </router-link>

        <!-- 5. Closing Order (SP) -->
        <router-link
          to="/estimations?contact_status=order"
          class="flex items-center space-x-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-900/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-xs font-semibold group cursor-pointer"
        >
          <div class="w-7 h-7 rounded-lg bg-emerald-100/60 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShoppingCart class="w-4 h-4" />
          </div>
          <div class="truncate">
            <div class="font-bold truncate">Order / SP Selesai</div>
            <div class="text-[10px] text-slate-400 font-normal">Rekap closing penjualan</div>
          </div>
        </router-link>
      </div>

      <!-- General Quick Workflow Action Buttons (Other Roles) -->
      <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        <router-link
          v-if="authStore.hasPermission('articles.create')"
          to="/posts/new"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-red-300 dark:hover:border-red-900/60 hover:bg-red-50/50 dark:hover:bg-red-950/30 text-slate-700 dark:text-slate-200 hover:text-[#E30613] dark:hover:text-red-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-red-100/60 dark:bg-red-950/50 text-[#E30613] dark:text-red-400 flex items-center justify-center shrink-0">
            <Plus class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Tulis Artikel</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('products.create') || authStore.hasPermission('products.view')"
          to="/products"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-900/60 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-blue-100/60 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Package class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Katalog Produk</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('careers.view')"
          to="/careers"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-900/60 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-amber-100/60 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Briefcase class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Kelola Karir</span>
        </router-link>

        <router-link
          v-if="authStore.hasRole(['super_admin', 'admin', 'telemarketing']) || authStore.hasPermission('estimations.view')"
          to="/estimations"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-300 dark:hover:border-cyan-900/60 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/30 text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-cyan-100/60 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Calculator class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Estimasi &amp; Leads</span>
        </router-link>

        <router-link
          v-if="authStore.hasRole(['super_admin', 'admin']) || authStore.hasPermission('settings.view')"
          to="/users"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-900/60 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-slate-700 dark:text-slate-200 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-purple-100/60 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Users class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Pengguna &amp; Role</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('seo.analyze')"
          to="/seo-audit"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-900/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-emerald-100/60 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BarChart2 class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Audit SEO</span>
        </router-link>
      </div>
    </div>

    <!-- Tailored KPI Metric Cards Grid (Live Database Counts & Clickable Navigation) -->
    <DashboardStatsCards
      :is-h-r="authStore.isHR"
      :is-telemarketing="authStore.isTelemarketing"
      :has-permission="authStore.hasPermission"
      :is-super-admin="authStore.isSuperAdmin"
      :counts="counts"
      :seo-stats="seoStats"
    />

    <!-- Section TM: Telemarketing & Leads Pipeline Overview -->
    <DashboardTelemarketingOverview
      v-if="authStore.isTelemarketing || (authStore.hasPermission('estimations.view') && !authStore.hasPermission('articles.view'))"
      :counts="counts"
    />

    <!-- Section GA: Google Analytics 4 Traffic & Visitor Overview -->
    <DashboardAnalyticsSection
      v-if="(!authStore.isHR && !authStore.isTelemarketing) || authStore.isSuperAdmin || authStore.isAdmin"
    />

    <!-- Section A: Content Writer & Super Admin (SEO Health Overview & Functional Quick Draft) -->
    <div v-if="authStore.hasPermission('articles.view')" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <DashboardSeoOverview :seo-stats="seoStats" />
      <DashboardQuickDraft
        :draft-notice="draftNotice"
        :quick-draft-title="quickDraftTitle"
        :quick-draft-content="quickDraftContent"
        :is-saving-draft="isSavingDraft"
        @update:quick-draft-title="quickDraftTitle = $event"
        @update:quick-draft-content="quickDraftContent = $event"
        @save="saveQuickDraft"
      />
    </div>

    <!-- Section B: Live Database Activity Explorer (Multi-tab Articles, Products, Applicants, Estimations) -->
    <DashboardLiveActivity
      :is-h-r="authStore.isHR"
      :is-telemarketing="authStore.isTelemarketing"
      :is-super-admin="authStore.isSuperAdmin"
      :has-permission="authStore.hasPermission"
      :recent-articles="recentArticles"
      :recent-products="recentProducts"
      :recent-jobs="recentJobs"
      :recent-applications="recentApplications"
      :recent-estimations="recentEstimations"
      :total-applications="counts.applications"
    />
  </div>
</template>

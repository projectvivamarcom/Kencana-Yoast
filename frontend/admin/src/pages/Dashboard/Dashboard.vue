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
  Globe 
} from 'lucide-vue-next'
import { useDashboard } from './composables/useDashboard'
import DashboardWelcomeBanner from './components/DashboardWelcomeBanner.vue'
import DashboardStatsCards from './components/DashboardStatsCards.vue'
import DashboardSeoOverview from './components/DashboardSeoOverview.vue'
import DashboardQuickDraft from './components/DashboardQuickDraft.vue'
import DashboardLiveActivity from './components/DashboardLiveActivity.vue'
import DashboardProductsSection from './components/DashboardProductsSection.vue'
import DashboardHrSection from './components/DashboardHrSection.vue'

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
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200/80 gap-3">
      <div>
        <div class="flex items-center space-x-2 text-xs text-slate-400 mb-1">
          <span>Kencana</span>
          <span>/</span>
          <span class="text-slate-600 font-medium">Dashboard Overview</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard Admin</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
          Pusat kendali operasional, katalog produk SNI, artikel edukasi, karir, dan estimasi Kencana.
        </p>
      </div>

      <!-- Controls: Refresh Data & Role Badge -->
      <div class="flex items-center space-x-2.5 shrink-0">
        <!-- Live Refresh Button -->
        <button
          @click="loadStats"
          :disabled="isLoadingStats"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
          title="Sinkronisasi data database terbaru"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin text-[#E30613]': isLoadingStats }" />
          <span>{{ isLoadingStats ? 'Memuat Data...' : 'Segarkan Data' }}</span>
        </button>

        <!-- Role Badge -->
        <div 
          class="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-2xs"
          :class="authStore.role === 'super_admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  authStore.role === 'admin' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  authStore.role === 'content_writer' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                  'bg-amber-50 text-amber-700 border-amber-200'"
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
      :has-permission="authStore.hasPermission"
    />

    <!-- Quick Workflow Action Buttons -->
    <div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
      <div class="flex items-center justify-between mb-3 text-xs">
        <span class="font-bold text-slate-800">Pintasan Aksi Cepat (Quick Actions)</span>
        <span class="text-slate-400 text-[11px]">Akses langsung modul kerja</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        <router-link
          v-if="authStore.hasPermission('articles.create')"
          to="/posts/new"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/50 text-slate-700 hover:text-[#E30613] transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-red-100/60 text-[#E30613] flex items-center justify-center shrink-0">
            <Plus class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Tulis Artikel</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('products.create') || authStore.hasPermission('products.view')"
          to="/products"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700 hover:text-blue-600 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-blue-100/60 text-blue-600 flex items-center justify-center shrink-0">
            <Package class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Katalog Produk</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('careers.view')"
          to="/careers"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 text-slate-700 hover:text-amber-600 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-amber-100/60 text-amber-600 flex items-center justify-center shrink-0">
            <Briefcase class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Kelola Karir</span>
        </router-link>

        <router-link
          v-if="authStore.hasRole(['super_admin', 'admin'])"
          to="/estimations"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50/50 text-slate-700 hover:text-cyan-600 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-cyan-100/60 text-cyan-600 flex items-center justify-center shrink-0">
            <Calculator class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Estimasi &amp; Leads</span>
        </router-link>

        <router-link
          v-if="authStore.hasRole(['super_admin', 'admin']) || authStore.hasPermission('settings.view')"
          to="/users"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 text-slate-700 hover:text-purple-600 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-purple-100/60 text-purple-600 flex items-center justify-center shrink-0">
            <Users class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Pengguna &amp; Role</span>
        </router-link>

        <router-link
          v-if="authStore.hasPermission('seo.analyze')"
          to="/seo-audit"
          class="flex items-center space-x-2 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-slate-700 hover:text-emerald-600 transition-all text-xs font-semibold group"
        >
          <div class="w-6 h-6 rounded-lg bg-emerald-100/60 text-emerald-600 flex items-center justify-center shrink-0">
            <BarChart2 class="w-3.5 h-3.5" />
          </div>
          <span class="truncate">Audit SEO</span>
        </router-link>
      </div>
    </div>

    <!-- Tailored KPI Metric Cards Grid (Live Database Counts & Clickable Navigation) -->
    <DashboardStatsCards
      :has-permission="authStore.hasPermission"
      :is-super-admin="authStore.isSuperAdmin"
      :counts="counts"
      :seo-stats="seoStats"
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
      :recent-articles="recentArticles"
      :recent-products="recentProducts"
      :recent-jobs="recentJobs"
      :recent-applications="recentApplications"
      :recent-estimations="recentEstimations"
    />
  </div>
</template>

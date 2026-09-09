<script setup lang="ts">
import { Shield } from 'lucide-vue-next'
import { useDashboard } from './composables/useDashboard'
import DashboardWelcomeBanner from './components/DashboardWelcomeBanner.vue'
import DashboardStatsCards from './components/DashboardStatsCards.vue'
import DashboardSeoOverview from './components/DashboardSeoOverview.vue'
import DashboardQuickDraft from './components/DashboardQuickDraft.vue'
import DashboardProductsSection from './components/DashboardProductsSection.vue'
import DashboardHrSection from './components/DashboardHrSection.vue'

const {
  postStore,
  authStore,
  quickDraftTitle,
  quickDraftContent,
  draftNotice,
  saveQuickDraft,
  seoStats,
  sampleVacancies,
  sampleProducts
} = useDashboard()
</script>

<template>
  <div class="space-y-5">
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-200 gap-2">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900 tracking-tight">Dashboard Admin</h1>
        <p class="text-xs text-gray-500 mt-0.5">
          Sistem Manajemen Konten &amp; Otentikasi Role-Based Access Control (RBAC)
        </p>
      </div>

      <!-- Role Pill & Status -->
      <div class="flex items-center space-x-2">
        <div 
          class="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-xs"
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

    <!-- Tailored KPI Metric Cards Grid -->
    <DashboardStatsCards
      :has-permission="authStore.hasPermission"
      :is-super-admin="authStore.isSuperAdmin"
      :posts-count="postStore.posts.length"
      :seo-stats="seoStats"
    />

    <!-- Section A: Content Writer & Super Admin (SEO Health Overview & Quick Draft) -->
    <div v-if="authStore.hasPermission('articles.view')" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <DashboardSeoOverview :seo-stats="seoStats" />
      <DashboardQuickDraft
        :draft-notice="draftNotice"
        :quick-draft-title="quickDraftTitle"
        :quick-draft-content="quickDraftContent"
        @update:quick-draft-title="quickDraftTitle = $event"
        @update:quick-draft-content="quickDraftContent = $event"
        @save="saveQuickDraft"
      />
    </div>

    <!-- Section B: Admin Specific (Products & Branches Overview) -->
    <DashboardProductsSection
      v-if="authStore.isAdmin"
      :sample-products="sampleProducts"
    />

    <!-- Section C: HR Specific (Careers & Vacancies Overview) -->
    <DashboardHrSection
      v-if="authStore.isHR"
      :sample-vacancies="sampleVacancies"
    />
  </div>
</template>

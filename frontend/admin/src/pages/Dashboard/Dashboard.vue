<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Breadcrumb from 'primevue/breadcrumb'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import Message from 'primevue/message'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import { useDashboard } from './composables/useDashboard'
import { dashboardExportService } from './services/dashboardExportService'
import DashboardStatsCards from './components/DashboardStatsCards.vue'
import DashboardSeoOverview from './components/DashboardSeoOverview.vue'
import DashboardQuickDraft from './components/DashboardQuickDraft.vue'
import DashboardLiveActivity from './components/DashboardLiveActivity.vue'
import DashboardHrSection from './components/DashboardHrSection.vue'
import DashboardTelemarketingOverview from './components/DashboardTelemarketingOverview.vue'
import DashboardAnalyticsSection from './components/DashboardAnalyticsSection.vue'
import DashboardMicanSection from './components/DashboardMicanSection.vue'
import DashboardExportModal from './components/DashboardExportModal.vue'

const {
  authStore,
  serverStats,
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
  topArticles,
  recentProducts,
  recentJobs,
  topJobs,
  recentApplications,
  recentEstimations,
  micanStats
} = useDashboard()

const router = useRouter()
const toast = useToast()

onMounted(() => {
  if (authStore.isEventOnlyUser) {
    if (authStore.isEventPic) {
      router.replace('/events')
    } else {
      router.replace('/events/dashboard')
    }
  }
})

const breadcrumbHome = { icon: 'pi pi-home', to: '/dashboard' }
const breadcrumbItems = computed(() => [
  { label: 'Kencana Admin' },
  { label: authStore.isHR ? 'Rekrutmen & Karir' : authStore.isTelemarketing ? 'Telemarketing & Estimasi' : 'Dashboard Overview' }
])

const isExporting = ref(false)
const showExportModal = ref(false)
const exportNotice = ref<{ type: 'success' | 'error'; message: string } | null>(null)

const handleModalExport = async (config: {
  period: '1d' | '7d' | '30d' | '1y' | 'custom'
  startDate?: string
  endDate?: string
  selectedSheets: string[]
}) => {
  if (isExporting.value) return
  try {
    isExporting.value = true
    const res = await dashboardExportService.exportToMultiSheetExcel({
      period: config.period,
      startDate: config.startDate,
      endDate: config.endDate,
      selectedSheets: config.selectedSheets,
      serverStats: serverStats.value,
      counts: counts.value,
      seoStats: seoStats.value
    })
    showExportModal.value = false
    const msg = `File Excel multi-sheet berhasil diunduh (${res.totalSheets} Sheet: ${res.sheets.join(', ')}).`
    exportNotice.value = { type: 'success', message: msg }
    toast.add({ severity: 'success', summary: 'Ekspor Berhasil', detail: msg, life: 5000 })
    setTimeout(() => {
      exportNotice.value = null
    }, 7000)
  } catch (e: any) {
    console.error('Failed to export multi-sheet Excel:', e)
    const errMsg = 'Gagal mengekspor Excel: ' + (e?.message || 'Terjadi kesalahan sistem.')
    exportNotice.value = { type: 'error', message: errMsg }
    toast.add({ severity: 'error', summary: 'Ekspor Gagal', detail: errMsg, life: 5000 })
    setTimeout(() => {
      exportNotice.value = null
    }, 6000)
  } finally {
    isExporting.value = false
  }
}

type DashboardTab = 'traffic' | 'leads' | 'hr' | 'seo' | 'mican'

const activeAnalyticsTab = ref<DashboardTab>(
  authStore.isHR ? 'hr' :
  authStore.isTelemarketing ? 'leads' :
  authStore.isContentWriter ? 'seo' :
  'traffic'
)

const availableTabs = computed(() => {
  const tabs: Array<{
    key: DashboardTab
    label: string
    icon: string
    badge: string
    severity: 'success' | 'info' | 'warn' | 'danger' | 'secondary'
  }> = []

  if (authStore.isSuperAdmin || authStore.isAdmin || (!authStore.isHR && !authStore.isTelemarketing)) {
    tabs.push({
      key: 'traffic',
      label: 'Trafik Pengunjung',
      icon: 'pi pi-globe',
      badge: 'Live',
      severity: 'success'
    })
  }

  if (authStore.isTelemarketing || authStore.isSuperAdmin || authStore.isAdmin || authStore.hasPermission('estimations.view')) {
    tabs.push({
      key: 'leads',
      label: 'Leads & Penjualan',
      icon: 'pi pi-calculator',
      badge: `${counts.value.estimations || 0}`,
      severity: 'info'
    })
  }

  if (authStore.isHR || authStore.isSuperAdmin || authStore.isAdmin || authStore.hasPermission('careers.view')) {
    tabs.push({
      key: 'hr',
      label: 'HR & Rekrutmen',
      icon: 'pi pi-briefcase',
      badge: `${counts.value.applications || 0}`,
      severity: 'warn'
    })
  }

  if (authStore.hasPermission('articles.view') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isContentWriter) {
    tabs.push({
      key: 'seo',
      label: 'SEO & Konten',
      icon: 'pi pi-chart-bar',
      badge: `${seoStats.value.averageScore}`,
      severity: 'danger'
    })
  }

  if (authStore.isSuperAdmin || authStore.isAdmin || authStore.isTelemarketing || !authStore.isHR) {
    tabs.push({
      key: 'mican',
      label: 'Chatbot MiCan',
      icon: 'pi pi-comments',
      badge: `${micanStats.value?.total_sessions ?? 95}`,
      severity: 'secondary'
    })
  }

  return tabs
})

const quickActions = computed(() => {
  if (authStore.isHR) {
    return [
      { label: 'Daftar Lowongan', icon: 'pi pi-briefcase', to: '/careers?tab=jobs' },
      { label: 'Daftar Pelamar', icon: 'pi pi-users', to: '/careers?tab=applicants' },
      { label: 'Buat Lowongan', icon: 'pi pi-plus', to: '/careers?action=create' },
      { label: 'Analisis Rekrutmen', icon: 'pi pi-chart-line', to: '/careers?tab=analytics' }
    ]
  }
  if (authStore.isTelemarketing) {
    return [
      { label: 'Semua Leads', icon: 'pi pi-list', to: '/estimations' },
      { label: 'Belum Dihubungi', icon: 'pi pi-clock', to: '/estimations?contact_status=pending' },
      { label: 'Perlu Follow-up', icon: 'pi pi-phone', to: '/estimations?contact_status=follow_up' },
      { label: 'Order / SP Selesai', icon: 'pi pi-check-circle', to: '/estimations?contact_status=order' }
    ]
  }
  const list: Array<{ label: string; icon: string; to: string }> = []
  if (authStore.hasPermission('articles.create')) {
    list.push({ label: 'Tulis Artikel', icon: 'pi pi-file-edit', to: '/posts/new' })
  }
  if (authStore.hasPermission('products.create') || authStore.hasPermission('products.view')) {
    list.push({ label: 'Katalog Produk', icon: 'pi pi-box', to: '/products' })
  }
  if (authStore.hasPermission('careers.view')) {
    list.push({ label: 'Kelola Karir', icon: 'pi pi-briefcase', to: '/careers' })
  }
  if (authStore.hasRole(['super_admin', 'admin', 'telemarketing']) || authStore.hasPermission('estimations.view')) {
    list.push({ label: 'Estimasi & Leads', icon: 'pi pi-calculator', to: '/estimations' })
  }
  if (authStore.hasRole(['super_admin', 'admin']) || authStore.hasPermission('settings.view')) {
    list.push({ label: 'Pengguna & Role', icon: 'pi pi-users', to: '/users' })
  }
  if (authStore.hasPermission('seo.analyze')) {
    list.push({ label: 'Audit SEO', icon: 'pi pi-chart-bar', to: '/seo-audit' })
  }
  if (authStore.hasPermission('events.view') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing', 'event_direksi'])) {
    list.push({ label: 'Event Marketing', icon: 'pi pi-calendar', to: '/events/dashboard' })
  }
  return list
})

const roleTagSeverity = computed<'secondary' | 'info' | 'success' | 'warn' | 'contrast'>(() => {
  switch (authStore.role) {
    case 'super_admin': return 'contrast'
    case 'admin': return 'info'
    case 'content_writer': return 'success'
    case 'telemarketing': return 'info'
    case 'hr': return 'warn'
    default: return 'secondary'
  }
})
</script>

<template>
  <div class="space-y-5">
    <!-- Enterprise Page Header -->
    <div class="flex flex-col gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div class="space-y-1">
          <Breadcrumb :home="breadcrumbHome" :model="breadcrumbItems" class="!bg-transparent !p-0 !text-xs" />
          <div class="flex items-center gap-2.5 flex-wrap pt-0.5">
            <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight m-0">
              {{ authStore.isHR ? 'Dashboard Rekrutmen & Karir' : authStore.isTelemarketing ? 'Dashboard Telemarketing & Estimasi' : 'Dashboard Overview' }}
            </h1>
            <Tag
              :value="authStore.user?.role_label || authStore.role"
              severity="secondary"
              icon="pi pi-shield"
              class="!text-[11px]"
            />
          </div>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 m-0">
            {{ authStore.isHR
              ? 'Ringkasan lowongan karir, seleksi kandidat pelamar, dan metrik rekrutmen PT Kencana Maju Bersama.'
              : authStore.isTelemarketing
                ? 'Pemantauan follow-up leads kalkulator proyek, eskalasi sales, dan realisasi Surat Pesanan (SP).'
                : 'Ringkasan operasional katalog produk SNI, artikel edukasi, SEO, rekrutmen, dan leads proyek Kencana.' }}
          </p>
        </div>

        <!-- Header Controls -->
        <div class="flex items-center flex-wrap gap-2 shrink-0">
          <Button
            :label="isLoadingStats ? 'Memuat...' : 'Segarkan Data'"
            icon="pi pi-refresh"
            :loading="isLoadingStats"
            severity="secondary"
            outlined
            size="small"
            @click="loadStats"
          />
          <Button
            :label="isExporting ? 'Menyiapkan...' : 'Ekspor Excel'"
            icon="pi pi-file-excel"
            :loading="isExporting"
            :disabled="isLoadingStats"
            severity="contrast"
            size="small"
            @click="showExportModal = true"
          />
        </div>
      </div>

      <!-- Borderless Quick Launch Inline Strip -->
      <div v-if="quickActions.length > 0" class="flex items-center gap-1.5 flex-wrap pt-1">
        <span class="text-[11px] font-medium text-slate-400 mr-1">Akses Cepat:</span>
        <Button
          v-for="action in quickActions"
          :key="action.to"
          :label="action.label"
          :icon="action.icon"
          severity="secondary"
          text
          size="small"
          class="!py-1 !px-2.5 !text-xs"
          @click="router.push(action.to)"
        />
      </div>
    </div>

    <!-- Export Notification Banner -->
    <Message
      v-if="exportNotice"
      :severity="exportNotice.type === 'success' ? 'success' : 'error'"
      closable
      @close="exportNotice = null"
    >
      {{ exportNotice.message }}
    </Message>

    <!-- KPI Metric Cards Grid -->
    <DashboardStatsCards
      :is-h-r="authStore.isHR"
      :is-telemarketing="authStore.isTelemarketing"
      :has-permission="authStore.hasPermission"
      :is-super-admin="authStore.isSuperAdmin"
      :counts="counts"
      :seo-stats="seoStats"
    />

    <!-- Analytics Workspace (PrimeVue Tabs) -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-xs">
      <Tabs v-model:value="activeAnalyticsTab" lazy scrollable>
        <TabList>
          <Tab
            v-for="tab in availableTabs"
            :key="tab.key"
            :value="tab.key"
            class="flex items-center gap-2 text-xs sm:text-sm"
          >
            <i :class="tab.icon" class="text-xs" />
            <span>{{ tab.label }}</span>
            <Badge :value="tab.badge" severity="secondary" />
          </Tab>
        </TabList>

        <TabPanels class="!p-4 sm:!p-5">
          <TabPanel value="traffic">
            <DashboardAnalyticsSection />
          </TabPanel>

          <TabPanel value="leads">
            <DashboardTelemarketingOverview :counts="counts" />
          </TabPanel>

          <TabPanel value="hr">
            <DashboardHrSection :counts="counts" :top-jobs="topJobs" />
          </TabPanel>

          <TabPanel value="seo">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <DashboardSeoOverview
                :seo-stats="seoStats"
                :top-articles="topArticles"
              />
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
          </TabPanel>

          <TabPanel value="mican">
            <DashboardMicanSection :mican-stats="micanStats" />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>

    <!-- Live Database Activity Explorer -->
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

    <!-- Multi-Sheet Excel Export Dialog -->
    <DashboardExportModal
      :is-open="showExportModal"
      :is-exporting="isExporting"
      @close="showExportModal = false"
      @export="handleModalExport"
    />
  </div>
</template>

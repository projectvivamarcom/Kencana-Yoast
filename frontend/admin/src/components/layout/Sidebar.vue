<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Select from 'primevue/select'
import Button from 'primevue/button'
import Avatar from 'primevue/avatar'
import {
  LayoutDashboard,
  Pin,
  Package,
  Briefcase,
  MapPin,
  Calculator,
  Image as ImageIcon,
  FolderTree,
  Tag as TagIcon,
  BarChart2,
  Settings as SettingsIcon,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  UserCheck,
  Feather,
  Users,
  Sparkles,
  Mail,
  Bot,
  CalendarCheck,
  QrCode,
  Award,
  Share2,
  Calendar,
  Layers,
  Lightbulb,
  FileText,
  TrendingUp,
  FileCheck2,
  Flame,
  Radio,
  Wallet,
  CircleDollarSign,
  Receipt,
  FileSpreadsheet,
  CreditCard,
  UserCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Tv,
  Map,
  Store,
  Newspaper,
  Zap,
  Megaphone,
  ListChecks,
  ClipboardCheck,
  PhoneCall,
  Upload,
} from 'lucide-vue-next'
import { usePostStore } from '../../stores/postStore'
import { useAuthStore } from '../../stores/authStore'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'collapsed-change', val: boolean): void
}>()

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()
const authStore = useAuthStore()

// ── Collapse state (persisted & mobile-responsive) ──────────────────────────
const COLLAPSE_KEY = 'kencana_sidebar_collapsed'
const rawCollapsed = ref(localStorage.getItem(COLLAPSE_KEY) === 'true')
const isMobile = ref(false)

function checkMobile() {
  if (typeof window !== 'undefined') {
    isMobile.value = window.innerWidth < 768
  }
}

const collapsed = computed({
  get: () => !isMobile.value && rawCollapsed.value,
  set: (val: boolean) => {
    rawCollapsed.value = val
    localStorage.setItem(COLLAPSE_KEY, String(val))
    emit('collapsed-change', val)
  }
})

function toggleCollapse() {
  collapsed.value = !collapsed.value
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  emit('collapsed-change', rawCollapsed.value)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

// ── Active module detection ────────────────────────────────────────────────
// Automatically detect active module based on current route
const activeModule = computed<'main' | 'socmed' | 'budget' | 'event' | 'nmcc' | 'telemarketing'>(() => {
  if (authStore.role === 'telemarketing' || route.path.startsWith('/telemarketing') || route.path.startsWith('/estimations')) return 'telemarketing'
  if (route.path.startsWith('/socmed') || (route.path.startsWith('/production') && !route.query.source)) return 'socmed'
  if (route.path.startsWith('/budget')) return 'budget'
  if (route.path.startsWith('/events')) return 'event'
  if (route.path.startsWith('/nmcc')) return 'nmcc'
  return 'main'
})

// ── Route active helpers ───────────────────────────────────────────────────
const isPostsActive = computed(() =>
  route.path.startsWith('/posts') || route.path === '/categories' || route.path === '/tags'
)

// ── Nav item class helper ──────────────────────────────────────────────────
function navCls(isActive: boolean) {
  if (isActive) {
    return 'flex items-center gap-2.5 px-3 py-2 rounded-r-md text-xs font-medium transition-colors cursor-pointer relative bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border-l-[3px] border-[#C8102E]'
  }
  return 'flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-normal transition-colors cursor-pointer relative text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
}

function iconCls(isActive: boolean) {
  return isActive
    ? 'w-4 h-4 text-[#C8102E] flex-shrink-0'
    : 'w-4 h-4 text-slate-500 dark:text-slate-400 flex-shrink-0 group-hover:text-slate-800 dark:group-hover:text-slate-200'
}

const socmedHomePath = computed(() => {
  if (authStore.isProductionTeam || authStore.isContentRequester) return '/socmed/requests'
  if (authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst) {
    return '/socmed/overview'
  }
  if (authStore.hasPermission('socmed.manage')) return '/socmed/planning'
  if (authStore.hasPermission('socmed.calendar')) return '/socmed/calendar'
  if (authStore.hasPermission('socmed.endorsement')) return '/socmed/endorsements'
  return '/socmed/requests'
})

const moduleOptions = computed(() => {
  const opts: Array<{ label: string; value: 'main' | 'socmed' | 'budget' | 'event' | 'nmcc' | 'telemarketing'; icon: string; path: string }> = []
  if (authStore.hasPermission('dashboard.view') && !authStore.isEventOnlyUser && !authStore.isSocmedOnlyUser && !authStore.isBudgetOnlyUser && authStore.role !== 'telemarketing') {
    opts.push({ label: 'Website & Artikel', value: 'main', icon: 'pi pi-globe', path: '/dashboard' })
  }
  if (authStore.hasAnySocmedPermission || authStore.isSocmedOnlyUser || authStore.isSuperAdmin || authStore.isAdmin) {
    opts.push({
      label: 'Digital Marketing',
      value: 'socmed',
      icon: 'pi pi-share-alt',
      path: socmedHomePath.value
    })
  }
  if (!authStore.isSocmedOnlyUser && (authStore.hasPermission('budget.view') || authStore.hasAnyBudgetPermission || authStore.isBudgetOnlyUser || authStore.isSuperAdmin)) {
    opts.push({ label: 'Budget Marketing', value: 'budget', icon: 'pi pi-wallet', path: '/budget/dashboard' })
  }
  const hasEventAccess =
    authStore.hasPermission('events.view') ||
    authStore.hasPermission('events.create') ||
    authStore.hasPermission('events.report') ||
    authStore.hasPermission('events.sales_update') ||
    authStore.hasPermission('events.verify') ||
    authStore.hasPermission('events.decision') ||
    authStore.hasPermission('events.manage') ||
    authStore.isEventOnlyUser ||
    authStore.isSuperAdmin
  if (!authStore.isSocmedOnlyUser && hasEventAccess) {
    opts.push({
      label: 'Event Marketing',
      value: 'event',
      icon: 'pi pi-calendar',
      path: authStore.isEventPic ? '/events' : '/events/dashboard'
    })
  }
  const hasNmccAccess =
    authStore.hasPermission('nmcc.dashboard.view') ||
    authStore.hasPermission('nmcc.branch.dashboard.view') ||
    authStore.hasPermission('nmcc.branch.pnt.submit') ||
    authStore.hasPermission('nmcc.branch.event.view') ||
    authStore.isNmccMarketing ||
    authStore.isNmccManagement ||
    authStore.isNmccSuperAdmin ||
    authStore.isSuperAdmin
  if (!authStore.isSocmedOnlyUser && hasNmccAccess) {
    const nmccPath = authStore.hasPermission('nmcc.dashboard.view')
      ? '/nmcc/dashboard'
      : authStore.hasPermission('nmcc.branch.pnt.submit')
        ? '/nmcc/branch/pnt'
        : '/nmcc/branch/events'
    opts.push({ label: 'Media NMCC', value: 'nmcc', icon: 'pi pi-megaphone', path: nmccPath })
  }
  if (authStore.hasPermission('estimations.view') || authStore.hasRole(['super_admin', 'admin', 'telemarketing'])) {
    opts.push({ label: 'Telemarketing', value: 'telemarketing', icon: 'pi pi-phone', path: '/telemarketing' })
  }
  return opts
})

function onModuleSelect(val: 'main' | 'socmed' | 'budget' | 'event' | 'nmcc' | 'telemarketing') {
  const found = moduleOptions.value.find(m => m.value === val)
  if (found) {
    router.push(found.path)
    emit('close')
  }
}

// ── Role badge color (keep for footer) ────────────────────────────────────
const roleBadgeColor = computed(() => {
  switch (authStore.role) {
    case 'super_admin': return 'text-purple-600 dark:text-purple-400'
    case 'admin': return 'text-blue-600 dark:text-blue-400'
    case 'content_writer': return 'text-emerald-600 dark:text-emerald-400'
    case 'hr': return 'text-amber-600 dark:text-amber-400'
    case 'telemarketing': return 'text-cyan-600 dark:text-cyan-400'
    case 'event_pic': return 'text-orange-600 dark:text-orange-400'
    case 'event_marketing': return 'text-indigo-600 dark:text-indigo-400'
    case 'event_direksi': return 'text-red-600 dark:text-red-400'
    case 'social_media_analyst': return 'text-rose-600 dark:text-rose-400'
    case 'production_team': return 'text-sky-600 dark:text-sky-400'
    case 'budget_admin': return 'text-emerald-600 dark:text-emerald-400'
    case 'branding': return 'text-violet-600 dark:text-violet-400'
    case 'nmcc_marketing':
    case 'nmcc_manager':
    case 'nmcc_supervisor':
    case 'nmcc_pic':
      return 'text-blue-600 dark:text-blue-400'
    case 'nmcc_management':
      return 'text-amber-600 dark:text-amber-400'
    case 'nmcc_super_admin':
      return 'text-purple-600 dark:text-purple-400'
    default: return 'text-slate-500 dark:text-slate-400'
  }
})

// ── Submenu state (posts/products) ────────────────────────────────────────
const postsSubmenuOpen = ref(true)
const productsOpen = ref(true)
</script>

<template>
  <aside
    :class="[
      'bg-white dark:bg-slate-900 text-[#263445] dark:text-slate-300 select-none fixed top-16 bottom-0 left-0 z-40 transition-all duration-200 ease-in-out border-r border-[#E0E5EB] dark:border-slate-800 flex flex-col print:hidden',
      collapsed ? 'w-14' : 'w-64 max-w-[85vw] md:max-w-none',
      isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
    ]"
  >
    <!-- Navigation -->
    <nav class="p-2 overflow-y-auto flex-1 overflow-x-hidden">

      <!-- ══ MODULE SWITCHER ══════════════════════════════════════════════ -->
      <!-- Show when user has access to multiple modules (or non-default module) and is not production team or content requester -->
      <div
        v-if="!authStore.isProductionTeam && !authStore.isContentRequester && moduleOptions.length > 1"
        class="mb-3"
      >
        <template v-if="!collapsed">
          <p class="nav-group-label mt-0">Modul</p>
          <div class="px-1">
            <Select
              :modelValue="activeModule"
              :options="moduleOptions"
              optionLabel="label"
              optionValue="value"
              size="small"
              class="w-full text-xs text-slate-800 dark:text-slate-100"
              @update:modelValue="onModuleSelect"
            >
              <template #value="{ value }">
                <div class="flex items-center gap-2 text-xs font-medium">
                  <i :class="moduleOptions.find(m => m.value === value)?.icon || 'pi pi-th-large'" class="text-[#C8102E] text-xs" />
                  <span>{{ moduleOptions.find(m => m.value === value)?.label || 'Pilih Modul' }}</span>
                </div>
              </template>
              <template #option="{ option }">
                <div class="flex items-center gap-2 text-xs">
                  <i :class="option.icon" class="text-slate-500 text-xs dark:text-slate-400" />
                  <span>{{ option.label }}</span>
                </div>
              </template>
            </Select>
          </div>
        </template>

        <!-- Collapsed: show only the active module icon indicator -->
        <template v-else>
          <div class="flex flex-col items-center gap-1 py-1">
            <div
              v-if="activeModule !== 'main'"
              class="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800"
              :title="activeModule === 'socmed' ? 'Sosial Media' : activeModule === 'budget' ? 'Budget' : activeModule === 'event' ? 'Event' : 'Media NMCC'"
            >
              <Share2 v-if="activeModule === 'socmed'" class="w-3.5 h-3.5 text-rose-600" />
              <Wallet v-else-if="activeModule === 'budget'" class="w-3.5 h-3.5 text-emerald-600" />
              <CalendarCheck v-else-if="activeModule === 'event'" class="w-3.5 h-3.5 text-indigo-600" />
              <Megaphone v-else-if="activeModule === 'nmcc'" class="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div v-else class="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800" title="Website Admin">
              <LayoutDashboard class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            </div>
          </div>
        </template>
      </div>

      <!-- ══ SOSIAL MEDIA MENU ═════════════════════════════════════════════ -->
      <div v-if="activeModule === 'socmed' && (authStore.hasAnySocmedPermission || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst || authStore.isProductionTeam || authStore.isContentRequester)">
        <!-- Khusus Pemohon Konten Divisi: HANYA AKSES PENGAJUAN & TRACKING KONTEN -->
        <ul v-if="authStore.isContentRequester" class="space-y-0.5">
          <li v-if="!collapsed">
            <p class="nav-group-label mt-1">Pengajuan</p>
          </li>
          <li>
            <router-link to="/socmed/requests" @click="emit('close')" :class="navCls(route.path === '/socmed/requests')" :title="collapsed ? 'Request Konten Saya' : ''" class="group">
              <Layers :class="iconCls(route.path === '/socmed/requests')" />
              <span v-if="!collapsed">Request Saya</span>
            </router-link>
          </li>
        </ul>

        <!-- Menu Penuh untuk Social Media Analyst / Admin -->
        <ul v-else class="space-y-0.5">

          <!-- Group: Konten -->
          <li v-if="!collapsed">
            <p class="nav-group-label mt-1">Konten</p>
          </li>

          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/overview" @click="emit('close')" :class="navCls(route.path === '/socmed/overview')" :title="collapsed ? 'Overview' : ''" class="group">
              <LayoutDashboard :class="iconCls(route.path === '/socmed/overview')" />
              <span v-if="!collapsed">Overview</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/budget" @click="emit('close')" :class="navCls(route.path === '/socmed/budget')" :title="collapsed ? 'Budget' : ''" class="group">
              <Wallet :class="iconCls(route.path === '/socmed/budget')" />
              <span v-if="!collapsed">Budget</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/planning" @click="emit('close')" :class="navCls(route.path === '/socmed/planning')" :title="collapsed ? 'Content Planning' : ''" class="group">
              <FileText :class="iconCls(route.path === '/socmed/planning')" />
              <span v-if="!collapsed">Planning</span>
            </router-link>
          </li>

          <li>
            <router-link to="/socmed/requests" @click="emit('close')" :class="navCls(route.path === '/socmed/requests')" :title="collapsed ? 'Request Produksi' : ''" class="group">
              <Layers :class="iconCls(route.path === '/socmed/requests')" />
              <span v-if="!collapsed">Request Marketing</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('production.manage') || authStore.isProductionTeam || authStore.isSuperAdmin || authStore.isAdmin || authStore.hasPermission('hr_request.view') || authStore.isHR">
            <router-link to="/production/queue" @click="emit('close')" :class="navCls(route.path === '/production/queue')" :title="collapsed ? 'Antrean Produksi' : ''" class="group">
              <ListChecks :class="iconCls(route.path === '/production/queue')" />
              <span v-if="!collapsed">Request Lintas Divisi</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('socmed.calendar') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/calendar" @click="emit('close')" :class="navCls(route.path === '/socmed/calendar')" :title="collapsed ? 'Kalender Konten' : ''" class="group">
              <Calendar :class="iconCls(route.path === '/socmed/calendar')" />
              <span v-if="!collapsed">Kalender</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('socmed.calendar') || authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/team" @click="emit('close')" :class="navCls(route.path === '/socmed/team' || route.path === '/socmed/ideas')" :title="collapsed ? 'Kelola Tim' : ''" class="group">
              <Users :class="iconCls(route.path === '/socmed/team' || route.path === '/socmed/ideas')" />
              <span v-if="!collapsed">Kelola Tim</span>
            </router-link>
          </li>

          <!-- Group: Performa -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Performa</p>
          </li>

          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/insights" @click="emit('close')" :class="navCls(route.path.startsWith('/socmed/insights'))" :title="collapsed ? 'Insight Konten' : ''" class="group">
              <TrendingUp :class="iconCls(route.path.startsWith('/socmed/insights'))" />
              <span v-if="!collapsed">Insight</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/analytics" @click="emit('close')" :class="navCls(route.path === '/socmed/analytics')" :title="collapsed ? 'Analytics Akun' : ''" class="group">
              <BarChart2 :class="iconCls(route.path === '/socmed/analytics')" />
              <span v-if="!collapsed">Analytics</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('socmed.analytics') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <router-link to="/socmed/reports" @click="emit('close')" :class="navCls(route.path === '/socmed/reports')" :title="collapsed ? 'Laporan' : ''" class="group">
              <FileCheck2 :class="iconCls(route.path === '/socmed/reports')" />
              <span v-if="!collapsed">Laporan</span>
            </router-link>
          </li>

          <!-- Group: Paid -->
          <template v-if="authStore.hasPermission('socmed.endorsement') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <li v-if="!collapsed">
              <p class="nav-group-label">Paid</p>
            </li>
            <li>
              <router-link to="/socmed/endorsements" @click="emit('close')" :class="navCls(route.path.startsWith('/socmed/endorsements'))" :title="collapsed ? 'Endorsement' : ''" class="group">
                <Flame :class="iconCls(route.path.startsWith('/socmed/endorsements'))" />
                <span v-if="!collapsed">Endorsement</span>
              </router-link>
            </li>
            <li>
              <router-link to="/socmed/kols" @click="emit('close')" :class="navCls(route.path === '/socmed/kols')" :title="collapsed ? 'Database KOL' : ''" class="group">
                <Users :class="iconCls(route.path === '/socmed/kols')" />
                <span v-if="!collapsed">KOL</span>
              </router-link>
            </li>
          </template>

          <!-- Group: Pengaturan -->
          <template v-if="authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst">
            <li v-if="!collapsed">
              <p class="nav-group-label">Pengaturan</p>
            </li>
            <li>
              <router-link to="/socmed/master" @click="emit('close')" :class="navCls(route.path === '/socmed/master')" :title="collapsed ? 'Master Data' : ''" class="group">
                <FolderTree :class="iconCls(route.path === '/socmed/master')" />
                <span v-if="!collapsed">Master Data</span>
              </router-link>
            </li>
          </template>
        </ul>
      </div>

      <!-- ══ BUDGET MARKETING MENU ═════════════════════════════════════════ -->
      <div v-else-if="activeModule === 'budget' && (!authStore.isSocmedOnlyUser && !authStore.isEventOnlyUser && (authStore.hasPermission('budget.view') || authStore.hasAnyBudgetPermission || authStore.isSuperAdmin || authStore.isBudgetAdmin || authStore.isBranding))">
        <ul class="space-y-0.5">

          <li>
            <router-link to="/budget/dashboard" @click="emit('close')" :class="navCls(route.path === '/budget/dashboard')" :title="collapsed ? 'Dashboard Budget' : ''" class="group">
              <LayoutDashboard :class="iconCls(route.path === '/budget/dashboard')" />
              <span v-if="!collapsed">Dashboard</span>
            </router-link>
          </li>

          <!-- Group: Perencanaan -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Perencanaan</p>
          </li>

          <li v-if="authStore.hasPermission('budget.plan') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link to="/budget/annual" @click="emit('close')" :class="navCls(route.path === '/budget/annual')" :title="collapsed ? 'Budget Tahunan' : ''" class="group">
              <Layers :class="iconCls(route.path === '/budget/annual')" />
              <span v-if="!collapsed">Budget Tahunan</span>
            </router-link>
          </li>

          <!-- Group: Transaksi -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Transaksi</p>
          </li>

          <li>
            <router-link to="/budget/invoices" @click="emit('close')" :class="navCls(route.path === '/budget/invoices')" :title="collapsed ? 'Invoice Vendor' : ''" class="group">
              <Receipt :class="iconCls(route.path === '/budget/invoices')" />
              <span v-if="!collapsed">Invoice</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('budget.payment') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link to="/budget/payments" @click="emit('close')" :class="navCls(route.path === '/budget/payments')" :title="collapsed ? 'Pembayaran' : ''" class="group">
              <CreditCard :class="iconCls(route.path === '/budget/payments')" />
              <span v-if="!collapsed">Pembayaran</span>
            </router-link>
          </li>

          <li>
            <router-link to="/budget/outstanding" @click="emit('close')" :class="navCls(route.path === '/budget/outstanding')" :title="collapsed ? 'Outstanding Invoice' : ''" class="group">
              <CalendarCheck :class="iconCls(route.path === '/budget/outstanding')" />
              <span v-if="!collapsed">Outstanding</span>
            </router-link>
          </li>

          <li>
            <router-link to="/budget/billboards" @click="emit('close')" :class="navCls(route.path === '/budget/billboards')" :title="collapsed ? 'Perpanjangan Billboard' : ''" class="group">
              <MapPin :class="iconCls(route.path === '/budget/billboards')" />
              <span v-if="!collapsed">Billboard</span>
            </router-link>
          </li>

          <li v-if="authStore.hasPermission('budget.export') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <router-link to="/budget/reports" @click="emit('close')" :class="navCls(route.path === '/budget/reports')" :title="collapsed ? 'Laporan & Export' : ''" class="group">
              <FileSpreadsheet :class="iconCls(route.path === '/budget/reports')" />
              <span v-if="!collapsed">Laporan</span>
            </router-link>
          </li>

          <!-- Group: Pengaturan -->
          <template v-if="authStore.hasPermission('budget.master') || authStore.isSuperAdmin || authStore.isBudgetAdmin">
            <li v-if="!collapsed">
              <p class="nav-group-label">Pengaturan</p>
            </li>
            <li>
              <router-link to="/budget/master" @click="emit('close')" :class="navCls(route.path === '/budget/master')" :title="collapsed ? 'Master Data' : ''" class="group">
                <FolderTree :class="iconCls(route.path === '/budget/master')" />
                <span v-if="!collapsed">Master Data</span>
              </router-link>
            </li>
            <li>
              <router-link to="/budget/tax-rules" @click="emit('close')" :class="navCls(route.path === '/budget/tax-rules')" :title="collapsed ? 'Rumus Pajak' : ''" class="group">
                <Calculator :class="iconCls(route.path === '/budget/tax-rules')" />
                <span v-if="!collapsed">Rumus Pajak</span>
              </router-link>
            </li>
          </template>
        </ul>
      </div>

      <!-- ══ EVENT MARKETING MENU ══════════════════════════════════════════ -->
      <div v-else-if="activeModule === 'event' && (!authStore.isSocmedOnlyUser && (authStore.hasPermission('events.view') || authStore.hasPermission('events.create') || authStore.hasPermission('events.report') || authStore.hasPermission('events.sales_update') || authStore.hasPermission('events.verify') || authStore.hasPermission('events.decision') || authStore.hasPermission('events.manage') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing', 'event_direksi'])))">
        <ul class="space-y-0.5">
          <li v-if="!collapsed">
            <p class="nav-group-label mt-1">Event Marketing</p>
          </li>
          <li>
            <router-link to="/events-v2/dashboard" @click="emit('close')" :class="navCls(route.path === '/events-v2/dashboard')" :title="collapsed ? 'Executive Dashboard' : ''" class="group">
              <LayoutDashboard :class="iconCls(route.path === '/events-v2/dashboard')" />
              <span v-if="!collapsed">Dashboard</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/calendar" @click="emit('close')" :class="navCls(route.path === '/events-v2/calendar')" :title="collapsed ? 'Event Planner & Calendar' : ''" class="group">
              <Calendar :class="iconCls(route.path === '/events-v2/calendar')" />
              <span v-if="!collapsed">Planner &amp; Kalender</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/events" @click="emit('close')" :class="navCls(route.path === '/events-v2/events')" :title="collapsed ? 'Event Management' : ''" class="group">
              <FileCheck2 :class="iconCls(route.path === '/events-v2/events')" />
              <span v-if="!collapsed">Daftar Event</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/budget" @click="emit('close')" :class="navCls(route.path === '/events-v2/budget')" :title="collapsed ? 'Budget Control' : ''" class="group">
              <Wallet :class="iconCls(route.path === '/events-v2/budget')" />
              <span v-if="!collapsed">Budget</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('events.report') || authStore.hasPermission('events.manage') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing'])">
            <router-link to="/events-v2/execution" @click="emit('close')" :class="navCls(route.path === '/events-v2/execution')" :title="collapsed ? 'Event Execution & QR' : ''" class="group">
              <ClipboardCheck :class="iconCls(route.path === '/events-v2/execution')" />
              <span v-if="!collapsed">Eksekusi</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/attendance" @click="emit('close')" :class="navCls(route.path === '/events-v2/attendance')" :title="collapsed ? 'Absensi & Check-in Event' : ''" class="group">
              <QrCode :class="iconCls(route.path === '/events-v2/attendance')" />
              <span v-if="!collapsed">Absensi</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('events.sales_update') || authStore.hasPermission('events.manage') || authStore.hasRole(['super_admin', 'admin', 'event_pic', 'event_marketing'])">
            <router-link to="/events-v2/leads" @click="emit('close')" :class="navCls(route.path === '/events-v2/leads')" :title="collapsed ? 'Lead & Sales Follow-up' : ''" class="group">
              <TrendingUp :class="iconCls(route.path === '/events-v2/leads')" />
              <span v-if="!collapsed">Lead &amp; Sales</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/evaluation" @click="emit('close')" :class="navCls(route.path === '/events-v2/evaluation')" :title="collapsed ? 'Post-Event Evaluation' : ''" class="group">
              <Award :class="iconCls(route.path === '/events-v2/evaluation')" />
              <span v-if="!collapsed">Evaluasi</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/reports" @click="emit('close')" :class="navCls(route.path === '/events-v2/reports')" :title="collapsed ? 'Reports & Export' : ''" class="group">
              <FileSpreadsheet :class="iconCls(route.path === '/events-v2/reports')" />
              <span v-if="!collapsed">Laporan</span>
            </router-link>
          </li>
          <li>
            <router-link to="/events-v2/survey-qr" @click="emit('close')" :class="navCls(route.path === '/events-v2/survey-qr')" :title="collapsed ? 'QR Survei Event' : ''" class="group">
              <QrCode :class="iconCls(route.path === '/events-v2/survey-qr')" />
              <span v-if="!collapsed">QR Survei</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('events.manage') || authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin', 'event_marketing', 'event_direksi'])">
            <router-link to="/events-v2/branches" @click="emit('close')" :class="navCls(route.path === '/events-v2/branches')" :title="collapsed ? 'Master Data & Cabang' : ''" class="group">
              <FolderTree :class="iconCls(route.path === '/events-v2/branches')" />
              <span v-if="!collapsed">Master Data</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- ══ MEDIA CONTROL CENTER (NMCC) MENU (BRD v1.3 P0 vs P1) ═══════════════════════════════ -->
      <div v-else-if="activeModule === 'nmcc' && (!authStore.isSocmedOnlyUser && (authStore.hasPermission('nmcc.dashboard.view') || authStore.hasPermission('nmcc.branch.dashboard.view') || authStore.hasPermission('nmcc.branch.pnt.submit') || authStore.hasPermission('nmcc.branch.event.view') || authStore.isNmccMarketing || authStore.isNmccManagement || authStore.isNmccSuperAdmin || authStore.isSuperAdmin))">
        <ul class="space-y-0.5">

          <!-- Group: Overview & Peta (P0) -->
          <li v-if="!collapsed">
            <p class="nav-group-label mt-1">Overview &amp; Peta</p>
          </li>
          <li>
            <router-link to="/nmcc/dashboard" @click="emit('close')" :class="navCls(route.path === '/nmcc/dashboard')" :title="collapsed ? 'Executive Dashboard' : ''" class="group">
              <LayoutDashboard :class="iconCls(route.path === '/nmcc/dashboard')" />
              <span v-if="!collapsed">Dashboard</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/mapping" @click="emit('close')" :class="navCls(route.path === '/nmcc/mapping')" :title="collapsed ? 'National Area Mapping' : ''" class="group">
              <Map :class="iconCls(route.path === '/nmcc/mapping')" />
              <span v-if="!collapsed">Peta Nasional</span>
            </router-link>
          </li>

          <!-- Group: Media Monitoring (P0) -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Media Monitoring</p>
          </li>
          <li>
            <router-link to="/nmcc/ooh" @click="emit('close')" :class="navCls(route.path.startsWith('/nmcc/ooh'))" :title="collapsed ? 'OOH & Shop Sign' : ''" class="group">
              <Layers :class="iconCls(route.path.startsWith('/nmcc/ooh'))" />
              <span v-if="!collapsed">OOH &amp; Shop Sign</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/billboard-requests" @click="emit('close')" :class="navCls(route.path.startsWith('/nmcc/billboard-requests'))" :title="collapsed ? 'Request Billboard' : ''" class="group">
              <FileCheck2 :class="iconCls(route.path.startsWith('/nmcc/billboard-requests'))" />
              <span v-if="!collapsed">Request Billboard</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/pnt" @click="emit('close')" :class="navCls(route.path.startsWith('/nmcc/pnt'))" :title="collapsed ? 'Papan Nama Toko (PNT)' : ''" class="group">
              <Store :class="iconCls(route.path.startsWith('/nmcc/pnt'))" />
              <span v-if="!collapsed">Papan Nama Toko</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/tv" @click="emit('close')" :class="navCls(route.path === '/nmcc/tv')" :title="collapsed ? 'TV Broadcast' : ''" class="group">
              <Tv :class="iconCls(route.path === '/nmcc/tv')" />
              <span v-if="!collapsed">TV</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/radio" @click="emit('close')" :class="navCls(route.path === '/nmcc/radio')" :title="collapsed ? 'Radio Broadcast' : ''" class="group">
              <Radio :class="iconCls(route.path === '/nmcc/radio')" />
              <span v-if="!collapsed">Radio</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/portal" @click="emit('close')" :class="navCls(route.path === '/nmcc/portal')" :title="collapsed ? 'Portal Online (Paid)' : ''" class="group">
              <Newspaper :class="iconCls(route.path === '/nmcc/portal')" />
              <span v-if="!collapsed">Portal Online</span>
            </router-link>
          </li>

          <!-- Group: Budget, Kontrak & Sales Result (P0) -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Budget &amp; Sales</p>
          </li>
          <li>
            <router-link to="/nmcc/budget" @click="emit('close')" :class="navCls(route.path === '/nmcc/budget')" :title="collapsed ? 'Budget Overview' : ''" class="group">
              <Wallet :class="iconCls(route.path === '/nmcc/budget')" />
              <span v-if="!collapsed">Budget</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/budget-ledger" @click="emit('close')" :class="navCls(route.path === '/nmcc/budget-ledger')" :title="collapsed ? 'Saldo Anggaran' : ''" class="group">
              <Wallet :class="iconCls(route.path === '/nmcc/budget-ledger')" />
              <span v-if="!collapsed">Saldo Anggaran</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/contracts" @click="emit('close')" :class="navCls(route.path === '/nmcc/contracts')" :title="collapsed ? 'Kontrak & PO' : ''" class="group">
              <FileCheck2 :class="iconCls(route.path === '/nmcc/contracts')" />
              <span v-if="!collapsed">Kontrak &amp; PO</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/sales-results" @click="emit('close')" :class="navCls(route.path === '/nmcc/sales-results')" :title="collapsed ? 'Sales Result (Tonase & Rp)' : ''" class="group">
              <TrendingUp :class="iconCls(route.path === '/nmcc/sales-results')" />
              <span v-if="!collapsed">Sales Result</span>
            </router-link>
          </li>

          <!-- Group: Dokumen, Laporan & Master Data (P0) -->
          <li v-if="!collapsed">
            <p class="nav-group-label">Dokumen &amp; Master</p>
          </li>
          <li>
            <router-link to="/nmcc/documents" @click="emit('close')" :class="navCls(route.path === '/nmcc/documents')" :title="collapsed ? 'Document Management' : ''" class="group">
              <ClipboardCheck :class="iconCls(route.path === '/nmcc/documents')" />
              <span v-if="!collapsed">Dokumen</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/reports" @click="emit('close')" :class="navCls(route.path === '/nmcc/reports')" :title="collapsed ? 'Laporan Eksekutif' : ''" class="group">
              <FileSpreadsheet :class="iconCls(route.path === '/nmcc/reports')" />
              <span v-if="!collapsed">Laporan</span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/master" @click="emit('close')" :class="navCls(route.path === '/nmcc/master')" :title="collapsed ? 'Master Data & Toko' : ''" class="group">
              <FolderTree :class="iconCls(route.path === '/nmcc/master')" />
              <span v-if="!collapsed">Master &amp; Toko</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('users.view') || authStore.isSuperAdmin || authStore.isNmccSuperAdmin">
            <router-link to="/users" @click="emit('close')" :class="navCls(route.path === '/users')" :title="collapsed ? 'User Management' : ''" class="group">
              <Users :class="iconCls(route.path === '/users')" />
              <span v-if="!collapsed">Pengguna</span>
            </router-link>
          </li>

          <!-- Group: Modul Lanjutan (Fase P1) -->
          <li v-if="!collapsed">
            <p class="nav-group-label mt-2">Modul Lanjutan</p>
          </li>
          <li>
            <router-link to="/nmcc/pr" @click="emit('close')" :class="navCls(route.path === '/nmcc/pr')" :title="collapsed ? 'PR Management (P1)' : ''" class="group">
              <Megaphone :class="iconCls(route.path === '/nmcc/pr')" />
              <span v-if="!collapsed" class="flex-1 flex items-center justify-between">
                <span>PR Management</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">P1</span>
              </span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/hijacking" @click="emit('close')" :class="navCls(route.path === '/nmcc/hijacking')" :title="collapsed ? 'Hijacking Program (P1)' : ''" class="group">
              <Zap :class="iconCls(route.path === '/nmcc/hijacking')" />
              <span v-if="!collapsed" class="flex-1 flex items-center justify-between">
                <span>Hijacking Program</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">P1</span>
              </span>
            </router-link>
          </li>
          <li>
            <router-link to="/nmcc/evaluation" @click="emit('close')" :class="navCls(route.path === '/nmcc/evaluation')" :title="collapsed ? 'Performance Evaluation (P1)' : ''" class="group">
              <Award :class="iconCls(route.path === '/nmcc/evaluation')" />
              <span v-if="!collapsed" class="flex-1 flex items-center justify-between">
                <span>Evaluasi</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">P1</span>
              </span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- ══ TELEMARKETING MENU ═════════════════════════════════════════════ -->
      <div v-else-if="activeModule === 'telemarketing'">
        <ul class="space-y-0.5">
          <li>
            <router-link to="/telemarketing" @click="emit('close')" :class="navCls(route.path === '/telemarketing')" :title="collapsed ? 'Dashboard Telemarketing' : ''" class="group">
              <TrendingUp :class="iconCls(route.path === '/telemarketing')" />
              <span v-if="!collapsed">Dashboard Telemarketing</span>
            </router-link>
          </li>
          <li>
            <router-link to="/telemarketing/penawaran-leads" @click="emit('close')" :class="navCls(route.path === '/telemarketing/penawaran-leads')" :title="collapsed ? 'Leads' : ''" class="group">
              <Users :class="iconCls(route.path === '/telemarketing/penawaran-leads')" />
              <span v-if="!collapsed">Leads</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('estimations.view') || authStore.hasRole(['super_admin', 'admin'])">
            <router-link to="/estimations" @click="emit('close')" :class="navCls(route.path === '/estimations')" :title="collapsed ? 'Kalkulator' : ''" class="group">
              <Calculator :class="iconCls(route.path === '/estimations')" />
              <span v-if="!collapsed">Kalkulator</span>
            </router-link>
          </li>
          <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin', 'telemarketing'])">
            <router-link to="/mican-chats" @click="emit('close')" :class="navCls(route.path.startsWith('/mican'))" :title="collapsed ? 'Percakapan MiCan AI' : ''" class="group">
              <Bot :class="iconCls(route.path.startsWith('/mican'))" />
              <span v-if="!collapsed">MiCan AI</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- ══ MAIN WEBSITE MENU ═════════════════════════════════════════════ -->
      <div v-else-if="activeModule === 'main'">
        <ul class="space-y-0.5">

          <!-- Dashboard -->
          <li v-if="authStore.hasPermission('dashboard.view') && !authStore.isEventOnlyUser && !authStore.isSocmedOnlyUser && !authStore.isBudgetOnlyUser">
            <router-link to="/dashboard" @click="emit('close')" :class="navCls(route.path === '/dashboard')" :title="collapsed ? 'Dashboard' : ''" class="group">
              <LayoutDashboard :class="iconCls(route.path === '/dashboard')" />
              <span v-if="!collapsed">Dashboard</span>
            </router-link>
          </li>

          <!-- Marketing & Analytics Hub -->
          <li v-if="(authStore.hasPermission('marketing_analytics.view') || authStore.isSuperAdmin) && !authStore.isEventOnlyUser && !authStore.isSocmedOnlyUser && !authStore.isBudgetOnlyUser">
            <router-link to="/marketing-analytics" @click="emit('close')" :class="navCls(route.path === '/marketing-analytics')" :title="collapsed ? 'Marketing & Analytics' : ''" class="group">
              <TrendingUp :class="iconCls(route.path === '/marketing-analytics')" />
              <span v-if="!collapsed">Marketing &amp; Analytics</span>
            </router-link>
          </li>

          <!-- Konten & Katalog -->
          <template v-if="!authStore.isSocmedOnlyUser && (authStore.hasPermission('articles.view') || authStore.hasPermission('products.view') || authStore.hasPermission('media.view'))">
            <li v-if="!collapsed"><p class="nav-group-label">Konten &amp; Katalog</p></li>

            <!-- Artikel (expandable) -->
            <li v-if="authStore.hasPermission('articles.view')">
              <div
                @click="postsSubmenuOpen = !postsSubmenuOpen"
                :class="[navCls(isPostsActive), 'justify-between cursor-pointer']"
                :title="collapsed ? 'Artikel Edukasi' : ''"
              >
                <div class="flex items-center gap-2.5">
                  <Pin :class="iconCls(isPostsActive)" class="rotate-45" />
                  <span v-if="!collapsed">Artikel</span>
                </div>
                <div v-if="!collapsed" class="flex items-center gap-1">
                  <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                    {{ postStore.posts.length }}
                  </span>
                  <ChevronDown v-if="postsSubmenuOpen" class="w-3 h-3 text-slate-400" />
                  <ChevronRight v-else class="w-3 h-3 text-slate-400" />
                </div>
              </div>
              <ul v-show="postsSubmenuOpen && !collapsed" class="border-l border-slate-200 dark:border-slate-700 ml-5 pl-2 space-y-0.5 mt-0.5">
                <li>
                  <router-link to="/posts" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/posts' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Semua Artikel</router-link>
                </li>
                <li v-if="authStore.hasPermission('articles.create')">
                  <router-link to="/posts/new" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/posts/new' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Tulis Artikel</router-link>
                </li>
                <li v-if="authStore.hasPermission('articles.view')">
                  <router-link to="/categories" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/categories' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Kategori</router-link>
                </li>
                <li v-if="authStore.hasPermission('articles.view')">
                  <router-link to="/tags" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/tags' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Tag</router-link>
                </li>
              </ul>
            </li>

            <!-- Produk SNI (expandable) -->
            <li v-if="authStore.hasPermission('products.view')">
              <div
                @click="productsOpen = !productsOpen"
                :class="[navCls(route.path.startsWith('/products')), 'justify-between cursor-pointer']"
                :title="collapsed ? 'Produk SNI' : ''"
              >
                <div class="flex items-center gap-2.5">
                  <Package :class="iconCls(route.path.startsWith('/products'))" />
                  <span v-if="!collapsed">Produk SNI</span>
                </div>
                <div v-if="!collapsed">
                  <ChevronDown v-if="productsOpen" class="w-3 h-3 text-slate-400" />
                  <ChevronRight v-else class="w-3 h-3 text-slate-400" />
                </div>
              </div>
              <ul v-show="productsOpen && !collapsed" class="border-l border-slate-200 dark:border-slate-700 ml-5 pl-2 space-y-0.5 mt-0.5">
                <li>
                  <router-link to="/products" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/products' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Semua Produk</router-link>
                </li>
                <li>
                  <router-link to="/products/categories" @click="emit('close')"
                    class="block px-2.5 py-1.5 rounded-md text-xs transition-colors"
                    :class="route.path === '/products/categories' ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                  >Kategori</router-link>
                </li>
              </ul>
            </li>

            <li v-if="authStore.hasPermission('media.view')">
              <router-link to="/media" @click="emit('close')" :class="navCls(route.path === '/media')" :title="collapsed ? 'Pustaka Media' : ''" class="group">
                <ImageIcon :class="iconCls(route.path === '/media')" />
                <span v-if="!collapsed">Media</span>
              </router-link>
            </li>
          </template>

          <!-- Operasional -->
          <template v-if="!authStore.isSocmedOnlyUser && (authStore.hasPermission('careers.view') || authStore.hasPermission('branches.view') || authStore.hasPermission('estimations.view') || authStore.hasPermission('subscribers.view') || authStore.hasPermission('purchase_request.view') || authStore.isPurchase || authStore.hasRole(['super_admin', 'admin']))">
            <li v-if="!collapsed"><p class="nav-group-label">Operasional</p></li>

            <li v-if="authStore.hasPermission('careers.view')">
              <router-link to="/careers" @click="emit('close')" :class="navCls(route.path === '/careers')" :title="collapsed ? 'Karir & Rekrutmen' : ''" class="group">
                <Briefcase :class="iconCls(route.path === '/careers')" />
                <span v-if="!collapsed">Karir</span>
              </router-link>
            </li>
            <li v-if="authStore.hasPermission('hr_request.view') || authStore.isHR || authStore.isSuperAdmin || authStore.isAdmin">
              <router-link to="/hr/requests" @click="emit('close')" :class="navCls(route.path === '/hr/requests')" :title="collapsed ? 'HR Request Desain' : ''" class="group">
                <FileText :class="iconCls(route.path === '/hr/requests')" />
                <span v-if="!collapsed">HR Request Desain</span>
              </router-link>
            </li>
            <li v-if="authStore.hasPermission('purchase_request.view') || authStore.isPurchase || authStore.isSuperAdmin || authStore.isAdmin">
              <router-link to="/purchase/requests" @click="emit('close')" :class="navCls(route.path === '/purchase/requests')" :title="collapsed ? 'Purchase Request Desain' : ''" class="group">
                <FileText :class="iconCls(route.path === '/purchase/requests')" />
                <span v-if="!collapsed">Purchase Request Desain</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('branches.view') || authStore.hasRole(['super_admin', 'admin'])">
              <router-link to="/branches" @click="emit('close')" :class="navCls(route.path === '/branches')" :title="collapsed ? 'Jaringan Cabang' : ''" class="group">
                <MapPin :class="iconCls(route.path === '/branches')" />
                <span v-if="!collapsed">Cabang</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('subscribers.view') || authStore.hasRole(['super_admin', 'admin'])">
              <router-link to="/subscribers" @click="emit('close')" :class="navCls(route.path === '/subscribers')" :title="collapsed ? 'Pelanggan Newsletter' : ''" class="group">
                <Mail :class="iconCls(route.path === '/subscribers')" />
                <span v-if="!collapsed">Newsletter</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin', 'telemarketing'])">
              <router-link to="/mican-chats" @click="emit('close')" :class="navCls(route.path.startsWith('/mican'))" :title="collapsed ? 'Percakapan MiCan AI' : ''" class="group">
                <Bot :class="iconCls(route.path.startsWith('/mican'))" />
                <span v-if="!collapsed">MiCan AI</span>
              </router-link>
            </li>
          </template>

          <!-- Sistem -->
          <template v-if="authStore.hasPermission('seo.analyze') || authStore.hasPermission('users.view') || authStore.hasPermission('settings.view') || authStore.hasRole(['super_admin', 'admin'])">
            <li v-if="!collapsed"><p class="nav-group-label">Sistem</p></li>

            <li v-if="authStore.hasPermission('seo.analyze')">
              <router-link to="/seo-audit" @click="emit('close')" :class="navCls(route.path === '/seo-audit')" :title="collapsed ? 'Kencana SEO' : ''" class="group">
                <BarChart2 :class="iconCls(route.path === '/seo-audit')" />
                <span v-if="!collapsed">Kencana SEO</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin'])">
              <router-link to="/users" @click="emit('close')" :class="navCls(route.path === '/users')" :title="collapsed ? 'Pengguna & Role' : ''" class="group">
                <Users :class="iconCls(route.path === '/users')" />
                <span v-if="!collapsed">Pengguna</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('users.view') || authStore.hasRole(['super_admin', 'admin'])">
              <router-link to="/users/pic" @click="emit('close')" :class="navCls(route.path === '/users/pic')" :title="collapsed ? 'PIC Cabang' : ''" class="group">
                <UserCheck :class="iconCls(route.path === '/users/pic')" />
                <span v-if="!collapsed">PIC Cabang</span>
              </router-link>
            </li>

            <li v-if="authStore.hasPermission('settings.view')">
              <router-link to="/settings" @click="emit('close')" :class="navCls(route.path === '/settings')" :title="collapsed ? 'Pengaturan' : ''" class="group">
                <SettingsIcon :class="iconCls(route.path === '/settings')" />
                <span v-if="!collapsed">Pengaturan</span>
              </router-link>
            </li>
          </template>

        </ul>
      </div>
    </nav>

    <!-- ── FOOTER: role info + collapse button ─────────────────────────── -->
    <div class="p-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
      <!-- Role info (compact 1-line) -->
      <div v-if="!collapsed" class="flex items-center gap-2 min-w-0">
        <Avatar
          :label="authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'A'"
          shape="square"
          class="!bg-slate-200 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-200 !w-7 !h-7 !text-xs !font-semibold shrink-0"
        />
        <div class="min-w-0">
          <div class="text-xs font-medium text-slate-700 dark:text-slate-200 truncate leading-tight">
            {{ authStore.user?.name || 'Admin' }}
          </div>
          <div class="text-xs text-slate-400 dark:text-slate-500 truncate leading-tight">
            {{ authStore.user?.role_label || authStore.role || 'Super Admin' }}
          </div>
        </div>
      </div>
      <div v-else class="flex justify-center w-full">
        <Avatar
          :label="authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'A'"
          shape="square"
          class="!bg-slate-200 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-200 !w-7 !h-7 !text-xs !font-semibold"
          v-tooltip.right="authStore.user?.role_label || authStore.role || 'Admin'"
        />
      </div>

      <!-- Collapse toggle -->
      <Button
        :icon="collapsed ? 'pi pi-angle-double-right' : 'pi pi-angle-double-left'"
        severity="secondary"
        text
        size="small"
        class="hidden md:inline-flex shrink-0 !w-7 !h-7"
        :aria-label="collapsed ? 'Perluas sidebar' : 'Kerucutkan sidebar'"
        v-tooltip.top="collapsed ? 'Perluas sidebar' : 'Kerucutkan sidebar'"
        @click="toggleCollapse"
      />
    </div>
  </aside>
</template>

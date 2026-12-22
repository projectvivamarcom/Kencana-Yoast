<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Menu from 'primevue/menu'
import Popover from 'primevue/popover'
import Avatar from 'primevue/avatar'
import Tag from 'primevue/tag'
import Badge from 'primevue/badge'
import OverlayBadge from 'primevue/overlaybadge'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import Divider from 'primevue/divider'
import type { MenuItem } from 'primevue/menuitem'
import { useAuthStore } from '../../stores/authStore'
import { socmedApi } from '../../services/socmedApi'
import eventService from '../../services/eventService'
import { laravelApi } from '../../services/api'
import ThemeToggle from '../common/ThemeToggle.vue'

defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'toggleSidebar'): void
}>()

const router = useRouter()
const authStore = useAuthStore()

const logoLight = '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
const logoDark = '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan-putih.webp'

function handleLogoError(e: Event, isDark: boolean) {
  const target = e.target as HTMLImageElement
  if (!target) return
  const fallback = isDark ? '/images/logo/logo-kencana-white.webp' : '/images/logo/logo-kencana.webp'
  if (target.src && !target.src.includes(fallback)) {
    target.src = fallback
  }
}

const newMenuRef = ref()
const userMenuRef = ref()
const notifPopoverRef = ref()

const socmedNotifications = ref<any[]>([])
const eventNotifications = ref<any[]>([])
const telemarketingNotifications = ref<any[]>([])
const loadingNotifications = ref(false)
const activeNotifTab = ref<'all' | 'socmed' | 'event' | 'telemarketing'>('all')

const TELEMARKETING_READ_KEY = 'telemarketing_read_lead_ids'
function getReadLeadIds(): number[] {
  try {
    const raw = localStorage.getItem(TELEMARKETING_READ_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
function saveReadLeadIds(ids: number[]) {
  try {
    localStorage.setItem(TELEMARKETING_READ_KEY, JSON.stringify(ids.slice(-100)))
  } catch {}
}

const canViewTelemarketing = computed(() => {
  return authStore.isSuperAdmin || authStore.isAdmin || authStore.hasRole(['telemarketing']) || authStore.hasPermission('telemarketing.view')
})

const canViewEvent = computed(() => {
  if (authStore.isSocmedOnlyUser) return false
  return authStore.isSuperAdmin || authStore.isAdmin || authStore.isEventPic || authStore.isEventStaff || authStore.isEventDireksi
})

const canViewSocmed = computed(() => {
  if (authStore.isEventOnlyUser) return false
  return authStore.isSuperAdmin || authStore.isAdmin || authStore.isSocialMediaAnalyst || authStore.isProductionTeam || authStore.hasAnySocmedPermission
})

const unreadSocmedCount = computed(() => socmedNotifications.value.filter(n => !n.is_read).length)
const unreadEventCount = computed(() => eventNotifications.value.filter(n => !n.is_read).length)
const unreadTelemarketingCount = computed(() => telemarketingNotifications.value.filter(n => !n.is_read).length)

const totalUnreadCount = computed(() => {
  let count = 0
  if (canViewSocmed.value) count += unreadSocmedCount.value
  if (canViewEvent.value) count += unreadEventCount.value
  if (canViewTelemarketing.value) count += unreadTelemarketingCount.value
  return count
})

const currentTabUnreadCount = computed(() => {
  if (activeNotifTab.value === 'socmed') return unreadSocmedCount.value
  if (activeNotifTab.value === 'event') return unreadEventCount.value
  if (activeNotifTab.value === 'telemarketing') return unreadTelemarketingCount.value
  return totalUnreadCount.value
})

const displayedNotifications = computed(() => {
  if (activeNotifTab.value === 'socmed') return socmedNotifications.value
  if (activeNotifTab.value === 'event') return eventNotifications.value
  if (activeNotifTab.value === 'telemarketing') return telemarketingNotifications.value
  const list = []
  if (canViewSocmed.value) list.push(...socmedNotifications.value)
  if (canViewEvent.value) list.push(...eventNotifications.value)
  if (canViewTelemarketing.value) list.push(...telemarketingNotifications.value)
  return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
})

async function fetchNotifications() {
  if (!authStore.isAuthenticated) return
  loadingNotifications.value = true

  const promises: Promise<any>[] = []
  if (canViewSocmed.value) {
    promises.push(
      socmedApi.getNotifications()
        .then(data => {
          const list = Array.isArray(data) ? data : (data?.notifications || [])
          socmedNotifications.value = list.map((item: any) => ({ ...item, module: 'socmed' }))
        })
        .catch(() => {})
    )
  }
  if (canViewEvent.value) {
    promises.push(
      eventService.getNotifications()
        .then(data => {
          const list = Array.isArray(data) ? data : (data?.notifications || [])
          eventNotifications.value = list.map((item: any) => ({ ...item, module: 'event' }))
        })
        .catch(() => {})
    )
  }
  if (canViewTelemarketing.value) {
    promises.push(
      laravelApi.get('/admin/penawaran-leads', { params: { per_page: 10 } })
        .then((res: any) => {
          const rows = res?.data?.data?.data ?? res?.data?.data ?? res?.data ?? []
          const readIds = getReadLeadIds()
          telemarketingNotifications.value = (Array.isArray(rows) ? rows : []).map((lead: any) => {
            const searchKey = lead.no_hp || lead.phone || lead.nama || lead.name || ''
            return {
              id: lead.id,
              title: `Lead Baru: ${lead.nama || lead.name || 'Customer'}`,
              message: `${lead.no_hp || lead.phone || '-'} · ${lead.sumber || lead.source || 'Website'}`,
              is_read: readIds.includes(lead.id),
              module: 'telemarketing',
              action_url: searchKey
                ? `/telemarketing/crm-leads?search=${encodeURIComponent(searchKey)}`
                : '/telemarketing/crm-leads',
              created_at: lead.created_at || new Date().toISOString(),
            }
          })
        })
        .catch(() => {})
    )
  }

  await Promise.allSettled(promises)
  loadingNotifications.value = false
}

async function markAllNotifications() {
  try {
    if (activeNotifTab.value === 'socmed') {
      await socmedApi.markAllNotificationsRead()
      socmedNotifications.value.forEach(n => n.is_read = true)
    } else if (activeNotifTab.value === 'event') {
      await eventService.markAllNotificationsRead()
      eventNotifications.value.forEach(n => n.is_read = true)
    } else if (activeNotifTab.value === 'telemarketing') {
      const ids = Array.from(new Set([...getReadLeadIds(), ...telemarketingNotifications.value.map(n => n.id)]))
      saveReadLeadIds(ids)
      telemarketingNotifications.value.forEach(n => n.is_read = true)
    } else {
      const calls: Promise<any>[] = []
      if (canViewSocmed.value) {
        calls.push(socmedApi.markAllNotificationsRead().then(() => {
          socmedNotifications.value.forEach(n => n.is_read = true)
        }))
      }
      if (canViewEvent.value) {
        calls.push(eventService.markAllNotificationsRead().then(() => {
          eventNotifications.value.forEach(n => n.is_read = true)
        }))
      }
      if (canViewTelemarketing.value) {
        const ids = Array.from(new Set([...getReadLeadIds(), ...telemarketingNotifications.value.map(n => n.id)]))
        saveReadLeadIds(ids)
        telemarketingNotifications.value.forEach(n => n.is_read = true)
      }
      await Promise.allSettled(calls)
    }
  } catch (e) {
    console.error(e)
  }
}

async function handleNotificationClick(n: any) {
  if (!n.is_read) {
    try {
      if (n.module === 'event') {
        await eventService.markNotificationRead(n.id)
      } else if (n.module === 'telemarketing') {
        const ids = Array.from(new Set([...getReadLeadIds(), n.id]))
        saveReadLeadIds(ids)
      } else {
        await socmedApi.markNotificationRead(n.id)
      }
      n.is_read = true
    } catch {}
  }
  notifPopoverRef.value?.hide()
  const targetUrl = n.action_url || n.link
  if (targetUrl) {
    router.push(targetUrl)
  }
}

const publicWebsiteUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000'
    }
    return window.location.origin
  }
  return 'https://kencanaindonesia.co.id'
})

const roleTagSeverity = computed<'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast'>(() => 'secondary')

const brandHomeLink = computed(() => {
  if (authStore.isNmccMarketing || authStore.isNmccOnlyUser) return '/nmcc/dashboard'
  if (authStore.isBudgetAdmin || authStore.isBranding || authStore.isBudgetOnlyUser) return '/budget/dashboard'
  if (authStore.isProductionTeam || authStore.isContentRequester) return '/socmed/requests'
  if (authStore.isSocialMediaAnalyst) return '/socmed/overview'
  if (authStore.isEventPic) return '/events'
  if (authStore.isEventStaff || authStore.isEventDireksi) return '/events/dashboard'
  return '/dashboard'
})

const hasQuickCreateAccess = computed(() =>
  authStore.hasPermission('articles.create') ||
  authStore.hasPermission('products.create') ||
  authStore.hasPermission('careers.create') ||
  authStore.hasPermission('branches.create') ||
  authStore.hasPermission('media.create')
)

function triggerQuickAction(action: 'article' | 'product' | 'career' | 'branch' | 'media') {
  if (action === 'article') {
    router.push('/posts/new')
  } else if (action === 'career') {
    if (router.currentRoute.value.path === '/careers') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-career'))
    } else {
      router.push({ path: '/careers', query: { action: 'new' } })
    }
  } else if (action === 'product') {
    if (router.currentRoute.value.path === '/products') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-product'))
    } else {
      router.push({ path: '/products', query: { action: 'new' } })
    }
  } else if (action === 'branch') {
    if (router.currentRoute.value.path === '/branches') {
      window.dispatchEvent(new CustomEvent('kencana:open-create-branch'))
    } else {
      router.push({ path: '/branches', query: { action: 'new' } })
    }
  } else if (action === 'media') {
    if (router.currentRoute.value.path === '/media') {
      window.dispatchEvent(new CustomEvent('kencana:open-upload-media'))
    } else {
      router.push({ path: '/media', query: { action: 'upload' } })
    }
  }
}

const newMenuItems = computed<MenuItem[]>(() => {
  const items: MenuItem[] = []
  if (authStore.hasPermission('articles.create')) {
    items.push({ label: 'Artikel', icon: 'pi pi-file-edit', command: () => triggerQuickAction('article') })
  }
  if (authStore.hasPermission('products.create')) {
    items.push({ label: 'Produk SNI', icon: 'pi pi-box', command: () => triggerQuickAction('product') })
  }
  if (authStore.hasPermission('careers.create')) {
    items.push({ label: 'Lowongan', icon: 'pi pi-briefcase', command: () => triggerQuickAction('career') })
  }
  if (authStore.hasPermission('branches.create')) {
    items.push({ label: 'Cabang', icon: 'pi pi-map-marker', command: () => triggerQuickAction('branch') })
  }
  if (authStore.hasPermission('media.create')) {
    items.push({ label: 'Media', icon: 'pi pi-image', command: () => triggerQuickAction('media') })
  }
  return items
})

async function handleLogout() {
  await authStore.logout()
}

const userMenuItems = computed<MenuItem[]>(() => {
  const navItems: MenuItem[] = []
  if (authStore.hasPermission('settings.view')) {
    navItems.push({ label: 'Pengaturan', icon: 'pi pi-cog', command: () => router.push('/settings') })
  }
  navItems.push({
    label: 'Website Publik',
    icon: 'pi pi-external-link',
    command: () => window.open(publicWebsiteUrl.value, '_blank', 'noopener')
  })
  if (authStore.hasPermission('seo.analyze')) {
    navItems.push({ label: 'Kencana SEO', icon: 'pi pi-chart-bar', command: () => router.push('/seo-audit') })
  }
  return [
    ...navItems,
    { separator: true },
    { label: 'Keluar', icon: 'pi pi-sign-out', command: handleLogout }
  ]
})

const userInitial = computed(() =>
  authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'A'
)

function notifTypeLabel(type: string) {
  switch (type) {
    case 'event_reminder_report': return { text: 'Event H+7', severity: 'warn' as const }
    case 'event_reminder_sales': return { text: 'Event H+90', severity: 'info' as const }
    case 'socmed_reminder_post': return { text: 'Posting', severity: 'info' as const }
    case 'socmed_reminder_deadline': return { text: 'Deadline', severity: 'danger' as const }
    case 'socmed_reminder_kol_meeting': return { text: 'Meeting KOL', severity: 'success' as const }
    default: return null
  }
}

onMounted(() => {
  if (authStore.isEventOnlyUser) {
    activeNotifTab.value = 'event'
  } else if (authStore.isSocmedOnlyUser) {
    activeNotifTab.value = 'socmed'
  } else if (router.currentRoute.value.path.startsWith('/events')) {
    activeNotifTab.value = 'event'
  } else if (router.currentRoute.value.path.startsWith('/socmed')) {
    activeNotifTab.value = 'socmed'
  } else {
    activeNotifTab.value = 'all'
  }
  fetchNotifications()
})
</script>

<template>
  <header
    id="top-navbar"
    class="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 fixed top-0 left-0 right-0 z-50 select-none px-3 sm:px-6 transition-colors print:hidden"
  >
    <div class="h-full flex items-center justify-between">
      <!-- Left Section -->
      <div class="flex items-center gap-3 sm:gap-4">
        <Button
          icon="pi pi-bars"
          severity="secondary"
          text
          rounded
          class="md:hidden"
          aria-label="Toggle navigation"
          @click="emit('toggleSidebar')"
        />

        <!-- Brand / Logo -->
        <router-link :to="brandHomeLink" class="flex items-center gap-3 py-1">
          <div class="h-8 sm:h-9 flex items-center">
            <img
              :src="logoLight"
              @error="(e) => handleLogoError(e, false)"
              alt="Kencana"
              class="h-7 sm:h-8 w-auto object-contain dark:hidden"
            />
            <img
              :src="logoDark"
              @error="(e) => handleLogoError(e, true)"
              alt="Kencana"
              class="h-7 sm:h-8 w-auto object-contain hidden dark:block"
            />
          </div>

          <Divider layout="vertical" class="hidden sm:flex !mx-0 !h-5" />

          <Tag value="Admin Portal" severity="secondary" class="hidden sm:inline-flex !text-xs uppercase tracking-wider" />
        </router-link>

        <template v-if="hasQuickCreateAccess">
          <Divider layout="vertical" class="hidden md:flex !mx-0 !h-5" />
          <div class="hidden md:block">
            <Button
              type="button"
              label="Buat Baru"
              icon="pi pi-plus"
              size="small"
              @click="(e) => newMenuRef?.toggle(e)"
              aria-haspopup="true"
              aria-controls="quick_create_menu"
            />
            <Menu ref="newMenuRef" id="quick_create_menu" :model="newMenuItems" :popup="true" />
          </div>
        </template>
      </div>

      <!-- Right Section -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Notifications -->
        <OverlayBadge
          v-if="totalUnreadCount > 0"
          :value="totalUnreadCount > 9 ? '9+' : String(totalUnreadCount)"
          severity="danger"
          size="small"
        >
          <Button
            type="button"
            icon="pi pi-bell"
            severity="secondary"
            text
            rounded
            aria-label="Notifikasi"
            @click="(e) => notifPopoverRef?.toggle(e)"
          />
        </OverlayBadge>
        <Button
          v-else
          type="button"
          icon="pi pi-bell"
          severity="secondary"
          text
          rounded
          aria-label="Notifikasi"
          @click="(e) => notifPopoverRef?.toggle(e)"
        />

        <Popover ref="notifPopoverRef" class="w-[calc(100vw-1.5rem)] sm:w-[400px]">
          <div class="flex flex-col">
            <div class="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-700">
              <div class="flex items-center gap-2">
                <span class="font-medium text-sm text-slate-900 dark:text-white">Notifikasi</span>
                <Badge v-if="totalUnreadCount > 0" :value="`${totalUnreadCount} baru`" severity="danger" />
              </div>
              <Button
                v-if="currentTabUnreadCount > 0"
                label="Tandai dibaca"
                icon="pi pi-check"
                size="small"
                text
                @click="markAllNotifications"
              />
            </div>

            <Tabs v-if="canViewEvent && canViewSocmed" v-model:value="activeNotifTab" class="mt-2">
              <TabList>
                <Tab value="all" class="!py-2 !text-xs">
                  <span>Semua</span>
                  <Badge v-if="totalUnreadCount > 0" :value="totalUnreadCount" severity="danger" class="ml-1.5" />
                </Tab>
                <Tab value="socmed" class="!py-2 !text-xs">
                  <span>Sosmed</span>
                  <Badge v-if="unreadSocmedCount > 0" :value="unreadSocmedCount" severity="info" class="ml-1.5" />
                </Tab>
                <Tab value="event" class="!py-2 !text-xs">
                  <span>Event</span>
                  <Badge v-if="unreadEventCount > 0" :value="unreadEventCount" severity="warn" class="ml-1.5" />
                </Tab>
              </TabList>
            </Tabs>

            <div class="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-1">
              <div v-if="displayedNotifications.length === 0" class="py-8 text-center text-slate-400 text-xs">
                Belum ada notifikasi.
              </div>
              <div
                v-for="n in displayedNotifications"
                :key="`${n.module || 'item'}_${n.id}`"
                @click="handleNotificationClick(n)"
                class="py-3 px-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer space-y-1 rounded"
                :class="{ 'bg-amber-50/40 dark:bg-amber-950/20': !n.is_read }"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <Tag
                      v-if="notifTypeLabel(n.type)"
                      :value="notifTypeLabel(n.type)!.text"
                      :severity="notifTypeLabel(n.type)!.severity"
                      class="!text-xs !py-0.5 !px-1.5 shrink-0"
                    />
                    <span class="font-medium text-slate-800 dark:text-slate-200 text-xs truncate">{{ n.title }}</span>
                  </div>
                  <span class="text-xs text-slate-400 shrink-0">
                    {{ new Date(n.created_at).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' }) }}
                  </span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400 leading-snug">{{ n.message }}</p>
              </div>
            </div>
          </div>
        </Popover>

        <!-- Theme Toggle -->
        <ThemeToggle />

        <!-- User Profile Menu -->
        <Button
          type="button"
          text
          severity="secondary"
          class="!px-2 !py-1"
          @click="(e) => userMenuRef?.toggle(e)"
          aria-haspopup="true"
          aria-controls="user_profile_menu"
        >
          <div class="flex items-center gap-2.5">
            <Avatar
              :label="userInitial"
              shape="square"
              class="!bg-slate-800 dark:!bg-slate-700 !text-white !w-8 !h-8 !text-xs !font-semibold !rounded-md"
            />
            <div class="hidden sm:flex flex-col text-left">
              <span class="text-xs font-medium text-slate-800 dark:text-slate-200 leading-tight truncate max-w-[130px]">
                {{ authStore.user?.name || 'Admin Kencana' }}
              </span>
              <span class="text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
                {{ authStore.user?.role_label || 'User' }}
              </span>
            </div>
            <i class="pi pi-chevron-down text-xs text-slate-400" />
          </div>
        </Button>

        <Menu ref="userMenuRef" id="user_profile_menu" :model="userMenuItems" :popup="true" class="w-60">
          <template #start>
            <div class="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800">
              <div class="font-semibold text-slate-900 dark:text-white truncate text-sm">
                {{ authStore.user?.name || 'Admin Kencana' }}
              </div>
              <div class="text-slate-500 dark:text-slate-400 text-xs truncate mt-0.5">
                {{ authStore.user?.email || 'admin@kencanaindonesia.co.id' }}
              </div>
              <div class="mt-2">
                <Tag
                  :value="authStore.user?.role_label || authStore.role"
                  :severity="roleTagSeverity"
                  icon="pi pi-shield"
                  class="!text-xs"
                />
              </div>
            </div>
          </template>
        </Menu>
      </div>
    </div>
  </header>
</template>

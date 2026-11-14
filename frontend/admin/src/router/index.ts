import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

import Login from '../pages/Auth/Login.vue'
import Unauthorized from '../pages/Auth/Unauthorized.vue'
import Dashboard from '../pages/Dashboard/Dashboard.vue'
import Posts from '../pages/Posts/Posts.vue'
import AddPost from '../pages/Posts/AddPost.vue'
import EditPost from '../pages/Posts/EditPost.vue'
import Products from '../pages/Products/Products.vue'
import ProductCategories from '../pages/Products/ProductCategories.vue'
import Articles from '../pages/Articles/Articles.vue'
import Careers from '../pages/Careers/Careers.vue'
import Categories from '../pages/Categories/Categories.vue'
import Tags from '../pages/Tags/Tags.vue'
import Media from '../pages/Media/Media.vue'
import SeoAudit from '../pages/SEO/SeoAudit.vue'
import Settings from '../pages/Settings/Settings.vue'
import Estimations from '../pages/Estimations/Index.vue'
import Branches from '../pages/Branches/Branches.vue'
import ResetPassword from '../pages/Auth/ResetPassword.vue'
import Users from '../pages/Users/Users.vue'
import Subscribers from '../pages/Subscribers/Subscribers.vue'
import MicanChats from '../pages/MicanChats/MicanChats.vue'
import EventsDashboard from '../pages/Events/EventsDashboard.vue'
import EventsList from '../pages/Events/EventsList.vue'
import EventMarketingLinks from '../pages/Events/EventMarketingLinks.vue'
import EventPrint from '../pages/Events/EventPrint.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { guestOnly: true, title: 'Masuk ‹ Kencana Admin' }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPassword,
    meta: { guestOnly: true, title: 'Atur Ulang Kata Sandi ‹ Kencana Admin' }
  },
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: Unauthorized,
    meta: { title: '403 Forbidden ‹ Kencana Admin' }
  },
  {
    path: '/',
    redirect: () => {
      const authStore = useAuthStore()
      if (authStore.isEventPic) return '/events'
      if (authStore.isEventStaff || authStore.isEventDireksi || authStore.isEventOnlyUser) return '/events/dashboard'
      return '/dashboard'
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true, permission: 'dashboard.view', title: 'Dashboard ‹ Kencana Admin' }
  },
  {
    path: '/posts',
    name: 'Posts',
    component: Posts,
    meta: { requiresAuth: true, permission: 'articles.view', title: 'Semua Artikel ‹ Kencana Admin' }
  },
  {
    path: '/posts/new',
    name: 'AddPost',
    component: AddPost,
    meta: { requiresAuth: true, permission: 'articles.create', title: 'Tambah Artikel Baru ‹ Kencana Admin' }
  },
  {
    path: '/posts/edit/:id',
    name: 'EditPost',
    component: EditPost,
    meta: { requiresAuth: true, permission: 'articles.update', title: 'Edit Artikel ‹ Kencana Admin' }
  },
  {
    path: '/products',
    name: 'Products',
    component: Products,
    meta: { requiresAuth: true, permission: 'products.view', title: 'Halaman Produk ‹ Kencana Admin' }
  },
  {
    path: '/products/categories',
    name: 'ProductCategories',
    component: ProductCategories,
    meta: { requiresAuth: true, permission: 'products.view', title: 'Kategori Produk ‹ Kencana Admin' }
  },
  {
    path: '/articles',
    name: 'Articles',
    component: Articles,
    meta: { requiresAuth: true, permission: 'articles.view', title: 'Artikel Edukasi ‹ Kencana Admin' }
  },
  {
    path: '/careers',
    name: 'Careers',
    component: Careers,
    meta: { requiresAuth: true, permission: 'careers.view', title: 'Lowongan Karir ‹ Kencana Admin' }
  },
  {
    path: '/branches',
    name: 'Branches',
    component: Branches,
    meta: { requiresAuth: true, permission: 'branches.view', title: 'Jaringan Cabang ‹ Kencana Admin' }
  },
  {
    path: '/estimations',
    name: 'Estimations',
    component: Estimations,
    meta: { requiresAuth: true, permission: 'estimations.view', title: 'Estimasi & Penawaran ‹ Kencana Admin' }
  },
  {
    path: '/subscribers',
    name: 'Subscribers',
    component: Subscribers,
    meta: { requiresAuth: true, permission: 'subscribers.view', title: 'Pelanggan Newsletter - Kencana Admin' }
  },
  {
    path: '/mican-chats',
    alias: ['/mican', '/percakapan-mican'],
    name: 'MicanChats',
    component: MicanChats,
    meta: { requiresAuth: true, title: 'Percakapan MiCan AI ‹ Kencana Admin' }
  },
  {
    path: '/events/dashboard',
    name: 'EventsDashboard',
    component: EventsDashboard,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Dashboard Evaluasi Event ‹ Kencana Admin' }
  },
  {
    path: '/events',
    name: 'EventsList',
    component: EventsList,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Master Event Kencana ‹ Kencana Admin' }
  },
  {
    path: '/events/links',
    name: 'EventMarketingLinks',
    component: EventMarketingLinks,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Tautan & QR Survei Event ‹ Kencana Admin' }
  },
  {
    path: '/events/print/:id',
    name: 'EventPrint',
    component: EventPrint,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Cetak Lembar Evaluasi Event ‹ Kencana Admin' }
  },
  {
    path: '/categories',
    alias: '/posts/categories',
    name: 'Categories',
    component: Categories,
    meta: { requiresAuth: true, permission: 'articles.view', title: 'Kategori ‹ Kencana Admin' }
  },
  {
    path: '/tags',
    alias: '/posts/tags',
    name: 'Tags',
    component: Tags,
    meta: { requiresAuth: true, permission: 'articles.view', title: 'Tags ‹ Kencana Admin' }
  },
  {
    path: '/media',
    name: 'Media',
    component: Media,
    meta: { requiresAuth: true, permission: 'media.view', title: 'Media Library ‹ Kencana Admin' }
  },
  {
    path: '/seo-audit',
    name: 'SeoAudit',
    component: SeoAudit,
    meta: { requiresAuth: true, permission: 'seo.analyze', title: 'Kencana SEO Analyzer ‹ Kencana Admin' }
  },
  {
    path: '/users',
    name: 'Users',
    component: Users,
    meta: { requiresAuth: true, permission: 'users.view', title: 'Manajemen Pengguna & Role ‹ Kencana Admin' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: { requiresAuth: true, permission: 'settings.view', title: 'Pengaturan Sistem ‹ Kencana Admin' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    // If staying on the same path (e.g. query updates, filters, tabs, or refresh)
    if (from && to.path === from.path) {
      return false
    }
    // Check if we have a saved scroll position in sessionStorage (e.g. browser reload / auto-refresh)
    try {
      const savedY = sessionStorage.getItem('kencana_admin_scroll_' + to.path)
      if (savedY && Number(savedY) > 0) {
        return { top: Number(savedY), behavior: 'instant' }
      }
    } catch {}
    return { top: 0 }
  }
})

// RBAC Navigation Guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Helper for role-aware home path
  const getHomePath = () => {
    if (authStore.isEventPic) return '/events'
    if (authStore.isEventStaff || authStore.isEventDireksi || authStore.isEventOnlyUser) return '/events/dashboard'
    return '/dashboard'
  }

  // 1. Guest-only routes (e.g. /login) -> redirect to home if already logged in
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return next(getHomePath())
  }

  // 2. Protected routes -> redirect to /login if not authenticated
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 3. Intercept general /dashboard for Event-only roles (Direksi, Marketing, PIC Cabang)
  if (to.path === '/dashboard' || to.path === '/') {
    if (authStore.isEventOnlyUser || (!authStore.hasPermission('dashboard.view') && authStore.hasPermission('events.view'))) {
      return next(getHomePath())
    }
  }

  // 4. Permission checks -> redirect to /unauthorized (403 Forbidden page) if unauthorized
  if (to.meta.permission && typeof to.meta.permission === 'string') {
    if (!authStore.hasPermission(to.meta.permission)) {
      if (to.meta.permission === 'dashboard.view' && authStore.hasPermission('events.view')) {
        return next(getHomePath())
      }
      return next({
        path: '/unauthorized',
        query: {
          required: to.meta.permission,
          path: to.fullPath
        }
      })
    }
  }

  next()
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = to.meta.title as string
  }
})

export default router

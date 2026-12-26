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
import NewsletterCompose from '../pages/Subscribers/NewsletterCompose.vue'
import MicanChats from '../pages/MicanChats/MicanChats.vue'
import EventsDashboard from '../pages/Events/EventsDashboard.vue'
import EventsList from '../pages/Events/EventsList.vue'
import EventsCalendar from '../pages/Events/EventsCalendar.vue'
import EventMarketingLinks from '../pages/Events/EventMarketingLinks.vue'
import EventPrint from '../pages/Events/EventPrint.vue'
import EventsV2Dashboard from '../pages/EventsV2/EventsV2Dashboard.vue'
import EventsV2List from '../pages/EventsV2/EventsV2List.vue'
import EventsV2Calendar from '../pages/EventsV2/EventsV2Calendar.vue'
import EventsV2Branches from '../pages/EventsV2/EventsV2Branches.vue'
import EventsV2SurveyQr from '../pages/EventsV2/EventsV2SurveyQr.vue'
import EventsV2Budget from '../pages/EventsV2/EventsV2Budget.vue'
import DigitalMarketingBudget from '../pages/Socmed/DigitalMarketingBudget.vue'
import NmccBudgetLedger from '../pages/NMCC/Budget/NmccBudgetLedger.vue'
import EventsV2Tracker from '../pages/EventsV2/EventsV2Tracker.vue'
import EventsV2Execution from '../pages/EventsV2/EventsV2Execution.vue'
import EventsV2Attendance from '../pages/EventsV2/EventsV2Attendance.vue'
import EventsV2Leads from '../pages/EventsV2/EventsV2Leads.vue'
import EventsV2Evaluation from '../pages/EventsV2/EventsV2Evaluation.vue'
import EventsV2Reports from '../pages/EventsV2/EventsV2Reports.vue'
import EventsV2ContentRequests from '../pages/EventsV2/EventsV2ContentRequests.vue'
import SocmedOverview from '../pages/Socmed/SocmedOverview.vue'
import SocmedPlanning from '../pages/Socmed/SocmedPlanning.vue'
import SocmedRequests from '../pages/Socmed/SocmedRequests.vue'
import SocmedCalendar from '../pages/Socmed/SocmedCalendar.vue'
import SocmedInsights from '../pages/Socmed/SocmedInsights.vue'
import SocmedAccountAnalytics from '../pages/Socmed/SocmedAccountAnalytics.vue'
import SocmedIdeas from '../pages/Socmed/SocmedIdeas.vue'
import SocmedEndorsements from '../pages/Socmed/SocmedEndorsements.vue'
import SocmedKols from '../pages/Socmed/SocmedKols.vue'
import SocmedReports from '../pages/Socmed/SocmedReports.vue'
import SocmedMaster from '../pages/Socmed/SocmedMaster.vue'
import HrRequests from '../pages/HR/HrRequests.vue'
import PurchaseRequests from '../pages/Purchase/PurchaseRequests.vue'
import ProductionQueue from '../pages/Production/ProductionQueue.vue'
import BudgetDashboard from '../pages/Budget/BudgetDashboard.vue'
import BudgetMaster from '../pages/Budget/BudgetMaster.vue'
import BudgetTaxRules from '../pages/Budget/BudgetTaxRules.vue'
import BudgetAnnual from '../pages/Budget/BudgetAnnual.vue'
import BudgetRequests from '../pages/Budget/BudgetRequests.vue'
import BudgetInvoices from '../pages/Budget/BudgetInvoices.vue'
import BudgetPayments from '../pages/Budget/BudgetPayments.vue'
import BudgetOutstanding from '../pages/Budget/BudgetOutstanding.vue'
import BudgetBillboards from '../pages/Budget/BudgetBillboards.vue'
import BudgetReports from '../pages/Budget/BudgetReports.vue'
import NmccDashboard from '../pages/NMCC/NmccDashboard.vue'
import NmccAreaMapping from '../pages/NMCC/NmccAreaMapping.vue'
import OohList from '../pages/NMCC/OOH/OohList.vue'
import NmccBillboardRequests from '../pages/NMCC/NmccBillboardRequests.vue'
import TvList from '../pages/NMCC/TV/TvList.vue'
import RadioList from '../pages/NMCC/Radio/RadioList.vue'
import PortalList from '../pages/NMCC/Portal/PortalList.vue'
import PntList from '../pages/NMCC/PNT/PntList.vue'
import NmccBudgetOverview from '../pages/NMCC/Budget/NmccBudgetOverview.vue'
import NmccContracts from '../pages/NMCC/Budget/NmccContracts.vue'
import NmccPrManagement from '../pages/NMCC/PR/NmccPrManagement.vue'
import NmccHijacking from '../pages/NMCC/Hijacking/NmccHijacking.vue'
import NmccEvaluation from '../pages/NMCC/Evaluation/NmccEvaluation.vue'
import NmccReports from '../pages/NMCC/Reports/NmccReports.vue'
import NmccMaster from '../pages/NMCC/Master/NmccMaster.vue'
import NmccSalesResult from '../pages/NMCC/Budget/NmccSalesResult.vue'
import NmccDocuments from '../pages/NMCC/Documents/NmccDocuments.vue'
import BranchPntSubmission from '../pages/NMCC/Branch/BranchPntSubmission.vue'
import BranchEventSubmission from '../pages/NMCC/Branch/BranchEventSubmission.vue'
import MarketingAnalytics from '../pages/MarketingAnalytics/MarketingAnalytics.vue'
import TelemarketingDashboard from '../pages/Telemarketing/TelemarketingDashboard.vue'
import PenawaranLeads from '../pages/Telemarketing/PenawaranLeads.vue'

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
      if (authStore.isNmccMarketing || authStore.isNmccOnlyUser) return '/nmcc/dashboard'
      if (authStore.isBudgetAdmin || authStore.isBranding || authStore.isBudgetOnlyUser || (!authStore.hasPermission('dashboard.view') && authStore.hasAnyBudgetPermission)) return '/budget/dashboard'
      if (authStore.isProductionTeam || authStore.isContentRequester) return '/socmed/requests'
      if (authStore.isPurchase) return '/purchase/requests'
      if (authStore.isSocialMediaAnalyst) return '/socmed/overview'
      if (authStore.isEventPic) return '/events'
      if (authStore.isEventStaff || authStore.isEventDireksi || authStore.isEventOnlyUser) return '/events-v2/dashboard'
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
    path: '/marketing-analytics',
    name: 'MarketingAnalytics',
    component: MarketingAnalytics,
    meta: { requiresAuth: true, permission: 'dashboard.view', title: 'Marketing & Analytics Hub ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing',
    name: 'TelemarketingDashboard',
    component: TelemarketingDashboard,
    meta: { requiresAuth: true, permission: 'estimations.view', title: 'CRM & Sales Performance Telemarketing ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/penawaran-leads',
    name: 'TelemarketingPenawaranLeads',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', title: 'Leads Telemarketing ‹ Kencana Admin', crmPath: '/leads' }
  },
  {
    path: '/telemarketing/crm-antrean',
    name: 'CrmAntrean',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/', title: 'Antrean CRM Telemarketing ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/crm-leads',
    name: 'CrmLeads',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/leads', title: 'Daftar Lead CRM ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/crm-dm',
    name: 'CrmDigitalMarketing',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/dashboards/digital', title: 'Dashboard Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/crm-event',
    name: 'CrmEvent',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/dashboards/event', title: 'Dashboard Event ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/crm-kpi',
    name: 'CrmKpi',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/kpi', title: 'KPI & Insentif Telemarketing ‹ Kencana Admin' }
  },
  {
    path: '/telemarketing/crm-import',
    name: 'CrmImport',
    component: () => import('@/pages/Telemarketing/CrmPortal.vue'),
    meta: { requiresAuth: true, permission: 'estimations.view', crmPath: '/import', title: 'Import Excel CRM ‹ Kencana Admin' }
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
    meta: { requiresAuth: true, permission: 'estimations.view', title: 'Kalkulator ‹ Kencana Admin' }
  },
  {
    path: '/subscribers',
    name: 'Subscribers',
    component: Subscribers,
    meta: { requiresAuth: true, permission: 'subscribers.view', title: 'Pelanggan Newsletter - Kencana Admin' }
  },
  {
    path: '/subscribers/compose',
    name: 'NewsletterCompose',
    component: NewsletterCompose,
    meta: { requiresAuth: true, permission: 'subscribers.view', title: 'Buat Broadcast Newsletter - Kencana Admin' }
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
    redirect: '/events-v2/dashboard',
  },
  {
    path: '/events',
    name: 'EventsList',
    component: EventsList,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Master Event Kencana ‹ Kencana Admin' }
  },
  {
    path: '/events/calendar',
    name: 'EventsCalendar',
    component: EventsCalendar,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Kalender Event Kencana ‹ Kencana Admin' }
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
    path: '/events-v2/dashboard',
    name: 'EventsV2Dashboard',
    component: EventsV2Dashboard,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Event Marketing v2 (BRD v1.3) ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/events',
    name: 'EventsV2List',
    component: EventsV2List,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Pengajuan & Status Event v2 ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/calendar',
    name: 'EventsV2Calendar',
    component: EventsV2Calendar,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Kalender Area Event v2 ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/branches',
    name: 'EventsV2Branches',
    component: EventsV2Branches,
    meta: { requiresAuth: true, permission: 'events.view', title: '59 Cabang & KPI Tier (v2) ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/survey-qr',
    name: 'EventsV2SurveyQr',
    component: EventsV2SurveyQr,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Tautan & QR Survei Event v2 ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/budget',
    name: 'EventsV2Budget',
    component: EventsV2Budget,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Budget Control Event ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/tracker',
    name: 'EventsV2Tracker',
    component: EventsV2Tracker,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Operational Tracker Event ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/execution',
    name: 'EventsV2Execution',
    component: EventsV2Execution,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Event Execution & QR ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/attendance',
    name: 'EventsV2Attendance',
    component: EventsV2Attendance,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Absensi & Check-in Event ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/leads',
    name: 'EventsV2Leads',
    component: EventsV2Leads,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Lead & Sales Follow-up ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/evaluation',
    name: 'EventsV2Evaluation',
    component: EventsV2Evaluation,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Post-Event Evaluation ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/reports',
    name: 'EventsV2Reports',
    component: EventsV2Reports,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Reports & Export Event ‹ Kencana Admin' }
  },
  {
    path: '/events-v2/content-requests',
    name: 'EventsV2ContentRequests',
    component: EventsV2ContentRequests,
    meta: { requiresAuth: true, permission: 'events.view', title: 'Request Konten Event ‹ Kencana Admin' }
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
    path: '/users/pic',
    name: 'PicManagement',
    component: () => import('../pages/Users/PicManagement.vue'),
    meta: { requiresAuth: true, permission: 'users.view', title: 'Kelola PIC Cabang ‹ Kencana Admin' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: { requiresAuth: true, permission: 'settings.view', title: 'Pengaturan Sistem ‹ Kencana Admin' }
  },
  // Social Media Marketing & Analytics Routes
  {
    path: '/socmed/overview',
    name: 'SocmedOverview',
    component: SocmedOverview,
    meta: { requiresAuth: true, title: 'Overview Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/socmed/budget',
    name: 'DigitalMarketingBudget',
    component: DigitalMarketingBudget,
    meta: { requiresAuth: true, title: 'Saldo Anggaran Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/socmed/planning',
    name: 'SocmedPlanning',
    component: SocmedPlanning,
    meta: { requiresAuth: true, title: 'Content Planning ‹ Kencana Admin' }
  },
  {
    path: '/socmed/requests',
    name: 'SocmedRequests',
    component: SocmedRequests,
    meta: { requiresAuth: true, title: 'Request Produksi Konten ‹ Kencana Admin' }
  },
  {
    path: '/socmed/calendar',
    name: 'SocmedCalendar',
    component: SocmedCalendar,
    meta: { requiresAuth: true, title: 'Kalender Konten ‹ Kencana Admin' }
  },
  {
    path: '/socmed/insights',
    name: 'SocmedInsights',
    component: SocmedInsights,
    meta: { requiresAuth: true, title: 'Insight Konten 7 Hari ‹ Kencana Admin' }
  },
  {
    path: '/socmed/analytics',
    name: 'SocmedAccountAnalytics',
    component: SocmedAccountAnalytics,
    meta: { requiresAuth: true, title: 'Analytics Akun Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/socmed/team',
    name: 'SocmedTeam',
    component: () => import('../pages/Socmed/SocmedTeam.vue'),
    meta: { requiresAuth: true, title: 'Kelola Tim ‹ Kencana Admin' }
  },
  {
    path: '/socmed/ideas',
    redirect: '/socmed/team'
  },
  {
    path: '/socmed/endorsements',
    name: 'SocmedEndorsements',
    component: SocmedEndorsements,
    meta: { requiresAuth: true, title: 'Modul Endorsement KOL ‹ Kencana Admin' }
  },
  {
    path: '/socmed/kols',
    name: 'SocmedKols',
    component: SocmedKols,
    meta: { requiresAuth: true, title: 'Database KOL ‹ Kencana Admin' }
  },
  {
    path: '/socmed/reports',
    name: 'SocmedReports',
    component: SocmedReports,
    meta: { requiresAuth: true, title: 'Laporan Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/socmed/master',
    name: 'SocmedMaster',
    component: SocmedMaster,
    meta: { requiresAuth: true, title: 'Master Data Digital Marketing ‹ Kencana Admin' }
  },
  {
    path: '/hr/requests',
    name: 'HrRequests',
    component: HrRequests,
    meta: { requiresAuth: true, permission: 'hr_request.view', title: 'HR Request Desain ‹ Kencana Admin' }
  },
  {
    path: '/purchase/requests',
    name: 'PurchaseRequests',
    component: PurchaseRequests,
    meta: { requiresAuth: true, permission: 'purchase_request.view', title: 'Purchase Request Desain ‹ Kencana Admin' }
  },
  {
    path: '/production/queue',
    name: 'ProductionQueue',
    component: ProductionQueue,
    meta: { requiresAuth: true, permissions: ['production.manage', 'hr_request.view'], title: 'Antrean Tim Produksi ‹ Kencana Admin' }
  },
  {
    path: '/budget',
    redirect: '/budget/dashboard'
  },
  {
    path: '/budget/dashboard',
    name: 'BudgetDashboard',
    component: BudgetDashboard,
    meta: { requiresAuth: false, title: 'Dashboard Budget Marketing ‹ Kencana Admin' }
  },
  {
    path: '/budget/master',
    name: 'BudgetMaster',
    component: BudgetMaster,
    meta: { requiresAuth: true, title: 'Master Data Budget ‹ Kencana Admin' }
  },
  {
    path: '/budget/tax-rules',
    name: 'BudgetTaxRules',
    component: BudgetTaxRules,
    meta: { requiresAuth: true, title: 'Rumus Pajak Budget ‹ Kencana Admin' }
  },
  {
    path: '/budget/annual',
    name: 'BudgetAnnual',
    component: BudgetAnnual,
    meta: { requiresAuth: true, title: 'Budget Tahunan Marketing ‹ Kencana Admin' }
  },
  {
    path: '/budget/requests',
    redirect: '/budget/invoices'
  },
  {
    path: '/budget/invoices',
    name: 'BudgetInvoices',
    component: BudgetInvoices,
    meta: { requiresAuth: true, title: 'Invoice Vendor Marketing ‹ Kencana Admin' }
  },
  {
    path: '/budget/payments',
    name: 'BudgetPayments',
    component: BudgetPayments,
    meta: { requiresAuth: true, title: 'Pembayaran Vendor Marketing ‹ Kencana Admin' }
  },
  {
    path: '/budget/outstanding',
    name: 'BudgetOutstanding',
    component: BudgetOutstanding,
    meta: { requiresAuth: true, title: 'Outstanding Invoice Marketing ‹ Kencana Admin' }
  },
  {
    path: '/budget/billboards',
    name: 'BudgetBillboards',
    component: BudgetBillboards,
    meta: { requiresAuth: true, title: 'Billboard & Perpanjangan Kontrak ‹ Kencana Admin' }
  },
  {
    path: '/budget/reports',
    name: 'BudgetReports',
    component: BudgetReports,
    meta: { requiresAuth: true, title: 'Laporan & Rekapitulasi Budget ‹ Kencana Admin' }
  },
  // NMCC (National Media Control Center)
  {
    path: '/nmcc/branch/pnt',
    name: 'BranchPntSubmission',
    component: BranchPntSubmission,
    meta: { requiresAuth: true, permission: 'nmcc.branch.pnt.submit', title: 'Pengajuan PNT Cabang ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/branch/events',
    name: 'BranchEventSubmission',
    component: BranchEventSubmission,
    meta: { requiresAuth: true, permission: 'nmcc.branch.event.view', title: 'Pengajuan Event Cabang ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/dashboard',
    name: 'NmccDashboard',
    component: NmccDashboard,
    meta: { requiresAuth: true, permission: 'nmcc.dashboard.view', title: 'Executive Media Dashboard ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/mapping',
    name: 'NmccAreaMapping',
    component: NmccAreaMapping,
    meta: { requiresAuth: true, permission: 'nmcc.mapping.view', title: 'National Area Mapping (60 Cabang) ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/ooh',
    name: 'NmccOoh',
    component: OohList,
    meta: { requiresAuth: true, permission: 'nmcc.ooh.view', title: 'OOH & Billboard Monitoring ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/billboard-requests',
    name: 'NmccBillboardRequests',
    component: NmccBillboardRequests,
    meta: { requiresAuth: true, permission: 'nmcc.ooh.view', title: 'Request Desain Billboard ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/tv',
    name: 'NmccTv',
    component: TvList,
    meta: { requiresAuth: true, permission: 'nmcc.tv.view', title: 'TV Broadcast Monitoring ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/radio',
    name: 'NmccRadio',
    component: RadioList,
    meta: { requiresAuth: true, permission: 'nmcc.radio.view', title: 'Radio Broadcast Monitoring ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/portal',
    name: 'NmccPortal',
    component: PortalList,
    meta: { requiresAuth: true, permission: 'nmcc.portal.view', title: 'Portal Online & PR Media ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/pnt',
    name: 'NmccPnt',
    component: PntList,
    meta: { requiresAuth: true, permission: 'nmcc.pnt.view', title: 'Papan Nama Toko (PNT) ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/budget',
    name: 'NmccBudget',
    component: NmccBudgetOverview,
    meta: { requiresAuth: true, permission: 'nmcc.budget.view', title: 'Alokasi & Realisasi Anggaran Media ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/budget-ledger',
    name: 'NmccBudgetLedger',
    component: NmccBudgetLedger,
    meta: { requiresAuth: true, permission: 'nmcc.budget.view', title: 'Saldo Anggaran Media NMCC ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/contracts',
    name: 'NmccContracts',
    component: NmccContracts,
    meta: { requiresAuth: true, permission: 'nmcc.contract.view', title: 'Kontrak Media & Expiry Reminder ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/sales-results',
    name: 'NmccSalesResult',
    component: NmccSalesResult,
    meta: { requiresAuth: true, permission: 'nmcc.sales_result.view', title: 'Sales Result & Spend vs Sales ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/documents',
    name: 'NmccDocuments',
    component: NmccDocuments,
    meta: { requiresAuth: true, permission: 'nmcc.documents.view', title: 'Document Management & Matriks Bukti ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/pr',
    name: 'NmccPr',
    component: NmccPrManagement,
    meta: { requiresAuth: true, permission: 'nmcc.pr.view', title: 'PR & Media Relations ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/hijacking',
    name: 'NmccHijacking',
    component: NmccHijacking,
    meta: { requiresAuth: true, permission: 'nmcc.hijacking.view', title: 'Hijacking & Tactical Activation ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/evaluation',
    name: 'NmccEvaluation',
    component: NmccEvaluation,
    meta: { requiresAuth: true, permission: 'nmcc.evaluation.view', title: 'Evaluasi KPI & Rekomendasi ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/reports',
    name: 'NmccReports',
    component: NmccReports,
    meta: { requiresAuth: true, permission: 'nmcc.reports.view', title: 'Laporan Konsolidasi Media (12 Laporan) ‹ Kencana Admin' }
  },
  {
    path: '/nmcc/master',
    name: 'NmccMaster',
    component: NmccMaster,
    meta: { requiresAuth: true, permission: 'nmcc.master.view', title: 'Master Vendor & Campaign Media ‹ Kencana Admin' }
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

  // Sinkronkan role & permission terbaru dari server agar perubahan akses langsung aktif tanpa logout-login ulang
  if (authStore.token && !to.meta.guestOnly) {
    if (!authStore.hasSyncedSession || !authStore.user) {
      await authStore.fetchCurrentUser({ force: true })
    } else {
      void authStore.fetchCurrentUser()
    }
  }

  // Helper for role-aware home path
  const hasAnyEventModulePerm = () =>
    authStore.hasPermission('events.view') ||
    authStore.hasPermission('events.create') ||
    authStore.hasPermission('events.report') ||
    authStore.hasPermission('events.sales_update') ||
    authStore.hasPermission('events.manage')
  const hasAnyNmccModulePerm = () =>
    authStore.hasPermission('nmcc.dashboard.view') ||
    authStore.hasPermission('nmcc.branch.dashboard.view') ||
    authStore.hasPermission('nmcc.branch.pnt.submit') ||
    authStore.hasPermission('nmcc.branch.event.view')

  const getHomePath = () => {
    if (authStore.isNmccMarketing || authStore.isNmccOnlyUser) return '/nmcc/dashboard'
    if (authStore.isBudgetAdmin || authStore.isBranding || authStore.isBudgetOnlyUser) return '/budget/dashboard'
    if (authStore.isProductionTeam || authStore.isContentRequester) return '/socmed/requests'
    if (authStore.isSocialMediaAnalyst) return '/socmed/overview'
    if (authStore.isEventPic) return '/events'
    if (authStore.isEventStaff || authStore.isEventDireksi || authStore.isEventOnlyUser) return '/events-v2/dashboard'
    if (!authStore.hasPermission('dashboard.view')) {
      if (authStore.hasPermission('nmcc.dashboard.view')) return '/nmcc/dashboard'
      if (authStore.hasPermission('nmcc.branch.dashboard.view') || authStore.hasPermission('nmcc.branch.pnt.submit')) return '/nmcc/branch/pnt'
      if (authStore.hasPermission('nmcc.branch.event.view')) return '/nmcc/branch/events'
      if (hasAnyEventModulePerm()) return '/events-v2/dashboard'
      if (authStore.hasPermission('budget.view') || authStore.hasAnyBudgetPermission) return '/budget/dashboard'
      if (authStore.hasPermission('socmed.view')) return '/socmed/overview'
    }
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

  // Khusus Role HR: jika membuka /production/queue, kunci ke source=hr_request
  if (authStore.isAuthenticated && authStore.isHR && !authStore.isProductionTeam && !authStore.isSuperAdmin && !authStore.isAdmin) {
    if (to.path === '/production/queue' && to.query.source !== 'hr_request') {
      return next({ path: '/production/queue', query: { source: 'hr_request' } })
    }
  }

  // Khusus Role Purchase: hanya diperbolehkan mengakses /purchase/requests dan antrean khusus purchase
  const isPurchaseOnly = authStore.isPurchase || (authStore.hasPermission('purchase_request.view') && !authStore.hasPermission('dashboard.view') && !authStore.isProductionTeam && !authStore.isSuperAdmin && !authStore.isAdmin)
  if (authStore.isAuthenticated && isPurchaseOnly && !to.meta.guestOnly) {
    if (to.path === '/production/queue') {
      if (to.query.source !== 'purchase_request') {
        return next({ path: '/production/queue', query: { source: 'purchase_request' } })
      }
    } else if (to.path !== '/purchase/requests') {
      return next('/purchase/requests')
    }
  }

  // Khusus Tim Produksi & Pemohon Divisi: Hanya diperbolehkan mengakses konten request (/socmed/requests),
  // serta kalender (/socmed/calendar) dan bank ide (/socmed/ideas) jika memiliki izin socmed.calendar / socmed.manage
  if (authStore.isAuthenticated && (authStore.isProductionTeam || authStore.isContentRequester) && !to.meta.guestOnly) {
    const canAccessCalendar = to.path === '/socmed/calendar' && authStore.hasPermission('socmed.calendar')
    const canAccessIdeas = (to.path === '/socmed/ideas' || to.path === '/socmed/team') && (authStore.hasPermission('socmed.calendar') || authStore.hasPermission('socmed.manage'))
    const canAccessProdQueue = to.path === '/production/queue' && authStore.isProductionTeam
    if (to.path !== '/socmed/requests' && !canAccessCalendar && !canAccessIdeas && !canAccessProdQueue) {
      return next('/socmed/requests')
    }
  }

  // 3. Intercept general /dashboard for Event-only, Socmed-only, Budget-only, and NMCC-only roles
  if (to.path === '/dashboard' || to.path === '/') {
    if (authStore.isNmccOnlyUser) {
      return next('/nmcc/dashboard')
    }
    if (authStore.isBudgetOnlyUser) {
      return next('/budget/dashboard')
    }
    if (authStore.isSocmedOnlyUser || authStore.isEventOnlyUser || (!authStore.hasPermission('dashboard.view') && (hasAnyEventModulePerm() || authStore.hasPermission('socmed.view') || hasAnyNmccModulePerm() || authStore.hasPermission('budget.view') || authStore.hasAnyBudgetPermission))) {
      return next(getHomePath())
    }
  }

  // 4. Permission checks -> redirect to /unauthorized (403 Forbidden page) if unauthorized
  if (to.meta.permission && typeof to.meta.permission === 'string') {
    if (!authStore.hasPermission(to.meta.permission)) {
      if (to.meta.permission === 'dashboard.view' && (hasAnyEventModulePerm() || hasAnyNmccModulePerm() || authStore.hasPermission('budget.view') || authStore.hasAnyBudgetPermission || authStore.hasPermission('socmed.view'))) {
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

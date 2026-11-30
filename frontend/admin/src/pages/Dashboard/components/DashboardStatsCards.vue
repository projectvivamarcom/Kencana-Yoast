<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'

const props = defineProps<{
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

const router = useRouter()

interface KpiItem {
  key: string
  label: string
  value: string | number
  suffix?: string
  icon: string
  iconWrapClass: string
  subtext: string
  metaRight?: string
  metaClass?: string
  dotClass?: string
  to: string
}

const primaryCards = computed<KpiItem[]>(() => {
  if (props.isHR) {
    return [
      {
        key: 'hr-jobs',
        label: 'Lowongan Karir',
        value: props.counts.jobs,
        icon: 'pi pi-briefcase',
        iconWrapClass: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40',
        subtext: 'Posisi karir tersedia',
        metaRight: `${props.counts.jobs_active} Aktif`,
        metaClass: 'text-amber-700 dark:text-amber-400',
        to: '/careers?tab=jobs'
      },
      {
        key: 'hr-apps',
        label: 'Total Berkas Pelamar',
        value: props.counts.applications,
        icon: 'pi pi-users',
        iconWrapClass: 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200/60 dark:border-sky-800/40',
        subtext: 'Pelamar baru bulan ini',
        metaRight: `+${props.counts.applications_recent}`,
        metaClass: 'text-sky-700 dark:text-sky-400',
        to: '/careers?tab=applicants'
      },
      {
        key: 'hr-process',
        label: 'Kandidat Diproses',
        value: props.counts.applications_in_process || props.counts.applications,
        icon: 'pi pi-clock',
        iconWrapClass: 'bg-red-50/80 dark:bg-red-950/40 text-[#C8102E] dark:text-red-400 border-red-200/60 dark:border-red-800/40',
        subtext: 'Review, wawancara & offering',
        to: '/careers?tab=applicants&status=in_process'
      },
      {
        key: 'hr-accepted',
        label: 'Diterima (Hired)',
        value: props.counts.applications_accepted ?? 0,
        icon: 'pi pi-check-circle',
        iconWrapClass: 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40',
        subtext: 'Bergabung di tim KMB',
        metaRight: 'Aktif',
        metaClass: 'text-emerald-700 dark:text-emerald-400',
        to: '/careers?tab=applicants&status=accepted'
      }
    ]
  }

  if (props.isTelemarketing) {
    return [
      {
        key: 'tm-total',
        label: 'Total Leads & Estimasi',
        value: props.counts.estimations,
        icon: 'pi pi-calculator',
        iconWrapClass: 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200/60 dark:border-sky-800/40',
        subtext: 'Semua penawaran masuk',
        metaRight: `${props.counts.estimations_recent || props.counts.estimations} bln ini`,
        metaClass: 'text-sky-700 dark:text-sky-400',
        to: '/estimations'
      },
      {
        key: 'tm-pending',
        label: 'Belum Dihubungi',
        value: props.counts.estimations_pending ?? 0,
        icon: 'pi pi-clock',
        iconWrapClass: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40',
        subtext: 'Prospek menunggu respon',
        metaRight: 'Pending',
        metaClass: 'text-amber-700 dark:text-amber-400',
        to: '/estimations?contact_status=pending'
      },
      {
        key: 'tm-followup',
        label: 'Halo Kencana & Follow-Up',
        value: (props.counts.estimations_inbound_cs ?? 0) + (props.counts.estimations_follow_up ?? 0),
        icon: 'pi pi-phone',
        iconWrapClass: 'bg-red-50/80 dark:bg-red-950/40 text-[#C8102E] dark:text-red-400 border-red-200/60 dark:border-red-800/40',
        subtext: `${props.counts.estimations_inbound_cs ?? 0} dialihkan · ${props.counts.estimations_follow_up ?? 0} follow-up`,
        to: '/estimations?contact_status=follow_up'
      },
      {
        key: 'tm-order',
        label: 'Closing Order (SP)',
        value: (props.counts.estimations_order ?? 0) + (props.counts.estimations_completed ?? 0),
        icon: 'pi pi-shopping-cart',
        iconWrapClass: 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40',
        subtext: `${props.counts.estimations_completed ?? 0} selesai deal`,
        metaRight: `${props.counts.estimations_order ?? 0} SP`,
        metaClass: 'text-emerald-700 dark:text-emerald-400',
        to: '/estimations?contact_status=order'
      }
    ]
  }

  const list: KpiItem[] = []

  if (props.hasPermission('products.view')) {
    list.push({
      key: 'products',
      label: 'Produk SNI',
      value: props.counts.products,
      icon: 'pi pi-box',
      iconWrapClass: 'bg-sky-50/80 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200/60 dark:border-sky-800/40',
      subtext: 'Tampil di website publik',
      metaRight: 'Katalog',
      metaClass: 'text-sky-700 dark:text-sky-400',
      to: '/products'
    })
  }

  if (props.hasPermission('articles.view')) {
    list.push({
      key: 'articles',
      label: 'Artikel Edukasi',
      value: props.counts.articles,
      icon: 'pi pi-file-edit',
      iconWrapClass: 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40',
      subtext: `${props.counts.articles_draft} draft tersimpan`,
      metaRight: `${props.counts.articles_published} Live`,
      metaClass: 'text-emerald-700 dark:text-emerald-400',
      to: '/posts'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('estimations.view')) {
    list.push({
      key: 'estimations',
      label: 'Estimasi & Leads',
      value: props.counts.estimations,
      icon: 'pi pi-calculator',
      iconWrapClass: 'bg-red-50/80 dark:bg-red-950/40 text-[#C8102E] dark:text-red-400 border-red-200/60 dark:border-red-800/40',
      subtext: 'Simulasi kalkulator proyek',
      metaRight: 'Prospek',
      metaClass: 'text-[#C8102E] dark:text-red-400',
      to: '/estimations'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('careers.view')) {
    list.push({
      key: 'applications',
      label: 'Berkas Pelamar',
      value: props.counts.applications,
      icon: 'pi pi-id-card',
      iconWrapClass: 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40',
      subtext: 'Pelamar baru bulan ini',
      metaRight: `+${props.counts.applications_recent}`,
      metaClass: 'text-amber-700 dark:text-amber-400',
      to: '/careers?tab=applicants'
    })
  }

  return list
})

const secondaryItems = computed<KpiItem[]>(() => {
  if (props.isHR || props.isTelemarketing) return []

  const list: KpiItem[] = []

  if (props.hasPermission('seo.analyze')) {
    const isOptimal = props.counts.seo_avg >= 76
    list.push({
      key: 'seo',
      label: 'Skor SEO Rata-rata',
      value: props.counts.seo_avg,
      suffix: '/ 100',
      icon: 'pi pi-chart-bar',
      iconWrapClass: 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/40',
      subtext: isOptimal ? 'Optimal' : 'Perlu Audit',
      metaClass: isOptimal ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400',
      dotClass: isOptimal ? 'bg-emerald-500' : 'bg-amber-500',
      to: '/seo-audit'
    })
  }

  if (props.hasPermission('careers.view')) {
    list.push({
      key: 'jobs',
      label: 'Lowongan Karir',
      value: props.counts.jobs,
      icon: 'pi pi-briefcase',
      iconWrapClass: 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/40',
      subtext: `${props.counts.jobs_active} aktif`,
      metaClass: 'text-amber-700 dark:text-amber-400',
      dotClass: 'bg-amber-500',
      to: '/careers'
    })
  }

  if (props.hasPermission('branches.view') || props.isSuperAdmin) {
    list.push({
      key: 'branches',
      label: 'Jaringan Cabang',
      value: props.counts.branches,
      icon: 'pi pi-map-marker',
      iconWrapClass: 'bg-red-50/70 dark:bg-red-950/30 text-[#C8102E] dark:text-red-400 border-red-200/50 dark:border-red-800/40',
      subtext: 'Lokasi nasional',
      metaClass: 'text-slate-500 dark:text-slate-400',
      dotClass: 'bg-[#C8102E]',
      to: '/branches'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('settings.view')) {
    list.push({
      key: 'users',
      label: 'Pengguna & Member',
      value: props.counts.users,
      icon: 'pi pi-users',
      iconWrapClass: 'bg-sky-50/70 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border-sky-200/50 dark:border-sky-800/40',
      subtext: 'Akun terdaftar',
      metaClass: 'text-slate-500 dark:text-slate-400',
      dotClass: 'bg-sky-600',
      to: '/users'
    })
  }

  return list
})
</script>

<template>
  <div class="space-y-3">
    <!-- 4 Primary KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        v-for="item in primaryCards"
        :key="item.key"
        class="h-full cursor-pointer transition-all hover:border-slate-300 dark:hover:border-slate-700"
        @click="router.push(item.to)"
      >
        <template #content>
          <div class="flex flex-col justify-between h-full gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
                {{ item.label }}
              </span>
              <div
                class="w-8 h-8 rounded-md border flex items-center justify-center shrink-0"
                :class="item.iconWrapClass"
              >
                <i :class="item.icon" class="text-xs" />
              </div>
            </div>

            <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ typeof item.value === 'number' ? item.value.toLocaleString('id-ID') : item.value }}
              <span v-if="item.suffix" class="text-xs font-normal text-slate-400 ml-0.5">{{ item.suffix }}</span>
            </div>

            <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
              <span class="text-slate-500 dark:text-slate-400 truncate">{{ item.subtext }}</span>
              <span
                v-if="item.metaRight"
                class="font-medium tabular-nums shrink-0"
                :class="item.metaClass || 'text-slate-600 dark:text-slate-300'"
              >
                {{ item.metaRight }}
              </span>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Clean Inline Secondary Metrics Strip -->
    <div
      v-if="secondaryItems.length > 0"
      class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800"
    >
      <div
        v-for="item in secondaryItems"
        :key="item.key"
        @click="router.push(item.to)"
        class="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
      >
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span v-if="item.dotClass" class="w-1.5 h-1.5 rounded-full shrink-0" :class="item.dotClass" />
            <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{{ item.label }}</span>
          </div>
          <div class="flex items-baseline gap-1.5 mt-0.5">
            <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">
              {{ typeof item.value === 'number' ? item.value.toLocaleString('id-ID') : item.value }}
            </span>
            <span v-if="item.suffix" class="text-[11px] text-slate-400">{{ item.suffix }}</span>
            <span class="text-[11px] truncate font-medium" :class="item.metaClass || 'text-slate-400'">
              &middot; {{ item.subtext }}
            </span>
          </div>
        </div>
        <div
          class="w-7 h-7 rounded-md border flex items-center justify-center shrink-0"
          :class="item.iconWrapClass"
        >
          <i :class="item.icon" class="text-[11px]" />
        </div>
      </div>
    </div>
  </div>
</template>

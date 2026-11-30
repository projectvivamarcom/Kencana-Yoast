<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Tag from 'primevue/tag'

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

interface KpiCardItem {
  key: string
  label: string
  value: string | number
  suffix?: string
  icon: string
  iconColorClass: string
  subtext: string
  tagValue?: string
  tagSeverity?: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'
  to: string
}

const kpiCards = computed<KpiCardItem[]>(() => {
  if (props.isHR) {
    return [
      {
        key: 'hr-jobs',
        label: 'Lowongan Karir',
        value: props.counts.jobs,
        icon: 'pi pi-briefcase',
        iconColorClass: 'text-amber-600 dark:text-amber-400',
        tagValue: `${props.counts.jobs_active} Aktif`,
        tagSeverity: 'warn',
        subtext: 'Kelola posisi karir',
        to: '/careers?tab=jobs'
      },
      {
        key: 'hr-apps',
        label: 'Total Berkas Pelamar',
        value: props.counts.applications,
        icon: 'pi pi-users',
        iconColorClass: 'text-blue-600 dark:text-blue-400',
        tagValue: `+${props.counts.applications_recent}`,
        tagSeverity: 'info',
        subtext: 'Pelamar baru bulan ini',
        to: '/careers?tab=applicants'
      },
      {
        key: 'hr-process',
        label: 'Kandidat Diproses',
        value: props.counts.applications_in_process || props.counts.applications,
        icon: 'pi pi-clock',
        iconColorClass: 'text-slate-600 dark:text-slate-300',
        subtext: 'Review, wawancara & offering',
        to: '/careers?tab=applicants&status=in_process'
      },
      {
        key: 'hr-accepted',
        label: 'Diterima (Hired)',
        value: props.counts.applications_accepted ?? 0,
        icon: 'pi pi-check-circle',
        iconColorClass: 'text-emerald-600 dark:text-emerald-400',
        tagValue: 'Aktif',
        tagSeverity: 'success',
        subtext: 'Bergabung di tim KMB',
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
        iconColorClass: 'text-cyan-600 dark:text-cyan-400',
        tagValue: `${props.counts.estimations_recent || props.counts.estimations} bulan ini`,
        tagSeverity: 'info',
        subtext: 'Semua penawaran masuk',
        to: '/estimations'
      },
      {
        key: 'tm-pending',
        label: 'Belum Dihubungi',
        value: props.counts.estimations_pending ?? 0,
        icon: 'pi pi-clock',
        iconColorClass: 'text-amber-600 dark:text-amber-400',
        tagValue: 'Pending',
        tagSeverity: 'warn',
        subtext: 'Prospek menunggu respon',
        to: '/estimations?contact_status=pending'
      },
      {
        key: 'tm-followup',
        label: 'Halo Kencana & Follow-Up',
        value: (props.counts.estimations_inbound_cs ?? 0) + (props.counts.estimations_follow_up ?? 0),
        icon: 'pi pi-phone',
        iconColorClass: 'text-blue-600 dark:text-blue-400',
        subtext: `${props.counts.estimations_inbound_cs ?? 0} dialihkan, ${props.counts.estimations_follow_up ?? 0} follow-up`,
        to: '/estimations?contact_status=follow_up'
      },
      {
        key: 'tm-order',
        label: 'Closing Order (SP)',
        value: (props.counts.estimations_order ?? 0) + (props.counts.estimations_completed ?? 0),
        icon: 'pi pi-shopping-cart',
        iconColorClass: 'text-emerald-600 dark:text-emerald-400',
        tagValue: `${props.counts.estimations_order ?? 0} SP`,
        tagSeverity: 'success',
        subtext: `${props.counts.estimations_completed ?? 0} selesai deal`,
        to: '/estimations?contact_status=order'
      }
    ]
  }

  const list: KpiCardItem[] = []

  if (props.hasPermission('products.view')) {
    list.push({
      key: 'products',
      label: 'Produk SNI',
      value: props.counts.products,
      icon: 'pi pi-box',
      iconColorClass: 'text-blue-600 dark:text-blue-400',
      tagValue: 'Katalog',
      tagSeverity: 'info',
      subtext: 'Tampil di website publik',
      to: '/products'
    })
  }

  if (props.hasPermission('articles.view')) {
    list.push({
      key: 'articles',
      label: 'Artikel Edukasi',
      value: props.counts.articles,
      icon: 'pi pi-file-edit',
      iconColorClass: 'text-emerald-600 dark:text-emerald-400',
      tagValue: `${props.counts.articles_published} Live`,
      tagSeverity: 'success',
      subtext: `${props.counts.articles_draft} draft tersimpan`,
      to: '/posts'
    })
  }

  if (props.hasPermission('careers.view')) {
    list.push({
      key: 'jobs',
      label: 'Lowongan Karir',
      value: props.counts.jobs,
      icon: 'pi pi-briefcase',
      iconColorClass: 'text-amber-600 dark:text-amber-400',
      tagValue: `${props.counts.jobs_active} Aktif`,
      tagSeverity: 'warn',
      subtext: `${props.counts.applications} total pelamar`,
      to: '/careers'
    })
  }

  if (props.hasPermission('branches.view') || props.isSuperAdmin) {
    list.push({
      key: 'branches',
      label: 'Jaringan Cabang',
      value: props.counts.branches,
      icon: 'pi pi-map-marker',
      iconColorClass: 'text-slate-600 dark:text-slate-300',
      subtext: 'Distribusi nasional',
      to: '/branches'
    })
  }

  if (props.hasPermission('seo.analyze')) {
    list.push({
      key: 'seo',
      label: 'Rata-rata Skor SEO',
      value: props.counts.seo_avg,
      suffix: '/ 100',
      icon: 'pi pi-chart-bar',
      iconColorClass: 'text-[#E30613] dark:text-red-400',
      tagValue: props.counts.seo_avg >= 76 ? 'Optimal' : 'Perlu Audit',
      tagSeverity: props.counts.seo_avg >= 76 ? 'success' : 'warn',
      subtext: 'Kencana SEO Engine',
      to: '/seo-audit'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('estimations.view')) {
    list.push({
      key: 'estimations',
      label: 'Estimasi & Leads',
      value: props.counts.estimations,
      icon: 'pi pi-calculator',
      iconColorClass: 'text-cyan-600 dark:text-cyan-400',
      subtext: 'Simulasi kalkulator proyek',
      to: '/estimations'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('careers.view')) {
    list.push({
      key: 'applications',
      label: 'Berkas Pelamar',
      value: props.counts.applications,
      icon: 'pi pi-id-card',
      iconColorClass: 'text-emerald-600 dark:text-emerald-400',
      tagValue: `+${props.counts.applications_recent}`,
      tagSeverity: 'success',
      subtext: 'Pelamar baru bulan ini',
      to: '/careers'
    })
  }

  if (props.isSuperAdmin || props.hasPermission('settings.view')) {
    list.push({
      key: 'users',
      label: 'Pengguna & Member',
      value: props.counts.users,
      icon: 'pi pi-users',
      iconColorClass: 'text-slate-600 dark:text-slate-300',
      subtext: 'Akun & staf RBAC aktif',
      to: '/users'
    })
  }

  return list
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <Card
      v-for="item in kpiCards"
      :key="item.key"
      class="h-full cursor-pointer transition-colors hover:border-slate-300 dark:hover:border-slate-700"
      @click="router.push(item.to)"
    >
      <template #content>
        <div class="flex flex-col justify-between h-full gap-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {{ item.label }}
              </span>
              <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
                {{ typeof item.value === 'number' ? item.value.toLocaleString('id-ID') : item.value }}
                <span v-if="item.suffix" class="text-xs font-normal text-slate-400 ml-0.5">{{ item.suffix }}</span>
              </div>
            </div>
            <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <i :class="[item.icon, item.iconColorClass]" class="text-base" />
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs min-h-[28px]">
            <span class="text-slate-500 dark:text-slate-400 truncate">{{ item.subtext }}</span>
            <Tag
              v-if="item.tagValue"
              :value="item.tagValue"
              :severity="item.tagSeverity"
              class="!text-[10px] !py-0.5 !px-1.5 shrink-0"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

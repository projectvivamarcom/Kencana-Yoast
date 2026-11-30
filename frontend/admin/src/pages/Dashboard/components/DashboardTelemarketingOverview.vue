<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

const props = defineProps<{
  counts: {
    estimations: number
    estimations_pending?: number
    estimations_inbound_cs?: number
    estimations_follow_up?: number
    estimations_escalated?: number
    estimations_completed?: number
    estimations_order?: number
    estimations_recent?: number
    estimations_today?: number
    estimations_types?: {
      rangkaAtap?: number
      kebutuhanAtap?: number
      paraPara?: number
      furing?: number
    }
  }
}>()

const router = useRouter()
const total = computed(() => props.counts.estimations || 0)

const kalkulatorUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `${window.location.protocol}//${window.location.hostname}:3000/kalkulator-kencana`
    }
    return `${window.location.origin}/kalkulator-kencana`
  }
  return 'https://kencanaindonesia.co.id/kalkulator-kencana'
})

const calcPercent = (count?: number) => {
  if (!total.value || !count) return 0
  return Math.min(100, Math.round((count / total.value) * 100))
}

const statusList = computed(() => [
  {
    key: 'pending',
    label: 'Belum Dihubungi (Pending)',
    count: props.counts.estimations_pending ?? 0,
    percent: calcPercent(props.counts.estimations_pending),
    icon: 'pi pi-clock'
  },
  {
    key: 'inbound_cs',
    label: 'Dialihkan ke Halo KENCANA',
    count: props.counts.estimations_inbound_cs ?? 0,
    percent: calcPercent(props.counts.estimations_inbound_cs),
    icon: 'pi pi-phone'
  },
  {
    key: 'follow_up',
    label: 'Perlu Follow-up Tambahan',
    count: props.counts.estimations_follow_up ?? 0,
    percent: calcPercent(props.counts.estimations_follow_up),
    icon: 'pi pi-arrow-right'
  },
  {
    key: 'order',
    label: 'Closing Order (SP Resmi)',
    count: props.counts.estimations_order ?? 0,
    percent: calcPercent(props.counts.estimations_order),
    icon: 'pi pi-shopping-cart'
  }
])

const typeList = computed(() => [
  {
    key: 'rangkaAtap',
    label: 'Rangka Atap (Truss)',
    sublabel: 'Pelana, Limas, Joglo',
    count: props.counts.estimations_types?.rangkaAtap ?? 0,
    icon: 'pi pi-th-large',
    link: '/estimations?calculation_type=rangkaAtap'
  },
  {
    key: 'kebutuhanAtap',
    label: 'Penutup / Daun Atap',
    sublabel: 'Genteng Metal, Spandek',
    count: props.counts.estimations_types?.kebutuhanAtap ?? 0,
    icon: 'pi pi-home',
    link: '/estimations?calculation_type=kebutuhanAtap'
  },
  {
    key: 'paraPara',
    label: 'Plafon Para-Para',
    sublabel: 'Gantungan Rangka Plafon',
    count: props.counts.estimations_types?.paraPara ?? 0,
    icon: 'pi pi-calculator',
    link: '/estimations?calculation_type=paraPara'
  },
  {
    key: 'furing',
    label: 'Furing Plafon',
    sublabel: 'Profil Furing 33x15 & 40x20',
    count: props.counts.estimations_types?.furing ?? 0,
    icon: 'pi pi-list',
    link: '/estimations?calculation_type=furing'
  }
])

const typeChartData = computed(() => {
  const values = [
    props.counts.estimations_types?.rangkaAtap || 0,
    props.counts.estimations_types?.kebutuhanAtap || 0,
    props.counts.estimations_types?.paraPara || 0,
    props.counts.estimations_types?.furing || 0
  ]
  const sum = values.reduce((a, b) => a + b, 0)
  return {
    labels: ['Rangka Atap', 'Daun Atap', 'Para-Para', 'Furing'],
    datasets: [
      {
        data: sum > 0 ? values : [42, 28, 18, 12],
        backgroundColor: ['#1E293B', '#C8102E', '#64748B', '#CBD5E1'],
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  }
})

const typeChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: {
    legend: { display: false }
  }
}
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
    <!-- Pipeline Funnel -->
    <Card class="lg:col-span-7 h-full">
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Pipeline Konversi Leads &amp; Penawaran</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
              Status tindak lanjut prospek kalkulator menuju Closing Order (SP)
            </div>
          </div>
          <Button
            label="Semua Leads"
            icon="pi pi-arrow-right"
            iconPos="right"
            size="small"
            text
            @click="router.push('/estimations')"
          />
        </div>
      </template>

      <template #content>
        <div class="grid grid-cols-2 gap-3 mb-5">
          <div class="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Menunggu Follow-up</div>
            <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {{ (counts.estimations_pending ?? 0) + (counts.estimations_follow_up ?? 0) }}
            </div>
          </div>
          <div class="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Closing Order (SP)</div>
            <div class="text-xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
              {{ counts.estimations_order ?? 0 }}
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div v-for="st in statusList" :key="st.key">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <router-link
                :to="`/estimations?contact_status=${st.key}`"
                class="font-medium text-slate-700 dark:text-slate-300 hover:text-[#C8102E] transition-colors flex items-center gap-2"
              >
                <i :class="st.icon" class="text-slate-400 text-xs" />
                <span>{{ st.label }}</span>
              </router-link>
              <div class="flex items-center gap-2 tabular-nums">
                <span class="font-semibold text-slate-900 dark:text-white">{{ st.count }}</span>
                <span class="text-[11px] text-slate-400">({{ st.percent }}%)</span>
              </div>
            </div>
            <ProgressBar :value="Math.max(st.percent, st.count > 0 ? 5 : 0)" :showValue="false" style="height: 7px" />
          </div>
        </div>

        <div class="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span class="flex items-center gap-1.5 font-medium">
            <i class="pi pi-phone text-slate-400" />
            Hotline Halo KENCANA: 0811-3115-8000
          </span>
          <span class="text-[11px] text-slate-400">Koordinasi Sales Cabang</span>
        </div>
      </template>
    </Card>

    <!-- Calculation Type Breakdown -->
    <Card class="lg:col-span-5 h-full">
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Jenis Kalkulasi Proyek</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
              Komposisi kebutuhan struktur atap konsumen
            </div>
          </div>
          <Tag :value="`${total} Total`" severity="secondary" class="!text-[11px]" />
        </div>
      </template>

      <template #content>
        <div class="h-40 relative flex items-center justify-center mb-4">
          <Chart type="doughnut" :data="typeChartData" :options="typeChartOptions" class="h-full w-full" />
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{{ total }}</span>
            <span class="text-[11px] text-slate-400">Simulasi</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <router-link
            v-for="t in typeList"
            :key="t.key"
            :to="t.link"
            class="p-2.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            <div class="flex items-center justify-between mb-1">
              <i :class="t.icon" class="text-slate-400 text-xs" />
              <span class="text-base font-semibold text-slate-900 dark:text-white tabular-nums">{{ t.count }}</span>
            </div>
            <div class="font-medium text-xs text-slate-800 dark:text-slate-100 truncate">{{ t.label }}</div>
            <div class="text-[10px] text-slate-400 truncate">{{ t.sublabel }}</div>
          </router-link>
        </div>

        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span class="text-slate-400">Simulasi kebutuhan atap:</span>
          <a
            :href="kalkulatorUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="font-medium text-[#C8102E] hover:underline flex items-center gap-1"
          >
            <span>Kalkulator Publik</span>
            <i class="pi pi-external-link text-[10px]" />
          </a>
        </div>
      </template>
    </Card>
  </div>
</template>

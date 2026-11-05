<script setup lang="ts">
import { computed, ref, onMounted, watch, onBeforeUnmount } from 'vue'
import { 
  Calculator, 
  Layers, 
  PhoneForwarded, 
  Clock, 
  CheckCircle2, 
  ArrowRightCircle, 
  AlertCircle, 
  ShoppingCart,
  FileSpreadsheet,
  Sparkles,
  ArrowRight,
  PhoneCall,
  TrendingUp
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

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

const typeCanvas = ref<HTMLCanvasElement | null>(null)
let typeChartInstance: Chart | null = null

const total = computed(() => props.counts.estimations || 0)

const calcPercent = (count?: number) => {
  if (!total.value || !count) return 0
  return Math.min(100, Math.round((count / total.value) * 100))
}

const statusList = computed(() => [
  {
    key: 'pending',
    label: 'Belum Dihubungi (Pending)',
    shortLabel: 'Pending',
    count: props.counts.estimations_pending ?? 0,
    percent: calcPercent(props.counts.estimations_pending),
    color: '#F59E0B',
    icon: Clock,
    barClass: 'bg-amber-500'
  },
  {
    key: 'inbound_cs',
    label: 'Dialihkan ke Halo KENCANA',
    shortLabel: 'Halo KENCANA',
    count: props.counts.estimations_inbound_cs ?? 0,
    percent: calcPercent(props.counts.estimations_inbound_cs),
    color: '#0EA5E9',
    icon: PhoneForwarded,
    barClass: 'bg-sky-500'
  },
  {
    key: 'follow_up',
    label: 'Perlu Follow-up Tambahan',
    shortLabel: 'Follow-up',
    count: props.counts.estimations_follow_up ?? 0,
    percent: calcPercent(props.counts.estimations_follow_up),
    color: '#A855F7',
    icon: ArrowRightCircle,
    barClass: 'bg-purple-500'
  },
  {
    key: 'escalated',
    label: 'Eskalasi ke Sales / Cabang',
    shortLabel: 'Eskalasi Cabang',
    count: props.counts.estimations_escalated ?? 0,
    percent: calcPercent(props.counts.estimations_escalated),
    color: '#F97316',
    icon: AlertCircle,
    barClass: 'bg-orange-500'
  },
  {
    key: 'order',
    label: 'Closing Order (SP Resmi)',
    shortLabel: 'Closing Order',
    count: props.counts.estimations_order ?? 0,
    percent: calcPercent(props.counts.estimations_order),
    color: '#10B981',
    icon: ShoppingCart,
    barClass: 'bg-emerald-500'
  }
])

const typeList = computed(() => [
  {
    key: 'rangkaAtap',
    label: 'Rangka Atap (Truss)',
    sublabel: 'Pelana, Limas, Joglo',
    count: props.counts.estimations_types?.rangkaAtap ?? 0,
    icon: Layers,
    color: '#3B82F6',
    colorClass: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-900/60',
    link: '/estimations?calculation_type=rangkaAtap'
  },
  {
    key: 'kebutuhanAtap',
    label: 'Penutup / Daun Atap',
    sublabel: 'Genteng Metal, Spandek',
    count: props.counts.estimations_types?.kebutuhanAtap ?? 0,
    icon: Sparkles,
    color: '#10B981',
    colorClass: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900/60',
    link: '/estimations?calculation_type=kebutuhanAtap'
  },
  {
    key: 'paraPara',
    label: 'Plafon Para-Para',
    sublabel: 'Gantungan Rangka Plafon',
    count: props.counts.estimations_types?.paraPara ?? 0,
    icon: Calculator,
    color: '#A855F7',
    colorClass: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-900/60',
    link: '/estimations?calculation_type=paraPara'
  },
  {
    key: 'furing',
    label: 'Furing Plafon',
    sublabel: 'Profil Furing 33x15 & 40x20',
    count: props.counts.estimations_types?.furing ?? 0,
    icon: FileSpreadsheet,
    color: '#F59E0B',
    colorClass: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900/60',
    link: '/estimations?calculation_type=furing'
  }
])

const renderTypeChart = () => {
  if (!typeCanvas.value) return
  if (typeChartInstance) {
    typeChartInstance.destroy()
    typeChartInstance = null
  }

  const ctx = typeCanvas.value.getContext('2d')
  if (!ctx) return

  const values = [
    props.counts.estimations_types?.rangkaAtap || 0,
    props.counts.estimations_types?.kebutuhanAtap || 0,
    props.counts.estimations_types?.paraPara || 0,
    props.counts.estimations_types?.furing || 0,
  ]

  // Fallback visual data if DB is empty so chart renders cleanly
  const sumValues = values.reduce((a, b) => a + b, 0)
  const displayValues = sumValues > 0 ? values : [42, 28, 18, 12]

  typeChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Rangka Atap', 'Daun Atap', 'Para-Para', 'Furing'],
      datasets: [
        {
          data: displayValues,
          backgroundColor: ['#3B82F6', '#10B981', '#A855F7', '#F59E0B'],
          borderWidth: 2,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed} unit`
          }
        }
      }
    }
  })
}

onMounted(() => {
  setTimeout(renderTypeChart, 150)
})

watch(() => props.counts, () => {
  setTimeout(renderTypeChart, 150)
}, { deep: true })

onBeforeUnmount(() => {
  if (typeChartInstance) typeChartInstance.destroy()
})
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
    <!-- Card 1: Pipeline Status Follow-up Leads (Funnel) - 7 Cols -->
    <div class="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <PhoneForwarded class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-white">Pipeline Konversi Leads &amp; Penawaran</h3>
              <p class="text-xs text-slate-400">Status tindak lanjut prospek kalkulator menuju Closing Order (SP)</p>
            </div>
          </div>
          <router-link 
            to="/estimations" 
            class="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1"
          >
            <span>Semua Leads</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </router-link>
        </div>

        <!-- Metric Highlights Mini Ribbon -->
        <div class="grid grid-cols-3 gap-2.5 mb-5 text-center">
          <div class="p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
            <div class="text-[10px] text-amber-700 dark:text-amber-300 font-semibold uppercase tracking-wider">Menunggu Follow-up</div>
            <div class="text-xl font-black text-amber-800 dark:text-amber-200 mt-0.5">
              {{ (counts.estimations_pending ?? 0) + (counts.estimations_follow_up ?? 0) }}
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-orange-50/50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/40">
            <div class="text-[10px] text-orange-700 dark:text-orange-300 font-semibold uppercase tracking-wider">Eskalasi Cabang</div>
            <div class="text-xl font-black text-orange-800 dark:text-orange-200 mt-0.5">
              {{ counts.estimations_escalated ?? 0 }}
            </div>
          </div>
          <div class="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
            <div class="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold uppercase tracking-wider">Closing Order (SP)</div>
            <div class="text-xl font-black text-emerald-800 dark:text-emerald-200 mt-0.5">
              {{ counts.estimations_order ?? 0 }}
            </div>
          </div>
        </div>

        <!-- Funnel Progress Bars List -->
        <div class="space-y-3.5">
          <div 
            v-for="st in statusList" 
            :key="st.key"
            class="group"
          >
            <div class="flex items-center justify-between text-xs mb-1.5">
              <router-link 
                :to="`/estimations?contact_status=${st.key}`" 
                class="font-medium text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1.5"
              >
                <component :is="st.icon" class="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-600 transition-colors" />
                <span>{{ st.label }}</span>
              </router-link>
              <div class="flex items-center space-x-2">
                <span class="font-bold text-slate-900 dark:text-white font-mono">{{ st.count }}</span>
                <span class="text-[11px] text-slate-400 font-mono">({{ st.percent }}%)</span>
              </div>
            </div>
            <div class="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner">
              <div 
                class="h-full rounded-full transition-all duration-700"
                :class="st.barClass"
                :style="{ width: `${Math.max(st.percent, st.count > 0 ? 5 : 0)}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Coordination Hotline Banner -->
      <div class="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <div class="flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300 font-medium">
          <PhoneCall class="w-3.5 h-3.5" />
          <span>Hotline Halo KENCANA: 0811-3115-8000</span>
        </div>
        <span class="text-[10px] text-slate-400">Koordinasi Sales Cabang</span>
      </div>
    </div>

    <!-- Card 2: Distribusi Kategori Kalkulator Proyek (Donut + Grid) - 5 Cols -->
    <div class="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calculator class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-white">Jenis Kalkulasi Proyek</h3>
              <p class="text-xs text-slate-400">Komposisi kebutuhan struktur atap konsumen</p>
            </div>
          </div>
          <span class="text-xs font-bold text-cyan-600 dark:text-cyan-400 font-mono">
            {{ total }} Total
          </span>
        </div>

        <!-- Donut Chart Canvas with Center Stat -->
        <div class="h-40 w-full relative flex items-center justify-center mb-4">
          <canvas ref="typeCanvas"></canvas>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {{ total }}
            </span>
            <span class="text-[10px] text-slate-400 font-medium">Simulasi Proyek</span>
          </div>
        </div>

        <!-- 4 Grid Category Boxes -->
        <div class="grid grid-cols-2 gap-2.5">
          <router-link
            v-for="t in typeList"
            :key="t.key"
            :to="t.link"
            class="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-cyan-300 dark:hover:border-cyan-700 hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <div class="w-6 h-6 rounded-lg flex items-center justify-center border" :class="t.colorClass">
                  <component :is="t.icon" class="w-3 h-3" />
                </div>
                <span class="text-base font-extrabold text-slate-900 dark:text-white font-mono group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                  {{ t.count }}
                </span>
              </div>
              <div class="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                {{ t.label }}
              </div>
              <div class="text-[10px] text-slate-400 truncate">
                {{ t.sublabel }}
              </div>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Public Calculator Simulator Link -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span class="text-[11px] text-slate-400">Simulasi kebutuhan atap:</span>
        <a 
          href="http://localhost:3000/kalkulator-kencana" 
          target="_blank" 
          rel="noopener noreferrer"
          class="text-xs text-cyan-600 dark:text-cyan-400 font-semibold hover:underline inline-flex items-center gap-1"
        >
          <span>Kalkulator Publik</span>
          <ArrowRight class="w-3 h-3" />
        </a>
      </div>
    </div>
  </div>
</template>

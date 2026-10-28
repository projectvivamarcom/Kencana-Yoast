<script setup lang="ts">
import { computed } from 'vue'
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
  PhoneCall
} from 'lucide-vue-next'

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

const total = computed(() => props.counts.estimations || 0)

const calcPercent = (count?: number) => {
  if (!total.value || !count) return 0
  return Math.min(100, Math.round((count / total.value) * 100))
}

const statusList = computed(() => [
  {
    key: 'pending',
    label: 'Belum Dihubungi (Pending)',
    shortLabel: 'Belum Dihubungi',
    count: props.counts.estimations_pending ?? 0,
    percent: calcPercent(props.counts.estimations_pending),
    color: 'amber',
    icon: Clock,
    barClass: 'bg-amber-500',
    badgeClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60'
  },
  {
    key: 'inbound_cs',
    label: 'Dialihkan ke Halo KENCANA',
    shortLabel: 'Halo KENCANA',
    count: props.counts.estimations_inbound_cs ?? 0,
    percent: calcPercent(props.counts.estimations_inbound_cs),
    color: 'sky',
    icon: PhoneForwarded,
    barClass: 'bg-sky-500',
    badgeClass: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800/60'
  },
  {
    key: 'follow_up',
    label: 'Perlu Follow-up Tambahan',
    shortLabel: 'Perlu Follow-up',
    count: props.counts.estimations_follow_up ?? 0,
    percent: calcPercent(props.counts.estimations_follow_up),
    color: 'purple',
    icon: ArrowRightCircle,
    barClass: 'bg-purple-500',
    badgeClass: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/60'
  },
  {
    key: 'escalated',
    label: 'Eskalasi ke Sales / Cabang',
    shortLabel: 'Eskalasi Sales',
    count: props.counts.estimations_escalated ?? 0,
    percent: calcPercent(props.counts.estimations_escalated),
    color: 'orange',
    icon: AlertCircle,
    barClass: 'bg-orange-500',
    badgeClass: 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/60'
  },
  {
    key: 'order',
    label: 'Closing Order (SP)',
    shortLabel: 'Closing Order',
    count: props.counts.estimations_order ?? 0,
    percent: calcPercent(props.counts.estimations_order),
    color: 'emerald',
    icon: ShoppingCart,
    barClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
  },
  {
    key: 'completed',
    label: 'Selesai Ditangani',
    shortLabel: 'Selesai Deal',
    count: props.counts.estimations_completed ?? 0,
    percent: calcPercent(props.counts.estimations_completed),
    color: 'teal',
    icon: CheckCircle2,
    barClass: 'bg-teal-500',
    badgeClass: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800/60'
  }
])

const typeList = computed(() => [
  {
    key: 'rangkaAtap',
    label: 'Rangka Atap Baja Ringan',
    sublabel: 'Pelana, Limas, Joglo',
    count: props.counts.estimations_types?.rangkaAtap ?? 0,
    icon: Layers,
    colorClass: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-900/60',
    link: '/estimations?calculation_type=rangkaAtap'
  },
  {
    key: 'kebutuhanAtap',
    label: 'Penutup / Daun Atap',
    sublabel: 'Genteng Metal, Spandek',
    count: props.counts.estimations_types?.kebutuhanAtap ?? 0,
    icon: Sparkles,
    colorClass: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900/60',
    link: '/estimations?calculation_type=kebutuhanAtap'
  },
  {
    key: 'paraPara',
    label: 'Plafon Para-Para',
    sublabel: 'Gantungan Rangka Plafon',
    count: props.counts.estimations_types?.paraPara ?? 0,
    icon: Calculator,
    colorClass: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-900/60',
    link: '/estimations?calculation_type=paraPara'
  },
  {
    key: 'furing',
    label: 'Furing Plafon',
    sublabel: 'Profil Furing 33x15 & 40x20',
    count: props.counts.estimations_types?.furing ?? 0,
    icon: FileSpreadsheet,
    colorClass: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900/60',
    link: '/estimations?calculation_type=furing'
  }
])
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Card 1: Pipeline Status Follow-up Leads -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <PhoneForwarded class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-white">Pipeline Status Follow-up Leads</h3>
              <p class="text-xs text-slate-400">Distribusi respon prospek dan tahapan penawaran</p>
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

        <!-- Status Progress Bars List -->
        <div class="space-y-3">
          <div 
            v-for="st in statusList" 
            :key="st.key"
            class="group"
          >
            <div class="flex items-center justify-between text-xs mb-1">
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
            <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div 
                class="h-full rounded-full transition-all duration-500"
                :class="st.barClass"
                :style="{ width: `${st.percent}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Coordination Hotline Banner -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <div class="flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300 font-medium">
          <PhoneCall class="w-3.5 h-3.5" />
          <span>Hotline Halo KENCANA: 0811-3115-8000</span>
        </div>
        <span class="text-[10px] text-slate-400">Koordinasi 2-Arah Terhubung</span>
      </div>
    </div>

    <!-- Card 2: Distribusi Kategori Kalkulator Atap -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div class="flex items-center space-x-2.5">
            <div class="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calculator class="w-4 h-4" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-white">Kategori Kalkulator Proyek</h3>
              <p class="text-xs text-slate-400">Data permintaan estimasi berdasarkan jenis struktur</p>
            </div>
          </div>
          <span class="text-xs font-bold text-cyan-600 dark:text-cyan-400 font-mono">
            {{ total }} Total
          </span>
        </div>

        <!-- 4 Grid Category Boxes -->
        <div class="grid grid-cols-2 gap-3">
          <router-link
            v-for="t in typeList"
            :key="t.key"
            :to="t.link"
            class="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-cyan-300 dark:hover:border-cyan-700 hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="w-7 h-7 rounded-lg flex items-center justify-center border" :class="t.colorClass">
                  <component :is="t.icon" class="w-3.5 h-3.5" />
                </div>
                <span class="text-lg font-extrabold text-slate-900 dark:text-white font-mono group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                  {{ t.count }}
                </span>
              </div>
              <div class="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                {{ t.label }}
              </div>
              <div class="text-[10px] text-slate-400 mt-0.5 truncate">
                {{ t.sublabel }}
              </div>
            </div>
            <div class="mt-3 text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold flex items-center gap-1 group-hover:underline">
              <span>Filter Data</span>
              <ArrowRight class="w-2.5 h-2.5" />
            </div>
          </router-link>
        </div>
      </div>

      <!-- Public Calculator Simulator Link -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span class="text-[11px] text-slate-400">Ingin mencoba simulasi perhitungan atap?</span>
        <a 
          href="http://localhost:3000/kalkulator-kencana" 
          target="_blank" 
          rel="noopener noreferrer"
          class="text-xs text-cyan-600 dark:text-cyan-400 font-semibold hover:underline inline-flex items-center gap-1"
        >
          <span>Buka Kalkulator Publik</span>
          <ArrowRight class="w-3 h-3" />
        </a>
      </div>
    </div>
  </div>
</template>


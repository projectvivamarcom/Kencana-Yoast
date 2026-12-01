<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Award,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  TrendingUp,
  X,
  Trash2,
  Edit,
  ShieldCheck,
  Target,
  Grid,
  BarChart3,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  RefreshCw,
  Eye,
  Radio,
  FileText,
  Lock
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()

const activeTab = ref<'matrix' | 'kpis' | 'reviews'>('matrix')
const loading = ref(true)

const kpiTargets = ref<any[]>([])
const reviews = ref<any[]>([])
const branches = ref<any[]>([])

// Fase P1 Matrix & Scorecard
const matrixData = ref<any>(null)
const loadingMatrix = ref(false)
const selectedYear = ref(new Date().getFullYear())
const showBranchMetricModal = ref(false)
const savingMetric = ref(false)
const branchMetricForm = ref({
  branch_id: '',
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  revenue_amount: 0,
  baseline_revenue: 0,
  growth_rate_pct: 0,
  transaction_count: 0,
  new_customers_count: 0
})

// Modals
const showKpiModal = ref(false)
const savingKpi = ref(false)
const kpiForm = ref({
  media_type: 'ooh',
  year: new Date().getFullYear(),
  metric_name: '',
  target_value: 95,
  unit: '%',
  weight_percent: 20,
  min_compliance_percent: 85,
  notes: ''
})

const showReviewModal = ref(false)
const savingReview = ref(false)
const reviewForm = ref({
  media_type: 'ooh',
  branch_id: '',
  evaluation_period: `${new Date().getFullYear()}-Q1`,
  kpi_score: 90,
  delivery_rate: 95,
  compliance_rate: 92,
  recommendation: 'maintain',
  notes: ''
})

const recommendationLabels: Record<string, { label: string; class: string }> = {
  maintain: { label: 'Maintain (Pertahankan)', class: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' },
  optimize: { label: 'Optimize (Optimasi Materi)', class: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800' },
  expand: { label: 'Expand (Perluas Alokasi)', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700' },
  rotate: { label: 'Rotate (Rotasi Titik/Program)', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  renegotiate: { label: 'Renegotiate (Negosiasi Ulang)', class: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800' },
  stop: { label: 'Stop (Hentikan Kontrak)', class: 'bg-red-50 text-[#E30613] dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/60' }
}

onMounted(async () => {
  await Promise.all([loadBranches(), fetchGrowthMatrix(), fetchKpis(), fetchReviews()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) {
    console.error('Failed to load branches', err)
  }
}

async function fetchGrowthMatrix() {
  loadingMatrix.value = true
  try {
    matrixData.value = await nmccService.getGrowthMatrix({ year: selectedYear.value })
  } catch (err) {
    console.error('Failed to load growth matrix', err)
  } finally {
    loadingMatrix.value = false
  }
}

async function fetchKpis() {
  loading.value = true
  try {
    kpiTargets.value = await nmccService.getKpis()
  } catch (err) {
    console.error('Failed to fetch KPIs', err)
  } finally {
    loading.value = false
  }
}

async function fetchReviews() {
  try {
    reviews.value = await nmccService.getEvaluations()
  } catch (err) {
    console.error('Failed to fetch evaluation reviews', err)
  }
}

function openCreateKpi() {
  kpiForm.value = {
    media_type: 'ooh',
    year: new Date().getFullYear(),
    metric_name: '',
    target_value: 95,
    unit: '%',
    weight_percent: 20,
    min_compliance_percent: 85,
    notes: ''
  }
  showKpiModal.value = true
}

async function submitKpi() {
  savingKpi.value = true
  try {
    await nmccService.createKpi({
      media_type: kpiForm.value.media_type,
      year: Number(kpiForm.value.year),
      target_name: kpiForm.value.metric_name,
      target_value: Number(kpiForm.value.target_value),
      target_unit: kpiForm.value.unit,
      description: kpiForm.value.notes
    })
    showKpiModal.value = false
    await fetchKpis()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan KPI')
  } finally {
    savingKpi.value = false
  }
}

async function deleteKpi(id: number) {
  if (!confirm('Hapus target KPI ini?')) return
  try {
    await nmccService.deleteKpi(id)
    await fetchKpis()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus KPI')
  }
}

function openCreateReview() {
  reviewForm.value = {
    media_type: 'ooh',
    branch_id: '',
    evaluation_period: `${new Date().getFullYear()}-Q1`,
    kpi_score: 90,
    delivery_rate: 95,
    compliance_rate: 92,
    recommendation: 'maintain',
    notes: ''
  }
  showReviewModal.value = true
}

async function submitReview() {
  savingReview.value = true
  try {
    await nmccService.createEvaluation({
      media_type: reviewForm.value.media_type,
      evaluation_date: new Date().toISOString().slice(0, 10),
      compliance_score: Number(reviewForm.value.compliance_rate),
      effectiveness_score: Number(reviewForm.value.kpi_score),
      recommendation: reviewForm.value.recommendation,
      recommendation_notes: reviewForm.value.notes
    })
    showReviewModal.value = false
    await fetchReviews()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan evaluasi')
  } finally {
    savingReview.value = false
  }
}

function openBranchMetricModal() {
  branchMetricForm.value = {
    branch_id: branches.value[0]?.id || '',
    year: selectedYear.value,
    month: new Date().getMonth() + 1,
    revenue_amount: 0,
    baseline_revenue: 0,
    growth_rate_pct: 0,
    transaction_count: 0,
    new_customers_count: 0
  }
  showBranchMetricModal.value = true
}

async function submitBranchMetric() {
  savingMetric.value = true
  try {
    await nmccService.storeBranchMetrics({
      branch_id: Number(branchMetricForm.value.branch_id),
      year: Number(branchMetricForm.value.year),
      month: Number(branchMetricForm.value.month),
      revenue_amount: Number(branchMetricForm.value.revenue_amount),
      baseline_revenue: Number(branchMetricForm.value.baseline_revenue),
      growth_rate_pct: Number(branchMetricForm.value.growth_rate_pct),
      transaction_count: Number(branchMetricForm.value.transaction_count),
      new_customers_count: Number(branchMetricForm.value.new_customers_count)
    })
    showBranchMetricModal.value = false
    await fetchGrowthMatrix()
    alert('Metrik bisnis cabang berhasil disimpan.')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan data metrik bisnis cabang')
  } finally {
    savingMetric.value = false
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header PageHeader -->
    <PageHeader
      title="Evaluasi Kinerja & Matriks Pertumbuhan Cabang"
      subtitle="Analisis korelasi investasi media terhadap omzet 60 Cabang Kencana, 4-Level Program Scorecard, dan rekomendasi strategis"
      :totalCount="60"
      totalLabel="Total Cabang Dievaluasi"
    >
      <template #actions>
        <template v-if="authStore.canNmccWrite">
          <button
            v-if="activeTab === 'matrix'"
            @click="openBranchMetricModal"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Input Metrik Cabang</span>
          </button>
          <button
            v-else-if="activeTab === 'kpis' && authStore.canNmccApprove"
            @click="openCreateKpi"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Atur Target KPI</span>
          </button>
          <button
            v-else-if="activeTab === 'reviews' && authStore.canNmccApprove"
            @click="openCreateReview"
            class="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Buat Rekomendasi</span>
          </button>
        </template>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>
      <template #right>
        <button
          @click="fetchGrowthMatrix"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-xs cursor-pointer dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-300"
        >
          <RotateCcw class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Segarkan Data</span>
        </button>
      </template>
    </PageHeader>

    <!-- Banner Fase P1 -->
    <div class="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 flex items-start gap-3 text-xs">
      <Layers class="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5" />
      <div>
        <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-700 text-white mr-1.5">FASE P1</span>
        <span class="font-semibold">Modul Evaluasi Performa, Matriks Pertumbuhan &amp; Media Compliance.</span>
        <span class="text-slate-600 dark:text-slate-400 ml-1">{{ matrixData?.disclaimer || 'Angka yang belum memiliki data sumber akan ditampilkan sebagai "belum terukur", bukan nilai fiktif.' }}</span>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-slate-200 dark:border-slate-800 gap-6">
      <button
        @click="activeTab = 'matrix'"
        :class="activeTab === 'matrix' ? 'border-red-600 text-red-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700 font-semibold'"
        class="pb-3 px-1 border-b-2 text-xs flex items-center gap-2 cursor-pointer transition"
      >
        <Grid class="w-4 h-4" />
        <span>Matriks Pertumbuhan 2x2 &amp; Scorecard</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] bg-red-50 text-red-600 border border-red-200 font-semibold dark:bg-red-950/40 dark:border-red-900/60">60 Cabang</span>
      </button>

      <button
        @click="activeTab = 'kpis'"
        :class="activeTab === 'kpis' ? 'border-red-600 text-red-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700 font-semibold'"
        class="pb-3 px-1 border-b-2 text-xs flex items-center gap-2 cursor-pointer transition"
      >
        <Target class="w-4 h-4" />
        <span>Target KPI Media Nasional ({{ kpiTargets.length }})</span>
      </button>

      <button
        @click="activeTab = 'reviews'"
        :class="activeTab === 'reviews' ? 'border-red-600 text-red-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-700 font-semibold'"
        class="pb-3 px-1 border-b-2 text-xs flex items-center gap-2 cursor-pointer transition"
      >
        <ShieldCheck class="w-4 h-4" />
        <span>Evaluasi Kinerja &amp; Rekomendasi ({{ reviews.length }})</span>
      </button>
    </div>

    <!-- TAB 1: 2x2 GROWTH MATRIX & SCORECARD -->
    <div v-if="activeTab === 'matrix'" class="space-y-6">
      <!-- SIGNATURE 4-LEVEL PROGRAM SCORECARD (48x48) -->
      <div v-if="matrixData?.scorecard_4_level" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Level 1: Delivery -->
        <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center shrink-0">
            <CheckCircle class="w-6 h-6" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Level 1: Delivery</p>
            <h3 class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ matrixData.scorecard_4_level.level_1_delivery.score !== null && matrixData.scorecard_4_level.level_1_delivery.score !== undefined ? `${matrixData.scorecard_4_level.level_1_delivery.score}%` : 'belum terukur' }}
            </h3>
            <p class="text-[11px] text-slate-500 mt-1 truncate dark:text-slate-400">{{ matrixData.scorecard_4_level.level_1_delivery.metric }}</p>
          </div>
        </div>

        <!-- Level 2: Exposure -->
        <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <Eye class="w-6 h-6" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Level 2: Exposure</p>
            <h3 class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ matrixData.scorecard_4_level.level_2_exposure.score !== null && matrixData.scorecard_4_level.level_2_exposure.score !== undefined ? `${matrixData.scorecard_4_level.level_2_exposure.score} ${matrixData.scorecard_4_level.level_2_exposure.unit || 'Cabang'}` : 'belum terukur' }}
            </h3>
            <p class="text-[11px] text-slate-500 mt-1 truncate dark:text-slate-400">{{ matrixData.scorecard_4_level.level_2_exposure.metric }}</p>
          </div>
        </div>

        <!-- Level 3: Response -->
        <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0">
            <Radio class="w-6 h-6" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Level 3: Response</p>
            <h3 class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ matrixData.scorecard_4_level.level_3_response.score !== null && matrixData.scorecard_4_level.level_3_response.score !== undefined ? Number(matrixData.scorecard_4_level.level_3_response.score).toLocaleString('id-ID') : 'belum terukur' }}
            </h3>
            <p class="text-[11px] text-slate-500 mt-1 truncate dark:text-slate-400">{{ matrixData.scorecard_4_level.level_3_response.metric }}</p>
          </div>
        </div>

        <!-- Level 4: Business Impact -->
        <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
          <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp class="w-6 h-6" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate dark:text-slate-400">Level 4: Impact</p>
            <h3 class="text-xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight">
              {{ matrixData.scorecard_4_level.level_4_business.score !== null && matrixData.scorecard_4_level.level_4_business.score !== undefined ? `${matrixData.scorecard_4_level.level_4_business.score}%` : 'belum terukur' }}
            </h3>
            <p class="text-[11px] text-emerald-600 mt-1 font-medium truncate">{{ matrixData.scorecard_4_level.level_4_business.metric }}</p>
          </div>
        </div>
      </div>

      <!-- 2x2 Matrix Visual Grid (4 Kuadran Kencana) -->
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 space-y-4">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
              <Grid class="w-4 h-4" />
            </div>
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                Matriks 2x2: Investasi Media vs Pertumbuhan Penjualan Cabang
              </h3>
              <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                Median Split Alokasi: Investasi Media <strong>{{ formatRupiah(matrixData?.median_investment || 0) }}</strong> &bull; Pertumbuhan Omzet Median: <strong>{{ matrixData?.median_growth_pct || 0 }}%</strong>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <select
              v-model="selectedYear"
              @change="fetchGrowthMatrix"
              class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-800 cursor-pointer dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-100"
            >
              <option :value="2024">Tahun 2024</option>
              <option :value="2025">Tahun 2025</option>
              <option :value="2026">Tahun 2026</option>
              <option :value="2027">Tahun 2027</option>
            </select>
            <button
              @click="fetchGrowthMatrix"
              :disabled="loadingMatrix"
              class="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-600 transition cursor-pointer dark:hover:bg-slate-700 dark:text-slate-300"
              title="Refresh matrix"
            >
              <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loadingMatrix }" />
            </button>
          </div>
        </div>

        <!-- 4 Quadrants Grid Box -->
        <div v-if="matrixData?.quadrants" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Kuadran 2: EXPAND (Growth Tinggi, Investasi Rendah) -->
          <div class="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div class="flex justify-between items-start">
              <div>
                <span class="text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                  Kuadran II &bull; Rekomendasi Alokasi
                </span>
                <h4 class="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                  {{ matrixData.quadrants.expand.label }}
                </h4>
                <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                  {{ matrixData.quadrants.expand.description }}
                </p>
              </div>
              <span class="text-xl font-semibold tabular-nums text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                {{ matrixData.quadrants.expand.count }}
              </span>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-2 max-h-32 overflow-y-auto">
              <span
                v-for="b in matrixData.quadrants.expand.branches"
                :key="b.branch_id"
                class="px-2 py-0.5 rounded text-xs font-medium tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {{ b.branch_name }} (+{{ b.growth_rate_pct }}%)
              </span>
            </div>
          </div>

          <!-- Kuadran 1: MAINTAIN / OPTIMIZE (Growth Tinggi, Investasi Tinggi) -->
          <div class="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div class="flex justify-between items-start">
              <div>
                <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  Kuadran I &bull; Hasil Terbukti Efektif
                </span>
                <h4 class="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                  {{ matrixData.quadrants.maintain.label }}
                </h4>
                <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                  {{ matrixData.quadrants.maintain.description }}
                </p>
              </div>
              <span class="text-xl font-semibold tabular-nums text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                {{ matrixData.quadrants.maintain.count }}
              </span>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-2 max-h-32 overflow-y-auto">
              <span
                v-for="b in matrixData.quadrants.maintain.branches"
                :key="b.branch_id"
                class="px-2 py-0.5 rounded text-xs font-medium tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {{ b.branch_name }} (+{{ b.growth_rate_pct }}%)
              </span>
            </div>
          </div>

          <!-- Kuadran 3: GAP CHECK (Growth Rendah, Investasi Rendah) -->
          <div class="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div class="flex justify-between items-start">
              <div>
                <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  Kuadran III &bull; Analisis Potensi Pasar
                </span>
                <h4 class="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                  {{ matrixData.quadrants.optimize.label }}
                </h4>
                <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                  {{ matrixData.quadrants.optimize.description }}
                </p>
              </div>
              <span class="text-xl font-semibold tabular-nums text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                {{ matrixData.quadrants.optimize.count }}
              </span>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-2 max-h-32 overflow-y-auto">
              <span
                v-for="b in matrixData.quadrants.optimize.branches"
                :key="b.branch_id"
                class="px-2 py-0.5 rounded text-xs font-medium tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {{ b.branch_name }} (+{{ b.growth_rate_pct }}%)
              </span>
            </div>
          </div>

          <!-- Kuadran 4: EVALUATE / ROTATE / STOP (Growth Rendah, Investasi Tinggi) -->
          <div class="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div class="flex justify-between items-start">
              <div>
                <span class="text-[10px] font-semibold uppercase tracking-wider text-[#C8102E] bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded border border-red-200 dark:border-red-900/60">
                  Kuadran IV &bull; Tindakan Kritis Diperlukan
                </span>
                <h4 class="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                  {{ matrixData.quadrants.evaluate.label }}
                </h4>
                <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                  {{ matrixData.quadrants.evaluate.description }}
                </p>
              </div>
              <span class="text-xl font-semibold tabular-nums text-[#C8102E] bg-red-50 dark:bg-red-950/40 px-2.5 py-1 rounded border border-red-200 dark:border-red-900/60">
                {{ matrixData.quadrants.evaluate.count }}
              </span>
            </div>

            <div class="flex flex-wrap gap-1.5 pt-2 max-h-32 overflow-y-auto">
              <span
                v-for="b in matrixData.quadrants.evaluate.branches"
                :key="b.branch_id"
                class="px-2 py-0.5 rounded text-xs font-medium tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                {{ b.branch_name }} (+{{ b.growth_rate_pct }}%)
              </span>
            </div>
          </div>
        </div>

        <!-- Top 10 Growth Branches Table -->
        <div v-if="matrixData?.top_10_growth" class="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 class="text-xs font-semibold text-slate-900 dark:text-white uppercase mb-2 flex items-center gap-1.5">
              <ArrowUpRight class="w-4 h-4 text-emerald-600" />
              <span>10 Cabang Pertumbuhan Tertinggi</span>
            </h4>
            <div class="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider dark:text-slate-400">
                  <tr>
                    <th class="p-2.5">Cabang</th>
                    <th class="p-2.5 text-right">Investasi Media</th>
                    <th class="p-2.5 text-right">Growth (%)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="b in matrixData.top_10_growth" :key="b.branch_id" class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td class="p-2.5 font-semibold text-slate-800 dark:text-slate-200">{{ b.branch_name }}</td>
                    <td class="p-2.5 text-right tabular-nums text-slate-600 dark:text-slate-400">{{ formatRupiah(b.media_investment_amount) }}</td>
                    <td class="p-2.5 text-right font-semibold tabular-nums text-emerald-600">+{{ b.growth_rate_pct }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-semibold text-slate-900 dark:text-white uppercase mb-2 flex items-center gap-1.5">
              <ArrowDownRight class="w-4 h-4 text-amber-600" />
              <span>10 Cabang Pertumbuhan Terendah (Prioritas Evaluasi)</span>
            </h4>
            <div class="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-semibold text-[11px] uppercase tracking-wider dark:text-slate-400">
                  <tr>
                    <th class="p-2.5">Cabang</th>
                    <th class="p-2.5 text-right">Investasi Media</th>
                    <th class="p-2.5 text-right">Growth (%)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="b in matrixData.lowest_10_growth" :key="b.branch_id" class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td class="p-2.5 font-semibold text-slate-800 dark:text-slate-200">{{ b.branch_name }}</td>
                    <td class="p-2.5 text-right tabular-nums text-slate-600 dark:text-slate-400">{{ formatRupiah(b.media_investment_amount) }}</td>
                    <td class="p-2.5 text-right font-semibold tabular-nums text-amber-600">+{{ b.growth_rate_pct }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: KPI TARGETS -->
    <div v-else-if="activeTab === 'kpis'" class="space-y-4">
      <div v-if="loading" class="p-8 text-center text-slate-500 dark:text-slate-400">
        Memuat data KPI...
      </div>
      <div v-else-if="kpiTargets.length === 0" class="bg-white dark:bg-slate-900 rounded-lg p-8 text-center text-slate-500 border border-slate-200 dark:border-slate-800 dark:text-slate-400">
        Belum ada target KPI media yang dikonfigurasi.
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="kpi in kpiTargets"
          :key="kpi.id"
          class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5"
        >
          <div class="flex justify-between items-start">
            <span class="px-2 py-0.5 text-[10px] font-semibold uppercase rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {{ kpi.media_type }}
            </span>
            <button @click="deleteKpi(kpi.id)" class="text-slate-400 hover:text-red-600 cursor-pointer">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">{{ kpi.target_name }}</h3>
            <p class="text-xs text-slate-500 mt-0.5 dark:text-slate-400">{{ kpi.description || 'Target standar performa media nasional' }}</p>
          </div>
          <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-baseline">
            <span class="text-xs text-slate-400">Target Sasaran</span>
            <span class="text-lg font-semibold tabular-nums text-slate-900 dark:text-white">{{ kpi.target_value }} {{ kpi.target_unit }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: EVALUATION REVIEWS -->
    <div v-else-if="activeTab === 'reviews'" class="space-y-4">
      <div v-if="reviews.length === 0" class="bg-white dark:bg-slate-900 rounded-lg p-8 text-center text-slate-500 border border-slate-200 dark:border-slate-800 dark:text-slate-400">
        Belum ada review evaluasi performa yang dicatat.
      </div>
      <div v-else class="space-y-2.5">
        <div
          v-for="rev in reviews"
          :key="rev.id"
          class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {{ rev.media_type }}
              </span>
              <span :class="['text-[11px] font-semibold px-2 py-0.5 rounded', recommendationLabels[rev.recommendation]?.class || 'bg-slate-100']">
                {{ recommendationLabels[rev.recommendation]?.label || rev.recommendation }}
              </span>
            </div>
            <p class="text-xs font-semibold text-slate-900 dark:text-white">{{ rev.recommendation_notes || 'Evaluasi kepatuhan dan efektivitas berkala' }}</p>
            <p class="text-[11px] text-slate-400">Tanggal: {{ rev.evaluation_date }}</p>
          </div>
          <div class="flex items-center gap-4 text-xs text-right">
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-semibold">Kepatuhan</span>
              <span class="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{{ rev.compliance_score || 0 }}%</span>
            </div>
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-semibold">Efektivitas</span>
              <span class="text-sm font-semibold tabular-nums text-emerald-600">{{ rev.effectiveness_score || 0 }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL INPUT METRIK BISNIS CABANG (MARKETING INPUT 60 CABANG) -->
    <div v-if="showBranchMetricModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-lg w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 class="w-4 h-4 text-[#C8102E]" />
            <span>Input Metrik Omzet Cabang</span>
          </h2>
          <button @click="showBranchMetricModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitBranchMetric" class="space-y-3.5 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Cabang Kencana *</label>
            <select v-model="branchMetricForm.branch_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tahun *</label>
              <input v-model.number="branchMetricForm.year" type="number" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Bulan</label>
              <input v-model.number="branchMetricForm.month" type="number" min="1" max="12" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Omzet Realisasi (Rp) *</label>
              <input v-model.number="branchMetricForm.revenue_amount" type="number" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Omzet Baseline Target (Rp)</label>
              <input v-model.number="branchMetricForm.baseline_revenue" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tingkat Pertumbuhan Omzet (%) *</label>
            <input v-model.number="branchMetricForm.growth_rate_pct" type="number" step="0.1" required placeholder="Contoh: 15.5" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold tabular-nums" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jumlah Transaksi</label>
              <input v-model.number="branchMetricForm.transaction_count" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Jumlah Pelanggan Baru</label>
              <input v-model.number="branchMetricForm.new_customers_count" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showBranchMetricModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800">Batal</button>
            <button type="submit" :disabled="savingMetric" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
              {{ savingMetric ? 'Menyimpan...' : 'Simpan Metrik' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL CREATE KPI -->
    <div v-if="showKpiModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Target KPI Media Baru</h2>
          <button @click="showKpiModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X class="w-4 h-4" /></button>
        </div>
        <form @submit.prevent="submitKpi" class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media *</label>
            <select v-model="kpiForm.media_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="ooh">Out of Home (OOH)</option>
              <option value="tv">Televisi (TV)</option>
              <option value="radio">Radio Broadcast</option>
              <option value="portal">Portal Online</option>
              <option value="pnt">Papan Nama Toko (PNT)</option>
              <option value="pr">Public Relations</option>
              <option value="hijacking">Hijacking</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Indikator KPI *</label>
            <input v-model="kpiForm.metric_name" type="text" required placeholder="Contoh: Spot Delivery Rate" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Sasaran *</label>
              <input v-model.number="kpiForm.target_value" type="number" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold tabular-nums" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Satuan</label>
              <input v-model="kpiForm.unit" type="text" placeholder="%, Spot, dsb" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan</label>
            <textarea v-model="kpiForm.notes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showKpiModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800">Batal</button>
            <button type="submit" :disabled="savingKpi" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs shadow-2xs">Simpan</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL REVIEW EVALUATION -->
    <div v-if="showReviewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Evaluasi &amp; Rekomendasi Media</h2>
          <button @click="showReviewModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X class="w-4 h-4" /></button>
        </div>
        <form @submit.prevent="submitReview" class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media *</label>
            <select v-model="reviewForm.media_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="ooh">Out of Home (OOH)</option>
              <option value="tv">Televisi (TV)</option>
              <option value="radio">Radio Broadcast</option>
              <option value="portal">Portal Online</option>
              <option value="pnt">Papan Nama Toko (PNT)</option>
              <option value="pr">Public Relations</option>
              <option value="hijacking">Hijacking</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kepatuhan (%)</label>
              <input v-model.number="reviewForm.compliance_rate" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Efektivitas (0-100)</label>
              <input v-model.number="reviewForm.kpi_score" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Rekomendasi Keputusan *</label>
            <select v-model="reviewForm.recommendation" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold">
              <option value="maintain">Maintain (Pertahankan)</option>
              <option value="optimize">Optimize (Optimasi Materi / Slot)</option>
              <option value="expand">Expand (Perluas Alokasi &amp; Budget)</option>
              <option value="rotate">Rotate (Rotasi Titik / Program)</option>
              <option value="renegotiate">Renegotiate (Negosiasi Ulang Vendor)</option>
              <option value="stop">Stop (Hentikan Kontrak)</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Justifikasi</label>
            <textarea v-model="reviewForm.notes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showReviewModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800">Batal</button>
            <button type="submit" :disabled="savingReview" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs shadow-2xs">Simpan Evaluasi</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  BarChart2,
  Users,
  Eye,
  Layers,
  TrendingUp,
  TrendingDown,
  Calendar,
  Save,
  CheckCircle2,
  ExternalLink,
  Award,
  Sparkles,
  RotateCcw
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import PageHeader from '../../components/common/PageHeader.vue'

const loading = ref(true)
const activePlatform = ref('instagram')
const selectedAccountId = ref<number | null>(null)

const analyticsData = ref<any>({
  available_accounts: [],
  account: {},
  summary: {
    followers: 0,
    diff_day: 0,
    diff_week: 0,
    diff_month: 0,
    total_posts: 0,
    total_views: 0,
    profile_visit: 0,
    reach: 0,
    account_engaged: 0,
  },
  timeline: [],
  pillar_performance: [],
  format_performance: [],
  top_content: [],
  notes: {
    evaluation: '',
    action_plan: '',
  },
})

const evalText = ref('')
const actionPlanText = ref('')
const savingNotes = ref(false)
const saveSuccess = ref(false)
const syncingIg = ref(false)

async function syncInstagram() {
  syncingIg.value = true
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('auth_token')
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
    await fetch(`${baseUrl}/admin/socmed/instagram/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    await loadAnalytics()
  } catch (e) {
    console.error('Failed to sync Instagram:', e)
  } finally {
    syncingIg.value = false
  }
}

async function loadAnalytics() {
  loading.value = true
  saveSuccess.value = false
  try {
    const res = await socmedApi.getAccountAnalytics(activePlatform.value, selectedAccountId.value || undefined)
    analyticsData.value = res
    if (res.account?.id) {
      selectedAccountId.value = res.account.id
      activePlatform.value = res.account.platform
    }
    evalText.value = res.notes?.evaluation || ''
    actionPlanText.value = res.notes?.action_plan || ''
  } catch (e) {
    console.error('Failed to load account analytics:', e)
  } finally {
    loading.value = false
  }
}

function onAccountChange() {
  loadAnalytics()
}

function switchPlatform(p: string) {
  activePlatform.value = p
  selectedAccountId.value = null
  loadAnalytics()
}

async function saveEvaluationPlan() {
  if (!analyticsData.value.account?.id) return
  savingNotes.value = true
  saveSuccess.value = false
  try {
    await socmedApi.saveAccountEvaluation({
      account_id: analyticsData.value.account.id,
      evaluation: evalText.value,
      action_plan: actionPlanText.value,
    })
    saveSuccess.value = true
    setTimeout(() => { saveSuccess.value = false }, 3000)
  } catch (e) {
    alert('Gagal menyimpan evaluasi & action plan.')
  } finally {
    savingNotes.value = false
  }
}

function formatNumber(val: number) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}

onMounted(() => {
  loadAnalytics()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Analytics Akun Sosmed"
      subtitle="Pertumbuhan followers, perbandingan periode (hari/minggu/bulan), performa pillar &amp; format, serta evaluasi per akun"
    >
      <template #actions>
        <!-- Platform Tabs -->
        <div class="flex items-center p-1 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            v-for="plat in ['instagram', 'tiktok', 'youtube']"
            :key="plat"
            @click="switchPlatform(plat)"
            class="px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer"
            :class="activePlatform === plat 
              ? 'bg-red-50 text-[#C8102E] dark:bg-red-950/40 dark:text-red-400 font-semibold' 
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
          >
            {{ plat }}
          </button>
        </div>
        <button
          v-if="activePlatform === 'instagram'"
          @click="syncInstagram"
          :disabled="syncingIg"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#C8102E] text-white hover:bg-red-700 disabled:opacity-50 transition-all cursor-pointer"
        >
          {{ syncingIg ? 'Syncing...' : 'Sync Instagram' }}
        </button>
      </template>

      <template #right>
        <!-- Multi-Account Selector -->
        <div class="flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <select
            v-model="selectedAccountId"
            @change="onAccountChange"
            title="Pilih Akun Sosmed"
            class="font-semibold text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none cursor-pointer"
          >
            <option
              v-for="acc in analyticsData.available_accounts || []"
              :key="acc.id"
              :value="acc.id"
            >
              {{ acc.account_name }} ({{ acc.account_handle }}) [{{ acc.platform }}]
            </option>
          </select>
        </div>

        <button
          @click="loadAnalytics"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Followers / Subscribers -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Users class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Followers / Subscribers</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatNumber(analyticsData.summary.followers) }}</div>
          <div class="text-xs text-slate-500 mt-1 flex items-center space-x-1 dark:text-slate-400">
            <span>Hari ini:</span>
            <span
              class="font-semibold"
              :class="analyticsData.summary.diff_day >= 0 ? 'text-emerald-600' : 'text-red-600'"
            >
              {{ analyticsData.summary.diff_day >= 0 ? '+' : '' }}{{ analyticsData.summary.diff_day }}
            </span>
          </div>
        </div>
      </div>

      <!-- Pertumbuhan Minggu Ini -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <TrendingUp class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tumbuh Minggu Ini</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 text-emerald-600">
            {{ analyticsData.summary.diff_week >= 0 ? '+' : '' }}{{ formatNumber(analyticsData.summary.diff_week) }}
          </div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>vs 7 hari lalu</span>
          </div>
        </div>
      </div>

      <!-- Pertumbuhan Bulan Ini -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Calendar class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tumbuh Bulan Ini</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 text-blue-600">
            {{ analyticsData.summary.diff_month >= 0 ? '+' : '' }}{{ formatNumber(analyticsData.summary.diff_month) }}
          </div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>vs 30 hari lalu</span>
          </div>
        </div>
      </div>

      <!-- Total Views & Postingan -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Eye class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Penayangan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatNumber(analyticsData.summary.total_views) }}</div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Dari <strong>{{ analyticsData.summary.total_posts }}</strong> konten terbit</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Performa Pillar & Format Konten -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Performa per Content Pillar -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
          Performa Content Pillar
        </h2>
        <div class="space-y-3">
          <div
            v-for="p in analyticsData.pillar_performance"
            :key="p.pillar_code"
            class="p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
          >
            <div>
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: p.color }"></span>
                <span class="font-semibold text-slate-800 dark:text-slate-200 text-xs">{{ p.pillar_name }}</span>
              </div>
              <p class="text-xs text-slate-400 mt-0.5">
                {{ p.total_posts }} konten &bull; Rata-rata {{ formatNumber(p.avg_views) }} views
              </p>
            </div>
            <div class="text-right">
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md" :style="{ backgroundColor: `${p.color}15`, color: p.color }">
                ER {{ p.avg_engagement_rate }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Performa per Format Konten -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
          Performa Format Konten
        </h2>
        <div class="space-y-3">
          <div
            v-for="f in analyticsData.format_performance"
            :key="f.format"
            class="p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
          >
            <div>
              <div class="font-semibold text-slate-800 dark:text-slate-200 text-xs">{{ f.format }}</div>
              <p class="text-xs text-slate-400 mt-0.5">
                {{ f.count }} konten &bull; Rata-rata {{ formatNumber(f.avg_views) }} views
              </p>
            </div>
            <div class="text-right">
              <span class="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 dark:bg-red-950/40 dark:border-red-900/60">
                ER {{ f.avg_er }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Content List -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2" title="Konten dengan Views & Engagement tertinggi">
          <Award class="w-4 h-4 text-amber-500" />
          <span>Top Konten</span>
        </h2>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b dark:text-slate-400">
            <tr>
              <th class="p-3">Konten</th>
              <th class="p-3">Format</th>
              <th class="p-3">Pillar</th>
              <th class="p-3 text-right">Views</th>
              <th class="p-3 text-right">Likes</th>
              <th class="p-3 text-right">ER</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="top in analyticsData.top_content" :key="top.id" class="hover:bg-slate-50 dark:hover:bg-slate-800">
              <td class="p-3 font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate">{{ top.title }}</td>
              <td class="p-3">{{ top.format }}</td>
              <td class="p-3 font-medium">{{ top.pillar }}</td>
              <td class="p-3 text-right font-semibold">{{ formatNumber(top.views) }}</td>
              <td class="p-3 text-right">{{ formatNumber(top.likes) }}</td>
              <td class="p-3 text-right font-semibold text-rose-600">{{ top.er }}%</td>
              <td class="p-3 text-right">
                <a :href="top.post_url" target="_blank" class="text-rose-600 hover:underline flex items-center justify-end space-x-1">
                  <span>Buka</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Evaluasi & Action Plan (Manual Input Analyst) -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2" v-tooltip.top="'Diisi manual oleh Social Media Analyst'">
          <Sparkles class="w-4 h-4 text-rose-600" />
          <span>Evaluasi &amp; Action Plan</span>
        </h2>

        <button
          @click="saveEvaluationPlan"
          :disabled="savingNotes"
          class="flex items-center space-x-1.5 bg-[#C8102E] hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-xs"
        >
          <Save class="w-4 h-4" />
          <span>{{ savingNotes ? 'Menyimpan...' : 'Simpan Evaluasi' }}</span>
        </button>
      </div>

      <div v-if="saveSuccess" class="p-3 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs flex items-center space-x-2 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
        <CheckCircle2 class="w-4 h-4" />
        <span>Evaluasi berhasil disimpan.</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Evaluasi Performa</label>
          <textarea
            v-model="evalText"
            rows="4"
            placeholder="Catatan konten berhasil, respon audiens, kendala..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-800 dark:text-slate-100"
          ></textarea>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Action Plan</label>
          <textarea
            v-model="actionPlanText"
            rows="4"
            placeholder="Penyesuaian strategi, format, jam posting, tema prioritas..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-hidden text-slate-800 dark:text-slate-100"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

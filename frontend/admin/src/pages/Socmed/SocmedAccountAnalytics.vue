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
  Sparkles
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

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
    <!-- Top Header -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
            <BarChart2 class="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Analytics Akun Sosial Media</span>
              <span v-if="analyticsData.account?.account_handle" class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/50 text-[#E30613] border border-red-200 dark:border-red-800">
                {{ analyticsData.account.account_handle }}
              </span>
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Pertumbuhan followers, perbandingan periode (hari/minggu/bulan), performa pillar &amp; format, serta evaluasi per akun
            </p>
          </div>
        </div>
      </div>

      <!-- Controls: Account Selector & Platform Tabs -->
      <div class="flex items-center gap-3 flex-wrap">
        <!-- Multi-Account Selector -->
        <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
          <span class="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Pilih Akun:</span>
          <select
            v-model="selectedAccountId"
            @change="onAccountChange"
            class="font-bold text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none cursor-pointer"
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

        <!-- Platform Tabs -->
        <div class="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200/60 dark:border-slate-700">
          <button
            v-for="plat in ['instagram', 'tiktok', 'youtube']"
            :key="plat"
            @click="switchPlatform(plat)"
            class="px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all"
            :class="activePlatform === plat 
              ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-2xs font-bold' 
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
          >
            {{ plat }}
          </button>
        </div>
      </div>
    </div>

    <!-- Summary Metrics Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <!-- Followers / Subscribers -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
        <div class="flex items-center justify-between text-slate-400 text-xs">
          <span class="text-[11px] uppercase font-semibold">Followers / Subscribers</span>
          <Users class="w-4 h-4 text-red-600" />
        </div>
        <div class="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
          {{ formatNumber(analyticsData.summary.followers) }}
        </div>
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span class="text-slate-400">Hari ini:</span>
          <span
            class="font-semibold tabular-nums flex items-center space-x-0.5"
            :class="analyticsData.summary.diff_day >= 0 ? 'text-emerald-600' : 'text-red-600'"
          >
            <span>{{ analyticsData.summary.diff_day >= 0 ? '+' : '' }}{{ analyticsData.summary.diff_day }}</span>
          </span>
        </div>
      </div>

      <!-- Perbandingan Minggu Ini vs Minggu Lalu -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
        <div class="flex items-center justify-between text-slate-400 text-xs">
          <span class="text-[11px] uppercase font-semibold">Pertumbuhan Minggu Ini</span>
          <TrendingUp class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="text-2xl font-bold tabular-nums text-emerald-600">
          {{ analyticsData.summary.diff_week >= 0 ? '+' : '' }}{{ formatNumber(analyticsData.summary.diff_week) }}
        </div>
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
          Dibanding 7 hari sebelumnya
        </div>
      </div>

      <!-- Perbandingan Bulan Ini vs Bulan Lalu -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
        <div class="flex items-center justify-between text-slate-400 text-xs">
          <span class="text-[11px] uppercase font-semibold">Pertumbuhan Bulan Ini</span>
          <Calendar class="w-4 h-4 text-blue-600" />
        </div>
        <div class="text-2xl font-bold tabular-nums text-blue-600">
          {{ analyticsData.summary.diff_month >= 0 ? '+' : '' }}{{ formatNumber(analyticsData.summary.diff_month) }}
        </div>
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
          Dibanding 30 hari sebelumnya
        </div>
      </div>

      <!-- Total Post & Total Views -->
      <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1.5">
        <div class="flex items-center justify-between text-slate-400 text-xs">
          <span class="text-[11px] uppercase font-semibold">Total Views &amp; Postingan</span>
          <Eye class="w-4 h-4 text-purple-600" />
        </div>
        <div class="text-xl font-bold tabular-nums text-slate-900 dark:text-white">
          {{ formatNumber(analyticsData.summary.total_views) }} views
        </div>
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Total Konten:</span>
          <span class="font-bold text-slate-700 dark:text-slate-300">{{ analyticsData.summary.total_posts }} postingan</span>
        </div>
      </div>
    </div>

    <!-- Performa Pillar & Format Konten -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Performa per Content Pillar -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white">
          Efektivitas Berdasarkan Content Pillar
        </h2>
        <div class="space-y-3">
          <div
            v-for="p in analyticsData.pillar_performance"
            :key="p.pillar_code"
            class="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
          >
            <div>
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: p.color }"></span>
                <span class="font-bold text-slate-800 dark:text-slate-200 text-xs">{{ p.pillar_name }}</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5">
                {{ p.total_posts }} konten &bull; Rata-rata {{ formatNumber(p.avg_views) }} views
              </p>
            </div>
            <div class="text-right">
              <span class="text-xs font-bold px-2 py-0.5 rounded-md" :style="{ backgroundColor: `${p.color}15`, color: p.color }">
                ER {{ p.avg_engagement_rate }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Performa per Format Konten -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white">
          Efektivitas Berdasarkan Format Konten
        </h2>
        <div class="space-y-3">
          <div
            v-for="f in analyticsData.format_performance"
            :key="f.format"
            class="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
          >
            <div>
              <div class="font-bold text-slate-800 dark:text-slate-200 text-xs">{{ f.format }}</div>
              <p class="text-[11px] text-slate-400 mt-0.5">
                {{ f.count }} konten &bull; Rata-rata {{ formatNumber(f.avg_views) }} views
              </p>
            </div>
            <div class="text-right">
              <span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
                ER {{ f.avg_er }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Top Content List -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Award class="w-4 h-4 text-amber-500" />
          <span>Top Performer Konten (Views &amp; Engagement Tertinggi)</span>
        </h2>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b">
            <tr>
              <th class="p-3">Judul Konten</th>
              <th class="p-3">Format</th>
              <th class="p-3">Pillar</th>
              <th class="p-3 text-right">Views</th>
              <th class="p-3 text-right">Likes</th>
              <th class="p-3 text-right">Engagement Rate</th>
              <th class="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="top in analyticsData.top_content" :key="top.id" class="hover:bg-slate-50">
              <td class="p-3 font-semibold text-slate-800 dark:text-slate-200 max-w-xs truncate">{{ top.title }}</td>
              <td class="p-3">{{ top.format }}</td>
              <td class="p-3 font-medium">{{ top.pillar }}</td>
              <td class="p-3 text-right font-bold">{{ formatNumber(top.views) }}</td>
              <td class="p-3 text-right">{{ formatNumber(top.likes) }}</td>
              <td class="p-3 text-right font-bold text-rose-600">{{ top.er }}%</td>
              <td class="p-3 text-right">
                <a :href="top.post_url" target="_blank" class="text-rose-600 hover:underline flex items-center justify-end space-x-1">
                  <span>Lihat Post</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Evaluasi & Action Plan (Manual Input Analyst) -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Sparkles class="w-4 h-4 text-rose-600" />
            <span>Evaluasi &amp; Action Plan Social Media Analyst</span>
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Ditinjau dan diisi manual oleh Social Media Analyst sesuai alur Profesional Dashboard Excel
          </p>
        </div>

        <button
          @click="saveEvaluationPlan"
          :disabled="savingNotes"
          class="flex items-center space-x-1.5 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs"
        >
          <Save class="w-4 h-4" />
          <span>{{ savingNotes ? 'Menyimpan...' : 'Simpan Evaluasi' }}</span>
        </button>
      </div>

      <div v-if="saveSuccess" class="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs flex items-center space-x-2">
        <CheckCircle2 class="w-4 h-4" />
        <span>Evaluasi dan Action Plan berhasil disimpan untuk akun ini!</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Evaluasi Performa Periode Ini:</label>
          <textarea
            v-model="evalText"
            rows="4"
            placeholder="Analisis mengenai konten yang berhasil, respon audiens, lonjakan followers, serta kendala yang ditemukan..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
          ></textarea>
        </div>

        <div>
          <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Action Plan / Rencana Tindak Lanjut:</label>
          <textarea
            v-model="actionPlanText"
            rows="4"
            placeholder="Rencana penyesuaian strategi, variasi format reels, jam posting optimal, atau tema konten prioritas minggu depan..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
          ></textarea>
        </div>
      </div>
    </div>
  </div>
</template>

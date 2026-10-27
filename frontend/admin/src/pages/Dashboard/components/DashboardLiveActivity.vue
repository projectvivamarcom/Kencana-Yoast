<script setup lang="ts">
import { ref, watch } from 'vue'
import { 
  FileText, 
  Package, 
  Briefcase, 
  Calculator, 
  ArrowRight, 
  ExternalLink,
  Calendar,
  Sparkles,
  UserCheck
} from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  recentArticles: Array<any>
  recentProducts: Array<any>
  recentJobs: Array<any>
  recentApplications: Array<any>
  recentEstimations: Array<any>
  totalApplications?: number
  isHR?: boolean
  isContentWriter?: boolean
  isSuperAdmin?: boolean
  hasPermission?: (perm: string) => boolean
}>(), {
  isHR: false,
  isContentWriter: false,
  isSuperAdmin: false,
})

const activeTab = ref<'articles' | 'products' | 'applications' | 'jobs' | 'estimations'>(
  props.isHR ? 'applications' : 'articles'
)

watch(() => props.isHR, (val) => {
  if (val && (activeTab.value === 'articles' || activeTab.value === 'products' || activeTab.value === 'estimations')) {
    activeTab.value = 'applications'
  }
}, { immediate: true })

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
    <!-- Header with Tabs -->
    <div class="px-5 py-3.5 bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 class="font-bold text-sm text-slate-900 dark:text-white">
          {{ isHR ? 'Aktivitas Rekrutmen & Berkas Pelamar' : 'Aktivitas & Konten Terkini' }}
        </h3>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ isHR ? 'Pantau berkas pelamar masuk, progres review, dan lowongan karir aktif Kencana.' : 'Pantau data terbaru yang masuk dan aktif di ekosistem Kencana.' }}
        </p>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex items-center space-x-1 bg-slate-200/60 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
        <!-- Artikel (Hidden for HR) -->
        <button
          v-if="!isHR && (isSuperAdmin || hasPermission?.('articles.view'))"
          @click="activeTab = 'articles'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
          :class="activeTab === 'articles' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <FileText class="w-3.5 h-3.5" :class="activeTab === 'articles' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Artikel ({{ recentArticles.length }})</span>
        </button>

        <!-- Produk (Hidden for HR) -->
        <button
          v-if="!isHR && (isSuperAdmin || hasPermission?.('products.view'))"
          @click="activeTab = 'products'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
          :class="activeTab === 'products' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Package class="w-3.5 h-3.5" :class="activeTab === 'products' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Produk ({{ recentProducts.length }})</span>
        </button>

        <!-- Pelamar (Visible for HR & Careers) -->
        <button
          v-if="isHR || isSuperAdmin || hasPermission?.('careers.view')"
          @click="activeTab = 'applications'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
          :class="activeTab === 'applications' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <UserCheck class="w-3.5 h-3.5" :class="activeTab === 'applications' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Pelamar ({{ recentApplications.length }})</span>
        </button>

        <!-- Lowongan Karir (Visible for HR & Careers) -->
        <button
          v-if="isHR || isSuperAdmin || hasPermission?.('careers.view')"
          @click="activeTab = 'jobs'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
          :class="activeTab === 'jobs' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Briefcase class="w-3.5 h-3.5" :class="activeTab === 'jobs' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Lowongan ({{ recentJobs.length }})</span>
        </button>

        <!-- Estimasi (Hidden for HR) -->
        <button
          v-if="!isHR && (isSuperAdmin || hasPermission?.('estimations.view'))"
          @click="activeTab = 'estimations'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
          :class="activeTab === 'estimations' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Calculator class="w-3.5 h-3.5" :class="activeTab === 'estimations' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Estimasi ({{ recentEstimations.length }})</span>
        </button>
      </div>
    </div>

    <!-- Tab 1: Articles Content -->
    <div v-if="activeTab === 'articles'" class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">Judul Artikel</th>
            <th class="px-4 py-3">Kategori</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Skor SEO</th>
            <th class="px-4 py-3">Tanggal</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="article in recentArticles" :key="article.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <td class="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100 max-w-xs truncate">
              {{ article.title }}
            </td>
            <td class="px-4 py-3.5 text-slate-600">
              {{ article.category || 'Edukasi' }}
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="article.status?.toLowerCase() === 'published' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-amber-50 text-amber-700 border-amber-200'"
              >
                {{ article.status || 'Draft' }}
              </span>
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2 py-0.5 rounded font-mono font-bold text-[11px]"
                :class="(article.seo_score ?? 0) >= 76 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : (article.seo_score ?? 0) >= 50 
                    ? 'bg-amber-50 text-amber-700' 
                    : 'bg-rose-50 text-rose-700'"
              >
                {{ article.seo_score ?? 60 }}/100
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 text-[11px]">
              {{ formatDate(article.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                to="/posts" 
                class="text-xs text-[#E30613] hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Kelola</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Menampilkan 6 artikel edukasi terbaru</span>
        <router-link to="/posts" class="text-[#E30613] font-semibold hover:underline flex items-center gap-1">
          <span>Lihat Semua Artikel</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 2: Products Content -->
    <div v-else-if="activeTab === 'products'" class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">Nama Produk SNI</th>
            <th class="px-4 py-3">Kategori</th>
            <th class="px-4 py-3">Standar</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Tanggal Rilis</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="prod in recentProducts" :key="prod.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <td class="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
              {{ prod.name }}
            </td>
            <td class="px-4 py-3.5 text-slate-600">
              {{ prod.category?.name || 'Baja Ringan' }}
            </td>
            <td class="px-4 py-3.5 text-emerald-700 font-mono font-medium">
              {{ prod.fields?.sni_standard || 'SNI Terverifikasi' }}
            </td>
            <td class="px-4 py-3.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {{ prod.status || 'Aktif' }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 text-[11px]">
              {{ formatDate(prod.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                to="/products" 
                class="text-xs text-blue-600 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Lihat</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Menampilkan produk katalog pilihan Kencana</span>
        <router-link to="/products" class="text-blue-600 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Produk SNI</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 3: Applications Content -->
    <div v-else-if="activeTab === 'applications'" class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">Nama Pelamar</th>
            <th class="px-4 py-3">Posisi Lowongan</th>
            <th class="px-4 py-3">Kontak</th>
            <th class="px-4 py-3">Status Lamaran</th>
            <th class="px-4 py-3">Tanggal Lamar</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="app in recentApplications" :key="app.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <td class="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
              {{ app.full_name }}
            </td>
            <td class="px-4 py-3.5 text-slate-700 font-medium">
              {{ app.job_title }}
            </td>
            <td class="px-4 py-3.5 text-slate-500 text-[11px]">
              <div>{{ app.email }}</div>
              <div class="text-slate-400">{{ app.phone }}</div>
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize"
                :class="app.status === 'reviewed' 
                  ? 'bg-blue-50 text-blue-700 border-blue-200' 
                  : app.status === 'rejected'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'"
              >
                {{ app.status || 'Pending' }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 text-[11px]">
              {{ formatDate(app.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                :to="`/careers?tab=applicants&applicantId=${app.id}`" 
                class="text-xs text-amber-600 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Review</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Total {{ totalApplications ?? recentApplications.length }} berkas lamaran karir tersimpan</span>
        <router-link to="/careers?tab=applicants" class="text-amber-600 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Pelamar</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 4: Lowongan Karir Content -->
    <div v-else-if="activeTab === 'jobs'" class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">Posisi Lowongan</th>
            <th class="px-4 py-3">Departemen</th>
            <th class="px-4 py-3">Lokasi</th>
            <th class="px-4 py-3">Pelamar</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Tanggal Dibuat</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="job in recentJobs" :key="job.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <td class="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
              <div>{{ job.title }}</div>
              <div class="text-[11px] text-slate-400 font-mono">/karir/{{ job.slug }}</div>
            </td>
            <td class="px-4 py-3.5 text-slate-600 dark:text-slate-300">
              {{ job.department || 'Operasional' }}
            </td>
            <td class="px-4 py-3.5 text-slate-600 dark:text-slate-300">
              {{ job.location || 'Surabaya' }}
            </td>
            <td class="px-4 py-3.5 font-bold text-amber-600 dark:text-amber-400">
              {{ job.applicants_count || 0 }} Pelamar
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize"
                :class="job.status === 'open' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : job.status === 'draft'
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'"
              >
                {{ job.status === 'open' ? 'Aktif (Open)' : job.status }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 text-[11px]">
              {{ formatDate(job.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                :to="`/careers?tab=jobs&jobId=${job.id}`" 
                class="text-xs text-amber-600 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Kelola</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Menampilkan lowongan karir aktif Kencana</span>
        <router-link to="/careers?tab=jobs" class="text-amber-600 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Lowongan</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 5: Estimations Content -->
    <div v-else-if="activeTab === 'estimations'" class="overflow-x-auto">
      <table class="w-full text-xs text-left">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">No. Tiket</th>
            <th class="px-4 py-3">Judul Proyek Estimasi</th>
            <th class="px-4 py-3">Estimasi Biaya</th>
            <th class="px-4 py-3">Status Kontak</th>
            <th class="px-4 py-3">Tanggal Masuk</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="est in recentEstimations" :key="est.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <td class="px-5 py-3.5 font-mono font-bold text-slate-900">
              {{ est.ticket_code || ('EST-000' + est.id) }}
            </td>
            <td class="px-4 py-3.5 text-slate-800 font-medium">
              <div>{{ est.title }}</div>
              <div class="text-[11px] text-slate-400 mt-0.5">{{ est.notes }}</div>
            </td>
            <td class="px-4 py-3.5 text-emerald-700 font-semibold font-mono">
              {{ est.results?.totalSemua ? 'Rp ' + Number(est.results.totalSemua).toLocaleString('id-ID') : 'Rp 18.624.900' }}
            </td>
            <td class="px-4 py-3.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200 uppercase">
                {{ est.contact_status || 'Inbound Halo KENCANA' }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 text-[11px]">
              {{ formatDate(est.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                to="/estimations" 
                class="text-xs text-cyan-600 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Buka</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Estimasi kalkulator atap baja ringan dari website publik</span>
        <router-link to="/estimations" class="text-cyan-600 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Estimasi</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>
  </div>
</template>


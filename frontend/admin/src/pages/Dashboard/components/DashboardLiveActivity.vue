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
  UserCheck,
  MessageCircle,
  PhoneForwarded,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRightCircle,
  ShoppingCart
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
  isTelemarketing?: boolean
  hasPermission?: (perm: string) => boolean
}>(), {
  isHR: false,
  isContentWriter: false,
  isSuperAdmin: false,
  isTelemarketing: false,
})

const getDefaultTab = () => {
  if (props.isTelemarketing) return 'estimations'
  if (props.isHR) return 'applications'
  if (props.isContentWriter) return 'articles'
  if (props.hasPermission?.('articles.view') || props.isSuperAdmin) return 'articles'
  if (props.hasPermission?.('estimations.view')) return 'estimations'
  if (props.hasPermission?.('products.view')) return 'products'
  if (props.hasPermission?.('careers.view')) return 'applications'
  return 'estimations'
}

const activeTab = ref<'articles' | 'products' | 'applications' | 'jobs' | 'estimations'>(getDefaultTab())

watch(() => [props.isHR, props.isTelemarketing], () => {
  activeTab.value = getDefaultTab()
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

// Phone cleaner for WA link
function cleanPhone(phone?: string) {
  if (!phone) return ''
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  } else if (!cleaned.startsWith('62') && cleaned.length >= 8) {
    cleaned = '62' + cleaned
  }
  return cleaned
}

function getWhatsAppUrl(est: any): string | undefined {
  const phone = est.inputs?.client_phone || est.user?.phone
  if (!phone) return undefined
  const phoneFormatted = cleanPhone(phone)
  const name = (est.inputs?.client_name || est.user?.name || '').trim()
  const ticket = est.ticket_code || `EST-${String(est.id).padStart(5, '0')}`
  const text = `Halo Bapak/Ibu ${name} 👋\n\nNo. Tiket: #${ticket}\nTerima kasih telah menggunakan Kalkulator KENCANA. Kami dari Tim KENCANA ingin membantu menindaklanjuti permintaan estimasi material Anda.`
  return `https://api.whatsapp.com/send/?phone=${phoneFormatted}&text=${encodeURIComponent(text)}`
}

const typeBadges: Record<string, { label: string; class: string }> = {
  rangkaAtap: {
    label: 'Rangka Atap',
    class: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60'
  },
  kebutuhanAtap: {
    label: 'Penutup Atap',
    class: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
  },
  paraPara: {
    label: 'Para-Para',
    class: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60'
  },
  furing: {
    label: 'Furing Plafon',
    class: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
  }
}

const statusBadges: Record<string, { label: string; class: string; icon: any }> = {
  inbound_cs: {
    label: 'Dialihkan Halo KENCANA',
    class: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800/60',
    icon: PhoneForwarded
  },
  completed: {
    label: 'Selesai Halo KENCANA',
    class: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60',
    icon: CheckCircle2
  },
  escalated: {
    label: 'Eskalasi ke Sales',
    class: 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800/60 font-bold',
    icon: AlertCircle
  },
  follow_up: {
    label: 'Perlu Follow-up',
    class: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800/60',
    icon: ArrowRightCircle
  },
  order: {
    label: 'Order (SP)',
    class: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-400 dark:border-emerald-700 font-bold',
    icon: ShoppingCart
  },
  pending: {
    label: 'Belum Dihubungi',
    class: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
    icon: Clock
  }
}

function getStatusBadge(status?: string) {
  if (!status || status === 'contacted') {
    return status === 'contacted' ? statusBadges.completed : statusBadges.inbound_cs
  }
  return statusBadges[status] || statusBadges.pending
}

function formatCost(est: any) {
  if (est.order_amount) {
    const num = Number(String(est.order_amount).replace(/[^0-9]/g, ''))
    if (!isNaN(num) && num > 0) {
      return 'Rp ' + num.toLocaleString('id-ID')
    }
    return 'Rp ' + est.order_amount
  }
  if (est.total_cost) {
    return 'Rp ' + Number(est.total_cost).toLocaleString('id-ID')
  }
  if (est.results?.totalSemua) {
    return 'Rp ' + Number(est.results.totalSemua).toLocaleString('id-ID')
  }
  if (est.calculation_type === 'furing') {
    return (est.results?.totalPanjangFuringM || 0) + ' meter'
  }
  if (est.results?.biayaKanalC) {
    return 'Rp ' + Number(est.results.biayaKanalC).toLocaleString('id-ID')
  }
  return '-'
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
    <!-- Header with Tabs -->
    <div class="px-5 py-3.5 bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h3 class="font-bold text-sm text-slate-900 dark:text-white">
          {{ isHR ? 'Aktivitas Rekrutmen & Berkas Pelamar' : isTelemarketing ? 'Daftar Prospek & Estimasi Leads Masuk' : 'Aktivitas & Konten Terkini' }}
        </h3>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          {{ isHR ? 'Pantau berkas pelamar masuk, progres review, dan lowongan karir aktif Kencana.' : isTelemarketing ? 'Pantau data penawaran kalkulator atap publik dan status follow-up prospek pelanggan.' : 'Pantau data terbaru yang masuk dan aktif di ekosistem Kencana.' }}
        </p>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold max-w-full overflow-x-auto no-scrollbar">
        <!-- Artikel (Hidden for HR & Telemarketing) -->
        <button
          v-if="!isHR && !isTelemarketing && (isSuperAdmin || hasPermission?.('articles.view'))"
          @click="activeTab = 'articles'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
          :class="activeTab === 'articles' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <FileText class="w-3.5 h-3.5" :class="activeTab === 'articles' ? 'text-[#E30613] dark:text-red-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Artikel ({{ recentArticles.length }})</span>
        </button>

        <!-- Produk (Hidden for HR & Telemarketing) -->
        <button
          v-if="!isHR && !isTelemarketing && (isSuperAdmin || hasPermission?.('products.view'))"
          @click="activeTab = 'products'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
          :class="activeTab === 'products' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Package class="w-3.5 h-3.5" :class="activeTab === 'products' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Produk ({{ recentProducts.length }})</span>
        </button>

        <!-- Pelamar (Visible for HR & Careers) -->
        <button
          v-if="!isTelemarketing && (isHR || isSuperAdmin || hasPermission?.('careers.view'))"
          @click="activeTab = 'applications'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
          :class="activeTab === 'applications' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <UserCheck class="w-3.5 h-3.5" :class="activeTab === 'applications' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Pelamar ({{ recentApplications.length }})</span>
        </button>

        <!-- Lowongan Karir (Visible for HR & Careers) -->
        <button
          v-if="!isTelemarketing && (isHR || isSuperAdmin || hasPermission?.('careers.view'))"
          @click="activeTab = 'jobs'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
          :class="activeTab === 'jobs' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Briefcase class="w-3.5 h-3.5" :class="activeTab === 'jobs' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Lowongan ({{ recentJobs.length }})</span>
        </button>

        <!-- Estimasi (Hidden for HR) -->
        <button
          v-if="!isHR && (isSuperAdmin || isTelemarketing || hasPermission?.('estimations.view'))"
          @click="activeTab = 'estimations'"
          class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap"
          :class="activeTab === 'estimations' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
        >
          <Calculator class="w-3.5 h-3.5" :class="activeTab === 'estimations' ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500'" />
          <span>Estimasi &amp; Leads ({{ recentEstimations.length }})</span>
        </button>
      </div>
    </div>

    <!-- Tab 1: Articles Content -->
    <div v-if="activeTab === 'articles'" class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[560px]">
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
            <td class="px-4 py-3.5 text-slate-600 dark:text-slate-300">
              {{ article.category || 'Edukasi' }}
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="article.status?.toLowerCase() === 'published' 
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60' 
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60'"
              >
                {{ article.status || 'Draft' }}
              </span>
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2 py-0.5 rounded font-mono font-bold text-[11px]"
                :class="(article.seo_score ?? 0) >= 76 
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400' 
                  : (article.seo_score ?? 0) >= 50 
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400' 
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400'"
              >
                {{ article.seo_score ?? 60 }}/100
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 dark:text-slate-500 text-[11px]">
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
        <span class="text-slate-500 dark:text-slate-400">Menampilkan 6 artikel edukasi terbaru</span>
        <router-link to="/posts" class="text-[#E30613] dark:text-red-400 font-semibold hover:underline flex items-center gap-1">
          <span>Lihat Semua Artikel</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 2: Products Content -->
    <div v-else-if="activeTab === 'products'" class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[560px]">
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
            <td class="px-4 py-3.5 text-slate-600 dark:text-slate-300">
              {{ prod.category?.name || 'Baja Ringan' }}
            </td>
            <td class="px-4 py-3.5 text-emerald-700 dark:text-emerald-400 font-mono font-medium">
              {{ prod.fields?.sni_standard || 'SNI Terverifikasi' }}
            </td>
            <td class="px-4 py-3.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                {{ prod.status || 'Aktif' }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 dark:text-slate-500 text-[11px]">
              {{ formatDate(prod.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                to="/products" 
                class="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Lihat</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500 dark:text-slate-400">Menampilkan produk katalog pilihan Kencana</span>
        <router-link to="/products" class="text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Produk SNI</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 3: Applications Content -->
    <div v-else-if="activeTab === 'applications'" class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[560px]">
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
            <td class="px-4 py-3.5 text-slate-700 dark:text-slate-200 font-medium">
              {{ app.job_title }}
            </td>
            <td class="px-4 py-3.5 text-slate-500 dark:text-slate-400 text-[11px]">
              <div>{{ app.email }}</div>
              <div class="text-slate-400 dark:text-slate-500">{{ app.phone }}</div>
            </td>
            <td class="px-4 py-3.5">
              <span 
                class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border capitalize"
                :class="app.status === 'reviewed' 
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60' 
                  : app.status === 'rejected'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'"
              >
                {{ app.status || 'Pending' }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 dark:text-slate-500 text-[11px]">
              {{ formatDate(app.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                :to="`/careers?tab=applicants&applicantId=${app.id}`" 
                class="text-xs text-amber-600 dark:text-amber-400 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Review</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500 dark:text-slate-400">Total {{ totalApplications ?? recentApplications.length }} berkas lamaran karir tersimpan</span>
        <router-link to="/careers?tab=applicants" class="text-amber-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Pelamar</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 4: Lowongan Karir Content -->
    <div v-else-if="activeTab === 'jobs'" class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[560px]">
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
              <div class="text-[11px] text-slate-400 dark:text-slate-500 font-mono">/karir/{{ job.slug }}</div>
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
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60' 
                  : job.status === 'draft'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'"
              >
                {{ job.status === 'open' ? 'Aktif (Open)' : job.status }}
              </span>
            </td>
            <td class="px-4 py-3.5 text-slate-400 dark:text-slate-500 text-[11px]">
              {{ formatDate(job.created_at) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <router-link 
                :to="`/careers?tab=jobs&jobId=${job.id}`" 
                class="text-xs text-amber-600 dark:text-amber-400 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <span>Kelola</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500 dark:text-slate-400">Menampilkan lowongan karir aktif Kencana</span>
        <router-link to="/careers?tab=jobs" class="text-amber-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Lowongan</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>

    <!-- Tab 5: Estimations Content -->
    <div v-else-if="activeTab === 'estimations'" class="overflow-x-auto">
      <table class="w-full text-xs text-left min-w-[640px]">
        <thead class="bg-slate-50/50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th class="px-5 py-3">No. Tiket</th>
            <th class="px-4 py-3">Pemohon &amp; Kontak</th>
            <th class="px-4 py-3">Kategori &amp; Proyek</th>
            <th class="px-4 py-3">Nilai Estimasi / SP</th>
            <th class="px-4 py-3">Status Kontak</th>
            <th class="px-4 py-3">Tanggal Masuk</th>
            <th class="px-5 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr v-for="est in recentEstimations" :key="est.id" class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
            <!-- No. Tiket -->
            <td class="px-5 py-3.5 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
              <span class="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px]">
                {{ est.ticket_code || ('EST-' + String(est.id).padStart(5, '0')) }}
              </span>
            </td>

            <!-- Pemohon & Kontak -->
            <td class="px-4 py-3.5">
              <div class="font-semibold text-slate-900 dark:text-white capitalize">
                {{ est.inputs?.client_name || est.user?.name || 'Tamu Website' }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 font-mono">
                <span v-if="est.inputs?.client_phone || est.user?.phone" class="text-slate-600 dark:text-slate-300">
                  {{ est.inputs?.client_phone || est.user?.phone }}
                </span>
                <span v-else class="text-slate-400 italic">Tanpa nomor telepon</span>
                <a 
                  v-if="getWhatsAppUrl(est)" 
                  :href="getWhatsAppUrl(est)" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  class="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition-colors inline-flex items-center"
                  title="Hubungi via WhatsApp"
                >
                  <MessageCircle class="w-3.5 h-3.5" />
                </a>
              </div>
            </td>

            <!-- Kategori & Proyek -->
            <td class="px-4 py-3.5 max-w-xs">
              <div class="flex items-center gap-1.5 mb-1">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-semibold border"
                  :class="typeBadges[est.calculation_type]?.class || 'bg-slate-50 text-slate-600 border-slate-200'"
                >
                  {{ typeBadges[est.calculation_type]?.label || est.calculation_type }}
                </span>
                <span v-if="est.inputs?.roofType" class="text-[10px] text-slate-500 font-medium">
                  ({{ est.inputs.roofType }})
                </span>
              </div>
              <div class="text-[11px] text-slate-700 dark:text-slate-300 truncate font-medium">
                {{ est.title || 'Penawaran Estimasi Kencana' }}
              </div>
            </td>

            <!-- Nilai Estimasi / Order SP -->
            <td class="px-4 py-3.5 whitespace-nowrap">
              <div v-if="est.contact_status === 'order' && est.order_amount" class="text-emerald-700 dark:text-emerald-400 font-bold font-mono">
                {{ formatCost(est) }}
                <div v-if="est.sp_number" class="text-[10px] text-emerald-600 font-sans font-normal">
                  SP: {{ est.sp_number }}
                </div>
              </div>
              <div v-else class="text-slate-900 dark:text-slate-100 font-semibold font-mono">
                {{ formatCost(est) }}
              </div>
            </td>

            <!-- Status Kontak -->
            <td class="px-4 py-3.5 whitespace-nowrap">
              <span 
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border shadow-2xs"
                :class="getStatusBadge(est.contact_status).class"
              >
                <component :is="getStatusBadge(est.contact_status).icon" class="w-3 h-3" />
                <span>{{ getStatusBadge(est.contact_status).label }}</span>
              </span>
            </td>

            <!-- Tanggal Masuk -->
            <td class="px-4 py-3.5 text-slate-400 text-[11px] whitespace-nowrap">
              {{ formatDate(est.created_at) }}
            </td>

            <!-- Aksi -->
            <td class="px-5 py-3.5 text-right whitespace-nowrap">
              <div class="inline-flex items-center space-x-1.5">
                <a
                  v-if="getWhatsAppUrl(est)"
                  :href="getWhatsAppUrl(est)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors"
                  title="Follow-up via WhatsApp"
                >
                  <MessageCircle class="w-3.5 h-3.5" />
                </a>
                <router-link 
                  to="/estimations" 
                  class="px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>Buka</span>
                  <ArrowRight class="w-3 h-3" />
                </router-link>
              </div>
            </td>
          </tr>
          <tr v-if="!recentEstimations || recentEstimations.length === 0">
            <td colspan="7" class="py-12 text-center text-slate-400 text-xs">
              <Calculator class="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <div>Belum ada data penawaran estimasi yang tersimpan.</div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="p-3 bg-slate-50/60 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs px-5">
        <span class="text-slate-500">Menampilkan data estimasi &amp; leads kalkulator Kencana terbaru</span>
        <router-link to="/estimations" class="text-cyan-600 font-semibold hover:underline flex items-center gap-1">
          <span>Kelola Semua Estimasi &amp; Leads</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </router-link>
      </div>
    </div>
  </div>
</template>


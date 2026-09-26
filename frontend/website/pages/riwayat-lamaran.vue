<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCareerProfile } from '~/composables/useCareerProfile'
import type { JobApplication } from '~/composables/useCareerProfile'
import { useMemberAuth } from '~/composables/useMemberAuth'

definePageMeta({ layout: 'default' })

useSeoMeta({
  title: 'Riwayat Lamaran Saya — PT Kencana Maju Bersama',
  description: 'Pantau status semua lamaran pekerjaan Anda di PT Kencana Maju Bersama.',
})

const { isLoggedIn, openAuthModal, initAuth } = useMemberAuth()
const { fetchApplications, fetchApplication } = useCareerProfile()

// ── State ──────────────────────────────────────────────────
const applications = ref<JobApplication[]>([])
const stats = ref<Record<string, number>>({})
const isLoading = ref(true)
const activeFilter = ref<string>('all')
const selectedApp = ref<JobApplication | null>(null)
const isDrawerOpen = ref(false)
const isDetailLoading = ref(false)

// ── Pipeline steps config ──────────────────────────────────
const pipelineSteps = ['pending', 'reviewed', 'interview', 'offering', 'accepted']

const statusConfig: Record<string, { label: string; color: string; icon: string; bg: string; border: string; leftBorder: string }> = {
  pending:  { label: 'Menunggu Review',          color: 'text-slate-600',  icon: '⏳', bg: 'bg-slate-100',   border: 'border-slate-200', leftBorder: 'border-l-slate-400' },
  reviewed: { label: 'Seleksi Berkas',           color: 'text-indigo-600', icon: '📋', bg: 'bg-indigo-50',   border: 'border-indigo-200', leftBorder: 'border-l-indigo-500' },
  interview:{ label: 'Dijadwalkan Interview',    color: 'text-amber-600',  icon: '🗓️', bg: 'bg-amber-50',    border: 'border-amber-200', leftBorder: 'border-l-amber-500' },
  offering: { label: 'Penawaran (Offering)',     color: 'text-sky-600',    icon: '📩', bg: 'bg-sky-50',      border: 'border-sky-200', leftBorder: 'border-l-sky-500' },
  accepted: { label: 'Diterima',                 color: 'text-green-600',  icon: '✅', bg: 'bg-green-50',    border: 'border-green-200', leftBorder: 'border-l-green-500' },
  rejected: { label: 'Tidak Lolos',              color: 'text-red-600',    icon: '❌', bg: 'bg-red-50',      border: 'border-red-200', leftBorder: 'border-l-red-500' },
}

const pipelineIndex = (status: string) => {
  if (status === 'rejected') return -1
  return pipelineSteps.indexOf(status)
}

const getStepState = (step: string, appStatus: string) => {
  if (appStatus === 'rejected') {
    const rejectedAt = pipelineSteps.indexOf('interview')
    const stepIdx = pipelineSteps.indexOf(step)
    if (stepIdx < rejectedAt) return 'done'
    if (step === 'interview') return 'rejected'
    return 'pending'
  }
  const appIdx = pipelineIndex(appStatus)
  const stepIdx = pipelineSteps.indexOf(step)
  if (step === 'accepted' && appStatus === 'accepted') return 'accepted'
  if (stepIdx < appIdx) return 'done'
  if (stepIdx === appIdx) return 'active'
  return 'pending'
}

// ── Filtered applications ──────────────────────────────────
const filteredApps = computed(() => {
  if (activeFilter.value === 'all') return applications.value
  return applications.value.filter(a => a.status === activeFilter.value)
})

// ── Fetch ──────────────────────────────────────────────────
const loadApplications = async () => {
  isLoading.value = true
  try {
    const res = await fetchApplications()
    applications.value = res.data
    stats.value = res.stats
  } catch {
    applications.value = []
  } finally {
    isLoading.value = false
  }
}

const openDrawer = async (app: JobApplication) => {
  selectedApp.value = app
  isDrawerOpen.value = true
  isDetailLoading.value = true
  try {
    const detail = await fetchApplication(app.id)
    selectedApp.value = detail
  } catch {}
  isDetailLoading.value = false
}

const closeDrawer = () => {
  isDrawerOpen.value = false
  setTimeout(() => { selectedApp.value = null }, 300)
}

// ── Format helpers ─────────────────────────────────────────
const formatDate = (d?: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}
const formatDatetime = (d?: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
}

// ── Timeline generator ─────────────────────────────────────
const getTimeline = (app: JobApplication) => {
  const events = []
  events.push({ icon: '🚀', label: 'Lamaran Dikirim', desc: `Anda melamar posisi "${app.job_title}".`, time: app.created_at, color: 'bg-slate-100' })
  if (['reviewed','interview','offering','accepted','rejected'].includes(app.status)) {
    events.unshift({ icon: '📋', label: 'Berkas Sedang Ditinjau', desc: 'Lamaran Anda diterima dan sedang ditinjau oleh tim HR KMB.', time: app.updated_at, color: 'bg-indigo-50' })
  }
  if (['interview','offering','accepted'].includes(app.status)) {
    events.unshift({ icon: '🗓️', label: 'Interview Dijadwalkan', desc: `${formatDatetime(app.interview_at)} · ${app.interview_location}`, time: app.updated_at, color: 'bg-amber-50' })
  }
  if (app.status === 'offering') {
    events.unshift({ icon: '📩', label: 'Penawaran Dikirimkan', desc: 'Tim HR KMB mengirimkan penawaran kerja. Cek email Anda.', time: app.updated_at, color: 'bg-sky-50' })
  }
  if (app.status === 'accepted') {
    events.unshift({ icon: '🎉', label: 'Lamaran Diterima!', desc: 'Selamat! Anda resmi bergabung bersama KMB. Cek email untuk onboarding.', time: app.updated_at, color: 'bg-green-50' })
  }
  if (app.status === 'rejected') {
    events.unshift({ icon: '📩', label: 'Pemberitahuan Dikirim', desc: app.rejection_reason || 'Kami akan terus mencari kandidat yang sesuai dengan kebutuhan KMB.', time: app.updated_at, color: 'bg-red-50' })
  }
  return events
}

onMounted(async () => {
  initAuth()
  if (!isLoggedIn.value) {
    openAuthModal({
      title: 'Masuk untuk Melihat Riwayat Lamaran',
      onSuccess: async () => {
        await loadApplications()
      },
    })
    return
  }
  await loadApplications()
})

watch(isLoggedIn, async (val) => {
  if (val) {
    await loadApplications()
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-100">

    <!-- Breadcrumb -->
    <div class="bg-white border-b border-slate-200 mt-16">
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center gap-2 text-sm text-slate-500">
        <NuxtLink to="/karir" class="text-red-600 font-semibold hover:underline">Karir</NuxtLink>
        <span>›</span>
        <span class="text-slate-700 font-bold">Riwayat Lamaran Saya</span>
      </div>
    </div>

    <div class="max-w-5xl mx-auto px-4 py-6">

      <!-- Page Header -->
      <div class="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Riwayat Lamaran Saya</h1>
          <p class="text-sm text-slate-500 mt-1">Pantau status setiap lamaran yang telah Anda kirimkan ke PT Kencana Maju Bersama.</p>
        </div>
        <NuxtLink to="/karir" class="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition-colors shadow-sm">
          🔍 Cari Lowongan Baru
        </NuxtLink>
      </div>

      <!-- Stats Row -->
      <div class="grid grid-cols-3 md:grid-cols-6 gap-3 mb-5">
        <div v-for="s in [
          { key: 'total', label: 'Total', color: 'text-slate-900' },
          { key: 'accepted', label: '✅ Diterima', color: 'text-green-600' },
          { key: 'interview', label: '🗓️ Interview', color: 'text-amber-600' },
          { key: 'reviewed', label: '📋 Seleksi', color: 'text-indigo-600' },
          { key: 'pending', label: '⏳ Menunggu', color: 'text-slate-500' },
          { key: 'rejected', label: '❌ Ditolak', color: 'text-red-600' },
        ]" :key="s.key" class="bg-white rounded-xl border border-slate-200 p-3 shadow-sm text-center">
          <div :class="['text-2xl font-extrabold', s.color]">{{ stats[s.key] ?? 0 }}</div>
          <div class="text-xs text-slate-400 mt-0.5 font-semibold">{{ s.label }}</div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="flex gap-2 mb-5 flex-wrap">
        <button
          v-for="f in [
            { key: 'all', label: `Semua (${stats.total ?? 0})` },
            { key: 'pending', label: '⏳ Menunggu' },
            { key: 'reviewed', label: '📋 Seleksi Berkas' },
            { key: 'interview', label: '🗓️ Interview' },
            { key: 'offering', label: '📩 Offering' },
            { key: 'accepted', label: '✅ Diterima' },
            { key: 'rejected', label: '❌ Ditolak' },
          ]" :key="f.key"
          :class="['px-3 py-1.5 rounded-full text-xs font-bold border transition-colors', activeFilter === f.key ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50']"
          @click="activeFilter = f.key"
        >{{ f.label }}</button>
      </div>

      <!-- Loading -->
      <div v-if="isLoading" class="bg-white rounded-2xl p-16 text-center border border-slate-200">
        <div class="text-4xl mb-3">⏳</div>
        <div class="text-slate-400 font-semibold">Memuat riwayat lamaran...</div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!filteredApps.length" class="bg-white rounded-2xl p-16 text-center border border-slate-200">
        <div class="text-5xl mb-4">📭</div>
        <div class="text-lg font-bold text-slate-800 mb-2">
          {{ activeFilter === 'all' ? 'Belum Ada Lamaran' : 'Tidak ada lamaran di kategori ini' }}
        </div>
        <p class="text-sm text-slate-400 mb-5">
          {{ activeFilter === 'all' ? 'Anda belum pernah melamar lowongan. Lengkapi profil karir Anda untuk mulai melamar.' : 'Coba pilih filter lain.' }}
        </p>
        <div class="flex gap-3 justify-center">
          <NuxtLink to="/profil-karir" class="px-4 py-2.5 border border-red-600 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors">
            📝 Lengkapi Profil Karir
          </NuxtLink>
          <NuxtLink to="/karir" class="px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors">
            🔍 Cari Lowongan
          </NuxtLink>
        </div>
      </div>

      <!-- Application Cards -->
      <div v-else class="space-y-4">
        <div
          v-for="app in filteredApps" :key="app.id"
          :class="['bg-white rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-all border-l-4', statusConfig[app.status]?.leftBorder]"
          @click="openDrawer(app)"
        >
          <div class="p-5">
            <!-- Header -->
            <div class="flex items-start justify-between gap-3 mb-4">
              <div>
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <h3 class="text-base font-extrabold text-slate-900">{{ app.job_title }}</h3>
                  <span :class="['inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border', statusConfig[app.status]?.bg, statusConfig[app.status]?.color, statusConfig[app.status]?.border]">
                    {{ statusConfig[app.status]?.icon }} {{ statusConfig[app.status]?.label }}
                  </span>
                </div>
                <div class="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                  <span v-if="app.job_posting?.department">🏢 {{ app.job_posting.department }}</span>
                  <span v-if="app.job_posting?.location">📍 {{ app.job_posting.location }}</span>
                  <span v-if="app.job_posting?.type">💼 {{ app.job_posting.type }}</span>
                </div>
                <div class="text-xs text-slate-400 mt-1">Dilamar: {{ formatDate(app.created_at) }}</div>
              </div>
              <div class="text-xs text-slate-400 flex-shrink-0">Lihat Detail →</div>
            </div>

            <!-- Pipeline Visualization -->
            <div class="bg-slate-50 rounded-xl px-4 py-3">
              <div class="flex items-center">
                <template v-for="(step, idx) in pipelineSteps" :key="step">
                  <!-- Step -->
                  <div class="flex flex-col items-center flex-1 min-w-0">
                    <div :class="[
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold z-10 relative',
                      getStepState(step, app.status) === 'done'     ? 'bg-green-500 text-white' :
                      getStepState(step, app.status) === 'active'   ? 'bg-red-600 text-white ring-4 ring-red-100' :
                      getStepState(step, app.status) === 'accepted' ? 'bg-green-500 text-white ring-4 ring-green-100' :
                      getStepState(step, app.status) === 'rejected' ? 'bg-red-500 text-white' :
                      'bg-slate-200 text-slate-400'
                    ]">
                      {{ getStepState(step, app.status) === 'done' || getStepState(step, app.status) === 'accepted' ? '✓' :
                         getStepState(step, app.status) === 'active' ? '→' :
                         getStepState(step, app.status) === 'rejected' ? '✗' : '○' }}
                    </div>
                    <div :class="[
                      'text-center mt-1 truncate w-full px-1 text-xs',
                      getStepState(step, app.status) === 'done'     ? 'text-green-600 font-bold' :
                      getStepState(step, app.status) === 'active'   ? 'text-red-600 font-extrabold' :
                      getStepState(step, app.status) === 'accepted' ? 'text-green-600 font-extrabold' :
                      'text-slate-400'
                    ]">
                      {{ { pending: 'Dikirim', reviewed: 'Seleksi', interview: 'Interview', offering: 'Offering', accepted: 'Diterima' }[step] }}
                    </div>
                  </div>
                  <!-- Line between steps -->
                  <div v-if="idx < pipelineSteps.length - 1" :class="[
                    'h-0.5 flex-1 mx-0 -mt-4',
                    pipelineIndex(app.status) > idx ? 'bg-green-400' : 'bg-slate-200'
                  ]" />
                </template>
              </div>
            </div>

            <!-- Status-specific banners -->
            <div v-if="app.status === 'accepted'" class="mt-3 bg-green-50 border border-green-200 rounded-xl p-3 flex items-start gap-2 text-sm">
              <span class="text-lg">🎉</span>
              <div>
                <div class="font-bold text-green-700">Selamat! Lamaran Anda diterima.</div>
                <div class="text-xs text-green-600 mt-0.5">Silakan cek email untuk informasi onboarding. Hubungi HR KMB jika ada pertanyaan.</div>
              </div>
            </div>
            <div v-else-if="app.status === 'interview' && app.interview_at" class="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
              <div class="font-bold text-amber-700 text-sm mb-1">🗓️ Jadwal Interview</div>
              <div class="text-xs text-amber-600">
                {{ formatDatetime(app.interview_at) }}<br>
                📍 {{ app.interview_location }}
              </div>
              <div class="flex gap-2 mt-2">
                <button class="text-xs px-3 py-1.5 bg-amber-500 text-white rounded-lg font-bold" @click.stop>📅 Simpan ke Kalender</button>
              </div>
            </div>
            <div v-else-if="app.status === 'rejected'" class="mt-3 bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-sm">
              <span class="text-lg">📩</span>
              <div>
                <div class="font-bold text-red-700">Lamaran tidak berhasil pada tahap ini.</div>
                <div class="text-xs text-red-500 mt-0.5">Jangan menyerah — pantau terus lowongan KMB yang sesuai dengan keahlian Anda.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════ DETAIL DRAWER ════════ -->
    <Transition name="drawer-overlay">
      <div v-if="isDrawerOpen" class="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" @click="closeDrawer" />
    </Transition>

    <Transition name="drawer-slide">
      <div v-if="isDrawerOpen" class="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col overflow-hidden">

        <!-- Drawer Header -->
        <div class="bg-slate-900 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <div class="text-white font-extrabold text-base">{{ selectedApp?.job_title }}</div>
            <div class="text-slate-400 text-xs mt-0.5">{{ selectedApp?.job_posting?.department }} · {{ selectedApp?.job_posting?.location }}</div>
          </div>
          <button @click="closeDrawer" class="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white transition-colors">✕</button>
        </div>

        <!-- Drawer Content -->
        <div class="flex-1 overflow-y-auto">

          <!-- Loading -->
          <div v-if="isDetailLoading" class="flex items-center justify-center py-20">
            <div class="text-3xl animate-pulse">⏳</div>
          </div>

          <template v-else-if="selectedApp">

            <!-- Status Badge -->
            <div class="px-5 py-4 border-b border-slate-100">
              <span :class="['inline-flex items-center gap-2 text-sm font-bold px-3 py-1.5 rounded-full border', statusConfig[selectedApp.status]?.bg, statusConfig[selectedApp.status]?.color, statusConfig[selectedApp.status]?.border]">
                {{ statusConfig[selectedApp.status]?.icon }} {{ statusConfig[selectedApp.status]?.label }}
              </span>
            </div>

            <!-- Pipeline -->
            <div class="px-5 py-4 border-b border-slate-100">
              <div class="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">Progress Lamaran</div>
              <div class="flex items-center">
                <template v-for="(step, idx) in pipelineSteps" :key="step">
                  <div class="flex flex-col items-center flex-1 min-w-0">
                    <div :class="[
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold z-10',
                      getStepState(step, selectedApp.status) === 'done'     ? 'bg-green-500 text-white' :
                      getStepState(step, selectedApp.status) === 'active'   ? 'bg-red-600 text-white ring-4 ring-red-100' :
                      getStepState(step, selectedApp.status) === 'accepted' ? 'bg-green-500 text-white ring-4 ring-green-100' :
                      getStepState(step, selectedApp.status) === 'rejected' ? 'bg-red-500 text-white' :
                      'bg-slate-200 text-slate-400'
                    ]">
                      {{ getStepState(step, selectedApp.status) === 'done' || getStepState(step, selectedApp.status) === 'accepted' ? '✓' :
                         getStepState(step, selectedApp.status) === 'active' ? '→' :
                         getStepState(step, selectedApp.status) === 'rejected' ? '✗' : '○' }}
                    </div>
                    <div class="text-center mt-1 text-xs truncate w-full px-1" :class="[
                      getStepState(step, selectedApp.status) === 'done'     ? 'text-green-600 font-bold' :
                      getStepState(step, selectedApp.status) === 'active'   ? 'text-red-600 font-extrabold' :
                      getStepState(step, selectedApp.status) === 'accepted' ? 'text-green-600 font-extrabold' :
                      'text-slate-400'
                    ]">
                      {{ { pending: 'Dikirim', reviewed: 'Seleksi', interview: 'Interview', offering: 'Offering', accepted: 'Diterima' }[step] }}
                    </div>
                  </div>
                  <div v-if="idx < pipelineSteps.length - 1" :class="['h-0.5 flex-1 -mt-5', pipelineIndex(selectedApp.status) > idx ? 'bg-green-400' : 'bg-slate-200']" />
                </template>
              </div>
            </div>

            <!-- Interview Info -->
            <div v-if="selectedApp.status === 'interview' && selectedApp.interview_at" class="mx-4 my-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div class="text-sm font-bold text-amber-700 mb-3">🗓️ Jadwal Interview</div>
              <div class="grid grid-cols-2 gap-2 mb-3">
                <div class="bg-white rounded-lg p-2.5 border border-amber-200">
                  <div class="text-xs text-slate-400 font-bold uppercase">Tanggal</div>
                  <div class="text-sm font-bold text-slate-800 mt-0.5">{{ formatDate(selectedApp.interview_at) }}</div>
                </div>
                <div class="bg-white rounded-lg p-2.5 border border-amber-200">
                  <div class="text-xs text-slate-400 font-bold uppercase">Waktu</div>
                  <div class="text-sm font-bold text-slate-800 mt-0.5">{{ new Date(selectedApp.interview_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }} WIB</div>
                </div>
                <div class="bg-white rounded-lg p-2.5 border border-amber-200 col-span-2">
                  <div class="text-xs text-slate-400 font-bold uppercase">Lokasi</div>
                  <div class="text-sm font-bold text-slate-800 mt-0.5">{{ selectedApp.interview_location }}</div>
                </div>
              </div>
              <div class="flex gap-2">
                <button class="flex-1 py-2 bg-amber-500 text-white text-xs font-bold rounded-lg">📅 Simpan ke Kalender</button>
                <button class="flex-1 py-2 bg-white text-amber-700 text-xs font-bold rounded-lg border border-amber-300">💬 Chat HR via WA</button>
              </div>
            </div>

            <!-- Accepted Banner -->
            <div v-if="selectedApp.status === 'accepted'" class="mx-4 my-4 bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
              <span class="text-2xl">🎉</span>
              <div>
                <div class="text-sm font-bold text-green-700">Selamat! Lamaran Anda diterima.</div>
                <div class="text-xs text-green-600 mt-1">Cek email Anda untuk informasi selanjutnya. Hubungi HR KMB untuk konfirmasi onboarding.</div>
                <button class="mt-2 px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg">📧 Hubungi HR via Email</button>
              </div>
            </div>

            <!-- Rejected Banner -->
            <div v-if="selectedApp.status === 'rejected'" class="mx-4 my-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <span class="text-2xl">📩</span>
              <div>
                <div class="text-sm font-bold text-red-700">Lamaran tidak berhasil pada tahap ini.</div>
                <div v-if="selectedApp.rejection_reason" class="text-xs text-red-500 mt-1">{{ selectedApp.rejection_reason }}</div>
                <div class="text-xs text-red-500 mt-1">Jangan menyerah — pantau terus lowongan KMB yang sesuai!</div>
                <NuxtLink to="/karir" class="mt-2 inline-block px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg">🔍 Cari Lowongan Lain</NuxtLink>
              </div>
            </div>

            <!-- Timeline -->
            <div class="px-5 py-4 border-t border-slate-100">
              <div class="text-xs font-bold text-slate-500 mb-4 uppercase tracking-wider">📜 Riwayat Aktivitas</div>
              <div class="space-y-4">
                <div v-for="(event, idx) in getTimeline(selectedApp)" :key="idx" class="flex gap-3 relative">
                  <div v-if="idx < getTimeline(selectedApp).length - 1" class="absolute left-4 top-7 bottom-0 w-0.5 bg-slate-100" />
                  <div :class="['w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm z-10 border border-slate-100', event.color]">
                    {{ event.icon }}
                  </div>
                  <div class="flex-1 pt-0.5">
                    <div class="text-sm font-bold text-slate-800">{{ event.label }}</div>
                    <div class="text-xs text-slate-500 mt-0.5">{{ event.desc }}</div>
                    <div class="text-xs text-slate-400 mt-1">{{ formatDatetime(event.time) }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Summary -->
            <div class="px-5 py-4 border-t border-slate-100">
              <div class="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">📋 Ringkasan Lamaran</div>
              <div class="space-y-2">
                <div v-for="row in [
                  { label: 'Posisi', value: selectedApp.job_title },
                  { label: 'Divisi', value: selectedApp.job_posting?.department },
                  { label: 'Lokasi', value: selectedApp.job_posting?.location },
                  { label: 'Tipe', value: selectedApp.job_posting?.type },
                  { label: 'Tanggal Lamar', value: formatDate(selectedApp.created_at) },
                  { label: 'Terakhir Update', value: formatDate(selectedApp.updated_at) },
                ].filter(r => r.value)" :key="row.label" class="flex items-center justify-between text-sm">
                  <span class="text-slate-400">{{ row.label }}</span>
                  <span class="text-slate-800 font-semibold text-right">{{ row.value }}</span>
                </div>
                <div v-if="selectedApp.cv_path" class="flex items-center justify-between text-sm">
                  <span class="text-slate-400">CV Dilampirkan</span>
                  <a :href="selectedApp.cv_path" target="_blank" class="text-red-600 font-semibold">📄 {{ selectedApp.cv_filename || 'Lihat CV' }}</a>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="px-5 py-4 border-t border-slate-100 space-y-2">
              <button class="w-full py-3 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition-colors">
                💬 Hubungi HR via WhatsApp
              </button>
              <button class="w-full py-3 bg-white border border-red-200 text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 transition-colors">
                📧 Hubungi via Email
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
.drawer-overlay-enter-active, .drawer-overlay-leave-active { transition: opacity 0.3s ease; }
.drawer-overlay-enter-from, .drawer-overlay-leave-to { opacity: 0; }

.drawer-slide-enter-active, .drawer-slide-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.drawer-slide-enter-from, .drawer-slide-leave-to { transform: translateX(100%); }
</style>

<template>
  <div class="space-y-4">
    <!-- Status Cards -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Meta Webhook
        </div>
        <div class="mt-2 flex items-center gap-2">
          <span
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="config.webhook_enabled && config.webhook_configured
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
              : config.webhook_configured
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'"
          >
            {{ config.webhook_enabled && config.webhook_configured ? 'Aktif & Terkonfigurasi' : config.webhook_configured ? 'Siap (Nonaktif)' : 'Belum Dikonfigurasi' }}
          </span>
        </div>
        <div class="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Page ID: {{ config.meta_page_id || '-' }}
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Google Sheets Fallback
        </div>
        <div class="mt-2 flex items-center gap-2">
          <span
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
            :class="config.sheets_fallback_enabled
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'"
          >
            {{ config.sheets_fallback_enabled ? 'Aktif' : 'Nonaktif' }}
          </span>
        </div>
        <div class="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Duplikat dicegah: {{ stats.duplicates_count ?? 0 }}
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Total Lead Diimpor
        </div>
        <div class="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
          {{ stats.total_imported ?? 0 }}
        </div>
        <div class="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Hari ini: {{ stats.leads_today ?? 0 }}
        </div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Queue &amp; Failed Jobs
        </div>
        <div class="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
          {{ stats.pending_jobs ?? 0 }} <span class="text-sm font-normal text-slate-500">pending</span>
        </div>
        <div class="mt-1 text-xs" :class="(stats.failed_jobs ?? 0) > 0 ? 'text-rose-600 font-semibold' : 'text-slate-500 dark:text-slate-400'">
          Failed jobs: {{ stats.failed_jobs ?? 0 }}
        </div>
      </div>
    </div>

    <!-- Sync Timestamps -->
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
      <div class="flex flex-wrap gap-4">
        <span>Webhook terakhir diterima: <strong>{{ formatDate(stats.last_webhook_received_at) }}</strong></span>
        <span>Sinkronisasi sukses terakhir: <strong>{{ formatDate(stats.last_success_sync_at) }}</strong></span>
      </div>
      <button
        type="button"
        class="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
        :disabled="loading"
        @click="loadSummary"
      >
        {{ loading ? 'Memuat...' : 'Muat Ulang Log' }}
      </button>
    </div>

    <!-- Error State -->
    <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300">
      {{ error }}
    </div>

    <!-- Integration Logs Table -->
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div class="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <h3 class="text-sm font-bold text-slate-800 dark:text-white">Riwayat Integration Logs</h3>
      </div>
      <div v-if="loading && logs.length === 0" class="p-6 text-center text-sm text-slate-500">
        Memuat riwayat integrasi...
      </div>
      <div v-else-if="logs.length === 0" class="p-6 text-center text-sm text-slate-500">
        Belum ada log integrasi Meta Lead Ads atau Google Sheets.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-700">
          <thead class="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Waktu</th>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Sumber</th>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Leadgen ID</th>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Form ID</th>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Status</th>
              <th class="px-3 py-2.5 text-left font-semibold text-slate-600 dark:text-slate-300">Pesan Error</th>
              <th class="px-3 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
            <tr v-for="log in logs" :key="log.id" class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
              <td class="whitespace-nowrap px-3 py-2 text-slate-600 dark:text-slate-300">
                {{ formatDate(log.received_at) }}
              </td>
              <td class="whitespace-nowrap px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                {{ log.integration_source }}
              </td>
              <td class="whitespace-nowrap px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                {{ log.external_lead_id || '-' }}
              </td>
              <td class="whitespace-nowrap px-3 py-2 font-mono text-slate-600 dark:text-slate-300">
                {{ log.form_id || '-' }}
              </td>
              <td class="whitespace-nowrap px-3 py-2">
                <span
                  class="inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  :class="statusBadgeClass(log.processing_status)"
                >
                  {{ log.processing_status }}
                </span>
              </td>
              <td class="max-w-xs truncate px-3 py-2 text-rose-600 dark:text-rose-400" :title="log.error_message || ''">
                {{ log.error_message || '-' }}
              </td>
              <td class="whitespace-nowrap px-3 py-2 text-right">
                <button
                  v-if="['Failed', 'Requires Review', 'Pending Retry'].includes(log.processing_status) && log.external_lead_id"
                  type="button"
                  class="rounded bg-blue-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  :disabled="retryingId === log.id"
                  @click="retryLog(log.id)"
                >
                  {{ retryingId === log.id ? 'Mengirim...' : 'Retry' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { crmFetch } from '@/services/crmApi'

const loading = ref(false)
const error = ref('')
const retryingId = ref<number | null>(null)
const config = ref<Record<string, any>>({})
const stats = ref<Record<string, any>>({})
const logs = ref<any[]>([])

async function loadSummary() {
  loading.value = true
  error.value = ''
  try {
    const res = await crmFetch('/integrations/meta-leads')
    const payload = (res?.data || {}) as Record<string, any>
    config.value = payload.config || {}
    stats.value = payload.stats || {}
    logs.value = payload.logs || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat status integrasi Meta Lead Ads.'
  } finally {
    loading.value = false
  }
}

async function retryLog(logId: number) {
  retryingId.value = logId
  try {
    await crmFetch(`/integrations/meta-leads/retry/${logId}`, { method: 'POST' })
    await loadSummary()
  } catch (e: any) {
    error.value = e?.message || 'Gagal mengirim ulang job.'
  } finally {
    retryingId.value = null
  }
}

function formatDate(val: string | null | undefined): string {
  if (!val) return '-'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return val
  return d.toLocaleString('id-ID')
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'Success':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
    case 'Duplicate':
      return 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
    case 'Pending Retry':
    case 'Received':
    case 'Processing':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
    case 'Failed':
    case 'Requires Review':
      return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
    default:
      return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
  }
}

onMounted(loadSummary)
</script>

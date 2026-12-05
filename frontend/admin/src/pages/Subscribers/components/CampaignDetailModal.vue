<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  X,
  Mail,
  Calendar,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Users,
  Eye,
  Trash2,
  ExternalLink,
  Ban,
  RefreshCw,
  Copy
} from 'lucide-vue-next'
import { subscriberCampaignService, type SubscriberCampaign } from '../../../services/subscriberCampaignService'

const props = defineProps<{
  isOpen: boolean
  campaignId: number | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'updated'): void
  (e: 'deleted'): void
  (e: 'duplicate', campaign: SubscriberCampaign): void
}>()

const campaign = ref<SubscriberCampaign | null>(null)
const isLoading = ref(false)
const isActionLoading = ref(false)
const activeTab = ref<'overview' | 'logs'>('overview')
const errorMessage = ref<string | null>(null)

const fetchDetail = async () => {
  if (!props.campaignId) return
  isLoading.value = true
  errorMessage.value = null
  try {
    const res = await subscriberCampaignService.getCampaign(props.campaignId)
    campaign.value = res
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat detail kampanye.'
  } finally {
    isLoading.value = false
  }
}

watch(() => props.isOpen, (open) => {
  if (open && props.campaignId) {
    activeTab.value = 'overview'
    fetchDetail()
  } else {
    campaign.value = null
  }
})

// Trigger immediate send
const sendNow = async () => {
  if (!campaign.value) return
  if (!confirm(`Kirim broadcast "${campaign.value.title}" sekarang ke semua penerima?`)) return

  isActionLoading.value = true
  try {
    await subscriberCampaignService.sendNow(campaign.value.id)
    await fetchDetail()
    emit('updated')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengirim kampanye sekarang.')
  } finally {
    isActionLoading.value = false
  }
}

// Cancel schedule
const cancelSchedule = async () => {
  if (!campaign.value) return
  if (!confirm('Apakah Anda yakin ingin membatalkan jadwal pengiriman email broadcast ini?')) return

  isActionLoading.value = true
  try {
    await subscriberCampaignService.cancelCampaign(campaign.value.id)
    await fetchDetail()
    emit('updated')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal membatalkan jadwal kampanye.')
  } finally {
    isActionLoading.value = false
  }
}

// Format Date
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateStr)) + ' WIB'
  } catch {
    return dateStr
  }
}

const getCategoryLabel = (cat: string) => {
  const map: Record<string, string> = {
    promo: '🏷️ Promo Diskon',
    event: '🎪 Undangan Event',
    product: '🚀 Inovasi Produk',
    announcement: '📢 Pengumuman'
  }
  return map[cat] || cat
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/60 backdrop-blur-xs">
    <div class="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
      
      <!-- Header -->
      <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center dark:bg-slate-900">
            <Mail class="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 class="text-base font-semibold text-white flex items-center gap-2">
              Detail Kampanye
            </h3>
          </div>
        </div>

        <button
          @click="emit('close')"
          class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Tabs -->
      <div class="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-2 shrink-0">
        <button
          @click="activeTab = 'overview'"
          class="px-4 py-2 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
          :class="activeTab === 'overview'
            ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-800'
            : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
        >
          <span>Ringkasan</span>
        </button>

        <button
          @click="activeTab = 'logs'"
          class="px-4 py-2 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
          :class="activeTab === 'logs'
            ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-800'
            : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
        >
          <span>Log ({{ campaign?.logs?.length || 0 }})</span>
        </button>
      </div>

      <!-- Body Content -->
      <div class="p-6 overflow-y-auto space-y-6 flex-1">
        <!-- Loading -->
        <div v-if="isLoading" class="p-12 text-center space-y-3">
          <RefreshCw class="w-6 h-6 text-slate-400 animate-spin mx-auto" />
          <p class="text-xs text-slate-500 dark:text-slate-400">Memuat...</p>
        </div>

        <!-- Error -->
        <div v-else-if="errorMessage" class="p-4 bg-red-50 dark:bg-red-950/40 rounded-lg text-xs text-red-600">
          {{ errorMessage }}
        </div>

        <div v-else-if="campaign" class="space-y-6">
          
          <!-- TAB: OVERVIEW -->
          <div v-show="activeTab === 'overview'" class="space-y-6">
            
            <!-- Quick Stats Header Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                <span class="text-xs text-slate-400">Status</span>
                <div class="mt-1">
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                    :class="{
                      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200': campaign.status === 'sent',
                      'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200': campaign.status === 'scheduled',
                      'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200': campaign.status === 'sending',
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200': campaign.status === 'cancelled',
                      'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 border border-red-200': campaign.status === 'failed'
                    }"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                    {{ campaign.status.toUpperCase() }}
                  </span>
                </div>
              </div>

              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                <span class="text-xs text-slate-400">Target</span>
                <p class="text-lg font-semibold text-slate-800 dark:text-white mt-0.5">
                  {{ campaign.total_recipients }} <span class="text-xs font-normal text-slate-400">penerima</span>
                </p>
              </div>

              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                <span class="text-xs text-slate-400">Terkirim</span>
                <p class="text-lg font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {{ campaign.total_sent }}
                </p>
              </div>

              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                <span class="text-xs text-slate-400">Waktu</span>
                <p class="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-1 truncate" :title="formatDate(campaign.scheduled_at || campaign.completed_at)">
                  {{ formatDate(campaign.scheduled_at || campaign.completed_at) }}
                </p>
              </div>
            </div>

            <!-- Meta details -->
            <div class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs">
              <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="text-slate-400">Mode Desain:</span>
                <span class="font-semibold text-slate-700 dark:text-slate-200">
                  {{ campaign.design_mode === 'custom_html' ? 'Full Custom HTML' : (campaign.design_mode === 'image_blocks' ? 'Blok Gambar (Figma)' : 'Template Visual') }}
                </span>
              </div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="text-slate-400">Kategori:</span>
                <span class="font-semibold text-slate-700 dark:text-slate-200">{{ getCategoryLabel(campaign.category) }}</span>
              </div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="text-slate-400">Pengirim:</span>
                <span class="font-medium text-slate-700 dark:text-slate-200">{{ campaign.sender_name }} ({{ campaign.sender_email }})</span>
              </div>
              <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="text-slate-400">Subjek:</span>
                <span class="font-semibold text-slate-900 dark:text-white">{{ campaign.title }}</span>
              </div>
              <div v-if="campaign.preview_text" class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="text-slate-400">Preheader:</span>
                <span class="text-slate-600 dark:text-slate-300 italic">{{ campaign.preview_text }}</span>
              </div>
              <div v-if="campaign.cta_text && campaign.cta_url" class="flex items-center justify-between">
                <span class="text-slate-400">CTA:</span>
                <a :href="campaign.cta_url" target="_blank" class="text-[#C8102E] hover:underline flex items-center gap-1 font-semibold">
                  <span>{{ campaign.cta_text }}</span>
                  <ExternalLink class="w-3 h-3" />
                </a>
              </div>
            </div>

            <!-- Hero Banner if present -->
            <div v-if="campaign.hero_image" class="space-y-2">
              <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-300">Hero Banner</h4>
              <div class="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 max-h-56 bg-slate-50">
                <img :src="campaign.hero_image" alt="Hero Banner" class="w-full h-full object-cover max-h-56" />
              </div>
            </div>

            <!-- Content preview -->
            <div class="space-y-2">
              <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-300">Konten Email</h4>
              <div v-if="campaign.design_mode === 'custom_html' && campaign.custom_html" class="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white">
                <iframe
                  :srcdoc="campaign.custom_html"
                  sandbox="allow-same-origin"
                  class="w-full border-0 bg-white"
                  style="height: 380px;"
                ></iframe>
              </div>
              <div v-else-if="campaign.design_mode === 'image_blocks' && campaign.image_blocks && campaign.image_blocks.length > 0" class="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white max-w-md mx-auto">
                <div v-for="(block, idx) in campaign.image_blocks" :key="idx">
                  <div v-if="block.columns && block.columns.length > 0" class="flex items-stretch w-full">
                    <div
                      v-for="(col, cIdx) in block.columns"
                      :key="cIdx"
                      :style="{ width: col.width_pct ? `${col.width_pct}%` : `${100 / block.columns.length}%` }"
                    >
                      <a v-if="col.url" :href="col.url" target="_blank" class="block">
                        <img :src="col.image" :alt="col.alt || `Kolom ${cIdx + 1}`" class="w-full h-auto block" />
                      </a>
                      <img v-else :src="col.image" :alt="col.alt || `Kolom ${cIdx + 1}`" class="w-full h-auto block" />
                    </div>
                  </div>
                  <template v-else>
                    <a v-if="block.url" :href="block.url" target="_blank" class="block">
                      <img :src="block.image" :alt="block.alt || `Blok ${idx + 1}`" class="w-full h-auto block" />
                    </a>
                    <img v-else :src="block.image" :alt="block.alt || `Blok ${idx + 1}`" class="w-full h-auto block" />
                  </template>
                </div>
              </div>
              <div v-else class="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-300 prose prose-sm dark:prose-invert max-w-none" v-html="campaign.body"></div>
            </div>

            <!-- Promo Cards if present -->
            <div v-if="campaign.promo_cards && campaign.promo_cards.length > 0" class="space-y-2">
              <h4 class="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {{ campaign.promo_section_title || 'Kartu Promo' }}
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <a
                  v-for="(card, idx) in campaign.promo_cards"
                  :key="idx"
                  :href="card.url || '#'"
                  target="_blank"
                  class="block rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800"
                >
                  <img v-if="card.image" :src="card.image" :alt="card.title" class="w-full h-24 object-cover" />
                  <div v-if="card.title" class="p-2 text-xs font-semibold text-slate-800 dark:text-slate-100">{{ card.title }}</div>
                </a>
              </div>
            </div>

            <!-- Error logs if any -->
            <div v-if="campaign.error_log" class="p-3 bg-red-50 dark:bg-red-950/40 rounded-lg border border-red-200 text-xs text-red-700 dark:border-red-900/60 dark:text-red-300">
              <strong>Error Log:</strong> {{ campaign.error_log }}
            </div>
          </div>

          <!-- TAB: LOGS -->
          <div v-show="activeTab === 'logs'" class="space-y-3">
            <div v-if="!campaign.logs || campaign.logs.length === 0" class="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Belum ada log pengiriman untuk kampanye ini.
            </div>

            <div v-else class="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th class="px-3.5 py-2.5">Email Penerima</th>
                    <th class="px-3 py-2.5 text-center">Status</th>
                    <th class="px-3 py-2.5">Waktu Kirim</th>
                    <th class="px-3 py-2.5">Keterangan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  <tr v-for="log in campaign.logs" :key="log.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td class="px-3.5 py-2 font-medium font-mono text-xs">{{ log.email }}</td>
                    <td class="px-3 py-2 text-center">
                      <span
                        class="inline-block px-2 py-0.5 rounded-full text-xs font-semibold"
                        :class="log.status === 'sent'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'"
                      >
                        {{ log.status === 'sent' ? 'Terkirim' : 'Gagal' }}
                      </span>
                    </td>
                    <td class="px-3 py-2 text-slate-500 text-xs dark:text-slate-400">{{ formatDate(log.sent_at) }}</td>
                    <td class="px-3 py-2 text-slate-400 text-xs max-w-[200px] truncate" :title="log.error_message || 'OK'">
                      {{ log.error_message || 'Berhasil' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          type="button"
          @click="emit('close')"
          class="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          Tutup
        </button>

        <div v-if="campaign" class="flex items-center gap-2">
          <!-- Duplicate Campaign Button -->
          <button
            type="button"
            @click="emit('duplicate', campaign); emit('close')"
            class="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Copy class="w-3.5 h-3.5" />
            <span>Duplikat</span>
          </button>

          <!-- Cancel Scheduled Campaign Button -->
          <button
            v-if="campaign.status === 'scheduled'"
            type="button"
            @click="cancelSchedule"
            :disabled="isActionLoading"
            class="px-3 py-2 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Ban class="w-3.5 h-3.5" />
            <span>Batalkan Jadwal</span>
          </button>

          <!-- Force Send Now Button -->
          <button
            v-if="campaign.status === 'scheduled'"
            type="button"
            @click="sendNow"
            :disabled="isActionLoading"
            class="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <Send class="w-3.5 h-3.5" />
            <span>Kirim Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>


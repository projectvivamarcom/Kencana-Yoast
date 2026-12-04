<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Printer, ArrowLeft, RefreshCw } from 'lucide-vue-next'
import { eventService, type EventDetail, type EventEvaluation } from '../../services/eventService'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const event = ref<EventDetail | null>(null)
const evaluation = ref<EventEvaluation | null>(null)

async function loadData() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    const res = await eventService.getEvent(id)
    event.value = res.event
    evaluation.value = res.evaluation
  } catch (err) {
    console.error('Failed to load event for print:', err)
  } finally {
    loading.value = false
  }
}

function formatRupiah(val: number | null | undefined) {
  if (val === null || val === undefined) return 'Belum dilaporkan'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

function handlePrint() {
  window.print()
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="min-h-screen bg-slate-100 p-4 md:p-6 print:bg-white print:p-0 text-slate-800 font-sans">
    <!-- Non-print action bar -->
    <div class="no-print max-w-5xl mx-auto mb-4 flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-slate-200">
      <div class="flex items-center space-x-3">
        <button
          @click="router.back()"
          class="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition"
        >
          <ArrowLeft class="w-4 h-4 mr-1.5" />
          Kembali
        </button>
      </div>

      <button
        @click="handlePrint"
        v-tooltip.top="'Cetak A4 Landscape (1 Halaman)'"
        class="inline-flex items-center px-4 py-2 bg-[#C8102E] hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
      >
        <Printer class="w-4 h-4 mr-2" />
        Cetak PDF
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="p-12 text-center text-slate-400">
      <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#C8102E]" />
      <p class="text-xs">Menyiapkan lembar cetak...</p>
    </div>

    <!-- Print Canvas -->
    <div
      v-else-if="event && evaluation"
      class="max-w-5xl mx-auto bg-white p-6 print:p-2 border border-slate-200 print:border-0 rounded-lg shadow-sm print:shadow-none print:max-w-none print:w-full text-xs"
    >
      <!-- Header -->
      <div class="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-start">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-[#C8102E]">PT Kencana Maju Bersama</div>
          <h1 class="text-lg font-semibold text-slate-900 tracking-tight">
            Evaluasi Event Marketing Kencana
          </h1>
          <div class="text-xs text-slate-500 mt-0.5">
            Dicetak: {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}
          </div>
        </div>

        <div class="text-right">
          <div
            class="inline-block px-2.5 py-0.5 rounded text-xs font-semibold uppercase"
            :class="event.verification_status === 'terverifikasi' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
          >
            {{ event.verification_status_label }}
          </div>
          <div class="text-base font-mono font-semibold text-slate-900 mt-0.5">{{ event.code }}</div>
        </div>
      </div>

      <!-- Event Identity Grid -->
      <div class="grid grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-3 text-xs">
        <div>
          <span class="text-slate-400 block text-xs uppercase font-semibold">Nama Event</span>
          <span class="font-semibold text-slate-900">{{ event.name }}</span>
        </div>
        <div>
          <span class="text-slate-400 block text-xs uppercase font-semibold">Cabang / Lokasi</span>
          <span class="font-semibold text-slate-800">{{ event.branch?.name }} ({{ event.location }})</span>
        </div>
        <div>
          <span class="text-slate-400 block text-xs uppercase font-semibold">Tanggal / PIC</span>
          <span class="font-semibold text-slate-800">{{ event.event_date_formatted }} • {{ event.pic_name }}</span>
        </div>
        <div>
          <span class="text-slate-400 block text-xs uppercase font-semibold">Tujuan</span>
          <span class="font-semibold text-[#C8102E] uppercase">{{ event.goal_label }}</span>
        </div>
      </div>

      <!-- Evaluation 2-Column Section -->
      <div class="grid grid-cols-2 gap-4 mb-4">
        <!-- Evaluasi Biaya -->
        <div class="border border-slate-200 rounded-lg p-3">
          <h2 class="font-semibold text-slate-900 pb-1.5 border-b border-slate-200 mb-2 uppercase text-xs tracking-wider text-[#C8102E]">
            1. Evaluasi Anggaran & Biaya
          </h2>
          <table class="w-full text-xs">
            <tbody>
              <tr class="border-b border-slate-100">
                <td class="py-1 text-slate-500">Total Anggaran</td>
                <td class="py-1 text-right font-semibold">{{ formatRupiah(evaluation.cost.total_budget) }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1 text-slate-500">Biaya Aktual</td>
                <td class="py-1 text-right font-semibold">{{ formatRupiah(evaluation.cost.total_actual) }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1 text-slate-500">Selisih Anggaran</td>
                <td class="py-1 text-right font-semibold" :class="(evaluation.cost.budget_gap ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'">
                  {{ formatRupiah(evaluation.cost.budget_gap) }}
                </td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1 text-slate-500">Varians Anggaran</td>
                <td class="py-1 text-right font-semibold">
                  {{ evaluation.cost.budget_variance !== null ? `${(evaluation.cost.budget_variance * 100).toFixed(2)}%` : '-' }}
                </td>
              </tr>
              <tr>
                <td class="py-1 text-slate-500">Status Anggaran</td>
                <td class="py-1 text-right font-semibold text-slate-900">{{ evaluation.cost.status_label }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Evaluasi Capaian Tujuan -->
        <div class="border border-slate-200 rounded-lg p-3">
          <h2 class="font-semibold text-slate-900 pb-1.5 border-b border-slate-200 mb-2 uppercase text-xs tracking-wider text-[#C8102E]">
            2. Capaian Tujuan Utama
          </h2>

          <div v-if="event.goal === 'sales'" class="space-y-1.5 text-xs">
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Omzet H+90:</span>
              <span class="font-semibold">{{ formatRupiah(evaluation.goal_result?.revenue) }}</span>
            </div>
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Rasio Omzet / Proposal:</span>
              <span class="font-semibold">{{ evaluation.goal_result?.ratio ? `${evaluation.goal_result.ratio}x (min 10.0x)` : 'Menunggu H+90' }}</span>
            </div>
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Peserta / Lead Valid:</span>
              <span>{{ event.report?.actual_participants ?? 0 }} peserta / {{ event.report?.valid_leads ?? 0 }} lead</span>
            </div>
          </div>

          <div v-else-if="event.goal === 'awareness'" class="space-y-1.5 text-xs">
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Brand Recall Kencana:</span>
              <span class="font-semibold">{{ evaluation.goal_result?.recall_pct ?? 0 }}% (min 50%)</span>
            </div>
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Uplift Persepsi Merek:</span>
              <span class="font-semibold">+{{ evaluation.goal_result?.avg_uplift ?? 0 }} poin (min 0.5)</span>
            </div>
          </div>

          <div v-else class="space-y-1.5 text-xs">
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Mitra/Pelanggan:</span>
              <span class="font-semibold">{{ evaluation.goal_result?.partner_count ?? 0 }} orang (min 5)</span>
            </div>
            <div class="flex justify-between border-b border-slate-100 py-1">
              <span class="text-slate-500">Skor Hubungan:</span>
              <span class="font-semibold">{{ evaluation.goal_result?.avg_relationship_score ?? 0 }}/5.0 (min 4.0)</span>
            </div>
          </div>

          <div class="pt-2 text-xs text-slate-500">
            Survei: {{ evaluation.survey.collected }}/{{ evaluation.survey.min_required ?? '-' }} kuota &bull; Relevansi: {{ evaluation.survey.relevance_pct ?? '-' }}%
          </div>
        </div>
      </div>

      <!-- Rekomendasi & Keputusan Akhir Direksi -->
      <div class="border-2 border-slate-900 rounded-lg p-3 bg-slate-50">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block">Rekomendasi Sistem</span>
            <div class="font-semibold text-sm text-slate-900 mt-0.5">{{ evaluation.recommendation_label }}</div>
            <p class="text-xs text-slate-600 mt-1 leading-snug">{{ evaluation.recommendation_reason }}</p>
          </div>

          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-[#C8102E] block">Keputusan & Catatan Direksi</span>
            <div class="font-semibold text-sm text-slate-900 mt-0.5">
              {{ event.director_decision || 'Belum Diputuskan Direksi' }}
            </div>
            <p class="text-xs text-slate-700 italic mt-1 leading-snug">
              "{{ event.director_note || 'Tidak ada catatan.' }}"
            </p>
          </div>
        </div>
      </div>

      <!-- Signatures Footer -->
      <div class="mt-8 pt-4 border-t border-slate-200 grid grid-cols-3 text-center text-xs">
        <div>
          <div class="text-slate-400 mb-12">Dibuat oleh (PIC Cabang)</div>
          <div class="font-semibold text-slate-900 underline">{{ event.pic_name }}</div>
          <div class="text-slate-400">Cabang {{ event.branch?.name }}</div>
        </div>
        <div>
          <div class="text-slate-400 mb-12">Diverifikasi oleh (Marketing)</div>
          <div class="font-semibold text-slate-900 underline">Tim Event Marketing</div>
          <div class="text-slate-400">Kantor Pusat Kencana</div>
        </div>
        <div>
          <div class="text-slate-400 mb-12">Disetujui oleh (Direksi)</div>
          <div class="font-semibold text-slate-900 underline">Direksi Kencana</div>
          <div class="text-slate-400">PT Kencana Maju Bersama</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  @page {
    size: A4 landscape;
    margin: 8mm;
  }
  .no-print {
    display: none !important;
  }
}
</style>

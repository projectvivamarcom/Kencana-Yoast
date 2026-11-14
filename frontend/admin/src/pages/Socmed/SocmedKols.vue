<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  Users,
  Plus,
  Search,
  ExternalLink,
  Star,
  Phone,
  Tag,
  CreditCard,
  Edit,
  X
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

const loading = ref(true)
const kols = ref<any[]>([])

const filters = reactive({
  platform: 'all',
  category: 'all',
  search: '',
  page: 1,
})

const showCreateModal = ref(false)
const createSubmitting = ref(false)
const kolForm = reactive({
  name: '',
  username: '',
  platform: 'instagram',
  profile_url: '',
  category: 'Arsitektur & Konstruksi',
  contact: '',
  payment_account: '',
  notes: '',
  rating: 5.0,
})

async function loadKols() {
  loading.value = true
  try {
    const res = await socmedApi.getKols(filters)
    kols.value = res.data
  } catch (e) {
    console.error('Failed to load kols:', e)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  kolForm.name = ''
  kolForm.username = ''
  kolForm.profile_url = ''
  kolForm.contact = ''
  kolForm.payment_account = ''
  kolForm.notes = ''
  kolForm.rating = 5.0
  showCreateModal.value = true
}

async function submitCreate() {
  if (!kolForm.name || !kolForm.username) {
    alert('Nama dan Username KOL wajib diisi.')
    return
  }
  createSubmitting.value = true
  try {
    await socmedApi.createKol(kolForm)
    showCreateModal.value = false
    loadKols()
  } catch (e: any) {
    alert('Gagal menambah KOL: ' + (e.response?.data?.message || e.message))
  } finally {
    createSubmitting.value = false
  }
}

onMounted(() => {
  loadKols()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
            <Users class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Database KOL (Key Opinion Leader) &amp; Selebgram
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Direktori influencer mitra PT Kencana Maju Bersama, kontak, niche kategori, dan rekam jejak kerja sama
            </p>
          </div>
        </div>
      </div>

      <button
        @click="openCreate"
        class="flex items-center space-x-2 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs"
      >
        <Plus class="w-4 h-4" />
        <span>+ Tambah KOL Baru</span>
      </button>
    </div>

    <!-- Filters Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[220px]">
        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="filters.search"
          @input="loadKols"
          type="text"
          placeholder="Cari nama KOL, username, atau kategori..."
          class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden"
        />
      </div>

      <select
        v-model="filters.platform"
        @change="loadKols"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
      >
        <option value="all">Semua Platform</option>
        <option value="instagram">Instagram</option>
        <option value="tiktok">TikTok</option>
        <option value="youtube">YouTube</option>
      </select>
    </div>

    <!-- KOL Cards Grid -->
    <div v-if="loading" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
      Memuat direktori KOL...
    </div>

    <div v-else-if="kols.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border">
      Belum ada data KOL yang terdaftar.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="kol in kols"
        :key="kol.id"
        class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">
              {{ kol.platform }}
            </span>
            <div class="flex items-center space-x-1 text-amber-500 font-bold text-xs">
              <Star class="w-3.5 h-3.5 fill-current" />
              <span>{{ kol.rating }}</span>
            </div>
          </div>

          <div>
            <h3 class="font-bold text-base text-slate-900 dark:text-white">{{ kol.name }}</h3>
            <p class="text-xs text-slate-500 font-medium">{{ kol.username }}</p>
          </div>

          <div class="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div class="flex items-center space-x-2 text-[11px]">
              <Tag class="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{{ kol.category || 'Umum' }}</span>
            </div>
            <div v-if="kol.contact" class="flex items-center space-x-2 text-[11px]">
              <Phone class="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{{ kol.contact }}</span>
            </div>
          </div>

          <p v-if="kol.notes" class="text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl italic line-clamp-2">
            "{{ kol.notes }}"
          </p>
        </div>

        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span class="text-[11px] text-slate-400">
            {{ kol.endorsements_count || 0 }}x Kerja Sama
          </span>

          <a
            v-if="kol.profile_url"
            :href="kol.profile_url"
            target="_blank"
            class="flex items-center space-x-1 text-purple-600 hover:underline font-semibold text-[11px]"
          >
            <span>Buka Profil</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>

    <!-- Modal Buat KOL Baru -->
    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl border shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Users class="w-4 h-4 text-purple-600" />
          <span>Tambah Profil KOL Baru</span>
        </h2>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Nama Lengkap / Talent *</label>
            <input v-model="kolForm.name" type="text" placeholder="Mis. Mitrabangun Arsitektur" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Username / Handle *</label>
            <input v-model="kolForm.username" type="text" placeholder="@mitrabangun" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Platform Utama *</label>
            <select v-model="kolForm.platform" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>
          </div>
          <div>
            <label class="block font-semibold mb-1">Kategori / Niche</label>
            <input v-model="kolForm.category" type="text" placeholder="Arsitektur, DIY, Home Living" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">URL Profil</label>
          <input v-model="kolForm.profile_url" type="url" placeholder="https://instagram.com/mitrabangun" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold mb-1">Kontak (WhatsApp / Email)</label>
            <input v-model="kolForm.contact" type="text" placeholder="+62812... / email@..." class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
          <div>
            <label class="block font-semibold mb-1">Rating Historis (1 - 5)</label>
            <input v-model.number="kolForm.rating" type="number" step="0.1" min="1" max="5" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1">Catatan Tambahan &amp; Rekening Pembayaran</label>
          <textarea v-model="kolForm.notes" rows="2" placeholder="Catatan gaya konten, reputasi, atau info rekening..." class="w-full bg-slate-50 p-2 rounded-xl border text-xs"></textarea>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showCreateModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitCreate" :disabled="createSubmitting" class="bg-[#E30613] text-white px-5 py-2 rounded-xl font-semibold">
            Simpan KOL
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

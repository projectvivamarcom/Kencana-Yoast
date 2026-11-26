<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Lightbulb,
  Plus,
  Search,
  Sparkles,
  Link as LinkIcon,
  Trash2,
  CheckCircle2,
  X,
  Send,
  ArrowRight
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'

const loading = ref(true)
const ideas = ref<any[]>([])
const pillars = ref<any[]>([])
const accounts = ref<any[]>([])

// Modal Buat Ide
const showCreateModal = ref(false)
const createSubmitting = ref(false)
const ideaForm = reactive({
  title: '',
  idea: '',
  reference_urls: '',
  target_product: 'Baja Ringan SNI',
})

// Modal Jadikan Request
const showConvertModal = ref(false)
const convertTarget = ref<any>(null)
const convertSubmitting = ref(false)
const convertForm = reactive({
  platform: 'instagram',
  account_id: '' as any,
  format: 'Reels',
  pillar_id: '' as any,
  deadline_at: new Date(Date.now() + 3 * 86400000).toISOString().substring(0, 16),
})

const filteredAccounts = computed(() => {
  if (!convertForm.platform) return accounts.value
  return accounts.value.filter(a => a.platform?.toLowerCase() === convertForm.platform.toLowerCase())
})

async function loadData() {
  loading.value = true
  try {
    const [iRes, pRes, aRes] = await Promise.all([
      socmedApi.getIdeas(),
      socmedApi.getPillars(),
      socmedApi.getAccounts().catch(() => [])
    ])
    ideas.value = iRes
    pillars.value = pRes
    accounts.value = aRes || []
    if (pillars.value.length > 0) {
      convertForm.pillar_id = pillars.value[0].id
    }
  } catch (e) {
    console.error('Failed to load ideas:', e)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  ideaForm.title = ''
  ideaForm.idea = ''
  ideaForm.reference_urls = ''
  showCreateModal.value = true
}

async function submitCreate() {
  if (!ideaForm.title || !ideaForm.idea) {
    alert('Judul dan Ide konten wajib diisi.')
    return
  }
  createSubmitting.value = true
  try {
    await socmedApi.createIdea(ideaForm)
    showCreateModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal menyimpan ide: ' + (e.response?.data?.message || e.message))
  } finally {
    createSubmitting.value = false
  }
}

function openConvert(item: any) {
  convertTarget.value = item
  showConvertModal.value = true
}

async function submitConvert() {
  if (!convertTarget.value) return
  convertSubmitting.value = true
  try {
    await socmedApi.convertIdeaToRequest(convertTarget.value.id, convertForm)
    alert('Ide berhasil dikonversi menjadi Content Request!')
    showConvertModal.value = false
    loadData()
  } catch (e: any) {
    alert('Gagal mengonversi ide: ' + (e.response?.data?.message || e.message))
  } finally {
    convertSubmitting.value = false
  }
}

async function deleteIdea(id: number) {
  if (!confirm('Yakin ingin menghapus ide ini?')) return
  try {
    await socmedApi.deleteIdea(id)
    loadData()
  } catch (e) {
    alert('Gagal menghapus ide.')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
            <Lightbulb class="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Bank Ide Konten (Tips &amp; Trik)
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Koleksi ide kreatif, video viral referensi, dan tombol satu-klik "Jadikan Request" ke Content Planning
            </p>
          </div>
        </div>
      </div>

      <button
        @click="openCreate"
        class="flex items-center space-x-1.5 bg-[#E30613] hover:bg-[#c90510] text-white px-3.5 py-2 rounded-lg text-xs font-medium shadow-2xs transition cursor-pointer"
      >
        <Plus class="w-3.5 h-3.5" />
        <span>+ Tambah Ide Baru</span>
      </button>
    </div>

    <!-- Ideas Grid -->
    <div v-if="loading" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
      Memuat bank ide konten...
    </div>

    <div v-else-if="ideas.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
      Belum ada ide yang disimpan di Bank Ide.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="idea in ideas"
        :key="idea.id"
        class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
        :class="{ 'opacity-70 bg-slate-50/50': idea.status === 'dipakai' }"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600">
              {{ idea.target_product || 'Umum' }}
            </span>
            <span
              class="text-[10px] font-bold px-2 py-0.5 rounded-full"
              :class="idea.status === 'baru' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'"
            >
              {{ idea.status === 'baru' ? 'Tersedia' : 'Sudah Digunakan' }}
            </span>
          </div>

          <div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white leading-snug">
              {{ idea.title }}
            </h3>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-line leading-relaxed">
              {{ idea.idea }}
            </p>
          </div>

          <!-- Reference URLs -->
          <div v-if="idea.reference_urls" class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-500 space-y-1">
            <span class="font-bold text-[10px] uppercase block tracking-wider">Referensi:</span>
            <p class="truncate text-rose-600 font-medium">{{ idea.reference_urls }}</p>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            @click="deleteIdea(idea.id)"
            class="p-1.5 text-slate-400 hover:text-rose-600"
            title="Hapus Ide"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>

          <!-- Button Jadikan Request -->
          <button
            v-if="idea.status === 'baru'"
            @click="openConvert(idea)"
            class="flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 transition-colors"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>Jadikan Request &rarr;</span>
          </button>
          <span v-else class="text-[10px] text-slate-400 font-medium italic">
            Sudah dikonversi ke request
          </span>
        </div>
      </div>
    </div>

    <!-- Modal Tambah Ide Baru -->
    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Lightbulb class="w-4 h-4 text-amber-500" />
          <span>Tambah Ide Konten Baru ke Bank Ide</span>
        </h2>

        <div>
          <label class="block font-semibold mb-1">Judul Ide *</label>
          <input v-model="ideaForm.title" type="text" placeholder="Mis. Tips Ukur Sudut Kemiringan Atap Pasir" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div>
          <label class="block font-semibold mb-1">Target Produk</label>
          <input v-model="ideaForm.target_product" type="text" placeholder="Mis. Genteng Metal Pasir Klasik" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div>
          <label class="block font-semibold mb-1">Uraian / Konsep Ide Konten *</label>
          <textarea v-model="ideaForm.idea" rows="4" placeholder="Jelaskan konsep, ide hook, sudut pandang video, atau visual yang menarik..." class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs"></textarea>
        </div>

        <div>
          <label class="block font-semibold mb-1">Tautan Referensi URL (TikTok/Instagram)</label>
          <input v-model="ideaForm.reference_urls" type="text" placeholder="https://www.tiktok.com/@..." class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showCreateModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitCreate" :disabled="createSubmitting" class="bg-[#E30613] text-white px-5 py-2 rounded-xl font-semibold">
            Simpan Ide
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Konversi Ide Jadi Request -->
    <div v-if="showConvertModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4 text-xs">
        <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Sparkles class="w-4 h-4 text-rose-600" />
          <span>Jadikan Request Konten</span>
        </h2>
        <p class="text-slate-500">
          Menyalin ide "<strong>{{ convertTarget?.title }}</strong>" langsung ke workflow produksi tim marketing.
        </p>

        <div>
          <label class="block font-semibold mb-1">Pilih Platform *</label>
          <select v-model="convertForm.platform" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Target Akun Sosmed *</label>
          <select v-model="convertForm.account_id" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
            <option value="">-- Gunakan Akun Default Platform --</option>
            <option v-for="acc in filteredAccounts" :key="acc.id" :value="acc.id">
              {{ acc.account_name }} ({{ acc.account_handle }})
            </option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Pilih Content Pillar *</label>
          <select v-model="convertForm.pillar_id" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs">
            <option v-for="p in pillars" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">Format Konten *</label>
          <input v-model="convertForm.format" type="text" placeholder="Reels / TikTok Video" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div>
          <label class="block font-semibold mb-1">Deadline Produksi *</label>
          <input v-model="convertForm.deadline_at" type="datetime-local" class="w-full bg-slate-50 p-2.5 rounded-xl border text-xs" />
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showConvertModal = false" class="px-4 py-2 rounded-xl text-slate-600 font-semibold">Batal</button>
          <button @click="submitConvert" :disabled="convertSubmitting" class="bg-[#E30613] text-white px-5 py-2 rounded-xl font-semibold">
            Konfirmasi &amp; Terbitkan Request
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const apiBase = (config.public?.apiBase as string) || '/api'
const slug = computed(() => String(route.params.slug || ''))

interface EventInfo {
  id: number
  name: string
  slug?: string
  event_date?: string
  location?: string
}

const eventInfo = ref<EventInfo | null>(null)
const loadingEvent = ref(true)
const loadError = ref('')

const form = reactive({
  name: '',
  phone: '',
  email: '',
  company: '',
})

const submitting = ref(false)
const submitError = ref('')
const checkedIn = ref(false)
const successMessage = ref('')

onMounted(async () => {
  loadingEvent.value = true
  try {
    const res: any = await $fetch(`${apiBase}/public/events/absen/${slug.value}`)
    eventInfo.value = res?.data || null
  } catch (err: any) {
    loadError.value = err?.data?.message || 'Event tidak ditemukan atau sudah tidak aktif.'
  } finally {
    loadingEvent.value = false
  }
})

async function handleJoin() {
  if (!form.name.trim() || !form.phone.trim()) return
  submitting.value = true
  submitError.value = ''
  try {
    const res: any = await $fetch(`${apiBase}/public/events/absen/${slug.value}`, {
      method: 'POST',
      body: {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        company: form.company.trim() || null,
      },
    })
    checkedIn.value = true
    successMessage.value = res?.message || 'Kehadiran Anda telah tercatat!'
  } catch (err: any) {
    submitError.value = err?.data?.message || 'Gagal melakukan check-in. Silakan coba lagi.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-6 space-y-5">
      <div v-if="loadingEvent" class="py-12 text-center text-slate-500 text-sm">
        Memuat informasi event...
      </div>

      <div v-else-if="loadError" class="py-8 text-center space-y-2">
        <p class="text-red-600 font-semibold">{{ loadError }}</p>
        <p class="text-xs text-slate-500">Pastikan QR code yang Anda scan masih valid.</p>
      </div>

      <template v-else-if="eventInfo">
        <div class="text-center space-y-1 border-b border-slate-100 pb-4">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700">
            Absensi Event Kencana
          </span>
          <h1 class="text-xl font-bold text-slate-900">{{ eventInfo.name }}</h1>
          <p v-if="eventInfo.event_date || eventInfo.location" class="text-xs text-slate-500">
            {{ [eventInfo.event_date, eventInfo.location].filter(Boolean).join(' • ') }}
          </p>
        </div>

        <div v-if="checkedIn" class="py-6 text-center space-y-3">
          <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold">
            ✓
          </div>
          <h2 class="text-lg font-bold text-slate-900">Berhasil Hadir!</h2>
          <p class="text-sm text-slate-600">{{ successMessage }}</p>
        </div>

        <form v-else class="space-y-4" @submit.prevent="handleJoin">
          <div v-if="submitError" class="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
            {{ submitError }}
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
            <input
              v-model="form.name"
              type="text"
              required
              placeholder="Masukkan nama lengkap Anda"
              class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp *</label>
            <input
              v-model="form.phone"
              type="tel"
              required
              placeholder="08xxxxxxxxxx"
              class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="nama@email.com"
              class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Perusahaan / Instansi</label>
            <input
              v-model="form.company"
              type="text"
              placeholder="Nama perusahaan atau instansi"
              class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <button
            type="submit"
            class="w-full py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 disabled:opacity-50 transition"
            :disabled="submitting || !form.name.trim() || !form.phone.trim()"
          >
            {{ submitting ? 'Memproses...' : 'Join / Hadir Sekarang' }}
          </button>
        </form>
      </template>
    </div>
  </div>
</template>

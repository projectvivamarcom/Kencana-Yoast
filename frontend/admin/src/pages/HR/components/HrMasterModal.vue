<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Plus, Trash2, Mail, Phone, Check, Pencil } from 'lucide-vue-next'
import { hrRequestApi } from '../../../services/hrRequestApi'

const props = defineProps<{
  isOpen: boolean
  initialTab?: 'emails' | 'phones'
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'updated'): void
}>()

const activeTab = ref<'emails' | 'phones'>(props.initialTab || 'emails')
const loading = ref(false)
const error = ref<string | null>(null)

const emails = ref<Array<{ id: number; label: string | null; email: string; is_active: boolean }>>([])
const phones = ref<Array<{ id: number; label: string | null; phone: string; is_active: boolean }>>([])

const newEmail = ref({ label: '', email: '' })
const newPhone = ref({ label: '', phone: '' })
const editingEmailId = ref<number | null>(null)
const editingPhoneId = ref<number | null>(null)

watch(() => props.initialTab, (t) => {
  if (t) activeTab.value = t
})

watch(() => props.isOpen, (open) => {
  if (open) loadData()
})

async function loadData() {
  loading.value = true
  error.value = null
  try {
    const [e, p] = await Promise.all([
      hrRequestApi.getEmails('', true),
      hrRequestApi.getPhones('', true),
    ])
    emails.value = e
    phones.value = p
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Gagal memuat master data.'
  } finally {
    loading.value = false
  }
}

async function saveEmail() {
  if (!newEmail.value.email.trim()) return
  error.value = null
  try {
    if (editingEmailId.value) {
      await hrRequestApi.updateEmail(editingEmailId.value, newEmail.value)
    } else {
      await hrRequestApi.createEmail(newEmail.value)
    }
    newEmail.value = { label: '', email: '' }
    editingEmailId.value = null
    await loadData()
    emit('updated')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Gagal menyimpan email.'
  }
}

async function removeEmail(id: number) {
  error.value = null
  try {
    await hrRequestApi.deleteEmail(id)
    await loadData()
    emit('updated')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Gagal menghapus email.'
  }
}

async function savePhone() {
  if (!newPhone.value.phone.trim()) return
  error.value = null
  try {
    if (editingPhoneId.value) {
      await hrRequestApi.updatePhone(editingPhoneId.value, newPhone.value)
    } else {
      await hrRequestApi.createPhone(newPhone.value)
    }
    newPhone.value = { label: '', phone: '' }
    editingPhoneId.value = null
    await loadData()
    emit('updated')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Gagal menyimpan nomor telepon.'
  }
}

async function removePhone(id: number) {
  error.value = null
  try {
    await hrRequestApi.deletePhone(id)
    await loadData()
    emit('updated')
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Gagal menghapus nomor telepon.'
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
    <div class="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
      <div class="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Master Kontak HR Request</h3>
        <button @click="emit('close')" class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-5 pt-3 border-b border-slate-100 dark:border-slate-800 flex gap-2">
        <button
          @click="activeTab = 'emails'"
          :class="['px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5', activeTab === 'emails' ? 'border-[#C8102E] text-[#C8102E]' : 'border-transparent text-slate-500']"
        >
          <Mail class="w-3.5 h-3.5" /> Master Email
        </button>
        <button
          @click="activeTab = 'phones'"
          :class="['px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5', activeTab === 'phones' ? 'border-[#C8102E] text-[#C8102E]' : 'border-transparent text-slate-500']"
        >
          <Phone class="w-3.5 h-3.5" /> Master Nomor Telepon
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4 text-xs">
        <div v-if="error" class="p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">{{ error }}</div>

        <template v-if="activeTab === 'emails'">
          <form @submit.prevent="saveEmail" class="flex flex-col sm:flex-row gap-2">
            <input v-model="newEmail.label" type="text" placeholder="Nama / Label (mis. HRD Pusat)" class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            <input v-model="newEmail.email" type="email" required placeholder="Alamat Email" class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            <button type="submit" class="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-[#C8102E] text-white font-semibold">
              <Check v-if="editingEmailId" class="w-3.5 h-3.5" />
              <Plus v-else class="w-3.5 h-3.5" />
              <span>{{ editingEmailId ? 'Update' : 'Tambah' }}</span>
            </button>
          </form>

          <div class="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            <div v-if="emails.length === 0" class="p-4 text-center text-slate-400">Belum ada data email.</div>
            <div v-for="e in emails" :key="e.id" class="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div class="font-semibold text-slate-800 dark:text-slate-200">{{ e.email }}</div>
                <div v-if="e.label" class="text-[11px] text-slate-400">{{ e.label }}</div>
              </div>
              <div class="flex items-center gap-1">
                <button @click="editingEmailId = e.id; newEmail = { label: e.label || '', email: e.email }" class="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                  <Pencil class="w-3.5 h-3.5" />
                </button>
                <button @click="removeEmail(e.id)" class="p-1.5 rounded hover:bg-rose-50 text-rose-600">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <form @submit.prevent="savePhone" class="flex flex-col sm:flex-row gap-2">
            <input v-model="newPhone.label" type="text" placeholder="Nama / Label (mis. WA Rekrutmen)" class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            <input v-model="newPhone.phone" type="text" required placeholder="Nomor Telepon / WA" class="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            <button type="submit" class="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg bg-[#C8102E] text-white font-semibold">
              <Check v-if="editingPhoneId" class="w-3.5 h-3.5" />
              <Plus v-else class="w-3.5 h-3.5" />
              <span>{{ editingPhoneId ? 'Update' : 'Tambah' }}</span>
            </button>
          </form>

          <div class="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            <div v-if="phones.length === 0" class="p-4 text-center text-slate-400">Belum ada data nomor telepon.</div>
            <div v-for="p in phones" :key="p.id" class="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div class="font-semibold text-slate-800 dark:text-slate-200">{{ p.phone }}</div>
                <div v-if="p.label" class="text-[11px] text-slate-400">{{ p.label }}</div>
              </div>
              <div class="flex items-center gap-1">
                <button @click="editingPhoneId = p.id; newPhone = { label: p.label || '', phone: p.phone }" class="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                  <Pencil class="w-3.5 h-3.5" />
                </button>
                <button @click="removePhone(p.id)" class="p-1.5 rounded hover:bg-rose-50 text-rose-600">
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AlertTriangle, Loader2 } from 'lucide-vue-next'
import userService, { type UserItem } from '../../../services/user.service'

const props = defineProps<{
  isOpen: boolean
  user: UserItem | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'deleted'): void
}>()

const isDeleting = ref(false)
const errorMessage = ref<string | null>(null)

async function handleConfirm() {
  if (!props.user) return
  isDeleting.value = true
  errorMessage.value = null

  try {
    await userService.deleteUser(props.user.id)
    emit('deleted')
    emit('close')
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Gagal menghapus akun pengguna.'
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div 
    v-if="isOpen && user" 
    class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    @click.self="emit('close')"
  >
    <div 
      class="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in p-6"
      role="dialog"
      aria-modal="true"
    >
      <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900/50 text-[#C8102E] dark:text-red-400 flex items-center justify-center mx-auto mb-4">
        <AlertTriangle class="w-6 h-6" />
      </div>

      <div class="text-center mb-6">
        <h3 class="text-base sm:text-lg font-semibold text-slate-800 dark:text-white">
          Hapus Akun Pengguna?
        </h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          Apakah Anda yakin ingin menghapus akun <strong class="text-slate-800 dark:text-white">{{ user.name }}</strong> ({{ user.email }})? Tindakan ini tidak dapat dibatalkan.
        </p>

        <div v-if="errorMessage" class="mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs text-left">
          {{ errorMessage }}
        </div>
      </div>

      <div class="flex items-center justify-center gap-3">
        <button 
          type="button"
          @click="emit('close')"
          :disabled="isDeleting"
          class="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          Batal
        </button>

        <button 
          type="button"
          @click="handleConfirm"
          :disabled="isDeleting"
          class="flex-1 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-60"
        >
          <Loader2 v-if="isDeleting" class="w-4 h-4 animate-spin" />
          <span>{{ isDeleting ? 'Menghapus...' : 'Ya, Hapus Akun' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.15s ease-out;
}
</style>


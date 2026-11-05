<script setup lang="ts">
import { AlertTriangle, Trash2, X } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    isOpen: boolean
    title?: string
    message?: string
    itemName?: string
    confirmLabel?: string
    cancelLabel?: string
  }>(),
  {
    title: 'Konfirmasi Hapus',
    message: 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.',
    confirmLabel: 'Hapus Sekarang',
    cancelLabel: 'Batal'
  }
)

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs select-none"
      @click.self="emit('cancel')"
    >
      <div class="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-800 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-150">
        <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/80">
          <div class="flex items-center space-x-2 text-rose-700 dark:text-rose-400 font-semibold text-sm">
            <AlertTriangle class="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>{{ title }}</span>
          </div>
          <button @click="emit('cancel')" class="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 p-1 cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-3">
          <p class="text-gray-600 dark:text-slate-300 leading-relaxed">{{ message }}</p>
          <div v-if="itemName" class="p-2.5 bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 rounded-lg font-medium text-gray-800 dark:text-slate-200 break-all">
            "{{ itemName }}"
          </div>
        </div>

        <div class="flex items-center justify-end space-x-2 px-4 py-3 bg-gray-50 dark:bg-slate-800/80 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            @click="emit('cancel')"
            class="wp-btn px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {{ cancelLabel }}
          </button>
          <button
            type="button"
            @click="emit('confirm')"
            class="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Trash2 class="w-3.5 h-3.5" />
            <span>{{ confirmLabel }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

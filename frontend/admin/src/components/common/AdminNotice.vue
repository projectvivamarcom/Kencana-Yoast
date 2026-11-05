<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    message: string | null
    type?: 'success' | 'error' | 'warning' | 'info'
    dismissible?: boolean
  }>(),
  {
    type: 'success',
    dismissible: true
  }
)

const emit = defineEmits<{
  (e: 'dismiss'): void
}>()

const iconComponent = computed(() => {
  switch (props.type) {
    case 'error':
      return AlertCircle
    case 'warning':
      return AlertTriangle
    case 'info':
      return Info
    case 'success':
    default:
      return CheckCircle2
  }
})

const iconColor = computed(() => {
  switch (props.type) {
    case 'error':
      return 'text-rose-600'
    case 'warning':
      return 'text-amber-600'
    case 'info':
      return 'text-blue-600'
    case 'success':
    default:
      return 'text-emerald-600'
  }
})

const noticeClass = computed(() => {
  switch (props.type) {
    case 'error':
      return 'wp-notice-error'
    case 'warning':
      return 'wp-notice-warning'
    case 'info':
      return 'wp-notice-info'
    case 'success':
    default:
      return 'wp-notice-success'
  }
})
</script>

<template>
  <div 
    v-if="message" 
    class="wp-notice flex items-center justify-between"
    :class="noticeClass"
  >
    <div class="flex items-center space-x-2">
      <component :is="iconComponent" class="w-4 h-4 shrink-0" :class="iconColor" />
      <span>{{ message }}</span>
    </div>
    <button 
      v-if="dismissible" 
      @click="emit('dismiss')" 
      class="text-gray-400 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer p-0.5"
      aria-label="Tutup notifikasi"
    >
      <X class="w-3.5 h-3.5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadCloud, X, Loader2, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps<{
  isUploading: boolean
}>()

const emit = defineEmits<{
  (e: 'upload', files: File[]): void
  (e: 'close'): void
}>()

const isDragging = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const uploadSuccessMessage = ref('')

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const onFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    emitFiles(Array.from(target.files))
    target.value = ''
  }
}

const onDrop = (e: DragEvent) => {
  isDragging.value = false
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    emitFiles(Array.from(e.dataTransfer.files))
  }
}

const emitFiles = (files: File[]) => {
  emit('upload', files)
  uploadSuccessMessage.value = `${files.length} file sedang diproses dan diunggah...`
  setTimeout(() => {
    uploadSuccessMessage.value = ''
  }, 4000)
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs p-6 relative transition-all animate-in fade-in duration-200">
    <!-- Close button -->
    <button
      type="button"
      @click="emit('close')"
      class="absolute top-3 right-3 text-gray-400 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
      title="Tutup area unggah"
    >
      <X class="w-4 h-4" />
    </button>

    <!-- Hidden file input -->
    <input
      ref="fileInputRef"
      type="file"
      multiple
      class="hidden text-slate-800 dark:text-slate-100"
      accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/*,audio/*"
      @change="onFileSelect"
    />

    <!-- Drag & Drop Zone -->
    <div
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
      :class="[
        'border-2 border-dashed rounded-lg p-8 sm:p-12 text-center transition-all flex flex-col items-center justify-center cursor-pointer select-none',
        isDragging
          ? 'border-[#2271b1] dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/30 scale-[1.005]'
          : 'border-gray-300 dark:border-slate-700 hover:border-[#2271b1] dark:hover:border-blue-500 hover:bg-gray-50/60 dark:hover:bg-slate-800/40'
      ]"
      @click="triggerFileInput"
    >
      <div class="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2271b1] dark:text-blue-400 flex items-center justify-center mb-4 shadow-2xs">
        <Loader2 v-if="isUploading" class="w-8 h-8 animate-spin" />
        <UploadCloud v-else class="w-8 h-8" />
      </div>

      <h3 class="text-base font-semibold text-gray-800 dark:text-slate-100 mb-1">
        {{ isUploading ? 'Mengunggah file ke Media Library...' : 'Drop files to upload' }}
      </h3>
      <p class="text-xs text-gray-500 dark:text-slate-400 mb-4 max-w-sm">
        Tarik dan lepas file di sini, atau klik tombol di bawah untuk memilih file dari komputer Anda.
      </p>

      <button
        type="button"
        :disabled="isUploading"
        @click.stop="triggerFileInput"
        class="wp-btn-primary py-2 px-5 text-xs font-medium cursor-pointer shadow-xs disabled:opacity-50"
      >
        <span v-if="isUploading">Sedang Mengunggah...</span>
        <span v-else>Select Files</span>
      </button>

      <p class="text-[11px] text-gray-400 dark:text-slate-500 mt-4">
        Maximum upload file size: <strong>50 MB</strong>. Format didukung: JPG, PNG, WEBP, SVG, PDF, DOC, XLS, MP4.
      </p>

      <!-- Success notification -->
      <div
        v-if="uploadSuccessMessage"
        class="mt-4 flex items-center space-x-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded border border-emerald-200 dark:border-emerald-800"
      >
        <CheckCircle2 class="w-4 h-4 text-emerald-600" />
        <span>{{ uploadSuccessMessage }}</span>
      </div>
    </div>
  </div>
</template>

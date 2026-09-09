<script setup lang="ts">
defineProps<{
  draftNotice: string | null
  quickDraftTitle: string
  quickDraftContent: string
}>()

const emit = defineEmits<{
  (e: 'update:quickDraftTitle', val: string): void
  (e: 'update:quickDraftContent', val: string): void
  (e: 'save'): void
}>()
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
    <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
      <span class="font-semibold text-xs text-gray-800">Quick Draft Artikel</span>
      <span class="text-[11px] text-gray-500">Draft Cepat</span>
    </div>
    <div class="p-4 space-y-3 text-xs">
      <div v-if="draftNotice" class="p-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
        {{ draftNotice }}
      </div>

      <div class="space-y-1">
        <label class="font-medium text-gray-700">Judul Artikel</label>
        <input 
          type="text" 
          :value="quickDraftTitle"
          @input="emit('update:quickDraftTitle', ($event.target as HTMLInputElement).value)"
          placeholder="Contoh: Keunggulan Genteng Metal Pasir..."
          class="w-full px-3 py-1.5 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div class="space-y-1">
        <label class="font-medium text-gray-700">Isi Ringkas</label>
        <textarea 
          :value="quickDraftContent"
          @input="emit('update:quickDraftContent', ($event.target as HTMLTextAreaElement).value)"
          rows="3"
          placeholder="Tuliskan draft gagasan artikel Anda..."
          class="w-full px-3 py-1.5 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        ></textarea>
      </div>

      <div class="pt-1 flex justify-end">
        <button 
          type="button" 
          @click="emit('save')"
          :disabled="!quickDraftTitle.trim()"
          class="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          Simpan Draft
        </button>
      </div>
    </div>
  </div>
</template>

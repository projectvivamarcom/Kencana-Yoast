<script setup lang="ts">
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import Message from 'primevue/message'

defineProps<{
  draftNotice: { type: 'success' | 'error'; message: string } | string | null
  quickDraftTitle: string
  quickDraftContent: string
  isSavingDraft?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:quickDraftTitle', val: string): void
  (e: 'update:quickDraftContent', val: string): void
  (e: 'save'): void
}>()
</script>

<template>
  <Card class="h-full">
    <template #title>
      <div class="flex items-center justify-between gap-2">
        <div class="text-sm font-semibold text-slate-900 dark:text-white">Quick Draft</div>
        <router-link to="/posts" class="text-xs font-medium text-[#C8102E] hover:underline flex items-center gap-1">
          <span>Semua Draft</span>
          <i class="pi pi-arrow-right text-xs" />
        </router-link>
      </div>
    </template>

    <template #content>
      <div class="space-y-4">
        <Message
          v-if="draftNotice"
          :severity="typeof draftNotice === 'object' && draftNotice.type === 'error' ? 'error' : 'success'"
        >
          <div class="text-xs">
            <div>{{ typeof draftNotice === 'string' ? draftNotice : draftNotice.message }}</div>
            <router-link to="/posts" class="font-medium underline mt-1 inline-block">
              Kelola draft
            </router-link>
          </div>
        </Message>

        <div class="flex flex-col gap-1.5">
          <label for="quick-draft-title" class="text-xs font-medium text-slate-700 dark:text-slate-300">
            Judul
          </label>
          <InputText
            id="quick-draft-title"
            :modelValue="quickDraftTitle"
            @update:modelValue="emit('update:quickDraftTitle', $event ?? '')"
            placeholder="Judul artikel..."
            size="small"
            class="w-full"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="quick-draft-content" class="text-xs font-medium text-slate-700 dark:text-slate-300">
            Isi Ringkas
          </label>
          <Textarea
            id="quick-draft-content"
            :modelValue="quickDraftContent"
            @update:modelValue="emit('update:quickDraftContent', $event ?? '')"
            rows="4"
            placeholder="Poin atau ringkasan artikel..."
            class="w-full text-xs text-slate-800 dark:text-slate-100"
            autoResize
          />
        </div>

        <div class="flex justify-end pt-2">
          <Button
            label="Simpan Draft"
            icon="pi pi-save"
            size="small"
            :loading="isSavingDraft"
            :disabled="!quickDraftTitle.trim() || isSavingDraft"
            @click="emit('save')"
          />
        </div>
      </div>
    </template>
  </Card>
</template>

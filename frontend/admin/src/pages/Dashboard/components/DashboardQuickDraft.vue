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
        <div>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Quick Draft Artikel Edukasi</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Catat ide artikel cepat ke daftar draft CMS
          </div>
        </div>
        <router-link to="/posts" class="text-xs font-medium text-[#C8102E] hover:underline flex items-center gap-1">
          <span>Semua Draft</span>
          <i class="pi pi-arrow-right text-[10px]" />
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
              Buka daftar artikel untuk mengedit draft
            </router-link>
          </div>
        </Message>

        <div class="flex flex-col gap-1.5">
          <label for="quick-draft-title" class="text-xs font-medium text-slate-700 dark:text-slate-300">
            Judul Artikel
          </label>
          <InputText
            id="quick-draft-title"
            :modelValue="quickDraftTitle"
            @update:modelValue="emit('update:quickDraftTitle', $event ?? '')"
            placeholder="Contoh: Keunggulan Genteng Metal Pasir Kencana..."
            size="small"
            class="w-full"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="quick-draft-content" class="text-xs font-medium text-slate-700 dark:text-slate-300">
            Gagasan &amp; Isi Ringkas
          </label>
          <Textarea
            id="quick-draft-content"
            :modelValue="quickDraftContent"
            @update:modelValue="emit('update:quickDraftContent', $event ?? '')"
            rows="4"
            placeholder="Tuliskan poin-poin gagasan artikel Anda..."
            class="w-full text-xs text-slate-800 dark:text-slate-100"
            autoResize
          />
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
          <span class="text-[11px] text-slate-400">Disimpan langsung sebagai draft database</span>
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

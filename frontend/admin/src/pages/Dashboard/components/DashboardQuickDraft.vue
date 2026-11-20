<script setup lang="ts">
import { Feather, Send, Loader2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-vue-next'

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
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
    <div>
      <div class="px-4 sm:px-5 py-3.5 sm:py-4 bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-2 font-bold text-xs text-slate-800 dark:text-white">
          <div class="w-7 h-7 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 flex items-center justify-center">
            <Feather class="w-4 h-4" />
          </div>
          <span>Quick Draft Artikel Edukasi</span>
        </div>
        <router-link to="/posts" class="text-[11px] font-semibold text-[#E30613] dark:text-red-400 hover:underline flex items-center gap-1">
          <span>Semua Draft</span>
          <ArrowRight class="w-3 h-3" />
        </router-link>
      </div>

      <div class="p-4 sm:p-5 space-y-3.5 text-xs">
        <!-- Notice Alert -->
        <div 
          v-if="draftNotice" 
          class="p-3 rounded-xl font-medium flex items-start space-x-2 transition-all"
          :class="typeof draftNotice === 'object' && draftNotice.type === 'error'
            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60' 
            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60'"
        >
          <CheckCircle2 v-if="typeof draftNotice !== 'object' || draftNotice.type !== 'error'" class="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <AlertCircle v-else class="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div class="flex-1">
            <span>{{ typeof draftNotice === 'string' ? draftNotice : draftNotice.message }}</span>
            <router-link to="/posts" class="block font-bold underline mt-0.5 text-[11px]">
              Buka daftar artikel untuk mengedit draft &rarr;
            </router-link>
          </div>
        </div>

        <div class="space-y-1.5">
          <label class="font-semibold text-slate-700 dark:text-slate-300">Judul Artikel</label>
          <input 
            type="text" 
            :value="quickDraftTitle"
            @input="emit('update:quickDraftTitle', ($event.target as HTMLInputElement).value)"
            placeholder="Contoh: Keunggulan Genteng Metal Pasir Kencana..."
            class="w-full px-3.5 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 dark:focus:ring-red-900/40 focus:border-[#E30613] transition-all"
          />
        </div>

        <div class="space-y-1.5">
          <label class="font-semibold text-slate-700 dark:text-slate-300">Gagasan &amp; Isi Ringkas</label>
          <textarea 
            :value="quickDraftContent"
            @input="emit('update:quickDraftContent', ($event.target as HTMLTextAreaElement).value)"
            rows="3"
            placeholder="Tuliskan poin-poin gagasan artikel Anda..."
            class="w-full px-3.5 py-2.5 bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-red-100 dark:focus:ring-red-900/40 focus:border-[#E30613] transition-all resize-none"
          ></textarea>
        </div>
      </div>
    </div>

    <div class="p-4 sm:p-5 pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <span class="text-[11px] text-slate-400 dark:text-slate-500">
        Disimpan langsung ke database MySQL
      </span>
      <button 
        type="button" 
        @click="emit('save')"
        :disabled="!quickDraftTitle.trim() || isSavingDraft"
        class="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#E30613] hover:bg-[#C90510] text-white rounded-xl text-xs font-semibold shadow-xs shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center space-x-2"
      >
        <Loader2 v-if="isSavingDraft" class="w-3.5 h-3.5 animate-spin" />
        <Send v-else class="w-3.5 h-3.5" />
        <span>{{ isSavingDraft ? 'Menyimpan...' : 'Simpan Draft' }}</span>
      </button>
    </div>
  </div>
</template>

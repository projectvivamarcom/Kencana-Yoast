<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import {
  MessageSquare,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Reply,
  Send,
  X,
  Quote
} from 'lucide-vue-next'
import {
  articleReviewCommentService,
  type ArticleReviewThread
} from '../services/articleReviewComment.service'
import { useAuthStore } from '../../../stores/authStore'

const props = defineProps<{
  articleId: number
  activeLocaleTab?: 'id' | 'en'
  activeMarkerId?: string | null
  pendingQuote?: {
    quoteText: string
    markerId: string
    locale: 'id' | 'en'
  } | null
}>()

const emit = defineEmits<{
  (e: 'clearPendingQuote', markerId?: string): void
  (e: 'commentCreated', payload: { markerId?: string | null; locale: 'id' | 'en' }): void
  (e: 'commentResolved', markerId: string | null): void
  (e: 'commentDeleted', markerId: string | null): void
  (e: 'selectMarker', payload: { markerId: string | null; quoteText?: string | null; locale?: 'id' | 'en' }): void
}>()

const authStore = useAuthStore()

const threads = ref<ArticleReviewThread[]>([])
const openCount = ref(0)
const resolvedCount = ref(0)
const isLoading = ref(false)
const isSubmitting = ref(false)
const filterTab = ref<'open' | 'resolved' | 'all'>('open')

const newCommentBody = ref('')
const composerInputRef = ref<HTMLTextAreaElement | null>(null)
const activeReplyThreadId = ref<number | null>(null)
const replyText = ref('')
const submittingReply = ref(false)
const cardRefs = ref<Record<number, HTMLElement | null>>({})

const setCardRef = (id: number, el: any) => {
  cardRefs.value[id] = el as HTMLElement | null
}

const filteredThreads = computed(() => {
  if (filterTab.value === 'all') return threads.value
  return threads.value.filter(t => t.status === filterTab.value)
})

const fetchComments = async (id: number) => {
  if (!id) return
  isLoading.value = true
  try {
    const data = await articleReviewCommentService.list(id)
    threads.value = data.threads || []
    openCount.value = data.open_count ?? 0
    resolvedCount.value = data.resolved_count ?? 0
  } catch {
    threads.value = []
  } finally {
    isLoading.value = false
  }
}

onMounted(() => fetchComments(props.articleId))
watch(() => props.articleId, (newId) => fetchComments(newId))

watch(
  () => props.pendingQuote,
  (val) => {
    if (val) {
      nextTick(() => {
        composerInputRef.value?.focus()
        composerInputRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
    }
  }
)

watch(
  () => props.activeMarkerId,
  (markerId) => {
    if (!markerId) return
    const target = threads.value.find(t => t.marker_id === markerId)
    if (target) {
      if (target.status === 'resolved' && filterTab.value === 'open') {
        filterTab.value = 'all'
      }
      nextTick(() => {
        cardRefs.value[target.id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      })
    }
  }
)

const recalculateCounts = () => {
  openCount.value = threads.value.filter(t => t.status === 'open').length
  resolvedCount.value = threads.value.filter(t => t.status === 'resolved').length
}

const submitComment = async () => {
  const body = newCommentBody.value.trim()
  if (!body || !props.articleId || isSubmitting.value) return

  isSubmitting.value = true
  try {
    const locale = props.pendingQuote?.locale || props.activeLocaleTab || 'id'
    const markerId = props.pendingQuote?.markerId || null
    const quoteText = props.pendingQuote?.quoteText || null

    const created = await articleReviewCommentService.create(props.articleId, {
      body,
      locale,
      quote_text: quoteText,
      marker_id: markerId
    })

    threads.value.unshift(created)
    recalculateCounts()
    newCommentBody.value = ''
    if (filterTab.value === 'resolved') filterTab.value = 'open'
    emit('clearPendingQuote')
    emit('commentCreated', { markerId: created.marker_id, locale: created.locale })
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan komentar review.')
  } finally {
    isSubmitting.value = false
  }
}

const cancelPendingQuote = () => {
  const markerId = props.pendingQuote?.markerId
  emit('clearPendingQuote', markerId)
}

const toggleReplyBox = (threadId: number) => {
  if (activeReplyThreadId.value === threadId) {
    activeReplyThreadId.value = null
    replyText.value = ''
  } else {
    activeReplyThreadId.value = threadId
    replyText.value = ''
  }
}

const submitReply = async (thread: ArticleReviewThread) => {
  const body = replyText.value.trim()
  if (!body || submittingReply.value) return

  submittingReply.value = true
  try {
    const updatedThread = await articleReviewCommentService.create(props.articleId, {
      parent_id: thread.id,
      body
    })
    const idx = threads.value.findIndex(t => t.id === thread.id)
    if (idx !== -1) {
      threads.value[idx] = updatedThread
    }
    replyText.value = ''
    activeReplyThreadId.value = null
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengirim balasan.')
  } finally {
    submittingReply.value = false
  }
}

const toggleResolve = async (thread: ArticleReviewThread) => {
  const nextStatus = thread.status === 'open' ? 'resolved' : 'open'
  try {
    const updated = await articleReviewCommentService.update(props.articleId, thread.id, {
      status: nextStatus
    })
    const idx = threads.value.findIndex(t => t.id === thread.id)
    if (idx !== -1) {
      threads.value[idx] = updated
    }
    recalculateCounts()
    if (nextStatus === 'resolved' && thread.marker_id) {
      emit('commentResolved', thread.marker_id)
    }
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal memperbarui status komentar.')
  }
}

const deleteThread = async (thread: ArticleReviewThread) => {
  if (!confirm('Hapus komentar review ini?')) return
  try {
    const res = await articleReviewCommentService.remove(props.articleId, thread.id)
    threads.value = threads.value.filter(t => t.id !== thread.id)
    recalculateCounts()
    if (res.marker_id || thread.marker_id) {
      emit('commentDeleted', res.marker_id || thread.marker_id)
    }
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus komentar.')
  }
}

const canDelete = (thread: ArticleReviewThread) => {
  const currentUserId = authStore.user?.id
  return authStore.isSuperAdmin || (currentUserId && Number(currentUserId) === Number(thread.user_id))
}

const formatTime = (iso?: string) => {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return ''
  }
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
    <!-- Header -->
    <div class="px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <MessageSquare class="w-4 h-4 text-amber-600 shrink-0" />
        <div class="min-w-0">
          <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
            Komentar Review (Internal)
          </h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">
            Hanya untuk koreksi tim, tidak tampil di publik
          </p>
        </div>
      </div>
      <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 shrink-0">
        {{ openCount }} aktif
      </span>
    </div>

    <div class="p-3.5 space-y-3.5">
      <!-- Composer -->
      <div class="space-y-2">
        <!-- Pending highlighted quote preview -->
        <div
          v-if="pendingQuote?.quoteText"
          class="p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs flex items-start justify-between gap-2"
        >
          <div class="flex items-start gap-1.5 min-w-0">
            <Quote class="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <p class="text-amber-900 dark:text-amber-200 italic line-clamp-2 break-words">
              "{{ pendingQuote.quoteText }}"
            </p>
          </div>
          <button
            type="button"
            @click="cancelPendingQuote"
            class="text-amber-700 hover:text-amber-900 dark:text-amber-400 p-0.5 rounded cursor-pointer shrink-0"
            title="Batalkan kutipan"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <textarea
          ref="composerInputRef"
          v-model="newCommentBody"
          rows="2"
          @keydown.ctrl.enter.prevent="submitComment"
          placeholder="Tulis catatan koreksi... (Blok teks lalu klik Komentar untuk tandai kalimat)"
          class="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 resize-y"
        ></textarea>

        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] text-slate-400">
            Ctrl+Enter untuk kirim
          </span>
          <button
            type="button"
            @click="submitComment"
            :disabled="!newCommentBody.trim() || isSubmitting"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Send class="w-3 h-3" />
            <span>{{ isSubmitting ? 'Mengirim...' : 'Kirim Komentar' }}</span>
          </button>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium">
        <button
          type="button"
          @click="filterTab = 'open'"
          class="flex-1 py-1 px-2 rounded transition-colors cursor-pointer"
          :class="filterTab === 'open' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-2xs' : 'text-slate-500 dark:text-slate-400'"
        >
          Terbuka ({{ openCount }})
        </button>
        <button
          type="button"
          @click="filterTab = 'resolved'"
          class="flex-1 py-1 px-2 rounded transition-colors cursor-pointer"
          :class="filterTab === 'resolved' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-2xs' : 'text-slate-500 dark:text-slate-400'"
        >
          Selesai ({{ resolvedCount }})
        </button>
        <button
          type="button"
          @click="filterTab = 'all'"
          class="flex-1 py-1 px-2 rounded transition-colors cursor-pointer"
          :class="filterTab === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-2xs' : 'text-slate-500 dark:text-slate-400'"
        >
          Semua ({{ threads.length }})
        </button>
      </div>

      <!-- Thread List -->
      <div v-if="isLoading" class="py-4 text-center text-xs text-slate-400">
        Memuat komentar...
      </div>

      <div v-else-if="filteredThreads.length === 0" class="py-5 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
        {{ filterTab === 'open' ? 'Belum ada komentar koreksi aktif.' : 'Belum ada komentar pada kategori ini.' }}
      </div>

      <div v-else class="space-y-2.5 max-h-[420px] overflow-y-auto pr-0.5">
        <div
          v-for="thread in filteredThreads"
          :key="thread.id"
          :ref="(el) => setCardRef(thread.id, el)"
          @click="emit('selectMarker', { markerId: thread.marker_id, quoteText: thread.quote_text, locale: thread.locale })"
          class="p-3 rounded-lg border transition-all text-xs space-y-2"
          :class="[
            activeMarkerId && thread.marker_id === activeMarkerId
              ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 ring-1 ring-amber-300'
              : thread.status === 'resolved'
                ? 'border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 opacity-80'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
            (thread.marker_id || thread.quote_text) ? 'cursor-pointer' : ''
          ]"
        >
          <!-- Card Header -->
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {{ thread.author_name }}
                </span>
                <span class="px-1.5 py-0.2 rounded text-[10px] font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {{ thread.locale }}
                </span>
              </div>
              <div class="text-[11px] text-slate-400">
                {{ formatTime(thread.created_at) }}
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0" @click.stop>
              <button
                type="button"
                @click="toggleResolve(thread)"
                class="p-1 rounded transition-colors cursor-pointer"
                :class="thread.status === 'open'
                  ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                  : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40'"
                :title="thread.status === 'open' ? 'Tandai Selesai (Resolve)' : 'Buka Kembali'"
              >
                <CheckCircle2 v-if="thread.status === 'open'" class="w-3.5 h-3.5" />
                <RotateCcw v-else class="w-3.5 h-3.5" />
              </button>
              <button
                v-if="canDelete(thread)"
                type="button"
                @click="deleteThread(thread)"
                class="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Hapus komentar"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <!-- Highlighted Quote Snippet -->
          <div
            v-if="thread.quote_text"
            class="pl-2.5 py-1 border-l-2 border-amber-400 bg-amber-50/70 dark:bg-amber-950/20 text-[11px] text-slate-600 dark:text-slate-300 italic rounded-r line-clamp-2"
          >
            "{{ thread.quote_text }}"
          </div>

          <!-- Body -->
          <p class="text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
            {{ thread.body }}
          </p>

          <!-- Resolved Meta -->
          <div v-if="thread.status === 'resolved'" class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            ✓ Selesai{{ thread.resolved_by_name ? ` oleh ${thread.resolved_by_name}` : '' }}
          </div>

          <!-- Replies -->
          <div v-if="thread.replies?.length" class="pl-3 border-l border-slate-200 dark:border-slate-700 space-y-2 pt-1">
            <div v-for="rep in thread.replies" :key="rep.id" class="space-y-0.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-slate-800 dark:text-slate-200 text-[11px]">
                  {{ rep.author_name }}
                </span>
                <span class="text-[10px] text-slate-400">{{ formatTime(rep.created_at) }}</span>
              </div>
              <p class="text-slate-600 dark:text-slate-300 whitespace-pre-line leading-snug text-[11px]">
                {{ rep.body }}
              </p>
            </div>
          </div>

          <!-- Reply Action & Form -->
          <div @click.stop class="pt-0.5">
            <button
              v-if="activeReplyThreadId !== thread.id"
              type="button"
              @click="toggleReplyBox(thread.id)"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              <Reply class="w-3 h-3" />
              <span>Balas</span>
            </button>

            <div v-else class="mt-1.5 flex items-center gap-1.5">
              <input
                v-model="replyText"
                type="text"
                @keyup.enter="submitReply(thread)"
                placeholder="Tulis balasan..."
                class="flex-1 text-xs px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                @click="submitReply(thread)"
                :disabled="!replyText.trim() || submittingReply"
                class="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                Kirim
              </button>
              <button
                type="button"
                @click="toggleReplyBox(thread.id)"
                class="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

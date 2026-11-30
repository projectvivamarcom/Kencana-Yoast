<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted, nextTick } from 'vue'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Link2Off,
  Quote,
  Eraser,
  Undo2,
  Redo2,
  Code,
  Eye
} from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  modelValue?: string
  placeholder?: string
  minHeight?: string
  maxHeight?: string
}>(), {
  modelValue: '',
  placeholder: 'Jelaskan ringkasan posisi, tujuan jabatan, serta gambaran umum tanggung jawab pekerjaan...',
  minHeight: 'min-h-[140px]',
  maxHeight: 'max-h-[340px]'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const editorRef = ref<HTMLDivElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const mode = ref<'visual' | 'code'>('visual')

// Active format states
const isBold = ref(false)
const isItalic = ref(false)
const isUnderline = ref(false)
const isStrike = ref(false)
const isUl = ref(false)
const isOl = ref(false)
const isAlignLeft = ref(false)
const isAlignCenter = ref(false)
const isAlignRight = ref(false)
const currentBlock = ref('p')

// Update active states on cursor selection
function updateActiveStates() {
  if (mode.value !== 'visual' || !editorRef.value) return
  try {
    isBold.value = document.queryCommandState('bold')
    isItalic.value = document.queryCommandState('italic')
    isUnderline.value = document.queryCommandState('underline')
    isStrike.value = document.queryCommandState('strikeThrough')
    isUl.value = document.queryCommandState('insertUnorderedList')
    isOl.value = document.queryCommandState('insertOrderedList')
    isAlignLeft.value = document.queryCommandState('justifyLeft')
    isAlignCenter.value = document.queryCommandState('justifyCenter')
    isAlignRight.value = document.queryCommandState('justifyRight')

    const block = document.queryCommandValue('formatBlock').toLowerCase()
    if (block.includes('h3')) currentBlock.value = 'h3'
    else if (block.includes('h4')) currentBlock.value = 'h4'
    else if (block.includes('blockquote')) currentBlock.value = 'blockquote'
    else currentBlock.value = 'p'
  } catch {
    // Ignore unsupported queryCommandState in certain environments
  }
}

function emitUpdate() {
  if (!editorRef.value) return
  const html = editorRef.value.innerHTML
  // Normalize empty state
  if (html === '<p><br></p>' || html === '<br>' || html.trim() === '') {
    emit('update:modelValue', '')
  } else {
    emit('update:modelValue', html)
  }
  updateActiveStates()
}

function handleInput() {
  emitUpdate()
}

// Execute rich text command safely
function exec(command: string, value: string | undefined = undefined) {
  if (mode.value === 'code') return
  if (editorRef.value) {
    editorRef.value.focus()
  }
  document.execCommand(command, false, value)
  emitUpdate()
}

function setBlockFormat(tag: string) {
  if (mode.value === 'code') return
  if (editorRef.value) editorRef.value.focus()
  document.execCommand('formatBlock', false, `<${tag}>`)
  currentBlock.value = tag
  emitUpdate()
}

function handleInsertLink() {
  if (mode.value === 'code') return
  const currentSelection = window.getSelection()?.toString() || ''
  const url = prompt('Masukkan tautan URL (contoh: /karir):', 'https://')
  if (url && url !== 'https://') {
    if (editorRef.value) editorRef.value.focus()
    document.execCommand('createLink', false, url)
    emitUpdate()
  }
}

function handleRemoveLink() {
  if (mode.value === 'code') return
  exec('unlink')
}

function normalizeHtml(val?: string): string {
  if (!val) return ''
  // If it already contains HTML block or break tags, return as-is
  if (/<(p|div|h[1-6]|ul|ol|li|blockquote|table|br)[\s\S]*>/i.test(val)) {
    return val
  }
  // Otherwise convert plain text newlines to clean HTML paragraphs
  return val
    .split(/\r?\n\s*\r?\n/)
    .map(para => `<p>${para.trim().replace(/\r?\n/g, '<br>')}</p>`)
    .join('')
}

// Switch between Visual (WYSIWYG) and Code (HTML source)
function setMode(newMode: 'visual' | 'code') {
  if (mode.value === newMode) return
  if (newMode === 'code') {
    mode.value = 'code'
  } else {
    mode.value = 'visual'
    nextTick(() => {
      if (editorRef.value) {
        editorRef.value.innerHTML = normalizeHtml(props.modelValue)
      }
    })
  }
}

function handleCodeInput(e: Event) {
  const val = (e.target as HTMLTextAreaElement).value
  emit('update:modelValue', val)
}

// Handle Paste: Clean up MS Word/Office extra styles if needed
function handlePaste(e: ClipboardEvent) {
  if (mode.value === 'code') return
  // Allow default paste, then emit
  setTimeout(() => {
    emitUpdate()
  }, 10)
}

// Watch modelValue from outside (e.g. when opening modal for edit)
watch(() => props.modelValue, (newVal) => {
  if (editorRef.value && mode.value === 'visual') {
    const formatted = normalizeHtml(newVal)
    // Only update innerHTML if it's different to prevent resetting cursor
    if (editorRef.value.innerHTML !== formatted && editorRef.value.innerHTML !== newVal) {
      editorRef.value.innerHTML = formatted
    }
  }
})

// Counts
const wordCount = computed(() => {
  const text = (props.modelValue || '').replace(/<[^>]*>/g, ' ').trim()
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
})

const charCount = computed(() => {
  return (props.modelValue || '').replace(/<[^>]*>/g, '').trim().length
})

onMounted(() => {
  if (editorRef.value) {
    editorRef.value.innerHTML = normalizeHtml(props.modelValue)
  }
  document.addEventListener('selectionchange', updateActiveStates)
})

onUnmounted(() => {
  document.removeEventListener('selectionchange', updateActiveStates)
})
</script>

<template>
  <div class="rounded-lg border border-gray-300 dark:border-slate-700 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/10 transition-all bg-white dark:bg-slate-900 overflow-hidden shadow-2xs flex flex-col">
    
    <!-- ─── TOOLBAR HEADER ─── -->
    <div class="bg-gray-50 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 p-1.5 sm:px-2.5 sm:py-2 flex flex-wrap items-center gap-1 text-xs select-none">
      
      <!-- Block Format Selector -->
      <select 
        :value="currentBlock"
        :disabled="mode === 'code'"
        @change="setBlockFormat(($event.target as HTMLSelectElement).value)"
        class="h-7 px-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-slate-200 outline-none focus:border-red-500 disabled:opacity-50 cursor-pointer"
        title="Format Paragraf / Heading"
      >
        <option value="p">Paragraf Normal</option>
        <option value="h3">Judul Utama (H3)</option>
        <option value="h4">Sub-Judul (H4)</option>
        <option value="blockquote">Kutipan Blockquote</option>
      </select>

      <div class="h-4 w-px bg-gray-300 dark:bg-slate-700 mx-0.5 sm:mx-1"></div>

      <!-- Text Styling -->
      <div class="flex items-center gap-0.5">
        <!-- Bold -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('bold')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isBold ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Tebal (Bold) - Ctrl+B"
        >
          <Bold class="w-3.5 h-3.5" />
        </button>

        <!-- Italic -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('italic')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isItalic ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Miring (Italic) - Ctrl+I"
        >
          <Italic class="w-3.5 h-3.5" />
        </button>

        <!-- Underline -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('underline')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isUnderline ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Garis Bawah (Underline) - Ctrl+U"
        >
          <Underline class="w-3.5 h-3.5" />
        </button>

        <!-- Strikethrough -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('strikeThrough')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isStrike ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Coret Teks (Strikethrough)"
        >
          <Strikethrough class="w-3.5 h-3.5" />
        </button>
      </div>

      <div class="h-4 w-px bg-gray-300 dark:bg-slate-700 mx-0.5 sm:mx-1"></div>

      <!-- Lists -->
      <div class="flex items-center gap-0.5">
        <!-- Bullet List -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('insertUnorderedList')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isUl ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Daftar Butir (Bullet List)"
        >
          <List class="w-3.5 h-3.5" />
        </button>

        <!-- Numbered List -->
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('insertOrderedList')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isOl ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Daftar Nomor (Numbered List)"
        >
          <ListOrdered class="w-3.5 h-3.5" />
        </button>
      </div>

      <div class="h-4 w-px bg-gray-300 dark:bg-slate-700 mx-0.5 sm:mx-1"></div>

      <!-- Alignment -->
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('justifyLeft')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isAlignLeft ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Rata Kiri"
        >
          <AlignLeft class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('justifyCenter')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isAlignCenter ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Rata Tengah"
        >
          <AlignCenter class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('justifyRight')"
          class="w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          :class="isAlignRight ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-semibold' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700'"
          title="Rata Kanan"
        >
          <AlignRight class="w-3.5 h-3.5" />
        </button>
      </div>

      <div class="h-4 w-px bg-gray-300 dark:bg-slate-700 mx-0.5 sm:mx-1"></div>

      <!-- Link & Clear -->
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="handleInsertLink"
          class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          title="Sisipkan Tautan Link (URL)"
        >
          <LinkIcon class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="handleRemoveLink"
          class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          title="Hapus Tautan Link"
        >
          <Link2Off class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('removeFormat')"
          class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          title="Hapus Semua Format Teks"
        >
          <Eraser class="w-3.5 h-3.5" />
        </button>
      </div>

      <div class="h-4 w-px bg-gray-300 dark:bg-slate-700 mx-0.5 sm:mx-1"></div>

      <!-- Undo / Redo -->
      <div class="flex items-center gap-0.5">
        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('undo')"
          class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          title="Batalkan (Undo) - Ctrl+Z"
        >
          <Undo2 class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          :disabled="mode === 'code'"
          @mousedown.prevent
          @click="exec('redo')"
          class="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          title="Ulangi (Redo) - Ctrl+Y"
        >
          <Redo2 class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Mode Selector (Visual vs Code) -->
      <div class="ml-auto flex items-center bg-gray-200/80 dark:bg-slate-800 p-0.5 rounded-lg border border-gray-300/80 dark:border-slate-700 text-[11px]">
        <button
          type="button"
          @click="setMode('visual')"
          class="px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1"
          :class="mode === 'visual' ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 shadow-2xs' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
        >
          <Eye class="w-3 h-3" />
          <span>Visual</span>
        </button>
        <button
          type="button"
          @click="setMode('code')"
          class="px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1"
          :class="mode === 'code' ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 shadow-2xs' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'"
        >
          <Code class="w-3 h-3" />
          <span>Teks / HTML</span>
        </button>
      </div>

    </div>

    <!-- ─── EDITOR CONTENT AREA ─── -->
    <div :class="['relative flex flex-col', minHeight, maxHeight]">
      <!-- Visual Mode: contenteditable -->
      <div
        v-show="mode === 'visual'"
        ref="editorRef"
        contenteditable="true"
        @input="handleInput"
        @paste="handlePaste"
        @keyup="updateActiveStates"
        @mouseup="updateActiveStates"
        :data-placeholder="placeholder"
        :class="['rich-editor-content flex-1 px-3.5 py-3 text-xs sm:text-[13px] text-gray-800 dark:text-slate-100 dark:bg-slate-900 leading-relaxed outline-none overflow-y-auto', minHeight, maxHeight]"
      ></div>

      <!-- Code Mode: Raw HTML Textarea -->
      <textarea
        v-if="mode === 'code'"
        ref="textareaRef"
        :value="modelValue"
        @input="handleCodeInput"
        placeholder="Tulis kode HTML langsung di sini..."
        :class="['flex-1 w-full p-3 font-mono text-xs text-gray-800 dark:text-slate-100 bg-gray-50/50 dark:bg-slate-900 outline-none border-0 resize-y leading-relaxed', minHeight, maxHeight]"
      ></textarea>
    </div>

    <!-- ─── EDITOR FOOTER / STATUS BAR ─── -->
    <div class="bg-gray-50/80 dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 px-3 py-1.5 flex items-center justify-between text-[11px] text-gray-500 dark:text-slate-400">
      <div class="flex items-center gap-1.5">
        <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
        <span class="text-[10.5px]">Editor Aktif &bull; Gunakan Ctrl+B (tebal), Ctrl+I (miring), dll</span>
      </div>
      <div class="font-mono text-[10.5px] text-gray-500 dark:text-slate-400">
        {{ wordCount }} kata &bull; {{ charCount }} karakter
      </div>
    </div>

  </div>
</template>

<style scoped>
/* Placeholder handling for contenteditable */
.rich-editor-content:empty::before {
  content: attr(data-placeholder);
  color: #9ca3af;
  pointer-events: none;
  display: block;
}

/* Typography styles inside editor */
.rich-editor-content :deep(h3) {
  font-size: 1.1rem;
  font-weight: 700;
  color: #111827;
  margin-top: 0.75rem;
  margin-bottom: 0.35rem;
}

.rich-editor-content :deep(h4) {
  font-size: 0.95rem;
  font-weight: 600;
  color: #1f2937;
  margin-top: 0.5rem;
  margin-bottom: 0.25rem;
}

.rich-editor-content :deep(p) {
  margin-bottom: 0.5rem;
}

.rich-editor-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0.5rem;
}

.rich-editor-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0.5rem;
}

.rich-editor-content :deep(li) {
  margin-bottom: 0.15rem;
}

.rich-editor-content :deep(blockquote) {
  border-left: 3px solid #dc2626;
  padding-left: 0.75rem;
  margin: 0.5rem 0;
  font-style: italic;
  color: #4b5563;
}

.rich-editor-content :deep(a) {
  color: #dc2626;
  text-decoration: underline;
}

.rich-editor-content :deep(strong),
.rich-editor-content :deep(b) {
  font-weight: 700;
  color: #111827;
}

.rich-editor-content :deep(em),
.rich-editor-content :deep(i) {
  font-style: italic;
}

.rich-editor-content :deep(u) {
  text-decoration: underline;
}

/* Dark mode typography */
:global(.dark) .rich-editor-content :deep(h3),
:global(.dark) .rich-editor-content :deep(h4),
:global(.dark) .rich-editor-content :deep(strong),
:global(.dark) .rich-editor-content :deep(b) {
  color: #f1f5f9;
}
:global(.dark) .rich-editor-content :deep(p),
:global(.dark) .rich-editor-content :deep(li) {
  color: #cbd5e1;
}
:global(.dark) .rich-editor-content :deep(blockquote) {
  color: #94a3b8;
  border-left-color: #ef4444;
}
:global(.dark) .rich-editor-content :deep(a) {
  color: #f87171;
}

</style>

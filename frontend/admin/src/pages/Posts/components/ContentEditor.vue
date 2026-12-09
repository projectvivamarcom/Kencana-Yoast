<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { mediaService } from '../../Media/services/media.service'
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  List,
  ListOrdered,
  Quote,
  Code,
  BookOpen,
  FilePlus2,
  Paperclip,
  Sparkles,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  X,
  CornerDownLeft,
  Settings,
  Pencil,
  Link2Off,
  Search,
  ExternalLink,
  Minus,
  Eraser,
  Outdent,
  Indent,
  Undo2,
  Redo2,
  HelpCircle,
  ClipboardPaste,
  RotateCw,
  Globe,
  Underline,
  Highlighter,
  AlignJustify,
  MessageSquarePlus
} from 'lucide-vue-next'
import { generateSlug } from '../../../utils/slug'
import { usePostStore } from '../../../stores/postStore'
import MediaModal from './MediaModal.vue'
import type { MediaItem } from '../../Media/types/media.types'

interface Props {
  title: string
  slug: string
  content: string
  titleEn?: string
  contentEn?: string
  activeLocaleTab?: 'id' | 'en'
  isTranslating?: boolean
  translatedAt?: string | null
  enableReviewComments?: boolean
  activeCommentMarkerId?: string | null
}

interface Emits {
  (e: 'update:title', val: string): void
  (e: 'update:slug', val: string): void
  (e: 'update:content', val: string): void
  (e: 'update:titleEn', val: string): void
  (e: 'update:contentEn', val: string): void
  (e: 'update:activeLocaleTab', val: 'id' | 'en'): void
  (e: 'translateToEnglish'): void
  (e: 'requestAddComment', payload: { quoteText: string; markerId: string; locale: 'id' | 'en' }): void
  (e: 'focusCommentMarker', markerId: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const postStore = usePostStore()

// Bilingual tab state
const currentLocaleTab = ref<'id' | 'en'>(props.activeLocaleTab || 'id')

watch(() => props.activeLocaleTab, (newTab) => {
  if (newTab && newTab !== currentLocaleTab.value) {
    currentLocaleTab.value = newTab
  }
})

const emitContentUpdate = (val: string) => {
  isInternalContentEmit = true
  if (currentLocaleTab.value === 'en') {
    emit('update:contentEn', val)
  } else {
    emit('update:content', val)
  }
  nextTick(() => {
    isInternalContentEmit = false
  })
}

// Visual vs Code mode
const mode = ref<'visual' | 'code'>('visual')

// Kitchen Sink (Row 2) Toggle
const showKitchenSink = ref(true)

// Current block format in dropdown
const currentBlockFormat = ref('p')

// Font Family state
const selectedFontFamily = ref("'Figtree', sans-serif")
const fontGroups = [
  {
    name: 'Brand & Sans-Serif Modern',
    fonts: [
      { label: 'Default (Figtree - Kencana)', value: "'Figtree', sans-serif" },
      { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
      { label: 'Inter', value: "'Inter', sans-serif" },
      { label: 'Roboto', value: "'Roboto', sans-serif" },
      { label: 'Open Sans', value: "'Open Sans', sans-serif" },
      { label: 'Poppins', value: "'Poppins', sans-serif" },
      { label: 'Montserrat', value: "'Montserrat', sans-serif" },
      { label: 'Lato', value: "'Lato', sans-serif" },
      { label: 'Nunito', value: "'Nunito', sans-serif" },
      { label: 'Arial / Helvetica', value: 'Arial, Helvetica, sans-serif' },
      { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
      { label: 'Trebuchet MS', value: "'Trebuchet MS', Helvetica, sans-serif" },
      { label: 'Segoe UI', value: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }
    ]
  },
  {
    name: 'Serif & Editorial (Majalah / Formal)',
    fonts: [
      { label: 'Merriweather', value: "'Merriweather', serif" },
      { label: 'Georgia', value: "'Georgia', serif" },
      { label: 'Playfair Display', value: "'Playfair Display', serif" },
      { label: 'Lora', value: "'Lora', serif" },
      { label: 'EB Garamond', value: "'EB Garamond', Garamond, serif" },
      { label: 'Times New Roman', value: "'Times New Roman', Times, serif" }
    ]
  },
  {
    name: 'Display & Judul Menonjol',
    fonts: [
      { label: 'Oswald', value: "'Oswald', sans-serif" },
      { label: 'Caveat (Tulisan Tangan)', value: "'Caveat', cursive" },
      { label: 'Comic Sans MS', value: "'Comic Sans MS', cursive, sans-serif" }
    ]
  },
  {
    name: 'Monospace & Teknis (Spesifikasi)',
    fonts: [
      { label: 'Fira Code', value: "'Fira Code', monospace" },
      { label: 'Courier New', value: "'Courier New', Courier, monospace" },
      { label: 'Consolas', value: 'Consolas, monospace' }
    ]
  }
]

const fontFamilies = fontGroups.flatMap((g) => g.fonts)

// Font Size state
const selectedFontSize = ref('16px')
const fontSizes = [
  { label: '11px (Sangat Kecil)', value: '11px' },
  { label: '12px (Kecil)', value: '12px' },
  { label: '14px (Ringkas)', value: '14px' },
  { label: '16px (Normal / Body)', value: '16px' },
  { label: '18px (Sedang)', value: '18px' },
  { label: '20px (Menengah)', value: '20px' },
  { label: '24px (Besar)', value: '24px' },
  { label: '28px (Ekstra Besar)', value: '28px' },
  { label: '32px (Judul Besar)', value: '32px' },
  { label: '36px (Jumbo)', value: '36px' }
]

// Line Height (Jarak Spasi Baris) state
const selectedLineHeight = ref('1.6')
const lineHeights = [
  { label: '1.2 (Sangat Rapat)', value: '1.2' },
  { label: '1.4 (Rapat)', value: '1.4' },
  { label: '1.6 (Normal)', value: '1.6' },
  { label: '1.8 (Longgar)', value: '1.8' },
  { label: '2.0 (Ganda)', value: '2.0' }
]

// Highlight / Background Color state
const showHighlightPicker = ref(false)
const selectedHighlightColor = ref('#fef08a')
const highlightColors = [
  '#fef08a', // Yellow
  '#bbf7d0', // Green
  '#bae6fd', // Sky Blue
  '#fed7aa', // Light Orange
  '#fbcfe8', // Pink
  '#e9d5ff', // Purple
  '#e2e8f0', // Light Gray
  'transparent' // Clear / None
]

// Paste as plain text toggle
const pasteAsPlainText = ref(false)

// Text color state
const showColorPicker = ref(false)
const selectedColor = ref('#000000')
const standardColors = [
  '#000000', '#333333', '#555555', '#777777', '#999999', '#cccccc',
  '#e11d48', '#ea580c', '#d97706', '#16a34a', '#059669', '#0284c7',
  '#2563eb', '#4f46e5', '#7c3aed', '#c026d3', '#db2777', '#475569'
]

// Special characters modal state
const showSpecialChars = ref(false)
const specialCharacters = [
  '©', '®', '™', '°', '±', '×', '÷', '≠', '≤', '≥',
  '€', '£', '¥', '¢', '₹', '$', '§', '¶', '•', '…',
  '—', '–', '←', '→', '↑', '↓', '✓', '★', '‰', 'µ',
  '½', '¼', '¾', 'α', 'β', 'π', 'Ω', '∞', '∑', '√'
]

// Keyboard Shortcuts / Help modal state
const showHelpModal = ref(false)

// Slug editing state
const isEditingSlug = ref(false)
const tempSlug = ref('')

const startEditSlug = () => {
  tempSlug.value = props.slug
  isEditingSlug.value = true
}

const saveSlug = () => {
  const formatted = generateSlug(tempSlug.value)
  emit('update:slug', formatted || 'post-slug')
  isEditingSlug.value = false
}

const cancelEditSlug = () => {
  isEditingSlug.value = false
}

const activeContent = computed(() => {
  return currentLocaleTab.value === 'en' ? (props.contentEn || '') : (props.content || '')
})

// Local cached counters updated when content emits (avoids heavy regex on every keystroke)
const wordCount = computed(() => {
  const text = (activeContent.value || '').replace(/<[^>]*>/g, ' ').trim()
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
})

const charCount = computed(() => {
  return (activeContent.value || '').length
})

const readingTime = computed(() => {
  const minutes = Math.ceil(wordCount.value / 200) || 1
  return `${minutes} mnt baca`
})

// Refs for editors & container
const editorContainerRef = ref<HTMLDivElement | null>(null)
const visualEditorRef = ref<HTMLDivElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const isVisualFocused = ref(false)

// ==========================================
// IMAGE SELECTION & RESIZING STATE
// ==========================================
const selectedImage = ref<HTMLImageElement | null>(null)
const overlayBox = ref<{ top: number; left: number; width: number; height: number } | null>(null)
const currentWidthPct = ref<number | null>(null)
const customWidthPx = ref<number>(400)

const updateOverlayPosition = () => {
  if (!selectedImage.value || !editorContainerRef.value || mode.value !== 'visual') {
    overlayBox.value = null
    return
  }

  const containerRect = editorContainerRef.value.getBoundingClientRect()
  const imgRect = selectedImage.value.getBoundingClientRect()

  const top = imgRect.top - containerRect.top + editorContainerRef.value.scrollTop
  const left = imgRect.left - containerRect.left + editorContainerRef.value.scrollLeft

  overlayBox.value = {
    top,
    left,
    width: imgRect.width,
    height: imgRect.height
  }

  customWidthPx.value = Math.round(imgRect.width)
}

const selectImage = (img: HTMLImageElement) => {
  if (selectedImage.value && selectedImage.value !== img) {
    selectedImage.value.classList.remove('is-selected')
  }
  selectedImage.value = img
  selectedImage.value.classList.add('is-selected')

  const styleWidth = img.style.width || ''
  if (styleWidth.endsWith('%')) {
    currentWidthPct.value = parseInt(styleWidth)
  } else {
    currentWidthPct.value = null
  }

  updateOverlayPosition()
}

const deselectImage = () => {
  if (selectedImage.value) {
    selectedImage.value.classList.remove('is-selected')
    selectedImage.value = null
  }
  overlayBox.value = null
}

// Preset Size Application
const applyImageWidthPreset = (percent: number) => {
  if (!selectedImage.value) return
  currentWidthPct.value = percent
  selectedImage.value.style.width = `${percent}%`
  selectedImage.value.style.height = 'auto'
  selectedImage.value.removeAttribute('width')
  selectedImage.value.removeAttribute('height')

  nextTick(() => {
    updateOverlayPosition()
    if (visualEditorRef.value) {
      emitContentUpdate(visualEditorRef.value.innerHTML)
    }
  })
}

// Custom Pixel Width Application
const applyImageWidthPx = (px: number) => {
  if (!selectedImage.value) return
  currentWidthPct.value = null
  customWidthPx.value = px
  selectedImage.value.style.width = `${px}px`
  selectedImage.value.style.height = 'auto'
  selectedImage.value.removeAttribute('width')
  selectedImage.value.removeAttribute('height')

  nextTick(() => {
    updateOverlayPosition()
    if (visualEditorRef.value) {
      emitContentUpdate(visualEditorRef.value.innerHTML)
    }
  })
}

// Alignment Application
const applyImageAlign = (align: 'left' | 'center' | 'right') => {
  if (!selectedImage.value) return
  if (align === 'center') {
    selectedImage.value.style.display = 'block'
    selectedImage.value.style.marginLeft = 'auto'
    selectedImage.value.style.marginRight = 'auto'
    selectedImage.value.style.float = 'none'
  } else if (align === 'left') {
    selectedImage.value.style.display = 'block'
    selectedImage.value.style.float = 'left'
    selectedImage.value.style.margin = '0.5rem 1.5rem 0.5rem 0'
  } else if (align === 'right') {
    selectedImage.value.style.display = 'block'
    selectedImage.value.style.float = 'right'
    selectedImage.value.style.margin = '0.5rem 0 0.5rem 1.5rem'
  }

  nextTick(() => {
    updateOverlayPosition()
    if (visualEditorRef.value) {
      emitContentUpdate(visualEditorRef.value.innerHTML)
    }
  })
}

// Delete Selected Image
const deleteSelectedImage = () => {
  if (!selectedImage.value) return
  selectedImage.value.remove()
  deselectImage()
  if (visualEditorRef.value) {
    emitContentUpdate(visualEditorRef.value.innerHTML)
  }
}

// Interactive Corner Drag-to-Resize Logic
let isResizing = false
let startX = 0
let startWidth = 0
let activeHandle: string | null = null

const startResize = (e: MouseEvent, handle: string) => {
  e.preventDefault()
  e.stopPropagation()
  if (!selectedImage.value) return

  isResizing = true
  activeHandle = handle
  startX = e.clientX
  startWidth = selectedImage.value.getBoundingClientRect().width

  const onMouseMove = (moveEvent: MouseEvent) => {
    if (!isResizing || !selectedImage.value) return
    const deltaX = moveEvent.clientX - startX
    let newWidth = startWidth
    if (activeHandle === 'se' || activeHandle === 'ne') {
      newWidth = startWidth + deltaX
    } else {
      newWidth = startWidth - deltaX
    }

    const maxWidth = editorContainerRef.value ? editorContainerRef.value.clientWidth - 40 : 1200
    const clampedWidth = Math.max(60, Math.min(maxWidth, newWidth))

    selectedImage.value.style.width = `${Math.round(clampedWidth)}px`
    selectedImage.value.style.height = 'auto'
    selectedImage.value.removeAttribute('width')
    selectedImage.value.removeAttribute('height')
    customWidthPx.value = Math.round(clampedWidth)
    currentWidthPct.value = null

    updateOverlayPosition()
  }

  const onMouseUp = () => {
    if (isResizing) {
      isResizing = false
      activeHandle = null
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      if (visualEditorRef.value) {
        emitContentUpdate(visualEditorRef.value.innerHTML)
      }
    }
  }

  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

// ==========================================
// WORDPRESS LINK MANAGEMENT (INLINE + MODAL)
// ==========================================
const inlineLinkMode = ref<'input' | 'preview' | null>(null)
const inlineLinkPos = ref<{ top: number; left: number } | null>(null)
const inlineLinkArrowPos = ref<number>(24)
const inlineLinkUrl = ref('')
const inlineInputRef = ref<HTMLInputElement | null>(null)
const activeLinkElement = ref<HTMLAnchorElement | null>(null)
const savedSelectionRange = ref<Range | null>(null)
const selectedText = ref('')

// Full "Insert/edit link" Modal State
const showLinkModal = ref(false)
const linkModalData = ref({
  url: '',
  text: '',
  openInNewTab: false
})
const linkSearchQuery = ref('')

const filteredExistingPosts = computed(() => {
  const posts = postStore.posts || []
  if (!linkSearchQuery.value.trim()) {
    return posts.slice(0, 15)
  }
  const q = linkSearchQuery.value.toLowerCase()
  return posts.filter(p => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)).slice(0, 25)
})

const selectExistingPost = (post: any) => {
  linkModalData.value.url = `/articles/${post.slug}`
  if (!linkModalData.value.text.trim()) {
    linkModalData.value.text = post.title
  }
}

const tempHighlightEl = ref<HTMLElement | null>(null)

const removeTempHighlight = () => {
  if (tempHighlightEl.value && tempHighlightEl.value.parentNode) {
    const parent = tempHighlightEl.value.parentNode
    while (tempHighlightEl.value.firstChild) {
      parent.insertBefore(tempHighlightEl.value.firstChild, tempHighlightEl.value)
    }
    tempHighlightEl.value.remove()
    tempHighlightEl.value = null
  }
}

const closeInlineLink = () => {
  if (activeLinkElement.value) {
    activeLinkElement.value.classList.remove('wp-active-link-editing')
    activeLinkElement.value = null
  }
  removeTempHighlight()
  savedSelectionRange.value = null
  inlineLinkMode.value = null
  inlineLinkPos.value = null
}

const selectLinkElement = (linkEl: HTMLAnchorElement) => {
  removeTempHighlight()
  if (activeLinkElement.value && activeLinkElement.value !== linkEl) {
    activeLinkElement.value.classList.remove('wp-active-link-editing')
  }
  activeLinkElement.value = linkEl
  linkEl.classList.add('wp-active-link-editing')
  inlineLinkUrl.value = linkEl.getAttribute('href') || ''
  selectedText.value = linkEl.textContent || ''
  inlineLinkMode.value = 'preview'

  const linkRect = linkEl.getBoundingClientRect()
  const containerRect = editorContainerRef.value?.getBoundingClientRect()
  if (containerRect) {
    const top = linkRect.bottom - containerRect.top + 8
    const linkCenterX = (linkRect.left + linkRect.right) / 2 - containerRect.left

    const popupWidth = 320
    let left = linkRect.left - containerRect.left
    const maxLeft = Math.max(10, containerRect.width - popupWidth - 16)
    left = Math.max(10, Math.min(maxLeft, left))

    inlineLinkPos.value = { top, left }

    let arrowLeft = linkCenterX - left
    arrowLeft = Math.max(14, Math.min(popupWidth - 24, arrowLeft))
    inlineLinkArrowPos.value = arrowLeft
  }
}

// Store the last known range inside the editor for when clicks/selects blur focus
const lastEditorSelectionRange = ref<Range | null>(null)
let isInternalContentEmit = false

const isNodeInsideEditor = (node: Node | null): boolean => {
  return Boolean(node && visualEditorRef.value && visualEditorRef.value.contains(node))
}

const saveCurrentEditorSelection = () => {
  if (mode.value !== 'visual' || !visualEditorRef.value) return
  const sel = window.getSelection()
  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0)
    if (isNodeInsideEditor(r.commonAncestorContainer)) {
      lastEditorSelectionRange.value = r.cloneRange()
    }
  }
}

const onDocumentSelectionChange = () => {
  if (mode.value !== 'visual' || !visualEditorRef.value) return
  const active = document.activeElement
  if (active && active !== visualEditorRef.value && !visualEditorRef.value.contains(active)) {
    return
  }
  saveCurrentEditorSelection()
}

const restoreSelection = () => {
  if (lastEditorSelectionRange.value && isNodeInsideEditor(lastEditorSelectionRange.value.commonAncestorContainer)) {
    const sel = window.getSelection()
    if (sel) {
      sel.removeAllRanges()
      sel.addRange(lastEditorSelectionRange.value)
    }
  }
}

/**
 * Ensures focus and a valid selection Range inside the visual editor before running formatting commands.
 * Preserves live selection when already focused, or restores saved selection after dropdown/toolbar blur.
 */
const ensureVisualSelection = (): Range | null => {
  const editor = visualEditorRef.value
  if (!editor) return null

  const sel = window.getSelection()
  const hasLiveRange = Boolean(
    sel &&
    sel.rangeCount > 0 &&
    isNodeInsideEditor(sel.getRangeAt(0).commonAncestorContainer)
  )

  if (document.activeElement !== editor) {
    editor.focus({ preventScroll: true })
    if (lastEditorSelectionRange.value && isNodeInsideEditor(lastEditorSelectionRange.value.commonAncestorContainer)) {
      restoreSelection()
    } else if (!hasLiveRange && sel) {
      const fallbackRange = document.createRange()
      fallbackRange.selectNodeContents(editor)
      fallbackRange.collapse(false)
      sel.removeAllRanges()
      sel.addRange(fallbackRange)
    }
  } else if (!hasLiveRange) {
    restoreSelection()
  }

  const activeSel = window.getSelection()
  if (activeSel && activeSel.rangeCount > 0 && isNodeInsideEditor(activeSel.getRangeAt(0).commonAncestorContainer)) {
    const r = activeSel.getRangeAt(0)
    lastEditorSelectionRange.value = r.cloneRange()
    return r
  }
  return null
}

// Bi-directional font & block sync: when user clicks or moves cursor, detect active styles
const syncActiveFontSettings = () => {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0 || !visualEditorRef.value) return
  let node: Node | null = sel.anchorNode
  if (node?.nodeType === Node.TEXT_NODE) node = node.parentElement
  if (node && visualEditorRef.value.contains(node)) {
    const el = node as HTMLElement
    const computed = window.getComputedStyle(el)

    // Sync Block Format (p, h1-h6, pre)
    let blockEl: HTMLElement | null = el
    while (blockEl && blockEl !== visualEditorRef.value && !['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'PRE'].includes(blockEl.tagName)) {
      blockEl = blockEl.parentElement
    }
    if (blockEl && blockEl !== visualEditorRef.value) {
      currentBlockFormat.value = blockEl.tagName.toLowerCase()
    } else {
      currentBlockFormat.value = 'p'
    }

    // Sync Font Family (prefer explicit inline style up the tree over computed fallback)
    let inlineFamily = ''
    let walkerEl: HTMLElement | null = el
    while (walkerEl && walkerEl !== visualEditorRef.value) {
      if (walkerEl.style?.fontFamily) {
        inlineFamily = walkerEl.style.fontFamily
        break
      }
      walkerEl = walkerEl.parentElement
    }
    const family = (inlineFamily || computed.fontFamily || '').toLowerCase()
    if (family) {
      const match = fontFamilies.find((f) => {
        const primary = f.value.split(',')[0].replace(/['"]/g, '').trim().toLowerCase()
        return family.includes(primary)
      })
      if (match) {
        selectedFontFamily.value = match.value
      }
    }

    // Sync Font Size
    let inlineSize = ''
    let sizeWalker: HTMLElement | null = el
    while (sizeWalker && sizeWalker !== visualEditorRef.value) {
      if (sizeWalker.style?.fontSize) {
        inlineSize = sizeWalker.style.fontSize
        break
      }
      sizeWalker = sizeWalker.parentElement
    }
    const size = inlineSize || computed.fontSize
    if (size) {
      const px = parseInt(size)
      if (!isNaN(px)) {
        const found = fontSizes.find((s) => parseInt(s.value) === px)
        if (found) {
          selectedFontSize.value = found.value
        } else {
          selectedFontSize.value = `${px}px`
        }
      }
    }

    // Sync Line Height
    const lh = el.style.lineHeight || computed.lineHeight
    if (lh) {
      const parsedLh = parseFloat(lh)
      if (!isNaN(parsedLh) && parsedLh < 10) {
        const found = lineHeights.find((l) => Math.abs(parseFloat(l.value) - parsedLh) < 0.15)
        if (found) {
          selectedLineHeight.value = found.value
        }
      }
    }
  }
}

// Extract word or number range under cursor (bounded by spaces and punctuation)
const getWordRangeAtCursor = (): Range | null => {
  const sel = window.getSelection()
  let range: Range | null = null

  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0)
    if (visualEditorRef.value?.contains(r.commonAncestorContainer)) {
      range = r
    }
  }

  if (!range && lastEditorSelectionRange.value) {
    range = lastEditorSelectionRange.value
  }

  if (!range) return null

  let node: Node | null = range.startContainer
  let offset = range.startOffset

  // Make sure node is inside editor
  if (!visualEditorRef.value?.contains(node)) {
    return null
  }

  // If node is an element node (e.g. contenteditable container or paragraph)
  if (node.nodeType !== Node.TEXT_NODE) {
    if (node.childNodes && offset < node.childNodes.length) {
      const child = node.childNodes[offset]
      if (child.nodeType === Node.TEXT_NODE) {
        node = child
        offset = 0
      } else if (child instanceof Element && child.tagName !== 'A' && !child.closest('a')) {
        const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT)
        const textChild = walker.nextNode()
        if (textChild && !textChild.parentElement?.closest('a')) {
          node = textChild
          offset = 0
        } else {
          return null
        }
      } else {
        return null
      }
    } else {
      return null
    }
  }

  if (!node || node.nodeType !== Node.TEXT_NODE || !node.textContent) {
    return null
  }

  const text = node.textContent
  const len = text.length
  if (len === 0) return null

  // Word delimiter test: whitespace or punctuation
  const isWordChar = (char: string | undefined) => {
    return !!char && !/[\s\u00A0\u200B,.;:!?()[\]{}'"`<>\/\\+=*&^%$#@~|]/.test(char)
  }

  let start = Math.min(offset, len)
  let end = start

  // If cursor is right after a word (e.g. "Rangka| ")
  if ((start === len || !isWordChar(text[start])) && start > 0 && isWordChar(text[start - 1])) {
    start--
    end = start
  } else if (!isWordChar(text[start]) && start < len - 1 && isWordChar(text[start + 1])) {
    start++
    end = start
  }

  // If not on a valid word character, cannot auto-select
  if (!isWordChar(text[start])) {
    return null
  }

  // Expand backward to the start of the word
  while (start > 0 && isWordChar(text[start - 1])) {
    start--
  }

  // Expand forward to the end of the word
  while (end < len && isWordChar(text[end])) {
    end++
  }

  if (end > start) {
    const wordRange = document.createRange()
    wordRange.setStart(node, start)
    wordRange.setEnd(node, end)
    return wordRange
  }

  return null
}

// Open Inline Link Input Bar or Link Modal
const handleLinkClickFromToolbar = (e?: MouseEvent) => {
  if (e) {
    e.preventDefault()
    e.stopPropagation()
  }
  deselectImage()

  if (mode.value === 'code') {
    const textarea = textareaRef.value
    if (textarea) {
      const selStart = textarea.selectionStart
      const selEnd = textarea.selectionEnd
      const text = (props.content || '').substring(selStart, selEnd)
      linkModalData.value = {
        url: '',
        text: text || '',
        openInNewTab: false
      }
      showLinkModal.value = true
    }
    return
  }

  // If already open, check if user has a new selection; if so, re-open for it, otherwise toggle close
  if (inlineLinkMode.value !== null) {
    const sel = window.getSelection()
    const hasNewSelection = sel && sel.rangeCount > 0 && !sel.isCollapsed && sel.toString().trim() !== ''
    if (hasNewSelection) {
      openInlineLink()
      return
    }
    closeInlineLink()
    return
  }

  openInlineLink()
}

const openInlineLink = () => {
  if (mode.value !== 'visual') return

  const sel = window.getSelection()

  // 1. Check if an <a> element is already selected or under cursor
  if (activeLinkElement.value) {
    selectLinkElement(activeLinkElement.value)
    return
  }

  if (sel && sel.rangeCount > 0) {
    const getClosestAnchor = (n: Node | null): HTMLAnchorElement | null => {
      const el = n?.nodeType === Node.ELEMENT_NODE ? (n as HTMLElement) : n?.parentElement
      return (el?.closest('a') as HTMLAnchorElement | null) || null
    }
    const anchorStart = getClosestAnchor(sel.anchorNode)
    const anchorFocus = getClosestAnchor(sel.focusNode)
    if (sel.isCollapsed) {
      if (anchorStart && visualEditorRef.value?.contains(anchorStart)) {
        selectLinkElement(anchorStart)
        return
      }
    } else if (anchorStart && anchorStart === anchorFocus && visualEditorRef.value?.contains(anchorStart)) {
      selectLinkElement(anchorStart)
      return
    }
  }

  let range: Range | null = null

  // 2. Check if user already manually highlighted text
  if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
    const curRange = sel.getRangeAt(0)
    if (visualEditorRef.value?.contains(curRange.commonAncestorContainer)) {
      range = curRange.cloneRange()
    }
  } else if (lastEditorSelectionRange.value && !lastEditorSelectionRange.value.collapsed) {
    range = lastEditorSelectionRange.value.cloneRange()
  }

  // 3. If no manual selection, auto-select the word or number under cursor!
  if (!range) {
    const autoRange = getWordRangeAtCursor()
    if (autoRange) {
      if (sel) {
        sel.removeAllRanges()
        sel.addRange(autoRange)
      }
      range = autoRange
    }
  }

  if (range) {
    removeTempHighlight()

    // Wrap the selected range in a temporary highlight element so it visibly stays selected
    const highlightSpan = document.createElement('span')
    highlightSpan.className = 'wp-link-temp-highlight'
    try {
      highlightSpan.appendChild(range.extractContents())
      range.insertNode(highlightSpan)
    } catch {
      highlightSpan.textContent = range.toString()
      range.deleteContents()
      range.insertNode(highlightSpan)
    }

    tempHighlightEl.value = highlightSpan
    savedSelectionRange.value = null
    selectedText.value = highlightSpan.textContent || ''

    const rangeRect = highlightSpan.getBoundingClientRect()
    const containerRect = editorContainerRef.value?.getBoundingClientRect()
    if (containerRect) {
      const top = rangeRect.bottom - containerRect.top + 8
      const wordCenterX = (rangeRect.left + rangeRect.right) / 2 - containerRect.left

      const popupWidth = 320
      let left = rangeRect.left - containerRect.left
      const maxLeft = Math.max(10, containerRect.width - popupWidth - 16)
      left = Math.max(10, Math.min(maxLeft, left))

      let arrowLeft = wordCenterX - left
      arrowLeft = Math.max(14, Math.min(popupWidth - 24, arrowLeft))

      inlineLinkPos.value = { top, left }
      inlineLinkArrowPos.value = arrowLeft
    }

    inlineLinkUrl.value = ''
    inlineLinkMode.value = 'input'
    activeLinkElement.value = null

    nextTick(() => {
      inlineInputRef.value?.focus()
    })
    return
  }

  // 4. Fallback if cursor is on blank line or empty space:
  let fallbackRange: Range | null = null
  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0)
    if (visualEditorRef.value?.contains(r.commonAncestorContainer)) {
      fallbackRange = r.cloneRange()
    }
  }
  if (
    !fallbackRange &&
    lastEditorSelectionRange.value &&
    visualEditorRef.value?.contains(lastEditorSelectionRange.value.commonAncestorContainer)
  ) {
    fallbackRange = lastEditorSelectionRange.value.cloneRange()
  }
  savedSelectionRange.value = fallbackRange

  linkModalData.value = {
    url: '',
    text: '',
    openInNewTab: false
  }
  showLinkModal.value = true
}

// Switch inline pill from preview to input
const startEditingInlineLink = () => {
  inlineLinkMode.value = 'input'
  nextTick(() => {
    inlineInputRef.value?.focus()
    inlineInputRef.value?.select()
  })
}

// Remove nested <a> elements inside temporary highlight before wrapping with a new <a>
const unwrapNestedAnchors = (container: HTMLElement) => {
  container.querySelectorAll('a').forEach((innerA) => {
    innerA.replaceWith(...Array.from(innerA.childNodes))
  })
}

// Place caret cleanly outside the <a> element so subsequent typing or links never merge into it
const placeCaretAfterLink = (a: HTMLAnchorElement) => {
  if (!visualEditorRef.value || !a.isConnected) return
  const next = a.nextSibling
  let targetNode: Node
  let targetOffset: number

  if (next && next.nodeType === Node.TEXT_NODE && (next.textContent || '').startsWith('\u200B')) {
    targetNode = next
    targetOffset = 1
  } else {
    const zwsp = document.createTextNode('\u200B')
    a.after(zwsp)
    targetNode = zwsp
    targetOffset = 1
  }

  visualEditorRef.value.focus({ preventScroll: true })
  const sel = window.getSelection()
  const newRange = document.createRange()
  newRange.setStart(targetNode, targetOffset)
  newRange.collapse(true)
  if (sel) {
    sel.removeAllRanges()
    sel.addRange(newRange)
  }
  lastEditorSelectionRange.value = newRange.cloneRange()
}

let contentEmitTimer: ReturnType<typeof setTimeout> | null = null

// Clean HTML helper before emitting
const emitCleanContent = () => {
  if (contentEmitTimer) {
    clearTimeout(contentEmitTimer)
    contentEmitTimer = null
  }
  if (!visualEditorRef.value) return
  let html = visualEditorRef.value.innerHTML
  if (tempHighlightEl.value) {
    html = html.replace(/<span[^>]*class="[^"]*wp-link-temp-highlight[^"]*"[^>]*>([\s\S]*?)<\/span>/gi, '$1')
  }
  html = html
    .replace(/\u200B/g, '')
    .replace(/\s*\bwp-active-link-editing\b/gi, '')
    .replace(/\sclass=""/gi, '')
  emitContentUpdate(html)
}

const scheduleCleanContentEmit = () => {
  if (contentEmitTimer) clearTimeout(contentEmitTimer)
  contentEmitTimer = setTimeout(() => {
    contentEmitTimer = null
    emitCleanContent()
  }, 260)
}

const flushPendingContentEmit = () => {
  if (contentEmitTimer) {
    emitCleanContent()
  }
}

// Apply Link from inline input bar
const applyInlineLink = () => {
  let url = inlineLinkUrl.value.trim()
  if (!url) {
    removeActiveLink()
    return
  }
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/') && !url.startsWith('#') && !url.startsWith('mailto:') && !url.startsWith('tel:')) {
    url = 'https://' + url
  }

  let appliedLink: HTMLAnchorElement | null = null

  if (activeLinkElement.value) {
    activeLinkElement.value.setAttribute('href', url)
    activeLinkElement.value.classList.remove('wp-active-link-editing')
    appliedLink = activeLinkElement.value
    activeLinkElement.value = null
  } else if (tempHighlightEl.value && tempHighlightEl.value.isConnected) {
    unwrapNestedAnchors(tempHighlightEl.value)
    const a = document.createElement('a')
    a.href = url
    while (tempHighlightEl.value.firstChild) {
      a.appendChild(tempHighlightEl.value.firstChild)
    }
    tempHighlightEl.value.replaceWith(a)
    tempHighlightEl.value = null
    appliedLink = a
  } else if (
    savedSelectionRange.value &&
    visualEditorRef.value?.contains(savedSelectionRange.value.commonAncestorContainer)
  ) {
    const linkText = selectedText.value.trim() || savedSelectionRange.value.toString() || url

    const a = document.createElement('a')
    a.href = url
    a.textContent = linkText

    savedSelectionRange.value.deleteContents()
    savedSelectionRange.value.insertNode(a)
    savedSelectionRange.value = null
    appliedLink = a
  }

  closeInlineLink()
  if (appliedLink) {
    placeCaretAfterLink(appliedLink)
  }
  emitCleanContent()
}

// Remove link / Unlink
const removeActiveLink = () => {
  if (activeLinkElement.value) {
    const parent = activeLinkElement.value.parentNode
    if (parent) {
      while (activeLinkElement.value.firstChild) {
        parent.insertBefore(activeLinkElement.value.firstChild, activeLinkElement.value)
      }
      activeLinkElement.value.remove()
    }
    activeLinkElement.value = null
  }
  removeTempHighlight()
  closeInlineLink()
  emitCleanContent()
}

// Open Full Link Modal from Inline Gear
const openLinkModalFromInline = () => {
  linkModalData.value = {
    url: inlineLinkUrl.value || '',
    text: activeLinkElement.value ? (activeLinkElement.value.textContent || '') : (tempHighlightEl.value ? (tempHighlightEl.value.textContent || '') : (selectedText.value || '')),
    openInNewTab: activeLinkElement.value ? (activeLinkElement.value.target === '_blank') : false
  }
  inlineLinkMode.value = null
  inlineLinkPos.value = null
  showLinkModal.value = true
}

// Apply Link from Full Modal
const applyModalLink = () => {
  let url = linkModalData.value.url.trim()
  if (!url) {
    showLinkModal.value = false
    return
  }
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/') && !url.startsWith('#')) {
    url = 'https://' + url
  }

  const text = linkModalData.value.text.trim() || url
  const openInNewTab = linkModalData.value.openInNewTab

  if (mode.value === 'code') {
    const targetAttr = openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : ''
    insertTextInCode(`<a href="${url}"${targetAttr}>`, '</a>', text)
    showLinkModal.value = false
    return
  }

  let appliedLink: HTMLAnchorElement | null = null

  if (activeLinkElement.value) {
    activeLinkElement.value.setAttribute('href', url)
    activeLinkElement.value.textContent = text
    if (openInNewTab) {
      activeLinkElement.value.target = '_blank'
      activeLinkElement.value.rel = 'noopener noreferrer'
    } else {
      activeLinkElement.value.removeAttribute('target')
      activeLinkElement.value.removeAttribute('rel')
    }
    activeLinkElement.value.classList.remove('wp-active-link-editing')
    appliedLink = activeLinkElement.value
    activeLinkElement.value = null
  } else if (tempHighlightEl.value && tempHighlightEl.value.isConnected) {
    unwrapNestedAnchors(tempHighlightEl.value)
    const a = document.createElement('a')
    a.href = url
    const existingText = (tempHighlightEl.value.textContent || '').trim()
    if (linkModalData.value.text.trim() && text !== existingText) {
      a.textContent = text
    } else if (tempHighlightEl.value.childNodes.length > 0) {
      while (tempHighlightEl.value.firstChild) {
        a.appendChild(tempHighlightEl.value.firstChild)
      }
    } else {
      a.textContent = text
    }
    if (openInNewTab) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    tempHighlightEl.value.replaceWith(a)
    tempHighlightEl.value = null
    appliedLink = a
  } else if (
    savedSelectionRange.value &&
    visualEditorRef.value?.contains(savedSelectionRange.value.commonAncestorContainer)
  ) {
    const a = document.createElement('a')
    a.href = url
    a.textContent = text
    if (openInNewTab) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    savedSelectionRange.value.deleteContents()
    savedSelectionRange.value.insertNode(a)
    savedSelectionRange.value = null
    appliedLink = a
  } else if (visualEditorRef.value) {
    const a = document.createElement('a')
    a.href = url
    a.textContent = text
    if (openInNewTab) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    visualEditorRef.value.appendChild(a)
    appliedLink = a
  }

  showLinkModal.value = false
  closeInlineLink()
  if (appliedLink) {
    placeCaretAfterLink(appliedLink)
  }
  emitCleanContent()
}

// ==========================================
// GENERAL CLICK & SYNC LISTENERS
// ==========================================
const onVisualClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  const commentMark = target?.closest('mark[data-review-comment-id]') as HTMLElement | null
  if (commentMark && visualEditorRef.value?.contains(commentMark)) {
    const markerId = commentMark.getAttribute('data-review-comment-id')
    if (markerId) {
      emit('focusCommentMarker', markerId)
    }
  }
  if (target && target.tagName === 'IMG') {
    e.stopPropagation()
    closeInlineLink()
    selectImage(target as HTMLImageElement)
  } else if (target && (target.tagName === 'A' || target.closest('a'))) {
    e.stopPropagation()
    deselectImage()
    const linkEl = (target.tagName === 'A' ? target : target.closest('a')) as HTMLAnchorElement
    selectLinkElement(linkEl)
  } else {
    deselectImage()
    closeInlineLink()
  }
  saveCurrentEditorSelection()
  syncActiveFontSettings()
}

let syncFontTimer: ReturnType<typeof setTimeout> | null = null
const scheduleSyncActiveFontSettings = () => {
  if (syncFontTimer) clearTimeout(syncFontTimer)
  syncFontTimer = setTimeout(() => {
    syncFontTimer = null
    syncActiveFontSettings()
  }, 140)
}

const onVisualMouseUp = () => {
  saveCurrentEditorSelection()
  syncActiveFontSettings()
}

const onVisualKeyUp = () => {
  saveCurrentEditorSelection()
  scheduleSyncActiveFontSettings()
}

const handleGlobalClick = (e: MouseEvent) => {
  if (showLinkModal.value) return
  const target = e.target as HTMLElement
  if (!target) return
  if (
    target.closest('.wp-editor-toolbar') ||
    target.closest('.wp-inline-link-popup') ||
    target.closest('.image-overlay-toolbar') ||
    target.closest('.color-picker-dropdown') ||
    target.closest('.highlight-picker-dropdown') ||
    target.closest('.link-modal-dialog')
  ) {
    return
  }
  if (target.tagName === 'IMG' && visualEditorRef.value?.contains(target)) return
  if (target.tagName === 'A' && visualEditorRef.value?.contains(target)) return
  if (target.closest('.image-overlay-toolbar') || target.closest('.wp-inline-link-popup') || target.closest('.color-picker-dropdown') || target.closest('.highlight-picker-dropdown')) return
  deselectImage()
  closeInlineLink()
  showColorPicker.value = false
  showHighlightPicker.value = false
}

// Format and synchronize props.content to visualEditorRef
const formatContentForVisual = (raw: string): string => {
  if (!raw) return ''
  let html = raw

  // Convert WordPress [caption ...] shortcodes to visual HTML if any exist
  html = html.replace(/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/gi, (_match, inner) => {
    const imgMatch = inner.match(/(<a[^>]*>)?\s*(<img[^>]+>)\s*(<\/a>)?/i)
    if (imgMatch) {
      let fullImgHtml = imgMatch[0]
      const capText = inner.replace(imgMatch[0], '').trim()
      // Fix known webp to jpg
      fullImgHtml = fullImgHtml.replace(/Praktik-Baja-Ringan-1024x576\.webp/gi, 'Praktik-Baja-Ringan-1024x576.jpg')
      fullImgHtml = fullImgHtml.replace(/Simbolis-cendera-mata-1024x576\.webp/gi, 'Simbolis-cendera-mata-1024x576.jpg')
      if (!fullImgHtml.includes('margin')) {
        fullImgHtml = fullImgHtml.replace(/<img\s+/i, '<img style="margin: 0 auto; display: block; border-radius: 8px;" ')
      }
      const capHtml = capText
        ? `<p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">${capText}</p>`
        : ''
      return `<div class="wp-caption aligncenter my-4 text-center">${fullImgHtml}${capHtml}</div>`
    }
    return inner
  })

  // Fix known broken image URLs
  html = html.replace(/Praktik-Baja-Ringan-1024x576\.webp/gi, 'Praktik-Baja-Ringan-1024x576.jpg')
  html = html.replace(/Simbolis-cendera-mata-1024x576\.webp/gi, 'Simbolis-cendera-mata-1024x576.jpg')

  return html
}
const isEditingLink = () => inlineLinkMode.value !== null || showLinkModal.value

const syncVisualEditorFromProps = () => {
  if (visualEditorRef.value && !isVisualFocused.value && !isEditingLink()) {
    const target = currentLocaleTab.value === 'en' ? (props.contentEn || '') : (props.content || '')
    if (visualEditorRef.value.innerHTML !== target) {
      visualEditorRef.value.innerHTML = formatContentForVisual(target)
    }
  }
}

watch(
  () => props.content,
  (newContent) => {
    if (!isInternalContentEmit && currentLocaleTab.value === 'id' && !isVisualFocused.value && !isEditingLink() && visualEditorRef.value) {
      if (visualEditorRef.value.innerHTML !== (newContent || '')) {
        visualEditorRef.value.innerHTML = formatContentForVisual(newContent || '')
      }
    }
    nextTick(() => updateOverlayPosition())
  }
)

watch(
  () => props.contentEn,
  (newContentEn) => {
    if (!isInternalContentEmit && currentLocaleTab.value === 'en' && !isVisualFocused.value && !isEditingLink() && visualEditorRef.value) {
      if (visualEditorRef.value.innerHTML !== (newContentEn || '')) {
        visualEditorRef.value.innerHTML = formatContentForVisual(newContentEn || '')
      }
    }
    nextTick(() => updateOverlayPosition())
  }
)

const switchLocaleTab = (newTab: 'id' | 'en') => {
  if (newTab === currentLocaleTab.value) return
  if (mode.value === 'visual') {
    flushPendingContentEmit()
  }
  currentLocaleTab.value = newTab
}

watch(currentLocaleTab, (newTab) => {
  deselectImage()
  closeInlineLink()
  const target = newTab === 'en' ? (props.contentEn || '') : (props.content || '')
  if (visualEditorRef.value) {
    visualEditorRef.value.innerHTML = formatContentForVisual(target)
  }
  emit('update:activeLocaleTab', newTab)
})

const triggerTranslateToEnglish = () => {
  deselectImage()
  closeInlineLink()
  isVisualFocused.value = false
  if (currentLocaleTab.value === 'id' && mode.value === 'visual') {
    emitCleanContent()
  }
  nextTick(() => {
    emit('translateToEnglish')
  })
}

watch(
  () => props.isTranslating,
  (translating, wasTranslating) => {
    if (wasTranslating && !translating && currentLocaleTab.value === 'en' && visualEditorRef.value) {
      visualEditorRef.value.innerHTML = formatContentForVisual(props.contentEn || '')
      nextTick(() => updateOverlayPosition())
    }
  }
)

watch(showLinkModal, (isOpen) => {
  if (!isOpen) {
    removeTempHighlight()
    savedSelectionRange.value = null
    if (activeLinkElement.value) {
      activeLinkElement.value.classList.remove('wp-active-link-editing')
      activeLinkElement.value = null
    }
  }
})

onMounted(() => {
  syncVisualEditorFromProps()
  window.addEventListener('resize', updateOverlayPosition)
  document.addEventListener('click', handleGlobalClick)
  document.addEventListener('selectionchange', onDocumentSelectionChange)
})

onUnmounted(() => {
  if (syncFontTimer) {
    clearTimeout(syncFontTimer)
    syncFontTimer = null
  }
  if (mode.value === 'visual') {
    flushPendingContentEmit()
  } else if (contentEmitTimer) {
    clearTimeout(contentEmitTimer)
    contentEmitTimer = null
  }
  window.removeEventListener('resize', updateOverlayPosition)
  document.removeEventListener('click', handleGlobalClick)
  document.removeEventListener('selectionchange', onDocumentSelectionChange)
})

const onVisualInput = (_e: Event) => {
  const sel = window.getSelection()
  if (sel && sel.rangeCount > 0 && sel.isCollapsed) {
    const node = sel.anchorNode
    if (node && node.nodeType === Node.TEXT_NODE && node.nodeValue && node.nodeValue.includes('\u200B') && node.nodeValue.length > 1) {
      const offset = sel.anchorOffset
      const before = node.nodeValue.slice(0, offset)
      const removedBefore = (before.match(/\u200B/g) || []).length
      node.nodeValue = node.nodeValue.replace(/\u200B/g, '')
      const newOffset = Math.max(0, Math.min(node.nodeValue.length, offset - removedBefore))
      const r = document.createRange()
      r.setStart(node, newOffset)
      r.collapse(true)
      sel.removeAllRanges()
      sel.addRange(r)
    }
  }
  scheduleCleanContentEmit()
}

const onVisualFocus = () => {
  isVisualFocused.value = true
}

const onVisualBlur = (e: FocusEvent) => {
  isVisualFocused.value = false
  const related = e.relatedTarget as HTMLElement | null
  if (related && related.closest('.wp-editor-toolbar')) {
    return
  }
  if (!isEditingLink() && visualEditorRef.value) {
    const walker = document.createTreeWalker(visualEditorRef.value, NodeFilter.SHOW_TEXT)
    const toClean: Text[] = []
    let current = walker.nextNode() as Text | null
    while (current) {
      if (current.nodeValue && current.nodeValue.includes('\u200B')) {
        toClean.push(current)
      }
      current = walker.nextNode() as Text | null
    }
    toClean.forEach((txt) => {
      const cleaned = (txt.nodeValue || '').replace(/\u200B/g, '')
      if (cleaned) {
        txt.nodeValue = cleaned
      } else {
        txt.remove()
      }
    })
  }
  emitCleanContent()
}

// Paste handling: support "Paste as Text" and auto-upload pasted images (avoid Base64 bloat)
const onVisualPaste = async (e: ClipboardEvent) => {
  if (pasteAsPlainText.value) {
    e.preventDefault()
    const text = e.clipboardData?.getData('text/plain') || ''
    document.execCommand('insertText', false, text)
    emitCleanContent()
    return
  }

  const items = e.clipboardData?.items
  if (!items) return

  const imageFiles: File[] = []
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) imageFiles.push(file)
    }
  }

  if (imageFiles.length === 0) return

  e.preventDefault()
  const range = ensureVisualSelection()
  try {
    const uploaded = await mediaService.uploadMedia(imageFiles)
    if (!uploaded || uploaded.length === 0) return

    if (range) {
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }

    const htmlToInsert = uploaded
      .map((item) => `<img src="${item.url}" alt="${item.altText || ''}" />`)
      .join('')
    document.execCommand('insertHTML', false, htmlToInsert)
    saveCurrentEditorSelection()
    emitCleanContent()
  } catch (err) {
    console.error('Failed to upload pasted image:', err)
  }
}

// Handle keyboard shortcuts (Ctrl+K for link, Ctrl+U for underline, Ctrl+] / Ctrl+[ for font size)
const onVisualKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    handleLinkClickFromToolbar()
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
    e.preventDefault()
    handleUnderline()
  } else if ((e.ctrlKey || e.metaKey) && (e.key === ']' || e.key === '}')) {
    e.preventDefault()
    stepFontSize(2)
  } else if ((e.ctrlKey || e.metaKey) && (e.key === '[' || e.key === '{')) {
    e.preventDefault()
    stepFontSize(-2)
  }
}

const onCodeInput = (e: Event) => {
  const target = e.target as HTMLTextAreaElement
  emitContentUpdate(target.value)
}

const setMode = (newMode: 'visual' | 'code') => {
  if (newMode === mode.value) return
  let codeCursorOffset: number | null = null
  if (mode.value === 'visual') {
    if (newMode === 'code' && visualEditorRef.value) {
      const range = ensureVisualSelection()
      if (range && visualEditorRef.value.contains(range.startContainer)) {
        const marker = document.createComment('__CURSOR__')
        const collapsed = range.cloneRange()
        collapsed.collapse(true)
        collapsed.insertNode(marker)
        const markerIdx = visualEditorRef.value.innerHTML.indexOf('<!--__CURSOR__-->')
        marker.parentNode?.removeChild(marker)
        if (markerIdx !== -1) {
          codeCursorOffset = markerIdx
        }
      }
    }
    flushPendingContentEmit()
  }
  deselectImage()
  closeInlineLink()
  mode.value = newMode
  if (newMode === 'visual') {
    nextTick(() => {
      if (visualEditorRef.value) {
        const target = currentLocaleTab.value === 'en' ? (props.contentEn || '') : (props.content || '')
        visualEditorRef.value.innerHTML = formatContentForVisual(target)
      }
    })
  } else if (newMode === 'code' && codeCursorOffset !== null) {
    nextTick(() => {
      const textarea = textareaRef.value
      if (textarea) {
        const pos = Math.min(codeCursorOffset!, textarea.value.length)
        textarea.focus()
        textarea.setSelectionRange(pos, pos)
        const linesBefore = textarea.value.slice(0, pos).split('\n').length - 1
        const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight) || 20
        textarea.scrollTop = Math.max(0, linesBefore * lineHeight - textarea.clientHeight / 2)
      }
    })
  }
}

// Visual formatting execution
const formatVisual = (command: string, value: string | undefined = undefined) => {
  const editor = visualEditorRef.value
  if (!editor) return
  ensureVisualSelection()
  try {
    document.execCommand('styleWithCSS', false, 'false')
  } catch {}
  document.execCommand(command, false, value)
  saveCurrentEditorSelection()
  syncActiveFontSettings()
  emitCleanContent()
}

// Code mode text insertion helper
const insertTextInCode = (before: string, after: string = '', defaultText: string = 'text') => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const currentVal = currentLocaleTab.value === 'en' ? (props.contentEn || '') : (props.content || '')
  const selected = currentVal.substring(start, end) || defaultText

  const newContent =
    currentVal.substring(0, start) +
    before +
    selected +
    after +
    currentVal.substring(end)

  emitContentUpdate(newContent)

  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(
      start + before.length,
      start + before.length + selected.length
    )
  }, 10)
}

// ==========================================
// TOOLBAR ACTIONS (ROW 1 & ROW 2)
// ==========================================

// Format Block (Paragraph, H1-H6, Pre)
const handleFormatBlock = (tag: string) => {
  currentBlockFormat.value = tag
  if (mode.value === 'visual') {
    formatVisual('formatBlock', `<${tag}>`)
  } else {
    insertTextInCode(`\n<${tag}>`, `</${tag}>\n`, 'Text')
  }
}

// Shared helper to apply inline font-family / font-size cleanly while preserving selection
const applyInlineTextStyle = (styleProp: 'fontFamily' | 'fontSize', styleValue: string) => {
  const editor = visualEditorRef.value
  if (!editor) return

  const range = ensureVisualSelection()
  const sel = window.getSelection()
  if (!range || !sel) return

  // Collapsed cursor: update placeholder span or insert a styled span at caret for upcoming typing
  if (range.collapsed) {
    let el = sel.anchorNode as HTMLElement | null
    if (el?.nodeType === Node.TEXT_NODE) el = el.parentElement
    if (el && el !== editor && editor.contains(el) && el.tagName === 'SPAN') {
      const onlyPlaceholder = (el.textContent || '').replace(/\u200B/g, '').length === 0
      if (onlyPlaceholder) {
        el.style[styleProp] = styleValue
        emitCleanContent()
        return
      }
    }

    const span = document.createElement('span')
    if (el && el !== editor && editor.contains(el) && el.tagName === 'SPAN') {
      if (el.style.fontFamily) span.style.fontFamily = el.style.fontFamily
      if (el.style.fontSize) span.style.fontSize = el.style.fontSize
    }
    span.style[styleProp] = styleValue
    const zwsp = document.createTextNode('\u200B')
    span.appendChild(zwsp)

    range.insertNode(span)
    const caretRange = document.createRange()
    caretRange.setStart(zwsp, 1)
    caretRange.collapse(true)
    sel.removeAllRanges()
    sel.addRange(caretRange)
    lastEditorSelectionRange.value = caretRange.cloneRange()
    emitCleanContent()
    return
  }

  // Non-collapsed selection: use semantic <font> marker then swap to <span style> while keeping selection intact
  try {
    document.execCommand('styleWithCSS', false, 'false')
  } catch {}

  const markerAttr = styleProp === 'fontFamily' ? 'face' : 'size'
  const markerVal = styleProp === 'fontFamily' ? '__kencana_font_marker__' : '7'
  document.execCommand(styleProp === 'fontFamily' ? 'fontName' : 'fontSize', false, markerVal)

  const fontEls = Array.from(editor.querySelectorAll(`font[${markerAttr}="${markerVal}"]`))
  const createdSpans: HTMLElement[] = []

  fontEls.forEach((f) => {
    const span = document.createElement('span')
    span.style[styleProp] = styleValue
    while (f.firstChild) {
      span.appendChild(f.firstChild)
    }
    // Clear conflicting nested inline style so the new font/size wins cleanly
    span.querySelectorAll('span, font').forEach((child) => {
      const cEl = child as HTMLElement
      cEl.style[styleProp] = ''
      if (cEl.tagName === 'FONT') {
        cEl.removeAttribute(markerAttr)
      }
    })
    f.parentNode?.replaceChild(span, f)
    createdSpans.push(span)
  })

  if (createdSpans.length > 0) {
    const newRange = document.createRange()
    newRange.setStartBefore(createdSpans[0])
    newRange.setEndAfter(createdSpans[createdSpans.length - 1])
    sel.removeAllRanges()
    sel.addRange(newRange)
    lastEditorSelectionRange.value = newRange.cloneRange()
  } else {
    saveCurrentEditorSelection()
  }

  syncActiveFontSettings()
  emitCleanContent()
}

// Font Family Action
const handleFontFamilyChange = (fontVal: string) => {
  selectedFontFamily.value = fontVal
  if (mode.value === 'visual') {
    applyInlineTextStyle('fontFamily', fontVal)
  } else {
    insertTextInCode(`<span style="font-family: ${fontVal};">`, '</span>', 'Teks Berfont')
  }
}

// Font Size Action
const handleFontSizeChange = (sizeVal: string) => {
  selectedFontSize.value = sizeVal
  if (mode.value === 'visual') {
    applyInlineTextStyle('fontSize', sizeVal)
  } else {
    insertTextInCode(`<span style="font-size: ${sizeVal};">`, '</span>', 'Teks Berukuran')
  }
}

const stepFontSize = (delta: number) => {
  const currentPx = parseInt(selectedFontSize.value) || 16
  const newPx = Math.max(10, Math.min(48, currentPx + delta))
  const newSizeVal = `${newPx}px`
  handleFontSizeChange(newSizeVal)
}

const handleBold = () => {
  if (mode.value === 'visual') {
    formatVisual('bold')
  } else {
    insertTextInCode('<strong>', '</strong>', 'Bold Text')
  }
}

const handleItalic = () => {
  if (mode.value === 'visual') {
    formatVisual('italic')
  } else {
    insertTextInCode('<em>', '</em>', 'Italic Text')
  }
}

const handleUnderline = () => {
  if (mode.value === 'visual') {
    formatVisual('underline')
  } else {
    insertTextInCode('<u>', '</u>', 'Underlined Text')
  }
}

const handleUnorderedList = () => {
  if (mode.value === 'visual') {
    formatVisual('insertUnorderedList')
  } else {
    insertTextInCode('\n<ul>\n  <li>', '</li>\n</ul>\n', 'Bullet Item')
  }
}

const handleOrderedList = () => {
  if (mode.value === 'visual') {
    formatVisual('insertOrderedList')
  } else {
    insertTextInCode('\n<ol>\n  <li>', '</li>\n</ol>\n', 'Numbered Item')
  }
}

const handleBlockquote = () => {
  if (mode.value === 'visual') {
    formatVisual('formatBlock', '<blockquote>')
  } else {
    insertTextInCode('\n<blockquote>', '</blockquote>\n', 'Quote text here')
  }
}

const handleAlign = (align: 'left' | 'center' | 'right' | 'justify') => {
  if (mode.value === 'visual') {
    if (align === 'left') formatVisual('justifyLeft')
    else if (align === 'center') formatVisual('justifyCenter')
    else if (align === 'right') formatVisual('justifyRight')
    else if (align === 'justify') formatVisual('justifyFull')
  } else {
    insertTextInCode(`\n<p style="text-align: ${align};">`, '</p>\n', 'Aligned text')
  }
}

// Line Height Action
const handleLineHeightChange = (lhVal: string) => {
  selectedLineHeight.value = lhVal
  if (mode.value === 'visual') {
    const range = ensureVisualSelection()
    const sel = window.getSelection()
    if (!visualEditorRef.value || !range || !sel) return

    let node: Node | null = range.commonAncestorContainer
    if (node?.nodeType === Node.TEXT_NODE) node = node.parentElement

    let block: HTMLElement | null = node as HTMLElement | null
    while (block && block !== visualEditorRef.value && !['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DIV', 'LI', 'BLOCKQUOTE'].includes(block.tagName)) {
      block = block.parentElement
    }

    if (block && block !== visualEditorRef.value) {
      block.style.lineHeight = lhVal
    } else if (visualEditorRef.value.contains(node)) {
      const blocks = visualEditorRef.value.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote')
      blocks.forEach((b) => {
        if (sel.containsNode(b, true)) {
          ;(b as HTMLElement).style.lineHeight = lhVal
        }
      })
    }
    saveCurrentEditorSelection()
    emitCleanContent()
  } else {
    insertTextInCode(`\n<p style="line-height: ${lhVal};">`, '</p>\n', 'Teks dengan spasi baris')
  }
}

// Read More Tag (<!--more-->)
const handleInsertMore = () => {
  if (mode.value === 'visual') {
    formatVisual('insertHTML', '<hr class="wp-more-tag" style="border:none; border-top: 2px dashed #94a3b8; margin: 1.5rem 0;" title="Read More Tag" />')
  } else {
    insertTextInCode('\n<!--more-->\n', '', '')
  }
}

// Row 2: Strikethrough
const handleStrikethrough = () => {
  if (mode.value === 'visual') {
    formatVisual('strikeThrough')
  } else {
    insertTextInCode('<del>', '</del>', 'Strikethrough text')
  }
}

// Row 2: Horizontal Rule (<hr>)
const handleHorizontalRule = () => {
  if (mode.value === 'visual') {
    formatVisual('insertHorizontalRule')
  } else {
    insertTextInCode('\n<hr />\n', '', '')
  }
}

// Row 2: Text Color
const applyTextColor = (color: string) => {
  selectedColor.value = color
  showColorPicker.value = false
  if (mode.value === 'visual') {
    const range = ensureVisualSelection()
    formatVisual('foreColor', color)
    if (range && !range.collapsed && visualEditorRef.value) {
      const root = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? (range.commonAncestorContainer as Element)
        : visualEditorRef.value
      root.querySelectorAll('[style*="color"], font[color]').forEach((node) => {
        if (range.intersectsNode(node)) {
          const el = node as HTMLElement
          if (el.tagName === 'FONT') {
            el.removeAttribute('color')
          }
          if (el.style.color) {
            el.style.color = color
          }
        }
      })
      emitCleanContent()
    }
  } else {
    insertTextInCode(`<span style="color: ${color};">`, '</span>', 'colored text')
  }
}

// Row 2: Text Highlight / Stabilo Color Action
const applyHighlightColor = (color: string) => {
  selectedHighlightColor.value = color
  showHighlightPicker.value = false
  if (mode.value === 'visual') {
    if (!visualEditorRef.value) return
    ensureVisualSelection()
    try {
      document.execCommand('styleWithCSS', false, 'true')
    } catch {}
    if (color === 'transparent') {
      document.execCommand('removeFormat', false)
    } else {
      document.execCommand('hiliteColor', false, color)
    }
    try {
      document.execCommand('styleWithCSS', false, 'false')
    } catch {}
    saveCurrentEditorSelection()
    emitCleanContent()
  } else {
    if (color === 'transparent') {
      insertTextInCode('<span>', '</span>', 'teks')
    } else {
      insertTextInCode(`<span style="background-color: ${color};">`, '</span>', 'teks stabilo')
    }
  }
}

// Row 2: Clear Formatting
const handleClearFormatting = () => {
  if (mode.value === 'visual') {
    if (visualEditorRef.value) {
      ensureVisualSelection()
      try {
        document.execCommand('styleWithCSS', false, 'false')
      } catch {}
      document.execCommand('removeFormat', false)

      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0)
        const container = range.commonAncestorContainer
        let parent = container.nodeType === Node.TEXT_NODE ? container.parentElement : (container as HTMLElement)
        if (parent && visualEditorRef.value.contains(parent)) {
          if (parent.tagName === 'SPAN' || parent.tagName === 'FONT') {
            parent.style.fontFamily = ''
            parent.style.fontSize = ''
            parent.style.lineHeight = ''
            parent.style.color = ''
            parent.style.backgroundColor = ''
          }
        }
      }
      selectedFontFamily.value = "'Figtree', sans-serif"
      selectedFontSize.value = '16px'
      selectedLineHeight.value = '1.6'
      emitCleanContent()
    }
  } else {
    cleanHtmlFormatting()
  }
}

// Row 2: Special Characters
const insertSpecialChar = (char: string) => {
  if (mode.value === 'visual') {
    formatVisual('insertText', char)
  } else {
    insertTextInCode(char, '', '')
  }
  showSpecialChars.value = false
}

// Row 2: Indent & Outdent
const handleIndent = () => {
  if (mode.value === 'visual') {
    formatVisual('indent')
  } else {
    insertTextInCode('<blockquote style="margin-left: 24px;">', '</blockquote>', 'Indented')
  }
}

const handleOutdent = () => {
  if (mode.value === 'visual') {
    formatVisual('outdent')
  }
}

// Row 2: Undo & Redo
const handleUndo = () => {
  if (mode.value === 'visual') {
    formatVisual('undo')
  }
}

const handleRedo = () => {
  if (mode.value === 'visual') {
    formatVisual('redo')
  }
}

// Special Add Buttons
const showMediaModal = ref(false)

const addMediaModal = () => {
  saveCurrentEditorSelection()
  showMediaModal.value = true
}

const handleInsertMedia = (data: {
  item: MediaItem
  align: 'center' | 'left' | 'right' | 'none'
  linkTo: 'none' | 'media' | 'custom'
  customUrl?: string
  size: 'full' | 'large' | 'medium' | 'thumbnail'
  alt: string
  title: string
  caption: string
  description: string
}) => {
  const { item, align, alt, title, caption } = data

  let widthAttr = ''
  let maxWidthStyle = ''
  if (data.size === 'medium') {
    widthAttr = 'width="300"'
    maxWidthStyle = 'max-width: 300px;'
  } else if (data.size === 'large') {
    widthAttr = 'width="600"'
    maxWidthStyle = 'max-width: 600px;'
  } else if (data.size === 'thumbnail') {
    widthAttr = 'width="150"'
    maxWidthStyle = 'max-width: 150px;'
  }

  let containerAlignClass = 'text-center'
  let imgAlignClass = 'aligncenter'
  if (align === 'left') {
    containerAlignClass = 'text-left'
    imgAlignClass = 'alignleft'
  } else if (align === 'right') {
    containerAlignClass = 'text-right'
    imgAlignClass = 'alignright'
  } else if (align === 'none') {
    containerAlignClass = ''
    imgAlignClass = 'alignnone'
  }

  let imgTag = `<img src="${item.url}" alt="${alt || item.title}" title="${title || item.title}" class="${imgAlignClass}" ${widthAttr} style="${maxWidthStyle}" />`

  if (data.linkTo === 'media') {
    imgTag = `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${imgTag}</a>`
  } else if (data.linkTo === 'custom' && data.customUrl) {
    imgTag = `<a href="${data.customUrl}" target="_blank" rel="noopener noreferrer">${imgTag}</a>`
  }

  // Format with Caption matching WordPress Classic Editor (see user's screenshot media_1789903246804.png)
  let htmlToInsert = ''
  if (caption && caption.trim()) {
    const formattedCaption = caption.replace(/\n/g, '<br/>')
    htmlToInsert = `<div class="wp-caption ${imgAlignClass} my-4 ${containerAlignClass}">
  ${imgTag}
  <p class="wp-caption-text">${formattedCaption}</p>
</div>\n<p></p>`
  } else {
    htmlToInsert = `<p class="my-4 ${containerAlignClass}">${imgTag}</p>\n<p></p>`
  }

  if (mode.value === 'visual') {
    if (visualEditorRef.value) {
      visualEditorRef.value.focus()
      const sel = window.getSelection()
      if (lastEditorSelectionRange.value && sel) {
        sel.removeAllRanges()
        sel.addRange(lastEditorSelectionRange.value)
      }
      document.execCommand('insertHTML', false, htmlToInsert)
      emitCleanContent()
    }
  } else {
    insertTextInCode(htmlToInsert, '', '')
  }

  showMediaModal.value = false
}

const addFlipbookModal = () => {
  const fbText = '[kencana_flipbook id="katalog-baja-ringan-2026"]\n'
  if (mode.value === 'visual') {
    if (visualEditorRef.value) {
      visualEditorRef.value.focus()
      document.execCommand('insertText', false, fbText)
      emitContentUpdate(visualEditorRef.value.innerHTML)
    }
  } else {
    insertTextInCode(fbText, '', '')
  }
}

const addFormModal = () => {
  const formText = '[contact-form-7 id="konsultasi-properti" title="Konsultasi Properti Kencana"]\n'
  if (mode.value === 'visual') {
    if (visualEditorRef.value) {
      visualEditorRef.value.focus()
      document.execCommand('insertText', false, formText)
      emitContentUpdate(visualEditorRef.value.innerHTML)
    }
  } else {
    insertTextInCode(formText, '', '')
  }
}

// ==========================================
// GOOGLE DOCS-STYLE REVIEW COMMENT MARKERS
// ==========================================
const syncActiveReviewMarkerClass = (activeId: string | null | undefined) => {
  if (!visualEditorRef.value) return
  visualEditorRef.value.querySelectorAll('mark[data-review-comment-id]').forEach((m) => {
    if (activeId && m.getAttribute('data-review-comment-id') === activeId) {
      m.classList.add('is-active')
    } else {
      m.classList.remove('is-active')
    }
  })
}

watch(
  () => props.activeCommentMarkerId,
  (newId) => {
    syncActiveReviewMarkerClass(newId)
  }
)

const handleAddReviewComment = () => {
  if (!props.enableReviewComments) return
  const locale = currentLocaleTab.value
  if (mode.value !== 'visual' || !visualEditorRef.value) {
    emit('requestAddComment', { quoteText: '', markerId: '', locale })
    return
  }

  const range = ensureVisualSelection()
  const sel = window.getSelection()
  const selectedStr = range && !range.collapsed ? range.toString().trim() : ''

  if (!range || range.collapsed || !selectedStr || !sel) {
    emit('requestAddComment', { quoteText: '', markerId: '', locale })
    return
  }

  const markerId = `rc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  const markerToken = `__kencana_comment_${markerId}__`

  try {
    document.execCommand('styleWithCSS', false, 'false')
  } catch {}
  document.execCommand('fontName', false, markerToken)

  const fontEls = Array.from(visualEditorRef.value.querySelectorAll(`font[face="${markerToken}"]`))
  if (fontEls.length > 0) {
    fontEls.forEach((f) => {
      const mark = document.createElement('mark')
      mark.className = 'wp-review-highlight'
      mark.setAttribute('data-review-comment-id', markerId)
      while (f.firstChild) {
        mark.appendChild(f.firstChild)
      }
      f.parentNode?.replaceChild(mark, f)
    })
  } else {
    // Fallback if execCommand did not split across a complex node
    const mark = document.createElement('mark')
    mark.className = 'wp-review-highlight'
    mark.setAttribute('data-review-comment-id', markerId)
    try {
      range.surroundContents(mark)
    } catch {
      const fragment = range.extractContents()
      mark.appendChild(fragment)
      range.insertNode(mark)
    }
  }

  syncActiveReviewMarkerClass(markerId)
  emitCleanContent()
  emit('requestAddComment', {
    quoteText: selectedStr.slice(0, 500),
    markerId,
    locale
  })
}

const unwrapCommentMarker = (markerId: string) => {
  if (!markerId || !visualEditorRef.value) return
  const marks = visualEditorRef.value.querySelectorAll(`mark[data-review-comment-id="${markerId}"]`)
  if (marks.length === 0) return

  marks.forEach((mark) => {
    const parent = mark.parentNode
    if (!parent) return
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark)
    }
    mark.remove()
  })
  emitCleanContent()
}

const scrollToCommentMarker = (markerId: string | null) => {
  if (!markerId || !visualEditorRef.value) return
  syncActiveReviewMarkerClass(markerId)
  const mark = visualEditorRef.value.querySelector(`mark[data-review-comment-id="${markerId}"]`) as HTMLElement | null
  if (mark) {
    mark.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

defineExpose({
  unwrapCommentMarker,
  scrollToCommentMarker
})

// Clean HTML Formatting
const cleanHtmlFormatting = () => {
  const currentVal = currentLocaleTab.value === 'en' ? (props.contentEn || '') : (props.content || '')
  let cleaned = formatContentForVisual(currentVal)
  cleaned = cleaned.replace(/<span[^>]*style=["'][^"']*font-weight:\s*400;?[^"']*["'][^>]*>(.*?)<\/span>/gis, '$1')
  cleaned = cleaned.replace(/<span\s*>\s*<\/span>/gi, '')
  cleaned = cleaned.replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, '')

  emitContentUpdate(cleaned)
  if (visualEditorRef.value) {
    visualEditorRef.value.innerHTML = cleaned
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Bilingual Language Switcher & AI Generator Bar -->
    <div class="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <!-- Tabs -->
      <div class="flex items-center space-x-1.5 bg-gray-100 dark:bg-slate-800 p-1 rounded-lg">
        <button
          type="button"
          @click="switchLocaleTab('id')"
          class="flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer"
          :class="currentLocaleTab === 'id' 
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs' 
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'"
        >
          <span class="text-sm">🇮🇩</span>
          <span>Indonesia</span>
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Bahasa Utama"></span>
        </button>

        <button
          type="button"
          @click="switchLocaleTab('en')"
          class="flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer relative"
          :class="currentLocaleTab === 'en' 
            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs' 
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'"
        >
          <span class="text-sm">🇬🇧</span>
          <span>English</span>
          <span 
            v-if="props.titleEn || props.contentEn" 
            class="w-1.5 h-1.5 rounded-full bg-emerald-500" 
            title="Sudah Diterjemahkan"
          ></span>
          <span 
            v-else 
            class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" 
            title="Belum Diterjemahkan"
          ></span>
        </button>
      </div>

      <!-- Action Button: AI Translation -->
      <div class="flex items-center space-x-2.5">
        <span v-if="props.translatedAt" class="text-xs text-gray-500 dark:text-slate-400 hidden md:inline">
          Diterjemahkan: {{ new Date(props.translatedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) }}
        </span>

        <button
          type="button"
          @click="triggerTranslateToEnglish"
          :disabled="props.isTranslating"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer border"
          :class="props.isTranslating 
            ? 'bg-gray-100 dark:bg-slate-800 text-gray-400 border-gray-200 dark:border-slate-700 cursor-not-allowed' 
            : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white border-transparent'"
          title="Otomatis terjemahkan judul, artikel, dan SEO metadata ke Bahasa Inggris dengan AI Kencana"
        >
          <Sparkles v-if="!props.isTranslating" class="w-3.5 h-3.5" />
          <RotateCw v-else class="w-3.5 h-3.5 animate-spin" />
          <span>{{ props.isTranslating ? 'Menerjemahkan...' : (props.titleEn ? 'Terjemahkan Ulang (AI)' : 'Terjemahkan ke EN (AI)') }}</span>
        </button>
      </div>
    </div>

    <!-- Active English Mode Notice Banner -->
    <div 
      v-if="currentLocaleTab === 'en'" 
      class="flex items-center justify-between text-xs px-3.5 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-300 shadow-xs"
    >
      <div class="flex items-center space-x-2">
        <Globe class="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        <span class="font-medium">Mode Edit English</span>
      </div>
      <button 
        type="button" 
        @click="currentLocaleTab = 'id'" 
        class="text-blue-600 dark:text-blue-400 hover:underline font-semibold text-xs shrink-0 ml-2 cursor-pointer"
      >
        Kembali ke ID &rarr;
      </button>
    </div>

    <!-- Title Input -->
    <div>
      <input
        type="text"
        :value="currentLocaleTab === 'en' ? (titleEn || '') : title"
        @input="currentLocaleTab === 'en' ? emit('update:titleEn', ($event.target as HTMLInputElement).value) : emit('update:title', ($event.target as HTMLInputElement).value)"
        :placeholder="currentLocaleTab === 'en' ? 'Judul artikel (English)...' : 'Judul artikel...'"
        class="w-full text-xl sm:text-2xl font-semibold sm:font-semibold font-sans tracking-normal px-3 py-2 bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs focus:outline-none focus:border-wp-blue focus:ring-1 focus:ring-wp-blue placeholder-gray-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100"
      />
    </div>

    <!-- Permalink (Slug) row -->
    <div class="flex items-center flex-wrap gap-1 text-xs text-wp-textMuted dark:text-slate-400 bg-gray-50/80 dark:bg-slate-800/60 px-3 py-1.5 rounded border border-gray-200 dark:border-slate-700">
      <span class="font-semibold text-gray-700 dark:text-slate-300">Permalink:</span>
      <span class="text-gray-500 dark:text-slate-400">/articles/</span>

      <!-- Display or Edit mode for slug -->
      <template v-if="!isEditingSlug">
        <span class="font-medium text-gray-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-1.5 py-0.5 border border-gray-300 dark:border-slate-700 rounded">
          {{ slug || 'your-slug-here' }}
        </span>
        <button
          @click="startEditSlug"
          class="wp-btn py-0.5 px-2 ml-1 text-xs"
        >
          Ubah
        </button>
      </template>

      <template v-else>
        <div class="flex items-center space-x-1">
          <input
            type="text"
            v-model="tempSlug"
            @keyup.enter="saveSlug"
            class="text-xs px-2 py-0.5 border border-wp-blue rounded focus:outline-none bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          />
          <button @click="saveSlug" class="wp-btn-primary py-0.5 px-2 text-xs">
            OK
          </button>
          <button @click="cancelEditSlug" class="wp-btn py-0.5 px-2 text-xs">
            Batal
          </button>
        </div>
      </template>
    </div>

    <!-- Content Editor Container (no overflow-hidden so sticky toolbar works while scrolling) -->
    <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs">
      
      <!-- ==================================================== -->
      <!-- STICKY EDITOR TOOLBAR (FREEZE SAAT SCROLL HALAMAN)   -->
      <!-- ==================================================== -->
      <div class="wp-editor-toolbar sticky top-16 z-30 bg-gray-50/95 dark:bg-slate-800/95 backdrop-blur-xs border-b border-wp-border dark:border-slate-800 divide-y divide-gray-200 dark:divide-slate-700 select-none rounded-t shadow-xs">
        
        <!-- ROW 0: Add Media, Review Comment & Quick Locale Indicator -->
        <div class="px-3 py-1.5 flex items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 rounded-t">
          <div class="flex items-center gap-2">
            <button
              @click="addMediaModal"
              type="button"
              class="wp-btn flex items-center space-x-1 text-xs py-1 px-2.5 font-medium"
            >
              <Paperclip class="w-3.5 h-3.5 text-wp-blue" />
              <span>Tambah Media</span>
            </button>

            <button
              v-if="enableReviewComments && mode === 'visual'"
              @mousedown.prevent
              @click="handleAddReviewComment"
              type="button"
              class="wp-btn flex items-center space-x-1 text-xs py-1 px-2.5 font-medium text-amber-700 dark:text-amber-300 border-amber-300/80 bg-amber-50/70 hover:bg-amber-100/80 dark:bg-amber-950/30 dark:border-amber-800/60"
            >
              <MessageSquarePlus class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Komentar</span>
            </button>
          </div>

          <div class="flex items-center space-x-1 bg-gray-100 dark:bg-slate-800 p-0.5 rounded text-[11px]">
            <button
              type="button"
              @click="switchLocaleTab('id')"
              class="px-2 py-0.5 rounded font-medium transition-colors cursor-pointer"
              :class="currentLocaleTab === 'id' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
            >
              🇮🇩 ID
            </button>
            <button
              type="button"
              @click="switchLocaleTab('en')"
              class="px-2 py-0.5 rounded font-medium transition-colors cursor-pointer"
              :class="currentLocaleTab === 'en' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
            >
              🇬🇧 EN
            </button>
          </div>
        </div>
        
        <!-- ROW 1: Standard Formatting Toolbar -->
        <div class="px-3 py-1.5 flex items-center justify-between flex-wrap gap-1.5">
          <div class="flex items-center flex-wrap gap-1 text-gray-700 dark:text-slate-200">
            
            <!-- 1. Paragraph / Heading Dropdown -->
            <div class="relative mr-1">
              <select
                v-model="currentBlockFormat"
                @change="handleFormatBlock(currentBlockFormat)"
                title="Format Paragraf & Heading"
                class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-0.5 text-xs text-gray-700 dark:text-slate-200 font-medium hover:border-gray-400 focus:outline-none focus:border-wp-blue shadow-2xs h-7 cursor-pointer"
              >
                <option value="p">Paragraph</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="h3">Heading 3</option>
                <option value="h4">Heading 4</option>
                <option value="h5">Heading 5</option>
                <option value="h6">Heading 6</option>
                <option value="pre">Preformatted</option>
              </select>
            </div>

            <!-- 2. Font Family Dropdown -->
            <div class="relative mr-1">
              <select
                v-model="selectedFontFamily"
                @change="handleFontFamilyChange(selectedFontFamily)"
                title="Pilih Jenis Font (Font Family)"
                class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-2 py-0.5 text-xs text-gray-700 dark:text-slate-200 font-medium hover:border-gray-400 focus:outline-none focus:border-wp-blue shadow-2xs h-7 cursor-pointer max-w-[130px] sm:max-w-[160px] truncate"
                :style="{ fontFamily: selectedFontFamily }"
              >
                <optgroup v-for="grp in fontGroups" :key="grp.name" :label="grp.name">
                  <option
                    v-for="f in grp.fonts"
                    :key="f.value"
                    :value="f.value"
                    :style="{ fontFamily: f.value }"
                  >
                    {{ f.label }}
                  </option>
                </optgroup>
              </select>
            </div>

            <!-- 3. Font Size Dropdown + Steppers (A- / A+) -->
            <div class="relative mr-1 flex items-center">
              <select
                v-model="selectedFontSize"
                @change="handleFontSizeChange(selectedFontSize)"
                title="Ukuran Font (Font Size)"
                class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-l px-1.5 py-0.5 text-xs text-gray-700 dark:text-slate-200 font-medium hover:border-gray-400 focus:outline-none focus:border-wp-blue shadow-2xs h-7 cursor-pointer max-w-[95px] sm:max-w-[110px]"
              >
                <option v-for="s in fontSizes" :key="s.value" :value="s.value">
                  {{ s.label }}
                </option>
              </select>
              <button
                type="button"
                @mousedown.prevent
                @click="stepFontSize(-2)"
                title="Kecilkan Font (2px) [Ctrl+[]"
                class="h-7 px-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 border-t border-b border-r border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                A-
              </button>
              <button
                type="button"
                @mousedown.prevent
                @click="stepFontSize(2)"
                title="Besarkan Font (2px) [Ctrl+]]"
                class="h-7 px-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 border-t border-b border-r border-gray-300 dark:border-slate-700 rounded-r text-gray-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              >
                A+
              </button>
            </div>

            <span class="w-[1px] h-4 bg-gray-300 dark:bg-slate-700 mx-0.5"></span>

            <!-- 4. Bold (B) -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleBold"
              title="Bold (Ctrl+B)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Bold class="w-4 h-4 text-gray-800 dark:text-slate-200 font-semibold" />
            </button>

            <!-- 5. Italic (I) -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleItalic"
              title="Italic (Ctrl+I)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Italic class="w-4 h-4 text-gray-800 dark:text-slate-200" />
            </button>

            <!-- 6. Underline (U) -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleUnderline"
              title="Underline (Ctrl+U)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Underline class="w-4 h-4 text-gray-800 dark:text-slate-200" />
            </button>

            <!-- 7. Bullet List -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleUnorderedList"
              title="Bulleted list (Shift+Alt+U)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <List class="w-4 h-4" />
            </button>

            <!-- 8. Numbered List -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleOrderedList"
              title="Numbered list (Shift+Alt+O)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ListOrdered class="w-4 h-4" />
            </button>

            <!-- 9. Blockquote -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleBlockquote"
              title="Blockquote (Shift+Alt+Q)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Quote class="w-4 h-4" />
            </button>

            <!-- 10. Align Left -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleAlign('left')"
              title="Align left (Shift+Alt+L)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <AlignLeft class="w-4 h-4" />
            </button>

            <!-- 11. Align Center -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleAlign('center')"
              title="Align center (Shift+Alt+C)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <AlignCenter class="w-4 h-4" />
            </button>

            <!-- 12. Align Right -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleAlign('right')"
              title="Align right (Shift+Alt+R)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <AlignRight class="w-4 h-4" />
            </button>

            <!-- 13. Align Justify -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleAlign('justify')"
              title="Align justify (Rata Kanan-Kiri)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <AlignJustify class="w-4 h-4" />
            </button>

            <!-- 14. Insert/edit link -->
            <button
              type="button"
              @mousedown.prevent
              @click.stop="handleLinkClickFromToolbar"
              title="Insert/edit link (Ctrl+K)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              :class="{ 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300': inlineLinkMode !== null }"
            >
              <LinkIcon class="w-4 h-4" />
            </button>

            <!-- 15. Insert Read More Tag (<!--more-->) -->
            <button
              type="button"
              @mousedown.prevent
              @click="handleInsertMore"
              title="Insert Read More tag (Shift+Alt+T)"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <svg class="w-4 h-4 text-gray-700 dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 5h18" stroke-width="2.5" />
                <path d="M3 12h3m3 0h3m3 0h3m3 0h3" stroke-dasharray="2 2" />
                <path d="M3 19h18" stroke-width="2.5" />
              </svg>
            </button>

            <!-- 16. Toolbar Toggle (The Classic Kitchen Sink) -->
            <button
              type="button"
              @mousedown.prevent
              @click="showKitchenSink = !showKitchenSink"
              title="Toolbar Toggle (Shift+Alt+Z)"
              class="w-7 h-7 flex items-center justify-center rounded border transition-colors"
              :class="showKitchenSink ? 'bg-gray-200 dark:bg-slate-700 border-gray-400 dark:border-slate-600 text-gray-900 dark:text-white shadow-2xs' : 'border-gray-300 dark:border-slate-700 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300'"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="7" rx="1" />
                <rect x="3" y="14" width="18" height="7" rx="1" />
              </svg>
            </button>
          </div>

          <!-- Mode Toggle: Visual vs Code (HTML) -->
          <div class="flex items-center space-x-1 border border-gray-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800 p-0.5 text-xs">
            <button
              type="button"
              @click="setMode('visual')"
              class="px-2.5 py-1 rounded transition-colors"
              :class="mode === 'visual' ? 'bg-wp-blue text-white font-medium shadow-xs' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'"
            >
              Visual
            </button>
            <button
              type="button"
              @click="setMode('code')"
              class="px-2.5 py-1 rounded transition-colors"
              :class="mode === 'code' ? 'bg-wp-blue text-white font-medium shadow-xs' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'"
            >
              HTML
            </button>
          </div>
        </div>

        <!-- ROW 2: Advanced Formatting (The Kitchen Sink) -->
        <div v-show="showKitchenSink" class="px-3 py-1 flex items-center flex-wrap gap-1 text-gray-700 dark:text-slate-300 bg-gray-50/70 dark:bg-slate-800/50">
          
          <!-- 1. Strikethrough (ABC) -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleStrikethrough"
            title="Strikethrough (Shift+Alt+D)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            <span class="font-semibold text-xs tracking-tighter line-through font-sans">ABC</span>
          </button>

          <!-- 2. Horizontal Line (—) -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleHorizontalRule"
            title="Horizontal line"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Minus class="w-4 h-4 stroke-[3]" />
          </button>

          <!-- 3. Text Color (A with Color Bar & Palette) -->
          <div class="relative color-picker-dropdown">
            <button
              type="button"
              @mousedown.prevent
              @click="showColorPicker = !showColorPicker"
              title="Warna Huruf (Text Color)"
              class="h-7 px-1.5 flex items-center space-x-0.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <div class="flex flex-col items-center">
                <span class="font-semibold text-xs leading-none">A</span>
                <span class="w-3.5 h-1 rounded-xs mt-0.5" :style="{ backgroundColor: selectedColor }"></span>
              </div>
              <span class="text-[8px] text-gray-500 dark:text-slate-400">▼</span>
            </button>

            <!-- Color Palette Dropdown -->
            <div 
              v-if="showColorPicker" 
              class="absolute top-8 left-0 z-40 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded shadow-xl p-2 w-44 grid grid-cols-6 gap-1.5"
              @click.stop
            >
              <button
                v-for="c in standardColors"
                :key="c"
                type="button"
                @click="applyTextColor(c)"
                class="w-5 h-5 rounded-xs border border-gray-200 dark:border-slate-700 hover:scale-110 transition-transform shadow-2xs"
                :style="{ backgroundColor: c }"
                :title="c"
              ></button>
            </div>
          </div>

          <!-- 4. Text Highlight / Stabilo (Penanda Teks) -->
          <div class="relative highlight-picker-dropdown">
            <button
              type="button"
              @mousedown.prevent
              @click="showHighlightPicker = !showHighlightPicker"
              title="Warna Stabilo (Highlight Text)"
              class="h-7 px-1.5 flex items-center space-x-0.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              <div class="flex flex-col items-center">
                <Highlighter class="w-3.5 h-3.5 text-gray-700 dark:text-slate-300" />
                <span class="w-3.5 h-1 rounded-xs mt-0.5" :style="{ backgroundColor: selectedHighlightColor === 'transparent' ? '#cbd5e1' : selectedHighlightColor }"></span>
              </div>
              <span class="text-[8px] text-gray-500 dark:text-slate-400">▼</span>
            </button>

            <!-- Highlight Palette Dropdown -->
            <div 
              v-if="showHighlightPicker" 
              class="absolute top-8 left-0 z-40 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded shadow-xl p-2 w-44 grid grid-cols-4 gap-1.5"
              @click.stop
            >
              <button
                v-for="hc in highlightColors"
                :key="hc"
                type="button"
                @click="applyHighlightColor(hc)"
                class="h-6 rounded border border-gray-200 dark:border-slate-700 hover:scale-110 transition-transform shadow-2xs flex items-center justify-center text-xs"
                :style="{ backgroundColor: hc === 'transparent' ? '#ffffff' : hc }"
                :title="hc === 'transparent' ? 'Hapus Stabilo (None)' : hc"
              >
                <span v-if="hc === 'transparent'" class="text-rose-600 font-semibold text-xs">✕</span>
              </button>
            </div>
          </div>

          <!-- 5. Line Height (Spasi Baris) Dropdown -->
          <div class="relative flex items-center mr-1 ml-1">
            <select
              v-model="selectedLineHeight"
              @change="handleLineHeightChange(selectedLineHeight)"
              title="Jarak Spasi Baris (Line Height)"
              class="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-gray-700 dark:text-slate-200 font-medium hover:border-gray-400 focus:outline-none focus:border-wp-blue shadow-2xs h-7 cursor-pointer"
            >
              <option v-for="lh in lineHeights" :key="lh.value" :value="lh.value">
                {{ lh.label }}
              </option>
            </select>
          </div>

          <span class="w-[1px] h-4 bg-gray-300 dark:bg-slate-700 mx-1"></span>

          <!-- 6. Paste as Text (Clipboard T) -->
          <button
            type="button"
            @mousedown.prevent
            @click="pasteAsPlainText = !pasteAsPlainText"
            title="Paste as text (Ctrl+Shift+V)"
            class="h-7 px-1.5 flex items-center justify-center rounded border transition-colors relative"
            :class="pasteAsPlainText ? 'bg-blue-100 border-blue-400 text-blue-800' : 'border-transparent hover:bg-gray-200'"
          >
            <ClipboardPaste class="w-4 h-4" />
            <span class="absolute text-[7px] font-semibold top-2 left-3 bg-white px-0.5 rounded text-gray-900 leading-none dark:bg-slate-900 dark:text-white">T</span>
          </button>

          <!-- 5. Clear Formatting (Eraser) -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleClearFormatting"
            title="Clear formatting"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
          >
            <Eraser class="w-4 h-4 text-gray-700 dark:text-slate-300" />
          </button>

          <!-- 6. Special Character (Ω) -->
          <div class="relative">
            <button
              type="button"
              @click="showSpecialChars = !showSpecialChars"
              title="Special character"
              class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
            >
              <span class="font-serif font-semibold text-sm leading-none">Ω</span>
            </button>

            <!-- Special Characters Popover -->
            <div
              v-if="showSpecialChars"
              class="absolute top-8 left-0 z-40 bg-white border border-gray-300 rounded shadow-xl p-2 w-56 grid grid-cols-8 gap-1 text-center select-none dark:bg-slate-900 dark:border-slate-700/80"
              @click.stop
            >
              <button
                v-for="char in specialCharacters"
                :key="char"
                type="button"
                @click="insertSpecialChar(char)"
                class="w-6 h-6 flex items-center justify-center text-xs rounded hover:bg-blue-100 hover:text-blue-900 transition-colors font-medium dark:hover:bg-blue-950/60"
              >
                {{ char }}
              </button>
            </div>
          </div>

          <!-- 7. Decrease Indent (Outdent) -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleOutdent"
            title="Decrease indent"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
          >
            <Outdent class="w-4 h-4" />
          </button>

          <!-- 8. Increase Indent (Indent) -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleIndent"
            title="Increase indent"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
          >
            <Indent class="w-4 h-4" />
          </button>

          <!-- 9. Undo -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleUndo"
            title="Undo (Ctrl+Z)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
          >
            <Undo2 class="w-4 h-4" />
          </button>

          <!-- 10. Redo -->
          <button
            type="button"
            @mousedown.prevent
            @click="handleRedo"
            title="Redo (Ctrl+Y)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors dark:hover:bg-slate-700"
          >
            <Redo2 class="w-4 h-4" />
          </button>

          <!-- 11. Keyboard Shortcuts / Help (?) -->
          <button
            type="button"
            @click="showHelpModal = true"
            title="Keyboard Shortcuts (Shift+Alt+H)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-200 transition-colors text-gray-500 hover:text-gray-900 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-white"
          >
            <HelpCircle class="w-4 h-4" />
          </button>

          <span class="w-[1px] h-4 bg-gray-300 mx-1"></span>

          <!-- Clean Messy Tags Button -->
          <button
            type="button"
            @click="cleanHtmlFormatting"
            title="Rapikan HTML (Hapus tag span sampah bawaan Elementor/WP)"
            class="p-1 rounded text-amber-600 hover:bg-amber-100 flex items-center space-x-1 text-xs px-1.5 ml-auto dark:hover:bg-amber-950/60"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span class="text-xs font-medium hidden sm:inline">Rapikan HTML</span>
          </button>
        </div>
      </div>

      <!-- Editor Content Area -->
      <div ref="editorContainerRef" class="relative min-h-[380px]">
        <!-- VISUAL MODE: Rich WYSIWYG ContentEditable -->
        <div
          v-show="mode === 'visual'"
          ref="visualEditorRef"
          contenteditable="true"
          @input="onVisualInput"
          @focus="onVisualFocus"
          @blur="onVisualBlur"
          @paste="onVisualPaste"
          @click="onVisualClick"
          @keydown="onVisualKeydown"
          @mouseup="onVisualMouseUp"
          @keyup="onVisualKeyUp"
          @scroll="updateOverlayPosition"
          data-placeholder="Tulis isi artikel di sini..."
          class="wp-visual-editor w-full p-4 min-h-[380px] max-h-[650px] overflow-y-auto focus:outline-none text-gray-800 dark:text-slate-100 text-base leading-normal tracking-normal bg-white dark:bg-slate-900"
        ></div>

        <!-- ==================================================== -->
        <!-- 1. WORDPRESS INLINE LINK INPUT POPUP (User Screenshot) -->
        <!-- ==================================================== -->
        <div
          v-if="inlineLinkMode === 'input' && inlineLinkPos && mode === 'visual'"
          class="wp-inline-link-popup absolute z-30 bg-white border border-[#ccd0d4] rounded shadow-md p-2.5 flex flex-col gap-1.5 animate-in fade-in zoom-in-95 duration-100 dark:bg-slate-900"
          :style="{
            top: inlineLinkPos.top + 'px',
            left: inlineLinkPos.left + 'px',
            width: '320px'
          }"
          @click.stop
        >
          <!-- Upward pointing beak / arrow pointing to the highlighted word -->
          <div
            class="wplink-arrow absolute -top-[6px] w-2.5 h-2.5 bg-white border-t border-l border-[#ccd0d4] transform rotate-45 pointer-events-none dark:bg-slate-900"
            :style="{ left: (inlineLinkArrowPos || 24) + 'px' }"
          ></div>

          <!-- Label text from WordPress Classic Editor -->
          <div class="text-[13px] text-[#3c434a] font-normal leading-tight select-none">
            Tempel URL atau cari artikel
          </div>

          <!-- Input + Submit (↵) + Options (⚙) -->
          <div class="flex items-center gap-1.5">
            <input
              ref="inlineInputRef"
              v-model="inlineLinkUrl"
              @keydown.enter.prevent="applyInlineLink"
              @keydown.esc="closeInlineLink"
              type="text"
              class="flex-1 text-[13px] px-2.5 py-1 bg-white border border-[#2271b1] ring-1 ring-[#2271b1] rounded text-[#2c3338] focus:outline-none h-7 dark:bg-slate-800 dark:text-slate-100 text-slate-800 dark:text-slate-100"
            />

            <button
              type="button"
              @mousedown.prevent
              @click.stop="applyInlineLink"
              title="Apply"
              class="w-7 h-7 flex items-center justify-center bg-[#2271b1] hover:bg-[#135e96] text-white rounded transition-colors shrink-0 cursor-pointer"
            >
              <CornerDownLeft class="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              @mousedown.prevent
              @click.stop="openLinkModalFromInline"
              title="Link options"
              class="w-7 h-7 flex items-center justify-center text-[#50575e] hover:text-[#135e96] hover:bg-gray-100 rounded transition-colors shrink-0 cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
            >
              <Settings class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- ==================================================== -->
        <!-- 2. WORDPRESS INLINE LINK PILL PREVIEW (User Image 3) -->
        <!-- ==================================================== -->
        <div
          v-if="inlineLinkMode === 'preview' && inlineLinkPos && mode === 'visual'"
          class="wp-inline-link-popup absolute z-30 bg-white border border-[#ccd0d4] rounded shadow-md px-3 py-1.5 flex items-center space-x-2 text-xs select-none animate-in fade-in zoom-in-95 duration-100 dark:bg-slate-900"
          :style="{
            top: inlineLinkPos.top + 'px',
            left: inlineLinkPos.left + 'px'
          }"
          @click.stop
        >
          <!-- Upward pointing beak / arrow pointing to the active link -->
          <div
            class="wplink-arrow absolute -top-[6px] w-2.5 h-2.5 bg-white border-t border-l border-[#ccd0d4] transform rotate-45 pointer-events-none dark:bg-slate-900"
            :style="{ left: (inlineLinkArrowPos || 24) + 'px' }"
          ></div>

          <a
            :href="inlineLinkUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[#2271b1] hover:underline max-w-[210px] truncate flex items-center space-x-1 font-medium"
            :title="inlineLinkUrl"
          >
            <span>{{ inlineLinkUrl }}</span>
            <ExternalLink class="w-3 h-3 inline-block shrink-0 opacity-70" />
          </a>

          <div class="h-3.5 w-[1px] bg-gray-200 mx-0.5 dark:bg-slate-700"></div>

          <button
            type="button"
            @click="startEditingInlineLink"
            title="Edit link"
            class="text-[#50575e] hover:text-[#135e96] p-1 rounded hover:bg-gray-100 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
          >
            <Pencil class="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            @click="removeActiveLink"
            title="Remove link (Shift+Alt+S)"
            class="text-[#50575e] hover:text-red-600 p-1 rounded hover:bg-gray-100 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
          >
            <Link2Off class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- ==================================================== -->
        <!-- 3. INTERACTIVE IMAGE RESIZER & TOOLBAR OVERLAY      -->
        <!-- ==================================================== -->
        <div
          v-if="overlayBox && mode === 'visual'"
          class="absolute pointer-events-none z-20"
          :style="{
            top: overlayBox.top + 'px',
            left: overlayBox.left + 'px',
            width: overlayBox.width + 'px',
            height: overlayBox.height + 'px'
          }"
        >
          <div class="absolute inset-0 border-2 border-[#2271b1] pointer-events-none shadow-xs"></div>

          <div 
            class="image-overlay-toolbar absolute pointer-events-auto bg-slate-900 text-white shadow-2xl rounded-lg px-2.5 py-1.5 flex items-center flex-wrap gap-2 z-30 text-xs select-none border border-slate-700 animate-in fade-in zoom-in-95 duration-100"
            :style="{
              bottom: overlayBox.top > 60 ? 'auto' : '-45px',
              top: overlayBox.top > 60 ? '-45px' : 'auto',
              left: '50%',
              transform: 'translateX(-50%)',
              whiteSpace: 'nowrap'
            }"
            @click.stop
          >
            <div class="flex items-center space-x-1 border-r border-slate-700 pr-2">
              <button
                v-for="p in [25, 50, 75, 100]"
                :key="p"
                type="button"
                @click="applyImageWidthPreset(p)"
                class="px-2 py-0.5 rounded text-xs font-semibold transition-all"
                :class="currentWidthPct === p ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'"
              >
                {{ p }}%
              </button>
            </div>

            <div class="flex items-center space-x-1 border-r border-slate-700 pr-2">
              <input
                type="number"
                :value="customWidthPx"
                @change="applyImageWidthPx(Number(($event.target as HTMLInputElement).value))"
                class="w-14 px-1 py-0.5 text-xs bg-slate-800 border border-slate-700 rounded text-center text-white focus:outline-none focus:border-blue-500 font-mono font-medium"
                min="50"
                max="1600"
                step="10"
              />
              <span class="text-xs text-slate-400">px</span>
            </div>

            <div class="flex items-center space-x-0.5 border-r border-slate-700 pr-2">
              <button
                type="button"
                @click="applyImageAlign('left')"
                title="Rata Kiri"
                class="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                <AlignLeft class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="applyImageAlign('center')"
                title="Rata Tengah"
                class="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                <AlignCenter class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="applyImageAlign('right')"
                title="Rata Kanan"
                class="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                <AlignRight class="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              @click="deleteSelectedImage"
              title="Hapus Gambar"
              class="p-1 rounded hover:bg-rose-600/80 text-rose-400 hover:text-white transition-colors"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              @click="deselectImage"
              title="Tutup / Selesai"
              class="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- 4 Corner Interactive Drag Handles -->
          <div 
            @mousedown="startResize($event, 'nw')"
            title="Tarik untuk mengubah ukuran"
            class="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-[#2271b1] rounded-xs pointer-events-auto cursor-nwse-resize shadow-md hover:scale-125 transition-transform dark:bg-slate-900"
          ></div>

          <div 
            @mousedown="startResize($event, 'ne')"
            title="Tarik untuk mengubah ukuran"
            class="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-[#2271b1] rounded-xs pointer-events-auto cursor-nesw-resize shadow-md hover:scale-125 transition-transform dark:bg-slate-900"
          ></div>

          <div 
            @mousedown="startResize($event, 'sw')"
            title="Tarik untuk mengubah ukuran"
            class="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-[#2271b1] rounded-xs pointer-events-auto cursor-nesw-resize shadow-md hover:scale-125 transition-transform dark:bg-slate-900"
          ></div>

          <div 
            @mousedown="startResize($event, 'se')"
            title="Tarik untuk mengubah ukuran"
            class="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-[#2271b1] rounded-xs pointer-events-auto cursor-nwse-resize shadow-md hover:scale-125 transition-transform ring-2 ring-blue-400/50 dark:bg-slate-900"
          ></div>
        </div>

        <!-- CODE (HTML) MODE: Monospace Raw Code Textarea -->
        <textarea
          v-show="mode === 'code'"
          ref="textareaRef"
          :value="currentLocaleTab === 'en' ? (contentEn || '') : content"
          @input="onCodeInput"
          rows="16"
          placeholder="Tulis kode HTML artikel di sini..."
          class="w-full p-4 font-mono text-xs bg-slate-900 text-slate-100 selection:bg-blue-600 focus:outline-none resize-y min-h-[380px] leading-relaxed block"
        ></textarea>
      </div>

      <!-- Editor Footer: Word Count, Char Count, Reading Time -->
      <div class="bg-gray-50 dark:bg-slate-800/80 border-t border-wp-border dark:border-slate-800 px-4 py-2 flex items-center justify-between text-xs text-wp-textMuted dark:text-slate-400 select-none rounded-b">
        <div class="flex items-center space-x-4">
          <span>Kata: <strong class="text-gray-800 dark:text-slate-200 font-semibold">{{ wordCount }}</strong></span>
          <span>Karakter: <strong class="text-gray-800 dark:text-slate-200 font-semibold">{{ charCount }}</strong></span>
        </div>
        <div class="text-gray-500 font-medium dark:text-slate-400">
          Waktu baca: <strong class="text-gray-700 dark:text-slate-300">{{ readingTime }}</strong>
        </div>
      </div>
    </div>

    <!-- ==================================================== -->
    <!-- 4. FULL INSERT/EDIT LINK MODAL (User Image 2)        -->
    <!-- ==================================================== -->
    <div 
      v-if="showLinkModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs select-none"
      @click.self="showLinkModal = false"
    >
      <div class="link-modal-dialog bg-white dark:bg-slate-900 rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-gray-300 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
        <div class="bg-gray-100/80 dark:bg-slate-800/80 px-4 py-2.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <h3 class="font-semibold text-gray-800 dark:text-slate-100 text-sm">Sisipkan Tautan</h3>
          <button 
            type="button"
            @click="showLinkModal = false" 
            class="text-gray-400 hover:text-gray-700 p-1 rounded transition-colors dark:hover:text-white"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-5 space-y-4 text-xs">
          <div class="grid grid-cols-4 items-center gap-3">
            <label class="col-span-1 text-right font-medium text-gray-600 dark:text-slate-300">URL</label>
            <div class="col-span-3">
              <input
                v-model="linkModalData.url"
                type="text"
                placeholder="https://"
                class="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-wp-blue dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div class="grid grid-cols-4 items-center gap-3">
            <label class="col-span-1 text-right font-medium text-gray-600 dark:text-slate-300">Teks</label>
            <div class="col-span-3">
              <input
                v-model="linkModalData.text"
                type="text"
                placeholder="material rangka atap"
                class="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-wp-blue dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div class="grid grid-cols-4 items-center gap-3">
            <div class="col-span-1"></div>
            <div class="col-span-3">
              <label class="inline-flex items-center space-x-2 text-gray-700 cursor-pointer dark:text-slate-300">
                <input
                  v-model="linkModalData.openInNewTab"
                  type="checkbox"
                  class="rounded border-gray-300 text-wp-blue focus:ring-wp-blue w-3.5 h-3.5 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                <span class="text-xs">Buka di tab baru</span>
              </label>
            </div>
          </div>

          <div class="pt-3 border-t border-gray-200 dark:border-slate-700/80">
            <div class="font-medium text-gray-700 mb-2 dark:text-slate-300">Atau pilih artikel</div>

            <div class="grid grid-cols-4 items-center gap-3 mb-2.5">
              <label class="col-span-1 text-right font-medium text-gray-600 dark:text-slate-300">Cari</label>
              <div class="col-span-3 relative">
                <input
                  v-model="linkSearchQuery"
                  type="text"
                  placeholder="Cari artikel..."
                  class="w-full text-xs px-2.5 py-1.5 pr-8 bg-white border border-gray-300 rounded focus:outline-none focus:border-wp-blue dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
                <Search class="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>

            <div class="border border-gray-300 rounded max-h-48 overflow-y-auto divide-y divide-gray-100 bg-white shadow-inner dark:bg-slate-900 dark:border-slate-700/80 dark:divide-slate-800">
              <div
                v-for="p in filteredExistingPosts"
                :key="p.id"
                @click="selectExistingPost(p)"
                class="p-2 text-xs hover:bg-blue-50 cursor-pointer flex items-center justify-between transition-colors dark:hover:bg-blue-950/60"
                :class="{ 'bg-blue-100/70 font-semibold text-blue-950': linkModalData.url.includes(p.slug) }"
              >
                <span class="truncate pr-2 text-gray-800 dark:text-slate-100">{{ p.title }}</span>
                <span class="text-xs text-gray-400 shrink-0 font-mono">{{ (p.date || '').split(' at')[0] }}</span>
              </div>
              <div v-if="filteredExistingPosts.length === 0" class="p-3 text-center text-gray-400 text-xs italic">
                Tidak ada artikel cocok.
              </div>
            </div>
          </div>
        </div>

        <div class="bg-gray-50 dark:bg-slate-800/80 px-4 py-2.5 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            @click="showLinkModal = false"
            class="wp-btn py-1 px-3 text-xs"
          >
            Batal
          </button>
          <button
            type="button"
            @click="applyModalLink"
            class="wp-btn-primary py-1 px-4 text-xs font-semibold"
          >
            {{ activeLinkElement ? 'Perbarui' : 'Tambahkan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ==================================================== -->
    <!-- 5. KEYBOARD SHORTCUTS / HELP MODAL (?)               -->
    <!-- ==================================================== -->
    <div
      v-if="showHelpModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs select-none"
      @click.self="showHelpModal = false"
    >
      <div class="bg-white rounded-md shadow-2xl max-w-md w-full overflow-hidden border border-gray-300 animate-in fade-in zoom-in-95 duration-150 dark:bg-slate-900 dark:border-slate-700/80">
        <div class="bg-gray-100/80 dark:bg-slate-800/80 px-4 py-2.5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
          <h3 class="font-semibold text-gray-800 text-sm flex items-center space-x-1.5 dark:text-slate-100">
            <HelpCircle class="w-4 h-4 text-wp-blue" />
            <span>Pintasan Keyboard</span>
          </h3>
          <button 
            type="button"
            @click="showHelpModal = false" 
            class="text-gray-400 hover:text-gray-700 p-1 rounded transition-colors dark:hover:text-white"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="p-4 text-xs max-h-[70vh] overflow-y-auto space-y-3">
          <div>
            <h4 class="font-semibold text-gray-700 mb-1.5 text-xs uppercase tracking-wider dark:text-slate-300">Pintasan Umum</h4>
            <div class="space-y-1">
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Bold</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + B</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Italic</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + I</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Underline</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + U</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Besarkan / Kecilkan Font</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + ] / [</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Sisipkan Tautan</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + K</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Undo</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + Z</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Redo</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Ctrl + Y</kbd>
              </div>
            </div>
          </div>

          <div>
            <h4 class="font-semibold text-gray-700 mb-1.5 text-xs uppercase tracking-wider dark:text-slate-300">Heading &amp; Format</h4>
            <div class="space-y-1">
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Heading 1 - 6</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Shift + Alt + 1-6</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Paragraf</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Shift + Alt + 7</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Rata Kiri / Tengah / Kanan</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Shift + Alt + L/C/R</kbd>
              </div>
              <div class="flex justify-between py-1 border-b border-gray-100 dark:border-slate-800">
                <span class="text-gray-600 dark:text-slate-300">Toggle Toolbar</span>
                <kbd class="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700/80">Shift + Alt + Z</kbd>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-gray-50 px-4 py-2.5 border-t border-gray-200 text-right dark:bg-slate-800/60 dark:border-slate-700/80">
          <button
            type="button"
            @click="showHelpModal = false"
            class="wp-btn py-1 px-4 text-xs font-semibold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- 3. WORDPRESS ADD MEDIA MODAL -->
    <MediaModal
      :show="showMediaModal"
      @close="showMediaModal = false"
      @insert="handleInsertMedia"
    />
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Fira+Code:wght@400;600&family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;600;700&family=Nunito:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Oswald:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700&family=Poppins:wght@400;600;700&family=Roboto:wght@400;500;700&display=swap');

/* Rich WYSIWYG Visual Editor Styling */
.wp-visual-editor {
  word-break: break-word;
}

.wp-visual-editor:empty:before {
  content: attr(data-placeholder);
  color: #9ca3af;
  pointer-events: none;
}

.wp-visual-editor {
  font-family: 'Figtree', sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  letter-spacing: 0em;
}

.wp-visual-editor :deep(p) {
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  letter-spacing: 0em;
  margin-top: 0;
  margin-bottom: 20px;
  color: #374151;
  text-align: left;
}

.wp-visual-editor :deep(p + p) {
  margin-top: 20px;
}

.wp-visual-editor :deep(h1) {
  font-family: inherit;
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: 0em;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
  color: #111827;
}

.wp-visual-editor :deep(h2) {
  font-family: inherit;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: 0em;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  color: #111827;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.35rem;
}

.wp-visual-editor :deep(h3) {
  font-family: inherit;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0em;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  color: #1f2937;
}

.wp-visual-editor :deep(h4) {
  font-family: inherit;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0em;
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  color: #1f2937;
}

.wp-visual-editor :deep(h5),
.wp-visual-editor :deep(h6) {
  font-family: inherit;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0em;
  margin-top: 1rem;
  margin-bottom: 0.25rem;
  color: #374151;
}

.wp-visual-editor :deep(pre) {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  padding: 0.75rem 1rem;
  font-family: monospace;
  font-size: 0.85em;
  color: #334155;
  margin: 1rem 0;
  overflow-x: auto;
}

.wp-visual-editor :deep(ul) {
  list-style-type: disc;
  margin-left: 1.5rem;
  margin-bottom: 1rem;
}

.wp-visual-editor :deep(ol) {
  list-style-type: decimal;
  margin-left: 1.5rem;
  margin-bottom: 1rem;
}

.wp-visual-editor :deep(li) {
  font-family: inherit;
  font-size: inherit;
  line-height: 1.6;
  letter-spacing: 0em;
  margin-bottom: 0.5rem;
}

.wp-visual-editor :deep(blockquote) {
  font-family: inherit;
  border-left: 4px solid #E3000F;
  padding-left: 1rem;
  margin: 1.5rem 0;
  font-style: italic;
  font-size: inherit;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #4b5563;
  background-color: #f8fafc;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
  border-radius: 0 4px 4px 0;
}

.wp-visual-editor :deep(a) {
  color: #2271b1;
  text-decoration: underline;
  font-weight: 500;
  cursor: pointer;
}

.wp-visual-editor :deep(a:hover) {
  color: #135e96;
}

/* Active / Temporary Link Selection (WordPress Classic Editor style) */
.wp-visual-editor :deep(.wp-link-temp-highlight),
.wp-visual-editor :deep(.wp-active-link-editing) {
  background-color: #cce5ff !important;
  color: #0073aa !important;
  text-decoration: underline !important;
  border-radius: 2px !important;
  padding: 0 2px !important;
  box-shadow: 0 0 0 1px rgba(0, 115, 170, 0.3) !important;
  display: inline !important;
}

.wp-visual-editor :deep(hr) {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 1.5rem 0;
}

.wp-visual-editor :deep(del) {
  text-decoration: line-through;
  color: #6b7280;
}

/* Image Interactions */
.wp-visual-editor :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
  margin: 1rem 0;
  display: block;
  cursor: pointer;
  transition: outline 0.15s ease, box-shadow 0.15s ease;
  user-select: none;
}

.wp-visual-editor :deep(img:hover) {
  outline: 2px dashed #3b82f6;
  outline-offset: 2px;
}

.wp-visual-editor :deep(img.is-selected) {
  outline: 2px solid #2271b1 !important;
  outline-offset: 2px;
}

.wp-visual-editor :deep(code) {
  background-color: #f1f5f9;
  color: #db2777;
  padding: 0.15rem 0.35rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.875em;
}

.wp-visual-editor :deep(strong),
.wp-visual-editor :deep(b) {
  font-weight: 700 !important;
  color: inherit;
}

:global(.dark) .wp-visual-editor :deep(p),
:global(.dark) .wp-visual-editor :deep(li) {
  color: #e2e8f0;
}

:global(.dark) .wp-visual-editor :deep(h1),
:global(.dark) .wp-visual-editor :deep(h2),
:global(.dark) .wp-visual-editor :deep(h3),
:global(.dark) .wp-visual-editor :deep(h4),
:global(.dark) .wp-visual-editor :deep(h5),
:global(.dark) .wp-visual-editor :deep(h6) {
  color: #f8fafc;
}

:global(.dark) .wp-visual-editor :deep(blockquote) {
  background-color: rgba(30, 41, 59, 0.7);
  color: #cbd5e1;
}

.wp-visual-editor :deep(mark.wp-review-highlight) {
  background-color: #fef08a;
  color: inherit;
  border-bottom: 2px solid #eab308;
  border-radius: 2px;
  padding: 0 2px;
  cursor: pointer;
  transition: background-color 0.15s ease, outline 0.15s ease;
}

.wp-visual-editor :deep(mark.wp-review-highlight:hover),
.wp-visual-editor :deep(mark.wp-review-highlight.is-active) {
  background-color: #fde047;
  outline: 2px solid #ca8a04;
}

:global(.dark) .wp-visual-editor :deep(mark.wp-review-highlight) {
  background-color: rgba(234, 179, 8, 0.28);
  border-bottom-color: #facc15;
}

.wp-visual-editor :deep(em),
.wp-visual-editor :deep(i) {
  font-style: italic;
}

/* WordPress Classic Image Alignments & Captions (Matches Screenshot) */
.wp-visual-editor :deep(.aligncenter) {
  display: block !important;
  margin-left: auto !important;
  margin-right: auto !important;
  text-align: center !important;
}

.wp-visual-editor :deep(.alignleft) {
  float: left !important;
  margin-right: 1.5rem !important;
  margin-bottom: 0.75rem !important;
}

.wp-visual-editor :deep(.alignright) {
  float: right !important;
  margin-left: 1.5rem !important;
  margin-bottom: 0.75rem !important;
}

.wp-visual-editor :deep(.alignnone) {
  margin: 1rem 0 !important;
}

.wp-visual-editor :deep(.wp-caption) {
  max-width: 100%;
  margin: 1.5rem auto;
  clear: both;
}

.wp-visual-editor :deep(.wp-caption img) {
  margin: 0 auto;
}

.wp-visual-editor :deep(.wp-caption-text) {
  font-size: 0.8125rem;
  line-height: 1.45;
  color: #64748b;
  text-align: center;
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
  font-style: italic;
}
</style>

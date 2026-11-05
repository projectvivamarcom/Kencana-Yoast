<script setup lang="ts">
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { useI18n, type Locale } from '~/composables/useI18n'
import {
  MessageCircle,
  X,
  Minus,
  Maximize2,
  Minimize2,
  Send,
  ShieldCheck,
  Package,
  ShoppingBag,
  Calculator,
  FileText,
  Headphones,
  ChevronRight,
  ChevronLeft,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Sparkles,
  ArrowLeft,
  RotateCcw,
  Bot,
  Download,
  FileDown,
  Paperclip,
  Lock,
  LogIn,
  UserCheck,
  UserPlus,
  CheckCircle2
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'

interface ChatMessage {
  id: string
  role: 'assistant' | 'user'
  content: string
  time: string
  image?: string | null
  feedback?: 'like' | 'dislike' | null
  copied?: boolean
}

// Language State
const { locale, setLocale, t } = useI18n()
const isEn = computed(() => locale.value === 'en')

const toggleLocale = () => {
  const next: Locale = locale.value === 'en' ? 'id' : 'en'
  setLocale(next)
}

// Member Auth State
const { isLoggedIn, user: authUser, token: authToken, openAuthModal } = useMemberAuth()
const config = useRuntimeConfig()
const apiBase = config.public?.apiBase || ''

// Guest Chat Limit State (3x limit for unauthenticated guests)
const MAX_GUEST_CHATS = 3
const guestChatCount = ref(0)
const chatSessionId = ref('')

// State
const isOpen = ref(false)
const isMinimized = ref(false)
const isExpanded = ref(false)
const isBannerVisible = ref(true)
const viewMode = ref<'welcome' | 'chat'>('welcome')
const inputMessage = ref('')
const isLoading = ref(false)
const chatContainer = ref<HTMLElement | null>(null)
const isDownloadMenuOpen = ref(false)
const showDownloadToast = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const selectedImage = ref<string | null>(null)
const showImageUpload = ref(false)
const showResetConfirm = ref(false)
const showResetToast = ref(false)
const showQuestionsModal = ref(false)
const showAuthBarrierModal = ref(false)

// AI Connection Status
const aiStatus = ref<{
  isOnline: boolean
  provider: string
  activeModel: string
  status: string
}>({
  isOnline: true,
  provider: 'ollama',
  activeModel: 'llama3.2',
  status: 'online'
})

// Messages List
const messages = ref<ChatMessage[]>([])

// Status apakah sudah ada riwayat interaksi/chat aktual dari pengguna
const hasChatHistory = computed(() => {
  return messages.value.some(m => m.role === 'user')
})

// Default Suggestion Chips per language & chat history state
const defaultChips = computed(() => {
  if (!hasChatHistory.value) {
    return isEn.value
      ? ['How much does it cost? 💰', 'View product catalog 📖', 'Roof recommendation 🏠', 'Calculate roof needs 🧮']
      : ['Berapa harganya? 💰', 'Tampilkan katalog 📖', 'Rekomendasi atap adem 🏠', 'Hitung kebutuhan atap 🧮']
  }
  return isEn.value
    ? ['Contact Telemarketing WA 💬', 'How much does it cost? 💰', 'View product catalog 📖', 'Roof recommendation 🏠']
    : ['Hubungi Telemarketing WA 💬', 'Berapa harganya? 💰', 'Tampilkan katalog 📖', 'Rekomendasi atap adem 🏠']
})

// Quick Suggestion Chips (Dynamic based on context & language)
const suggestionChips = ref<string[]>([
  'Berapa harganya? 💰',
  'Tampilkan katalog 📖',
  'Rekomendasi atap adem 🏠',
  'Hitung kebutuhan atap 🧮'
])

// Filter suggestion chips agar opsi Telemarketing/WhatsApp tidak muncul jika belum ada riwayat chat
const displayedSuggestionChips = computed(() => {
  if (!hasChatHistory.value) {
    return suggestionChips.value.filter(chip => {
      const lower = chip.toLowerCase()
      return !lower.includes('telemarketing') && !lower.includes('whatsapp') && !/\bwa\b/i.test(lower)
    })
  }
  return suggestionChips.value
})

// Popular Questions (Tampilan ringkas di Welcome Screen)
const popularQuestions = computed(() => {
  if (isEn.value) {
    return [
      'What are the advantages of KENCANA lightweight steel?',
      'Which roof is cool & quiet during rain?',
      'How to calculate lightweight steel requirements?'
    ]
  }
  return [
    'Apa saja keunggulan baja ringan KENCANA? ✨',
    'Rekomendasi atap yang adem & tidak berisik saat hujan? 🏠',
    'Bagaimana cara hitung kebutuhan atap dengan kalkulator? 🧮'
  ]
})

// Kategori & Daftar Pertanyaan Lengkap untuk Pop-up "Lihat Semua"
const allPopularCategories = computed(() => {
  if (isEn.value) {
    return [
      {
        category: 'Products & Specifications',
        questions: [
          'What are the advantages of KENCANA lightweight steel?',
          'What is the thickness of Kencana spandek roof?',
          'What is the difference between Kencana Reng and C-Channel?',
          'What is the difference between Reng and Ceiling Hollow?',
          'What are the variants of Kencana corrugated roofing (KR3 760, KR5 750)?',
          'What are the dimensions and thickness of Kencana Floordeck Bondek?'
        ]
      },
      {
        category: 'Pricing & Estimation',
        questions: [
          'What is the estimated price of Kencana lightweight steel?',
          'How to calculate lightweight steel needs using the calculator?',
          'How to shop online at KENCANA Store?',
          'What is the price of Kencana stone-coated metal roof tiles?'
        ]
      },
      {
        category: 'Distributors & Projects',
        questions: [
          'How to find the nearest official distributor or branch?',
          'What is a lightweight steel applicator and how does it work?',
          'How to contact official Halo KENCANA?'
        ]
      }
    ]
  }
  return [
    {
      category: 'Produk & Spesifikasi',
      questions: [
        'Apa keunggulan baja ringan KENCANA?',
        'Berapa tebal atap spandek Kencana?',
        'Apa perbedaan Reng Kencana dengan Kanal C?',
        'Apa bedanya Reng dengan Hollow plafon?',
        'Apa saja varian atap gelombang Kencana (KR3 760, KR5 750)?',
        'Berapa ukuran dan ketebalan Floordeck Bondek Kencana?'
      ]
    },
    {
      category: 'Harga & Perhitungan',
      questions: [
        'Berapa perkiraan harga baja ringan Kencana?',
        'Bagaimana cara menghitung kebutuhan baja ringan dengan kalkulator?',
        'Bagaimana cara belanja di KENCANA Store secara online?',
        'Berapa harga genteng metal pasir Kencana?'
      ]
    },
    {
      category: 'Distributor & Proyek',
      questions: [
        'Bagaimana cara mencari lokasi distributor/cabang resmi terdekat?',
        'Apa itu aplikator baja ringan dan bagaimana cara kerjanya?',
        'Bagaimana cara menghubungi tim Halo KENCANA resmi?'
      ]
    }
  ]
})

// Quick Action Cards
const quickActions = computed(() => {
  if (isEn.value) {
    return [
      {
        title: 'KENCANA Store',
        desc: 'Shop official products online',
        icon: ShoppingBag,
        action: () => sendQuickQuery('How to shop online at KENCANA Store?')
      },
      {
        title: 'Lightweight Steel Calculator',
        desc: 'Calculate material requirements',
        icon: Calculator,
        action: () => sendQuickQuery('How to calculate material requirements with Kencana Lightweight Steel Calculator?')
      },
      {
        title: 'Product Catalog',
        desc: 'Explore the latest catalog',
        icon: FileText,
        action: () => sendQuickQuery('Show the latest KENCANA product catalog information.')
      },
      {
        title: 'Halo KENCANA / Telemarketing',
        desc: 'Consult pricing via WhatsApp',
        icon: Headphones,
        action: () => redirectToWhatsApp()
      }
    ]
  }
  return [
    {
      title: 'KENCANA Store',
      desc: 'Belanja produk resmi online',
      icon: ShoppingBag,
      action: () => sendQuickQuery('Bagaimana cara belanja di KENCANA Store?')
    },
    {
      title: 'Kalkulator Baja Ringan',
      desc: 'Hitung kebutuhan material',
      icon: Calculator,
      action: () => sendQuickQuery('Bagaimana cara menghitung kebutuhan material dengan Kalkulator Baja Ringan Kencana?')
    },
    {
      title: 'Katalog Produk',
      desc: 'Lihat katalog terbaru',
      icon: FileText,
      action: () => sendQuickQuery('Tampilkan informasi katalog produk terbaru KENCANA.')
    },
    {
      title: 'Telemarketing / WhatsApp',
      desc: 'Tanya harga & konsultasi proyek',
      icon: Headphones,
      action: () => redirectToWhatsApp()
    }
  ]
})

// Waktu saat ini (HH:MM)
const getCurrentTime = () => {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

// Storage Key untuk persistensi riwayat chat di browser
const CHAT_STORAGE_KEY = 'mican_chat_history_v1'
const CHAT_VIEW_KEY = 'mican_chat_view_mode_v1'
const CHAT_OPEN_KEY = 'mican_chat_open_state_v1'
const CHAT_TIME_KEY = 'mican_chat_last_active_v1'
const CHAT_GUEST_COUNT_KEY = 'mican_chat_guest_count_v1'
const CHAT_SESSION_ID_KEY = 'mican_chat_session_id_v1'

// Status batas percakapan tamu
const isGuestLimitReached = computed(() => {
  if (isLoggedIn.value) return false
  return guestChatCount.value >= MAX_GUEST_CHATS
})

const remainingGuestChats = computed(() => {
  if (isLoggedIn.value) return 999
  return Math.max(0, MAX_GUEST_CHATS - guestChatCount.value)
})

const handleOpenLoginModal = (mode: 'login' | 'register' = 'login') => {
  showAuthBarrierModal.value = false
  openAuthModal({
    mode,
    title: mode === 'register' 
      ? (isEn.value ? 'Daftar Akun KENCANA' : 'Daftar Akun KENCANA')
      : (isEn.value ? 'Masuk ke Akun KENCANA' : 'Masuk ke Akun KENCANA'),
    subtitle: mode === 'register'
      ? (isEn.value ? 'Daftar akun gratis sekarang untuk konsultasi tanpa batas bersama MiCan.' : 'Daftar akun gratis sekarang untuk konsultasi tanpa batas bersama MiCan.')
      : (isEn.value ? 'Lanjutkan konsultasi tanpa batas bersama MiCan dan simpan riwayat percakapan Anda.' : 'Lanjutkan konsultasi tanpa batas bersama MiCan dan simpan riwayat percakapan Anda.')
  })
}

// Sinkronkan percakapan ke backend (untuk member yang sedang login)
const syncChatToBackend = async () => {
  if (!isLoggedIn.value || !authToken.value) return
  try {
    const payloadMessages = messages.value.map(m => ({
      role: m.role,
      content: m.content,
      time: m.time,
      image: m.image
    }))

    const lastMsg = payloadMessages[payloadMessages.length - 1]?.content || ''

    await fetch(`${apiBase}/api/v1/member/mican-chat/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${authToken.value}`
      },
      body: JSON.stringify({
        session_id: chatSessionId.value,
        messages: payloadMessages,
        last_message: lastMsg
      })
    })
  } catch (err) {
    console.warn('Gagal menyinkronkan chat MiCan ke server:', err)
  }
}

// Durasi kedaluwarsa otomatis: 24 Jam (86.400.000 ms)
const ONE_DAY_MS = 24 * 60 * 60 * 1000

// Bersihkan data riwayat chat di localStorage (tetap jaga posisi/open state chatbot)
const clearChatStorage = () => {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(CHAT_STORAGE_KEY)
    localStorage.removeItem(CHAT_VIEW_KEY)
    localStorage.removeItem(CHAT_TIME_KEY)
  } catch (err) {
    console.warn('Gagal membersihkan storage chat:', err)
  }
}

// Simpan riwayat chat ke localStorage (Maks. 50 pesan terakhir + update timestamp aktif)
const saveChatState = () => {
  if (typeof window === 'undefined') return
  try {
    // Batasi maksimal 50 pesan terakhir agar performa rendering antarmuka selalu mulus & ringan
    if (messages.value.length > 50) {
      messages.value = [messages.value[0], ...messages.value.slice(-49)]
    }

    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.value))
    localStorage.setItem(CHAT_VIEW_KEY, viewMode.value)
    localStorage.setItem(CHAT_TIME_KEY, Date.now().toString())
    localStorage.setItem(CHAT_GUEST_COUNT_KEY, guestChatCount.value.toString())
    localStorage.setItem(CHAT_OPEN_KEY, JSON.stringify({
      isOpen: isOpen.value,
      isExpanded: isExpanded.value,
      isMinimized: isMinimized.value
    }))
  } catch (err) {
    // QuotaExceededError handling
    console.warn('Gagal menyimpan chat ke localStorage:', err)
  }
}

// Muat riwayat chat dari localStorage saat komponen dipasang
const loadChatState = () => {
  if (typeof window === 'undefined') return
  try {
    // 1. Cek apakah riwayat sudah lebih dari 24 jam tidak aktif
    const lastActive = localStorage.getItem(CHAT_TIME_KEY)
    if (lastActive) {
      const elapsed = Date.now() - parseInt(lastActive, 10)
      if (elapsed > ONE_DAY_MS) {
        // Otomatis kedaluwarsa setelah 24 jam tidak aktif
        clearChatStorage()
        initInitialGreeting()
        return
      }
    }

    // 2. Muat riwayat percakapan tersimpan
    const saved = localStorage.getItem(CHAT_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length > 0) {
        messages.value = parsed
        const savedView = localStorage.getItem(CHAT_VIEW_KEY)
        if (savedView === 'chat' || savedView === 'welcome') {
          viewMode.value = savedView as 'welcome' | 'chat'
        } else if (parsed.length > 1) {
          viewMode.value = 'chat'
        }
      }
    }

    const savedOpen = localStorage.getItem(CHAT_OPEN_KEY)
    if (savedOpen) {
      const parsedOpen = JSON.parse(savedOpen)
      if (parsedOpen.isOpen !== undefined) isOpen.value = parsedOpen.isOpen
      if (parsedOpen.isExpanded !== undefined) isExpanded.value = parsedOpen.isExpanded
      if (parsedOpen.isMinimized !== undefined) isMinimized.value = parsedOpen.isMinimized
    }

    // Inisialisasi ID sesi chat
    let sid = localStorage.getItem(CHAT_SESSION_ID_KEY)
    if (!sid) {
      sid = 'mican-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8)
      localStorage.setItem(CHAT_SESSION_ID_KEY, sid)
    }
    chatSessionId.value = sid

    // Muat jumlah kirim chat tamu
    const savedGuestCount = localStorage.getItem(CHAT_GUEST_COUNT_KEY)
    if (savedGuestCount) {
      guestChatCount.value = parseInt(savedGuestCount, 10) || 0
    } else {
      guestChatCount.value = messages.value.filter(m => m.role === 'user').length
    }
  } catch (err) {
    console.warn('Gagal memuat chat dari localStorage:', err)
  }

  if (messages.value.length === 0) {
    initInitialGreeting()
  }
}

// Teks Pesan Awal (Bilingual)
const getInitialGreetingText = (loc: Locale = locale.value) => {
  if (loc === 'en') {
    return 'Hello! 👋 I am **MiCan**, the official virtual assistant of KENCANA Indonesia (PT Kencana Maju Bersama).\n\nPlanning a building or roofing project? Feel free to ask me anything! I am ready to help you with product catalogs, roof recommendations, material calculations, and branch locations across Indonesia. How may I assist you today? 😊'
  }
  return 'Halo Kak! 👋 Kenalan yuk, saya **MiCan** (Mitra Kencana), asisten virtual resmi KENCANA Indonesia.\n\nLagi ada rencana bangun rumah, proyek atap, atau renovasi bangunan? Tanya MiCan aja Kak, santai aja! MiCan siap bantu spill info produk baja ringan SNI, rekomendasi atap yang adem, hitung estimasi material, sampai cek toko atau cabang terdekat. Mau tanya apa nih hari ini? 😊'
}

// Inisialisasi Pesan Awal jika riwayat kosong
const initInitialGreeting = () => {
  if (messages.value.length === 0) {
    messages.value.push({
      id: 'msg-welcome-1',
      role: 'assistant',
      content: getInitialGreetingText(),
      time: getCurrentTime()
    })
    saveChatState()
  }
}

// Watch perubahan bahasa (locale)
watch(locale, async (newLoc) => {
  // 1. Selalu perbarui pesan sambutan awal ke bahasa terpilih
  const welcomeMsg = messages.value.find(m => m.id === 'msg-welcome-1')
  if (welcomeMsg) {
    welcomeMsg.content = getInitialGreetingText(newLoc)
  }

  // 2. Selalu perbarui chip saran ke bahasa yang baru dipilih
  suggestionChips.value = defaultChips.value

  // 3. Terjemahkan balasan bot terakhir secara otomatis jika ada percakapan aktif
  const botMsgs = messages.value.filter(m => m.role === 'assistant' && m.id !== 'msg-welcome-1')
  const lastBotMsg = botMsgs[botMsgs.length - 1]

  if (lastBotMsg && !isLoading.value) {
    const targetLang = newLoc === 'en' ? 'English' : 'Bahasa Indonesia'
    isLoading.value = true
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please translate the following response completely and naturally into ${targetLang}. Preserve all bullet points, numbers, and links:\n\n${lastBotMsg.content}`,
          locale: newLoc
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data && data.reply) {
          lastBotMsg.content = data.reply
          if (data.suggestions && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
            suggestionChips.value = data.suggestions
          }
        }
      }
    } catch (err) {
      console.warn('Gagal menerjemahkan respons chatbot secara otomatis:', err)
    } finally {
      isLoading.value = false
      saveChatState()
    }
  } else {
    saveChatState()
  }
})

// Watch status login member: sinkronkan chat dan sambut pengguna
watch(isLoggedIn, async (newVal, oldVal) => {
  if (newVal && !oldVal) {
    showAuthBarrierModal.value = false
    // 1. Sinkronkan seluruh riwayat chat ke server backend akun member
    await syncChatToBackend()

    // 2. Tambahkan pesan sambutan dari MiCan jika belum ada
    const userName = authUser.value?.name || (isEn.value ? 'Customer' : 'Sobat Kencana')
    const welcomeText = isEn.value
      ? `🎉 **Welcome, ${userName}!** Your KENCANA account is now connected. You can now consult with MiCan without limits, and your conversations are tracked and saved in your account.`
      : `🎉 **Halo Kak ${userName}!** Akun KENCANA Kakak sudah terhubung. Sekarang Kakak bisa berkonsultasi tanpa batas bersama MiCan, dan seluruh riwayat chat otomatis tersimpan di sistem Kencana.`

    messages.value.push({
      id: 'login-connected-' + Date.now(),
      role: 'assistant',
      content: welcomeText,
      time: getCurrentTime()
    })

    saveChatState()
    scrollToBottom()
  }
})

// Watch perubahan messages, viewMode, dan open state untuk disimpan secara real-time
watch(
  messages,
  () => {
    saveChatState()
  },
  { deep: true }
)

watch([viewMode, isOpen, isExpanded, isMinimized], () => {
  saveChatState()
})

// Watch perubahan status riwayat chat (misal saat reset chat ke nol)
watch(hasChatHistory, (hasHistory) => {
  if (!hasHistory) {
    suggestionChips.value = defaultChips.value
  }
})

// Periksa status server AI saat mounted & muat chat tersimpan
onMounted(async () => {
  loadChatState()
  suggestionChips.value = defaultChips.value

  try {
    const res = await fetch('/api/ai-status')
    if (res.ok) {
      const data = await res.json()
      aiStatus.value = data
    }
  } catch {
    // Fallback mode tetap aktif
  }
})

// Auto-scroll ke bawah saat ada pesan baru
const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

// Auto-scroll ke atas (Top) agar tampilan awal / hero card MiCan langsung terlihat jelas
const scrollToTop = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = 0
  }
}

// Buka Chatbot (Default ke welcome screen dan scroll ke posisi top)
const openChat = (mode: 'welcome' | 'chat' = 'welcome') => {
  isOpen.value = true
  isMinimized.value = false
  viewMode.value = mode
  if (messages.value.length === 0) {
    initInitialGreeting()
  }
  saveChatState()
  if (mode === 'welcome') {
    scrollToTop()
  } else {
    scrollToBottom()
  }
}

// Watch perubahan viewMode agar posisi scroll selalu pas
watch(viewMode, (newVal) => {
  if (newVal === 'welcome') {
    scrollToTop()
  } else {
    scrollToBottom()
  }
})

// Toggle Minimized
const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value
  if (isMinimized.value) {
    isExpanded.value = false
  }
  saveChatState()
}

// Toggle Expand/Maximize
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
  saveChatState()
  if (viewMode.value === 'welcome') {
    scrollToTop()
  } else {
    scrollToBottom()
  }
}

// Tutup Chatbot
const closeChat = () => {
  isOpen.value = false
  isExpanded.value = false
  isMinimized.value = false
  saveChatState()
}

// Kembali ke Welcome Screen di posisi atas tanpa menghapus riwayat percakapan pengguna
const resetToWelcome = () => {
  viewMode.value = 'welcome'
  isDownloadMenuOpen.value = false
  scrollToTop()
  saveChatState()
}

// Reset Percakapan Chatbot MiCan Benar-Benar Mulai dari Nol
const resetChatToZero = () => {
  showResetConfirm.value = false
  // 1. Kosongkan riwayat pesan secara instan
  messages.value = []
  // 2. Bersihkan penyimpanan riwayat di localStorage
  clearChatStorage()
  // HANYA reset hitungan chat jika pengguna SUDAH login.
  // Untuk pengunjung (tamu), batasan kuota tetap dipertahankan agar tidak bisa dibypass dengan klik reset!
  if (isLoggedIn.value) {
    guestChatCount.value = 0
    if (typeof window !== 'undefined') {
      localStorage.setItem(CHAT_GUEST_COUNT_KEY, '0')
    }
  }
  if (typeof window !== 'undefined') {
    const sid = 'mican-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8)
    localStorage.setItem(CHAT_SESSION_ID_KEY, sid)
    chatSessionId.value = sid
  }
  // 3. Masukkan kembali pesan sambutan awal yang bersih
  initInitialGreeting()
  // 4. Bersihkan input teks dan gambar
  inputMessage.value = ''
  selectedImage.value = null
  if (fileInput.value) fileInput.value.value = ''
  // 5. Kembalikan suggestion chips ke pilihan default
  suggestionChips.value = defaultChips.value
  // 6. Tetap di viewMode 'chat' agar pengguna langsung melihat tampilan chat bersih dari nol
  viewMode.value = 'chat'
  // 7. Simpan state bersih ke storage
  saveChatState()
  // 8. Tampilkan toast konfirmasi visual bahwa percakapan baru telah dimulai dari nol
  showResetToast.value = true
  setTimeout(() => {
    showResetToast.value = false
  }, 2200)
  scrollToTop()
}

// Alias untuk kompatibilitas
const confirmResetChat = () => {
  resetChatToZero()
}

// Buka dialog pemilihan file gambar
const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.value = ''
    fileInput.value.click()
  }
}

// Hapus gambar yang dipilih
const removeSelectedImage = () => {
  selectedImage.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Kompres dan ubah gambar ke base64 (Max 800px untuk menghemat kuota token & mempercepat respon AI)
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    alert('Silakan pilih file gambar (JPG, PNG, WEBP).')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      let width = img.width
      let height = img.height
      const MAX_SIZE = 800

      if (width > height) {
        if (width > MAX_SIZE) {
          height = Math.round((height * MAX_SIZE) / width)
          width = MAX_SIZE
        }
      } else {
        if (height > MAX_SIZE) {
          width = Math.round((width * MAX_SIZE) / height)
          height = MAX_SIZE
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height)
        selectedImage.value = canvas.toDataURL('image/jpeg', 0.82)
      } else {
        selectedImage.value = e.target?.result as string
      }
    }
    img.src = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

// Download Riwayat Percakapan (.txt atau .md)
const downloadConversation = (format: 'txt' | 'md' = 'txt') => {
  isDownloadMenuOpen.value = false
  if (messages.value.length === 0) return

  const now = new Date()
  const dateStr = now.toLocaleDateString(isEn.value ? 'en-US' : 'id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
  const timeStr = now.toLocaleTimeString(isEn.value ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })
  const fileDate = now.toISOString().slice(0, 10)

  let content = ''
  let mimeType = 'text/plain;charset=utf-8'
  let fileName = isEn.value ? `MiCan_Conversation_Kencana_${fileDate}` : `Percakapan_MiCan_Kencana_${fileDate}`
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : ''

  if (format === 'txt') {
    content += `====================================================\n`
    content += `   ${isEn.value ? 'MiCan Chatbot Conversation History - KENCANA' : 'Riwayat Percakapan Chatbot MiCan - KENCANA'}\n`
    content += `   ${isEn.value ? 'Date   ' : 'Tanggal'} : ${dateStr} ${timeStr}\n`
    if (currentOrigin) {
      content += `   Website : ${currentOrigin}\n`
    }
    content += `   WhatsApp: https://wa.me/6281131158000\n`
    content += `====================================================\n\n`

    messages.value.forEach((msg) => {
      const sender = msg.role === 'assistant' ? 'MiCan (Kencana)' : (isEn.value ? 'You' : 'Anda')
      content += `[${msg.time}] ${sender}:\n${msg.content}\n\n`
    })

    content += `====================================================\n`
    content += `${isEn.value ? 'Generated by MiCan Virtual Assistant - PT Kencana Maju Bersama' : 'Dihasilkan oleh Asisten Virtual MiCan - PT Kencana Maju Bersama'}\n`
    fileName += '.txt'
    mimeType = 'text/plain;charset=utf-8'
  } else {
    content += `# ${isEn.value ? 'MiCan Chatbot Conversation History - KENCANA' : 'Riwayat Percakapan Chatbot MiCan - KENCANA'}\n\n`
    content += `- **${isEn.value ? 'Date' : 'Tanggal'}**: ${dateStr} ${timeStr}\n`
    if (currentOrigin) {
      content += `- **Website**: ${currentOrigin}\n`
    }
    content += `- **WhatsApp Halo KENCANA**: [+62 811-3115-8000](https://wa.me/6281131158000)\n\n`
    content += `---\n\n`

    messages.value.forEach((msg) => {
      const sender = msg.role === 'assistant' ? '🤖 **MiCan (Kencana)**' : (isEn.value ? '👤 **You**' : '👤 **Anda**')
      content += `### ${sender} *(${msg.time})*\n\n${msg.content}\n\n`
    })

    content += `---\n\n*${isEn.value ? 'This document was downloaded from the Official Kencana Chatbot (PT Kencana Maju Bersama).' : 'Dokumen ini diunduh dari Chatbot Resmi Kencana (PT Kencana Maju Bersama).'}*`
    fileName += '.md'
    mimeType = 'text/markdown;charset=utf-8'
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  showDownloadToast.value = true
  setTimeout(() => {
    showDownloadToast.value = false
  }, 2500)
}

// WhatsApp Number Telemarketing / Halo KENCANA
const KENCANA_WA_NUMBER = '6281131158000'

// Helper membersihkan teks markdown & html untuk WhatsApp
const sanitizeTextForWhatsApp = (text: string): string => {
  if (!text) return ''
  return text
    // Hapus format markdown link [Label](url) -> Label
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    // Hapus format bold / italic markdown (**bold** -> bold)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // Hapus format backtick
    .replace(/`([^`]+)`/g, '$1')
    // Hapus tag HTML jika ada
    .replace(/<\/?[^>]+(>|$)/g, '')
    // Rapikan spasi berlebih & baris kosong
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

// Helper meringkas dan merapikan teks percakapan untuk pesan WhatsApp
const summarizeContentForWhatsApp = (text: string, isBot = false): string => {
  if (!text) return ''
  let cleaned = sanitizeTextForWhatsApp(text)
  cleaned = cleaned.replace(/^#{1,6}\s*/gm, '')
  if (isBot) {
    const lines = cleaned.split('\n').filter(l => l.trim().length > 0)
    const points: string[] = []
    for (const l of lines) {
      const match = l.match(/^(\d+[\.\)]|[-*•])\s*(.*)$/)
      if (match) {
        const pt = match[2].split(/[-–:]/)[0].trim()
        if (pt && !points.includes(pt)) points.push(pt)
      }
    }
    if (points.length > 0) {
      return points.slice(0, 4).join(', ')
    }
    if (cleaned.length > 160) {
      const cut = cleaned.slice(0, 160)
      const lastSpace = cut.lastIndexOf(' ')
      return (lastSpace > 100 ? cut.slice(0, lastSpace) : cut) + '...'
    }
    return cleaned
  } else {
    if (cleaned.length > 200) {
      const cut = cleaned.slice(0, 200)
      const lastSpace = cut.lastIndexOf(' ')
      return (lastSpace > 120 ? cut.slice(0, lastSpace) : cut) + '...'
    }
    return cleaned
  }
}

// Bangun pesan WhatsApp terstruktur yang memuat riwayat tanya jawab chatbot
const buildWhatsAppHistoryMessage = (): string => {
  // Ambil pesan aktual selain pesan sambutan pembuka bot
  const userInteractions = messages.value.filter(m => m.id !== 'msg-welcome-1')

  if (isEn.value) {
    let msg = `Halo KENCANA 👋\n\nI would like to consult regarding KENCANA products found through the website and obtain an official price quotation.\n\n`
    if (userInteractions.length > 0) {
      msg += `📋 *MY CONSULTATION HISTORY ON MICAN CHATBOT:*\n`
      const recent = userInteractions.slice(-10)
      recent.forEach((item) => {
        const isBot = item.role === 'assistant'
        const summary = summarizeContentForWhatsApp(item.content, isBot)
        if (!isBot) {
          const imgNote = item.image ? ' [📷 Photo Attachment]' : ''
          msg += `👤 *User*: ${summary}${imgNote}\n`
        } else {
          msg += `🤖 *MiCan*: ${summary}\n`
        }
      })
      msg += `\n`
    }
    msg += `Please provide information regarding product prices, stock availability, and promo or project discounts for my project needs.\n\nThank you!`
    return msg.trim()
  }

  // Bahasa Indonesia
  let msg = `Halo KENCANA 👋\n\nSaya ingin berkonsultasi mengenai produk KENCANA yang saya temukan melalui website dan mendapatkan penawaran harga resmi.\n\n`
  if (userInteractions.length > 0) {
    msg += `📋 *RIWAYAT KONSULTASI SAYA DI CHATBOT MICAN:*\n`
    const recent = userInteractions.slice(-10)
    recent.forEach((item) => {
      const isBot = item.role === 'assistant'
      const summary = summarizeContentForWhatsApp(item.content, isBot)
      if (!isBot) {
        const imgNote = item.image ? ' [📷 Lampiran Foto]' : ''
        msg += `👤 *User*: ${summary}${imgNote}\n`
      } else {
        msg += `🤖 *MiCan*: ${summary}\n`
      }
    })
    msg += `\n`
  }
  msg += `Mohon informasi mengenai harga produk, ketersediaan stok, serta promo atau diskon untuk kebutuhan proyek saya.\n\nTerima kasih!`
  return msg.trim()
}

// Helper mendapatkan tautan WhatsApp dengan riwayat terenkode
const getWhatsAppUrl = (): string => {
  const text = buildWhatsAppHistoryMessage()
  return `https://api.whatsapp.com/send/?phone=${KENCANA_WA_NUMBER}&text=${encodeURIComponent(text)}`
}

// Redirect ke WhatsApp Kencana dengan pesan yang memuat riwayat percakapan
const redirectToWhatsApp = () => {
  const waUrl = getWhatsAppUrl()
  if (typeof window !== 'undefined') {
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }
}

// Intersep klik pada link atau button WhatsApp di dalam chat area
const handleChatClick = (e: MouseEvent) => {
  const target = (e.target as HTMLElement).closest('.mican-wa-action-btn, [data-action="telemarketing-whatsapp"], a[href*="wa.me"], a[href*="whatsapp"]') as HTMLAnchorElement | null
  if (target) {
    const freshUrl = getWhatsAppUrl()
    target.setAttribute('href', freshUrl)
  }
}

// Kirim pesan cepat dari kartu atau pertanyaan populer
const sendQuickQuery = (text: string) => {
  const lower = text.toLowerCase()
  if (
    lower.includes('telemarketing') ||
    lower.includes('whatsapp') ||
    /\bwa\b/i.test(lower) ||
    lower.includes('chat wa') ||
    (lower.includes('konsultasi') && (lower.includes('wa') || lower.includes('sales') || lower.includes('teknis')))
  ) {
    redirectToWhatsApp()
    return
  }

  // Jika pengunjung belum login dan sudah mencapai batas 3 chat, tampilkan barrier modal
  if (isGuestLimitReached.value) {
    showAuthBarrierModal.value = true
    return
  }

  viewMode.value = 'chat'
  initInitialGreeting()
  inputMessage.value = text
  sendMessage()
}

// Kirim pesan user (Mendukung Teks dan/atau Gambar)
const sendMessage = async () => {
  // Jika pengunjung belum login dan sudah mencapai batas 3 chat, tahan dan langsung munculkan barrier modal
  if (isGuestLimitReached.value) {
    showAuthBarrierModal.value = true
    return
  }

  const text = inputMessage.value.trim()
  const image = selectedImage.value
  if ((!text && !image) || isLoading.value) return

  // Switch ke tampilan chat
  viewMode.value = 'chat'
  initInitialGreeting()

  const userText = text || (isEn.value ? 'Please analyze the Kencana product in this photo.' : 'Mohon analisa produk Kencana pada foto yang saya unggah ini.')

  // Tambahkan pesan user dengan lampiran gambar jika ada
  const userMsg: ChatMessage = {
    id: 'user-' + Date.now(),
    role: 'user',
    content: userText,
    image: image,
    time: getCurrentTime()
  }
  messages.value.push(userMsg)

  // Hitung penggunaan chat pengunjung non-login
  if (!isLoggedIn.value) {
    guestChatCount.value++
    if (typeof window !== 'undefined') {
      localStorage.setItem(CHAT_GUEST_COUNT_KEY, guestChatCount.value.toString())
    }
  }

  // Bersihkan input teks & lampiran gambar
  inputMessage.value = ''
  selectedImage.value = null
  if (fileInput.value) fileInput.value.value = ''

  scrollToBottom()
  isLoading.value = true

  try {
    // Siapkan riwayat pesan untuk dikirim ke API
    const payloadMessages = messages.value.map(m => ({
      role: m.role,
      content: m.content
    }))

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: payloadMessages,
        message: userMsg.content,
        image: image || undefined,
        locale: locale.value
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    const replyContent = data.reply || (isEn.value ? 'Sorry, there was an issue processing the answer. Please try again.' : 'Maaf, terjadi kendala saat memproses jawaban. Silakan coba lagi.')

    messages.value.push({
      id: 'bot-' + Date.now(),
      role: 'assistant',
      content: replyContent,
      time: getCurrentTime()
    })

    if (data.suggestions && Array.isArray(data.suggestions)) {
      suggestionChips.value = data.suggestions
    }

    // Periksa apakah kuota 3x chat pengunjung tamu telah tercapai
    if (!isLoggedIn.value && guestChatCount.value >= MAX_GUEST_CHATS) {
      messages.value.push({
        id: 'guest-limit-' + Date.now(),
        role: 'assistant',
        content: isEn.value
          ? '🔒 **Free Guest Chat Limit Reached (3/3)**\n\nYou have used your 3 free chat messages as a visitor. Please **Sign In** or **Register a Free Account** to continue chatting with MiCan without limits! Your consultation history will also be tracked and safely stored in your account.'
          : '🔒 **Batas Obrolan Tamu Tercapai (3/3)**\n\nKakak sudah mengirim 3x pesan obrolan sebagai pengunjung. Yuk **Masuk ke Akun** atau **Daftar Akun Baru (Gratis)** sekarang untuk melanjutkan konsultasi tanpa batas bersama MiCan! Riwayat percakapan Kakak akan tersimpan otomatis dan terhubung ke sistem Kencana.',
        time: getCurrentTime()
      })
      setTimeout(() => {
        showAuthBarrierModal.value = true
      }, 700)
    }

    // Jika member sudah login, otomatis sinkronkan ke database backend
    if (isLoggedIn.value) {
      syncChatToBackend()
    }
  } catch (err: any) {
    console.error('Error sending message:', err)
    const errText = isEn.value
      ? 'Connection to the AI assistant is currently unavailable. Please contact Halo KENCANA directly via WhatsApp at [Contact Halo KENCANA via WhatsApp](https://wa.me/6281131158000).'
      : 'Koneksi ke asisten AI sedang terhambat. Silakan hubungi langsung Halo KENCANA via WhatsApp di [Hubungi Halo KENCANA via WhatsApp](https://wa.me/6281131158000).'
    messages.value.push({
      id: 'bot-err-' + Date.now(),
      role: 'assistant',
      content: errText,
      time: getCurrentTime()
    })
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

// Helper untuk membuat HTML button action link (Direct ke link, target="_blank" untuk eksternal atau buka halaman)
const createActionButtonHtml = (url: string, customLabel?: string): string => {
  const cleanUrl = url.replace(/[\.,;\)]+$/, '').trim()
  let label = customLabel || (isEn.value ? 'Open Link' : 'Buka Link')
  let bgClass = 'bg-red-600 hover:bg-red-700 text-white'
  let iconSvg = `<svg class="w-3.5 h-3.5 inline-block shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>`

  if (cleanUrl.includes('wa.me') || cleanUrl.includes('whatsapp')) {
    if (!customLabel) label = isEn.value ? 'Contact Telemarketing on WhatsApp' : 'Hubungi Telemarketing via WhatsApp'
    bgClass = 'bg-emerald-600 hover:bg-emerald-700 text-white'
    iconSvg = `<svg class="w-3.5 h-3.5 inline-block shrink-0 fill-current" viewBox="0 0 24 24"><path d="M12.031 2c-5.514 0-9.999 4.486-9.999 10 0 1.763.459 3.481 1.332 4.996l-1.364 4.986 5.105-1.338c1.458.796 3.102 1.215 4.767 1.215 5.515 0 10-4.486 10-10s-4.485-10-9.999-10zm5.828 14.218c-.244.688-1.428 1.314-1.975 1.371-.502.052-1.156.082-3.351-.828-2.802-1.162-4.593-4.01-4.735-4.198-.139-.188-1.137-1.514-1.137-2.888 0-1.374.72-2.05.975-2.332.254-.282.553-.353.738-.353.184 0 .367.002.528.01.171.008.401-.065.627.478.236.567.804 1.961.875 2.104.07.142.117.309.023.497-.094.187-.141.304-.283.472-.141.169-.297.377-.424.506-.142.143-.29.298-.125.58.165.283.735 1.214 1.577 1.965 1.084.966 1.998 1.266 2.28 1.408.283.141.448.118.614-.071.165-.188.707-.824.895-1.106.188-.283.376-.235.635-.141.259.094 1.646.776 1.928.918.283.141.471.212.542.33.07.118.07.683-.174 1.371z"/></svg>`
    const dynamicWaUrl = getWhatsAppUrl()
    return `<a href="${dynamicWaUrl}" target="_blank" rel="noopener noreferrer" data-action="telemarketing-whatsapp" class="mican-wa-action-btn inline-flex items-center gap-1.5 px-3.5 py-2 my-1.5 rounded-xl font-bold text-xs shadow-sm transition-all no-underline cursor-pointer ${bgClass} hover:shadow-md hover:scale-[1.02] active:scale-[0.98]">${label} ${iconSvg}</a>`
  } else if (cleanUrl.includes('kencanastore.co.id')) {
    if (!customLabel) label = isEn.value ? 'Visit KENCANA Store' : 'Kunjungi KENCANA Store'
    bgClass = 'bg-red-600 hover:bg-red-700 text-white'
  } else if (cleanUrl.includes('kalkulator-kencana') || cleanUrl.includes('kalkulator')) {
    if (!customLabel) label = isEn.value ? 'Open Lightweight Steel Calculator' : 'Buka Kalkulator Baja Ringan'
    bgClass = 'bg-amber-600 hover:bg-amber-700 text-white'
  } else if (cleanUrl.includes('distributor-kencana') || cleanUrl === '/branches' || cleanUrl.includes('/branches') || cleanUrl === '/cabang') {
    if (!customLabel) label = isEn.value ? 'Find Branches & Distributors' : 'Cek Lokasi Cabang & Distributor'
    bgClass = 'bg-red-600 hover:bg-red-700 text-white'
  } else if (cleanUrl.includes('katalog-kencana') || cleanUrl === '/katalog' || cleanUrl.includes('/katalog')) {
    if (!customLabel) label = isEn.value ? 'View Product Catalog' : 'Lihat Katalog Produk'
    bgClass = 'bg-slate-800 hover:bg-slate-900 text-white'
  }
  // Aturan tab baru (target="_blank"):
  // HANYA untuk:
  // 1. Hubungi Halo KENCANA via WhatsApp (wa.me / whatsapp)
  // 2. KENCANA Store (kencanastore.co.id)
  // 3. Katalog Produk (katalog / /katalog)
  // Link lainnya (seperti Kalkulator Baja Ringan, Cabang Kencana, dll.) dibuka di halaman/tab yang sama (riwayat chat tetap tersimpan aman).
  const isNewTab =
    cleanUrl.includes('wa.me') ||
    cleanUrl.includes('whatsapp') ||
    cleanUrl.includes('kencanastore.co.id') ||
    cleanUrl.includes('katalog')

  const targetAttr = isNewTab ? 'target="_blank" rel="noopener noreferrer"' : ''

  return `<a href="${cleanUrl}" ${targetAttr} class="inline-flex items-center gap-1.5 px-3.5 py-2 my-1.5 rounded-xl font-bold text-xs shadow-sm transition-all no-underline cursor-pointer ${bgClass} hover:shadow-md hover:scale-[1.02] active:scale-[0.98]">${label} ${iconSvg}</a>`
}

// Parsing Pesan Berformat Khusus (List Bernomor dengan Badge Bulat Merah)
interface ParsedNumberedItem {
  number: string
  title: string
  description: string
}

const parseBotResponse = (content: string) => {
  const lines = content.split('\n')
  const introLines: string[] = []
  const numberedItems: ParsedNumberedItem[] = []
  const outroLines: string[] = []
  let foundNumbered = false

  for (const line of lines) {
    const trimmed = line.trim()
    // Bersihkan simbol heading ### / ## / # di depan agar matching nomor tidak gagal
    const cleanLine = trimmed.replace(/^#{1,6}\s*/, '')
    const match = cleanLine.match(/^(\d+)[\.\)]\s*(.*)$/)

    if (match) {
      foundNumbered = true
      const num = match[1]
      let rest = match[2].trim()

      // Clean stray quotes like ''** or ""
      rest = rest.replace(/^['"\s]+/, '').replace(/['"\s]+$/, '')

      let title = ''
      let description = ''

      // Handle **Title**
      const boldMatch = rest.match(/^(?:\*\*(.*?)\*\*|\*([^\*]+)\*)(.*)$/)
      if (boldMatch) {
        title = (boldMatch[1] || boldMatch[2] || '').trim()
        description = (boldMatch[3] || '').replace(/^[\s-–:]+/, '').trim()
      } else {
        const delimIdx = rest.search(/[-–:]/)
        if (delimIdx > -1) {
          title = rest.substring(0, delimIdx).trim()
          description = rest.substring(delimIdx + 1).trim()
        } else {
          title = rest
          description = ''
        }
      }

      numberedItems.push({
        number: num,
        title: title.replace(/^#{1,6}\s*/, '').replace(/^\*\*|\*\*$/g, '').trim(),
        description: description.replace(/^#{1,6}\s*/, '').trim()
      })
    } else if (foundNumbered && trimmed) {
      outroLines.push(trimmed)
    } else if (!foundNumbered && trimmed) {
      introLines.push(trimmed)
    }
  }

  return {
    hasNumberedList: numberedItems.length > 0,
    intro: introLines.join('\n'),
    numberedItems,
    outro: outroLines.join('\n')
  }
}

// Format Markdown sederhana + Auto Link Button Converter
const formatMarkdown = (text: string) => {
  if (!text) return ''

  // ── Strip LaTeX notation (jaga-jaga jika AI tetap mengirim LaTeX) ──
  let result = text
    .replace(/\\\[[\s\S]*?\\\]/g, '')                         // \[...\] block math → hapus
    .replace(/\$\$[\s\S]*?\$\$/g, '')                         // $$...$$ display math → hapus
    .replace(/\\\(([\s\S]*?)\\\)/g, '$1')                     // \(...\) inline math → ambil isi
    .replace(/\$([^$\n]{1,80})\$/g, '$1')                     // $...$ inline math → ambil isi
    .replace(/\\approx\s*/g, '≈ ')
    .replace(/\\leq\s*/g, '≤ ')
    .replace(/\\geq\s*/g, '≥ ')
    .replace(/\\times\s*/g, '× ')
    .replace(/\\cdot\s*/g, '× ')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')

  // Clean stray quote bugs like ''** or ''
  result = result.replace(/''\*\*/g, '**').replace(/\*\*''/g, '**')

  // ── Strip heading hashtags (###, ##, #) pada point jawaban / judul ──
  result = result.replace(/^#{1,6}\s*(\d+[\.\)]\s*.*)$/gm, '$1')
  result = result.replace(/^#{1,6}\s*(.+)$/gm, (_match, p1) => {
    const t = p1.trim()
    if (t.startsWith('**') && t.endsWith('**')) return t
    return `**${t}**`
  })

  // ── Strip kalimat halusinasi yang mengaitkan kalkulator dengan estimasi harga ──
  const priceCalcRegex = /(?:Atau,?\s*)?(?:jika\s+.*?)?(?:ingin\s+)?(?:cek|hitung|melihat|simulasi(?:kan)?)\s+estimasi\s+harga[^\n]*\n*(?:👉\s*)?(?:\*\*)?\[(?:Buka\s+)?Kalkulator[^\]]*\]\(\/kalkulator[^\)]*\)(?:\*\*)?/gi
  result = result.replace(priceCalcRegex, '')

  // Convert markdown links [Text](URL) into Action Buttons (supports https://, http://, or relative paths like /katalog)
  result = result.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s\)]+)\)/g, (_match, title, url) => {
    return createActionButtonHtml(url, title)
  })

  // Convert raw URLs (https://...) into Action Buttons
  const rawUrlRegex = /(?<!href="|href='|>)(https?:\/\/[^\s<"'\)]+)/g
  result = result.replace(rawUrlRegex, (url) => {
    return createActionButtonHtml(url)
  })

  // Convert standalone relative route paths (/katalog, /branches, /kalkulator-kencana) preceded by whitespace/newline/bullet
  const standaloneRouteRegex = /(?<=^|[\s\n>•\-\:])(\/(?:katalog|branches|cabang|kalkulator-kencana|distributor-kencana)[^\s<"'\)]*)/gm
  result = result.replace(standaloneRouteRegex, (url) => {
    return createActionButtonHtml(url)
  })

  // Format bold and italic
  result = result
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')

  return result.replace(/\n/g, '<br/>')
}

// Reaksi Feedback
const setFeedback = (msg: ChatMessage, type: 'like' | 'dislike') => {
  msg.feedback = msg.feedback === type ? null : type
}

// Copy teks ke clipboard
const copyToClipboard = async (msg: ChatMessage) => {
  try {
    await navigator.clipboard.writeText(msg.content)
    msg.copied = true
    setTimeout(() => {
      msg.copied = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy', err)
  }
}
</script>

<template>
  <div>
    <!-- 1. Floating Launcher (SELALU Tetap di Pojok Kanan Bawah) -->
    <div
      v-if="!isOpen || isMinimized"
      class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[1000000] flex items-center select-none font-sans pointer-events-auto"
    >
      <!-- White Pill Popup (Tanya MiCan! Siap membantu Anda) -->
      <Transition
        enter-active-class="transition-all duration-300 ease-out transform origin-right"
        leave-active-class="transition-all duration-300 ease-in transform origin-right"
        enter-from-class="translate-x-8 opacity-0 scale-95"
        enter-to-class="translate-x-0 opacity-100 scale-100"
        leave-from-class="translate-x-0 opacity-100 scale-100"
        leave-to-class="translate-x-8 opacity-0 scale-95"
      >
        <div
          v-if="isBannerVisible"
          class="relative z-0 flex items-center bg-white shadow-[0_6px_25px_rgba(0,0,0,0.12)] border border-slate-100/90 rounded-l-3xl rounded-r-xl pl-3.5 pr-8 py-2.5 sm:py-3 -mr-6 cursor-pointer group hover:shadow-[0_8px_30px_rgba(0,0,0,0.16)] transition-all duration-200"
          @click="openChat('welcome')"
        >
          <!-- Tombol Close (X) untuk Slide / Tutup ke Kanan -->
          <button
            type="button"
            @click.stop="isBannerVisible = false"
            class="mr-2 p-1 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-full transition shrink-0"
            title="Tutup (Slide ke kanan)"
            aria-label="Tutup pesan"
          >
            <X class="w-3.5 h-3.5" />
          </button>

          <!-- Teks: Tanya MiCan! & Siap membantu Anda -->
          <div class="flex flex-col text-left pr-1">
            <span class="font-extrabold text-slate-900 text-sm sm:text-base leading-tight tracking-tight group-hover:text-red-600 transition-colors">
              {{ isEn ? 'Ask MiCan!' : 'Tanya MiCan!' }}
            </span>
            <span class="text-xs text-slate-500 font-medium leading-tight mt-0.5">
              {{ isEn ? 'Ready to help you 😊' : 'Siap bantu kapan aja 😊' }}
            </span>
          </div>
        </div>
      </Transition>

      <!-- Tombol Pengungkit / Peek Toggle saat Banner Tertutup (Slide kembali ke kiri) -->
      <Transition
        enter-active-class="transition-all duration-200 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="opacity-0 scale-90"
        enter-to-class="opacity-100 scale-100"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-90"
      >
        <button
          v-if="!isBannerVisible"
          @click.stop="isBannerVisible = true"
          class="relative z-0 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 shadow-lg border border-slate-100 rounded-l-2xl py-2 pl-2 pr-6 -mr-5 transition-all flex items-center justify-center group"
          :title="isEn ? 'Show \'Ask MiCan!\' (Slide left)' : 'Tampilkan \'Tanya MiCan!\' (Slide ke kiri)'"
          :aria-label="isEn ? 'Open banner' : 'Buka banner'"
        >
          <ChevronLeft class="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        </button>
      </Transition>

      <!-- Avatar MiCan Bulat Merah (Sesuai Gambar Mockup) -->
      <button
        @click="openChat('welcome')"
        @mouseenter="!isBannerVisible ? (isBannerVisible = true) : null"
        class="relative z-10 w-16 h-16 sm:w-18 sm:h-18 rounded-full p-0.5 bg-gradient-to-tr from-red-600 via-[#E3000F] to-rose-500 ring-[3px] ring-white shadow-[0_6px_25px_rgba(227,0,15,0.45)] hover:shadow-[0_8px_30px_rgba(227,0,15,0.6)] hover:scale-105 active:scale-95 transition-all duration-300 group shrink-0 focus:outline-none flex items-center justify-center cursor-pointer"
        aria-label="Buka Chatbot MiCan"
      >
        <!-- Gambar MiCan 3D Karakter -->
        <div class="w-full h-full rounded-full overflow-hidden bg-gradient-to-b from-red-500/20 to-transparent flex items-center justify-center">
          <img
            src="/images/general/mican.webp"
            alt="MiCan Avatar"
            class="w-full h-full object-cover object-top drop-shadow transition-transform duration-300 group-hover:scale-105"
            onerror="this.src='/images/logo/logo-kencana-icon.png'"
          />
        </div>

        <!-- Dot Hijau Besar dengan Ring Putih (Sesuai Gambar) -->
        <span class="absolute bottom-0 right-0 w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-[#52c41a] ring-[2.5px] ring-white shadow-md flex items-center justify-center">
          <span class="w-2 h-2 rounded-full bg-white/60 animate-pulse"></span>
        </span>
      </button>
    </div>

    <!-- 2. Chatbot Window Wrapper -->
    <Transition
      enter-active-class="transition-all duration-300 cubic-bezier(0.16, 1, 0.3, 1) transform origin-bottom-right"
      leave-active-class="transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1) transform origin-bottom-right"
      enter-from-class="opacity-0 scale-90 translate-y-6 translate-x-4"
      enter-to-class="opacity-100 scale-100 translate-y-0 translate-x-0"
      leave-from-class="opacity-100 scale-100 translate-y-0 translate-x-0"
      leave-to-class="opacity-0 scale-90 translate-y-6 translate-x-4"
    >
      <div
        v-if="isOpen && !isMinimized"
        class="fixed z-[1000000] font-sans pointer-events-auto"
        :class="isExpanded
          ? 'inset-0 flex items-center justify-center p-3 sm:p-6'
          : 'bottom-4 right-4 sm:bottom-6 sm:right-6 origin-bottom-right'"
      >
        <!-- Backdrop saat Expanded/Maximized (Muncul di Tengah) -->
        <Transition
          enter-active-class="transition-opacity duration-300 ease-out"
          leave-active-class="transition-opacity duration-200 ease-in"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isExpanded"
            class="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] -z-10"
            @click="toggleExpand"
          ></div>
        </Transition>

        <!-- Window Container: Tengah saat Lebar/Expanded, Pojok Kanan Bawah saat Normal -->
        <div
          class="bg-white rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden pointer-events-auto relative"
          :class="[
            isExpanded
              ? 'w-full h-full max-w-4xl max-h-[90vh] animate-scale-up'
              : 'w-[92vw] sm:w-[410px] md:w-[430px] h-[640px] max-h-[85vh]'
          ]"
        >
      <!-- HEADER -->
      <div class="px-4 py-3.5 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 select-none">
        <div class="flex items-center gap-3">
          <!-- MiCan Circular Avatar (Clean, tanpa dot hijau) -->
          <div class="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-red-100 bg-red-50 shrink-0">
            <img
              src="/images/general/mican.webp"
              alt="MiCan"
              class="w-full h-full object-cover object-top"
              onerror="this.src='/images/logo/logo-kencana-icon.png'"
            />
          </div>

          <!-- Name and Online Status -->
          <div class="flex flex-col">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-slate-900 text-sm tracking-tight">MiCan</span>
              <span class="bg-red-50 text-red-600 text-[10px] font-semibold px-1.5 py-0.2 rounded-full border border-red-100">AI</span>
            </div>
            <div class="flex items-center gap-1.5 text-xs text-slate-500">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
              <span class="text-[11px]">{{ isEn ? 'Online · Ready to help you' : 'Online · Siap membantu Anda' }}</span>
            </div>
          </div>
        </div>

        <!-- Window Control Buttons -->
        <div class="flex items-center gap-1.5 text-slate-400">
          <!-- Language Toggle Switcher (ID | EN) -->
          <button
            type="button"
            @click="toggleLocale"
            :title="isEn ? 'Ganti ke Bahasa Indonesia' : 'Switch to English'"
            class="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer select-none"
            :class="isEn
              ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'"
          >
            <span :class="{ 'text-red-600 font-black': !isEn, 'text-slate-400 font-medium': isEn }">ID</span>
            <span class="text-slate-300 font-normal">|</span>
            <span :class="{ 'text-red-600 font-black': isEn, 'text-slate-400 font-medium': !isEn }">EN</span>
          </button>

          <!-- Download Conversation Menu -->
          <div v-if="viewMode === 'chat' && messages.length > 0" class="relative">
            <button
              @click.stop="isDownloadMenuOpen = !isDownloadMenuOpen"
              :title="isEn ? 'Download Conversation' : 'Download Percakapan'"
              class="p-1.5 hover:text-red-600 hover:bg-slate-100 rounded-lg transition relative"
              :class="{ 'text-red-600 bg-red-50': isDownloadMenuOpen }"
            >
              <Download class="w-4 h-4" />
            </button>

            <!-- Backdrop to close on outside click -->
            <div
              v-if="isDownloadMenuOpen"
              class="fixed inset-0 z-40"
              @click="isDownloadMenuOpen = false"
            ></div>

            <!-- Dropdown Menu -->
            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 scale-95 -translate-y-1"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 scale-100 translate-y-0"
              leave-to-class="opacity-0 scale-95 -translate-y-1"
            >
              <div
                v-if="isDownloadMenuOpen"
                class="absolute right-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 text-xs font-medium text-slate-700 select-none"
              >
                <div class="px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                  <span>{{ isEn ? 'Download Chat' : 'Download Chat' }}</span>
                  <Download class="w-3 h-3 text-slate-400" />
                </div>
                <button
                  @click="downloadConversation('txt')"
                  class="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 flex items-center gap-2 transition"
                >
                  <FileText class="w-3.5 h-3.5 text-slate-400" />
                  <span>{{ isEn ? 'Text Format (.txt)' : 'Format Teks (.txt)' }}</span>
                </button>
                <button
                  @click="downloadConversation('md')"
                  class="w-full px-3 py-2 text-left hover:bg-red-50 hover:text-red-600 flex items-center gap-2 transition"
                >
                  <FileDown class="w-3.5 h-3.5 text-slate-400" />
                  <span>{{ isEn ? 'Markdown Format (.md)' : 'Format Markdown (.md)' }}</span>
                </button>
              </div>
            </Transition>
          </div>

          <!-- Tombol Kembali ke Menu Awal / FAQs -->
          <button
            v-if="viewMode === 'chat'"
            @click="resetToWelcome"
            :title="isEn ? 'Back to Welcome Menu' : 'Kembali ke Menu Awal'"
            class="p-1.5 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          >
            <ArrowLeft class="w-4 h-4" />
          </button>

          <!-- Reset / Mulai Obrolan Baru button (Instant Reset dari Nol) -->
          <button
            @click="resetChatToZero"
            :title="isEn ? 'Start New Chat (Reset to 0)' : 'Mulai Obrolan Baru (Reset dari Nol)'"
            class="p-1.5 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
          >
            <RotateCcw class="w-4 h-4" />
          </button>

          <!-- Maximize / Restore -->
          <button
            @click="toggleExpand"
            :title="isExpanded ? (isEn ? 'Minimize Window' : 'Kecilkan Window') : (isEn ? 'Maximize Window' : 'Perbesar Window')"
            class="p-1.5 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition hidden sm:block"
          >
            <Minimize2 v-if="isExpanded" class="w-4 h-4" />
            <Maximize2 v-else class="w-4 h-4" />
          </button>

          <!-- Minimize to Tray -->
          <button
            @click="toggleMinimize"
            :title="isEn ? 'Minimize' : 'Minimize'"
            class="p-1.5 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
          >
            <Minus class="w-4 h-4" />
          </button>

          <!-- Close -->
          <button
            @click="closeChat"
            :title="isEn ? 'Close' : 'Tutup'"
            class="p-1.5 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Download Toast Notification -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div
          v-if="showDownloadToast"
          class="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-sm text-white px-3.5 py-1.5 rounded-full text-xs shadow-lg flex items-center gap-2 pointer-events-none"
        >
          <Check class="w-3.5 h-3.5 text-emerald-400" />
          <span>{{ isEn ? 'Conversation downloaded successfully' : 'Percakapan berhasil diunduh' }}</span>
        </div>
      </Transition>

      <!-- Reset Notification Toast -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div
          v-if="showResetToast"
          class="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-600/95 backdrop-blur-sm text-white px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-lg flex items-center gap-2 pointer-events-none"
        >
          <RotateCcw class="w-3.5 h-3.5 text-emerald-200" />
          <span>{{ isEn ? 'New chat started from zero ✨' : 'Obrolan baru dimulai dari nol ✨' }}</span>
        </div>
      </Transition>

      <!-- Pop-up Modal: Daftar Semua Pertanyaan Populer & Relevan -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="showQuestionsModal"
          class="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          @click.self="showQuestionsModal = false"
        >
          <div class="bg-white rounded-2xl max-w-[340px] w-full max-h-[85%] flex flex-col shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
            <!-- Modal Header -->
            <div class="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                  <Sparkles class="w-4 h-4" />
                </div>
                <div>
                  <h4 class="font-bold text-slate-800 text-xs tracking-tight">FAQs</h4>
                </div>
              </div>
              <button
                type="button"
                @click="showQuestionsModal = false"
                class="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
                :title="isEn ? 'Close' : 'Tutup'"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- Modal Content (Scrollable Categories) -->
            <div class="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              <div
                v-for="(cat, cIdx) in allPopularCategories"
                :key="cIdx"
                class="space-y-1.5"
              >
                <span class="text-[10px] font-bold tracking-wider text-slate-400 px-1">
                  {{ cat.category }}
                </span>
                <div class="space-y-1.5">
                  <button
                    v-for="(q, qIdx) in cat.questions"
                    :key="qIdx"
                    @click="showQuestionsModal = false; sendQuickQuery(q)"
                    class="w-full text-left p-2.5 rounded-xl bg-slate-50/70 hover:bg-red-50/40 border border-slate-100 hover:border-red-200 text-slate-800 hover:text-red-700 text-xs font-medium transition flex items-center justify-between group cursor-pointer"
                  >
                    <span class="pr-2 leading-relaxed">{{ q }}</span>
                    <ChevronRight class="w-3.5 h-3.5 text-slate-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Modal Footer -->
            <div class="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end">
              <button
                type="button"
                @click="showQuestionsModal = false"
                class="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer"
              >
                {{ isEn ? 'Close' : 'Tutup' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Pop-up Modal: Batasan Percakapan MiCan (Auth Barrier) -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="showAuthBarrierModal"
          class="absolute inset-0 z-50 bg-slate-950/60 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-4"
          @click.self="showAuthBarrierModal = false"
        >
          <div class="bg-white rounded-3xl max-w-[360px] w-full flex flex-col shadow-2xl border border-rose-100 overflow-hidden animate-scale-up">
            <!-- Modal Header with Character Glow -->
            <div class="relative bg-gradient-to-br from-red-600 via-[#E3000F] to-rose-700 p-5 text-white text-center overflow-hidden">
              <div class="absolute -right-6 -bottom-6 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
              <button
                type="button"
                @click="showAuthBarrierModal = false"
                class="absolute top-3 right-3 p-1.5 rounded-full bg-black/20 hover:bg-black/30 text-white/80 hover:text-white transition cursor-pointer"
                :title="isEn ? 'Close' : 'Tutup'"
              >
                <X class="w-4 h-4" />
              </button>

              <div class="w-14 h-14 rounded-2xl bg-white p-1 mx-auto mb-2.5 shadow-lg ring-4 ring-white/20">
                <img
                  src="/images/general/mican.webp"
                  alt="MiCan"
                  class="w-full h-full object-cover object-top rounded-xl"
                  onerror="this.src='/images/logo/logo-kencana-icon.png'"
                />
              </div>

              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider mb-1">
                <Lock class="w-3 h-3" />
                <span>{{ isEn ? 'Guest Limit Reached' : 'Batas Tamu Tercapai' }}</span>
              </div>
              <h3 class="text-base font-extrabold tracking-tight">
                {{ isEn ? 'Continue Chatting with MiCan' : 'Lanjutkan Konsultasi MiCan' }}
              </h3>
              <p class="text-xs text-red-100 mt-1 leading-relaxed">
                {{ isEn
                  ? 'You have used your 3 free visitor chats. Sign in or register to get unlimited access!'
                  : 'Kakak telah menggunakan 3 pesan gratis tamu. Masuk atau Daftar akun untuk konsultasi tanpa batas!'
                }}
              </p>
            </div>

            <!-- Modal Content (Benefits) -->
            <div class="p-4 space-y-3 bg-slate-50/50">
              <span class="text-[11px] font-bold text-slate-700 uppercase tracking-wider block px-1">
                {{ isEn ? 'Why create a KENCANA account?' : 'Keuntungan Memiliki Akun KENCANA:' }}
              </span>

              <div class="space-y-2">
                <div class="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <div class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 class="w-4 h-4" />
                  </div>
                  <div class="text-xs">
                    <span class="font-bold text-slate-800 block">{{ isEn ? 'Unlimited AI Consultation' : 'Konsultasi Sepuasnya' }}</span>
                    <span class="text-[11px] text-slate-500 leading-snug block">{{ isEn ? 'Ask anything about steel profiles, roofing, & prices anytime.' : 'Tanya spesifikasi, atap adem, & solusi baja ringan tanpa batas.' }}</span>
                  </div>
                </div>

                <div class="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <div class="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 class="w-4 h-4" />
                  </div>
                  <div class="text-xs">
                    <span class="font-bold text-slate-800 block">{{ isEn ? 'Saved Chat History' : 'Riwayat Tersimpan Otomatis' }}</span>
                    <span class="text-[11px] text-slate-500 leading-snug block">{{ isEn ? 'Access your consultation notes across any device safely.' : 'Riwayat konsultasi tersimpan rapi & dapat diakses kembali.' }}</span>
                  </div>
                </div>

                <div class="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-slate-100 shadow-xs">
                  <div class="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 class="w-4 h-4" />
                  </div>
                  <div class="text-xs">
                    <span class="font-bold text-slate-800 block">{{ isEn ? 'Calculator & Estimate Sync' : 'Sinkronisasi Kalkulator' }}</span>
                    <span class="text-[11px] text-slate-500 leading-snug block">{{ isEn ? 'Save material calculations & connect with team support.' : 'Simpan hasil hitungan atap & terhubung ke Telemarketing.' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Modal Action Buttons -->
            <div class="p-4 bg-white border-t border-slate-100 space-y-2">
              <button
                type="button"
                @click="handleOpenLoginModal('login')"
                class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <LogIn class="w-4 h-4" />
                <span>{{ isEn ? 'Sign In to KENCANA Account' : 'Masuk ke Akun KENCANA' }}</span>
              </button>

              <button
                type="button"
                @click="handleOpenLoginModal('register')"
                class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <UserPlus class="w-4 h-4 text-rose-400" />
                <span>{{ isEn ? 'Create Free Account (Register)' : 'Daftar Akun Baru (Gratis)' }}</span>
              </button>

              <button
                type="button"
                @click="showAuthBarrierModal = false"
                class="w-full py-1 text-center text-[11px] text-slate-400 hover:text-slate-600 font-medium transition cursor-pointer"
              >
                {{ isEn ? 'Maybe later' : 'Nanti saja' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- BODY CONTENT -->
      <div
        ref="chatContainer"
        @click="handleChatClick"
        class="flex-1 overflow-y-auto bg-slate-50/40 custom-scrollbar p-4 space-y-4"
      >
        <!-- ============================================ -->
        <!-- 1. VIEW MODE: WELCOME SCREEN (Mockup 2)      -->
        <!-- ============================================ -->
        <div v-if="viewMode === 'welcome'" class="space-y-4 animate-fade-in">
          <!-- HERO CARD -->
          <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50/90 via-red-50/40 to-white border border-rose-100/70 p-4 shadow-sm">
            <!-- Decorative Subtle Accent Glow -->
            <div class="absolute -right-8 -bottom-8 w-36 h-36 bg-red-200/40 rounded-full blur-2xl pointer-events-none"></div>

            <div class="flex items-start justify-between relative z-10 gap-2">
              <div class="flex-1 pr-2">
                <div class="font-extrabold text-slate-900 text-xl leading-tight">
                  {{ isEn ? 'Hello! 👋' : 'Halo! 👋' }}<br />
                  {{ isEn ? "I'm " : "Saya " }}<span class="text-red-600 font-black tracking-tight">MiCan</span>
                </div>
                <p class="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  {{ isEn
                    ? 'Your friendly lightweight steel assistant from KENCANA Indonesia (PT Kencana Maju Bersama). Ready to help with catalogs, roof recommendations, estimates, and project needs!'
                    : 'Teman setia konsultasi baja ringan resmi KENCANA Indonesia. Siap bantu info katalog, rekomendasi atap adem, estimasi material, dan kebutuhan proyek Kakak!'
                  }}
                </p>
              </div>

              <!-- MiCan 3D Character Illustration + Logo -->
              <div class="w-28 shrink-0 flex flex-col items-center">
                <div class="w-24 h-28 relative">
                  <img
                    src="/images/general/mican.webp"
                    alt="Kencana MiCan"
                    class="w-full h-full object-contain object-bottom drop-shadow-md"
                    onerror="this.src='/images/logo/logo-kencana-icon.png'"
                  />
                </div>
                <div class="mt-1 text-center">
                  <span class="font-extrabold text-red-600 text-xs tracking-wider block">KENCANA</span>
                  <span class="text-[8px] text-slate-500 font-bold tracking-tight block">
                    {{ isEn ? 'Lightweight Steel Expert' : 'Ahlinya Baja Ringan' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- GUEST / VISITOR NOTICE BANNER DI WELCOME SCREEN -->
          <div v-if="!isLoggedIn" class="animate-fade-in">
            <!-- Jika batas belum tercapai: Banner info kuota tamu -->
            <div
              v-if="!isGuestLimitReached"
              class="p-3 bg-gradient-to-r from-amber-50 via-orange-50/60 to-red-50/40 border border-amber-200/80 rounded-2xl flex items-center justify-between gap-2 shadow-xs"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
                  <Sparkles class="w-4 h-4 text-amber-600" />
                </div>
                <div class="text-[11px] leading-tight min-w-0">
                  <span class="font-bold text-amber-950 block truncate">
                    {{ isEn ? 'Visitor Mode' : 'Mode Tamu' }} ({{ remainingGuestChats }}/{{ MAX_GUEST_CHATS }} {{ isEn ? 'free messages' : 'pesan gratis' }})
                  </span>
                  <span class="text-[10px] text-amber-800/90 block truncate">
                    {{ isEn ? 'Sign in or register for unlimited consultation' : 'Masuk atau daftar untuk konsultasi tanpa batas' }}
                  </span>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  @click="handleOpenLoginModal('login')"
                  class="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition cursor-pointer"
                >
                  {{ isEn ? 'Sign In' : 'Masuk' }}
                </button>
                <button
                  type="button"
                  @click="handleOpenLoginModal('register')"
                  class="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-bold transition cursor-pointer"
                >
                  {{ isEn ? 'Register' : 'Daftar' }}
                </button>
              </div>
            </div>

            <!-- Jika batas sudah tercapai: Banner terkunci dengan ajakan Login / Register -->
            <div
              v-else
              class="p-3.5 bg-gradient-to-r from-red-50 via-rose-50 to-red-100/60 border border-red-200 rounded-2xl space-y-2 shadow-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Lock class="w-4 h-4" />
                  </div>
                  <div class="text-[11px] leading-tight min-w-0">
                    <span class="font-bold text-red-950 block truncate">
                      {{ isEn ? 'Guest Chat Limit Reached (3/3)' : 'Batas 3 Obrolan Tamu Tercapai' }}
                    </span>
                    <span class="text-[10px] text-red-800 block truncate">
                      {{ isEn ? 'Sign in or register to unlock full MiCan features.' : 'Masuk atau daftar untuk membuka akses penuh MiCan.' }}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  @click="showAuthBarrierModal = true"
                  class="text-[11px] text-red-600 hover:text-red-800 font-bold hover:underline shrink-0 cursor-pointer"
                >
                  {{ isEn ? 'Details' : 'Detail' }} &rarr;
                </button>
              </div>
              <div class="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  @click="handleOpenLoginModal('login')"
                  class="w-full py-1.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                >
                  <LogIn class="w-3.5 h-3.5" />
                  <span>{{ isEn ? 'Sign In' : 'Masuk Akun' }}</span>
                </button>
                <button
                  type="button"
                  @click="handleOpenLoginModal('register')"
                  class="w-full py-1.5 px-3 rounded-xl bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                >
                  <UserPlus class="w-3.5 h-3.5" />
                  <span>{{ isEn ? 'Register Free' : 'Daftar Akun Baru' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 4 QUICK ACTION CARDS (2x2 Grid) -->
          <div class="grid grid-cols-2 gap-2.5">
            <button
              v-for="(card, idx) in quickActions"
              :key="idx"
              @click="card.action"
              class="group p-3 bg-white border border-slate-100 hover:border-red-200 rounded-2xl shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div class="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-2 group-hover:bg-red-600 group-hover:text-white transition-colors">
                <component :is="card.icon" class="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div class="font-bold text-xs text-slate-900 group-hover:text-red-600 transition-colors">
                  {{ card.title }}
                </div>
                <div class="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  {{ card.desc }}
                </div>
              </div>
            </button>
          </div>

          <!-- PERTANYAAN POPULER SECTION -->
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between px-1">
              <span class="text-xs font-bold text-slate-800 tracking-tight">FAQs</span>
              <button
                type="button"
                @click="showQuestionsModal = true"
                class="text-xs text-red-600 hover:text-red-700 font-semibold transition hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>{{ isEn ? 'View all' : 'Lihat semua' }}</span>
                <ChevronRight class="w-3.5 h-3.5 inline" />
              </button>
            </div>

            <div class="space-y-2">
              <button
                v-for="(q, qIdx) in popularQuestions"
                :key="qIdx"
                @click="sendQuickQuery(q)"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-100 hover:border-red-200 hover:bg-red-50/20 rounded-xl shadow-sm flex items-center justify-between text-xs text-slate-800 font-medium transition group text-left"
              >
                <span class="pr-2 group-hover:text-red-700 transition">{{ q }}</span>
                <ChevronRight class="w-4 h-4 text-slate-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition shrink-0" />
              </button>
            </div>
          </div>
        </div>

        <!-- ============================================ -->
        <!-- 2. VIEW MODE: CONVERSATION SCREEN (Mockup 3) -->
        <!-- ============================================ -->
        <div v-else class="space-y-4">
          <!-- Render Setiap Pesan -->
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.role === 'user' ? 'items-end' : 'items-start'"
          >
            <!-- BOT MESSAGE -->
            <div v-if="msg.role === 'assistant'" class="flex items-start gap-2.5 max-w-[94%]">
              <!-- Bot Avatar -->
              <div class="w-7 h-7 rounded-full overflow-hidden ring-1 ring-red-100 bg-red-50 shrink-0 mt-0.5 shadow-sm">
                <img
                  src="/images/general/mican.webp"
                  alt="MiCan"
                  class="w-full h-full object-cover object-top"
                  onerror="this.src='/images/logo/logo-kencana-icon.png'"
                />
              </div>

              <!-- Bot Bubble -->
              <div class="flex flex-col gap-1.5">
                <div class="bg-white border border-slate-100 rounded-2xl rounded-tl-sm p-3.5 text-xs text-slate-800 shadow-sm leading-relaxed">
                  <!-- Custom Parsing untuk List Bernomor (Jika ada daftar 1, 2, 3...) -->
                  <div v-if="parseBotResponse(msg.content).hasNumberedList" class="space-y-2.5">
                    <p v-if="parseBotResponse(msg.content).intro" class="text-slate-800 leading-relaxed font-medium" v-html="formatMarkdown(parseBotResponse(msg.content).intro)"></p>

                    <div class="space-y-2 my-1.5">
                      <div
                        v-for="item in parseBotResponse(msg.content).numberedItems"
                        :key="item.number"
                        class="flex items-start gap-2.5 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100/80"
                      >
                        <!-- Red Number Badge -->
                        <div class="w-5 h-5 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5 shadow-sm">
                          {{ item.number }}
                        </div>
                        <div class="text-xs flex-1">
                          <strong v-if="item.title" class="text-slate-900 block font-bold mb-0.5" v-html="formatMarkdown(item.title)"></strong>
                          <span v-if="item.description" class="text-slate-600 text-[11px] leading-snug block" v-html="formatMarkdown(item.description)"></span>
                        </div>
                      </div>
                    </div>

                    <p v-if="parseBotResponse(msg.content).outro" class="text-slate-700 text-xs" v-html="formatMarkdown(parseBotResponse(msg.content).outro)"></p>
                  </div>

                  <!-- Regular Markdown Bot Bubble -->
                  <div v-else class="whitespace-pre-line leading-relaxed" v-html="formatMarkdown(msg.content)"></div>

                  <!-- Direct Login Call-to-Action Card when Guest Limit Reached -->
                  <div v-if="msg.id && msg.id.startsWith('guest-limit-')" class="mt-3 pt-3 border-t border-red-100 flex flex-col gap-2">
                    <button
                      type="button"
                      @click="handleOpenLoginModal('login')"
                      class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <LogIn class="w-4 h-4" />
                      <span>{{ isEn ? 'Sign In to KENCANA Account' : 'Masuk ke Akun KENCANA' }}</span>
                    </button>
                    <button
                      type="button"
                      @click="handleOpenLoginModal('register')"
                      class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <UserPlus class="w-4 h-4 text-rose-400" />
                      <span>{{ isEn ? 'Create Free Account (Register)' : 'Daftar Akun Baru (Gratis)' }}</span>
                    </button>
                  </div>
                </div>

                <!-- Footer Bubble: Timestamp + Reaksi Feedback -->
                <div class="flex items-center gap-2 px-1 text-slate-400">
                  <span class="text-[10px]">{{ msg.time }}</span>

                  <!-- Like Button -->
                  <button
                    @click="setFeedback(msg, 'like')"
                    :class="msg.feedback === 'like' ? 'text-red-600 font-bold' : 'hover:text-slate-600'"
                    :title="isEn ? 'Helpful' : 'Membantu'"
                    class="p-1 transition"
                  >
                    <ThumbsUp class="w-3.5 h-3.5" />
                  </button>

                  <!-- Dislike Button -->
                  <button
                    @click="setFeedback(msg, 'dislike')"
                    :class="msg.feedback === 'dislike' ? 'text-slate-700 font-bold' : 'hover:text-slate-600'"
                    :title="isEn ? 'Not helpful' : 'Kurang membantu'"
                    class="p-1 transition"
                  >
                    <ThumbsDown class="w-3.5 h-3.5" />
                  </button>

                  <!-- Copy Button -->
                  <button
                    @click="copyToClipboard(msg)"
                    :title="isEn ? 'Copy reply' : 'Salin jawaban'"
                    class="p-1 hover:text-slate-600 transition relative flex items-center gap-1"
                  >
                    <Check v-if="msg.copied" class="w-3.5 h-3.5 text-emerald-600" />
                    <Copy v-else class="w-3.5 h-3.5" />
                    <span v-if="msg.copied" class="text-[9px] text-emerald-600 font-semibold">
                      {{ isEn ? 'Copied' : 'Tersalin' }}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <!-- USER MESSAGE -->
            <div v-else class="flex flex-col items-end max-w-[85%]">
              <!-- Uploaded Image Thumbnail Preview -->
              <div
                v-if="msg.image"
                class="mb-1.5 overflow-hidden rounded-2xl border border-red-200/80 shadow-sm bg-white p-1"
              >
                <img
                  :src="msg.image"
                  alt="Lampiran Foto Pengguna"
                  class="max-w-[200px] max-h-[160px] w-auto h-auto object-cover rounded-xl"
                />
              </div>
              <div v-if="msg.content" class="bg-red-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-xs shadow-sm leading-relaxed">
                {{ msg.content }}
              </div>
              <div class="flex items-center gap-1 text-[10px] text-slate-400 mt-1 px-1">
                <span>{{ msg.time }}</span>
                <span class="text-red-600 font-bold">✓✓</span>
              </div>
            </div>
          </div>

          <!-- TYPING / LOADING INDICATOR -->
          <div v-if="isLoading" class="flex items-start gap-2.5 max-w-[80%]">
            <div class="w-7 h-7 rounded-full overflow-hidden ring-1 ring-red-100 bg-red-50 shrink-0 mt-0.5">
              <img
                src="/images/general/mican.webp"
                alt="MiCan"
                class="w-full h-full object-cover object-top"
              />
            </div>
            <div class="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 text-xs text-slate-500 shadow-sm flex items-center gap-2">
              <div class="flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce" style="animation-delay: 0ms;"></span>
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce" style="animation-delay: 150ms;"></span>
                <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce" style="animation-delay: 300ms;"></span>
              </div>
              <span class="text-[11px] text-slate-400">
                {{ isEn ? 'MiCan is searching for the best info...' : 'MiCan sedang mencari info terbaik buat Kakak...' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- TELEMARKETING WHATSAPP BANNER / BUTTON (Direct ke Telemarketing + Riwayat Chat) -->
      <!-- Hanya tampil jika pengguna sudah memiliki riwayat percakapan aktual -->
      <Transition
        enter-active-class="transition-all duration-300 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="opacity-0 -translate-y-2 max-h-0 overflow-hidden"
        enter-to-class="opacity-100 translate-y-0 max-h-24"
        leave-from-class="opacity-100 translate-y-0 max-h-24"
        leave-to-class="opacity-0 -translate-y-2 max-h-0 overflow-hidden"
      >
        <div
          v-if="viewMode === 'chat' && hasChatHistory"
          class="px-3.5 py-2 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50 border-t border-emerald-200/80 flex items-center justify-between gap-2 shrink-0 select-none shadow-xs"
        >
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 2c-5.514 0-9.999 4.486-9.999 10 0 1.763.459 3.481 1.332 4.996l-1.364 4.986 5.105-1.338c1.458.796 3.102 1.215 4.767 1.215 5.515 0 10-4.486 10-10s-4.485-10-9.999-10zm5.828 14.218c-.244.688-1.428 1.314-1.975 1.371-.502.052-1.156.082-3.351-.828-2.802-1.162-4.593-4.01-4.735-4.198-.139-.188-1.137-1.514-1.137-2.888 0-1.374.72-2.05.975-2.332.254-.282.553-.353.738-.353.184 0 .367.002.528.01.171.008.401-.065.627.478.236.567.804 1.961.875 2.104.07.142.117.309.023.497-.094.187-.141.304-.283.472-.141.169-.297.377-.424.506-.142.143-.29.298-.125.58.165.283.735 1.214 1.577 1.965 1.084.966 1.998 1.266 2.28 1.408.283.141.448.118.614-.071.165-.188.707-.824.895-1.106.188-.283.376-.235.635-.141.259.094 1.646.776 1.928.918.283.141.471.212.542.33.07.118.07.683-.174 1.371z"/>
              </svg>
            </div>
            <div class="flex flex-col min-w-0">
              <span class="text-[11px] font-bold text-emerald-950 truncate leading-tight">
                {{ isEn ? 'Want official pricing? Chat Telemarketing' : 'Mau info harga resmi? Hubungi Telemarketing' }}
              </span>
              <span class="text-[10px] text-emerald-700/90 truncate leading-tight">
                {{ isEn ? 'Chat history automatically attached in WhatsApp' : 'Riwayat chat otomatis terlampir di WhatsApp' }}
              </span>
            </div>
          </div>
          <button
            type="button"
            @click="redirectToWhatsApp"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-[11px] text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <span>Chat WA</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </Transition>

      <!-- SUGGESTION CHIPS (Di Atas Input Bar) -->
      <div v-if="viewMode === 'chat' && displayedSuggestionChips.length > 0" class="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <button
          v-for="(chip, chipIdx) in displayedSuggestionChips"
          :key="chipIdx"
          @click="sendQuickQuery(chip)"
          class="text-xs px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition shadow-2xl flex items-center gap-1 shrink-0"
          :class="chipIdx === 0 ? 'border border-red-500 text-red-600 bg-white hover:bg-red-50' : 'border border-slate-200 text-slate-700 bg-white hover:border-slate-300 hover:bg-slate-50'"
        >
          {{ chip }}
        </button>
      </div>

      <!-- SELECTED IMAGE PREVIEW BAR (Sebelum Dikirim - Hidden jika showImageUpload false) -->
      <div v-if="showImageUpload && selectedImage" class="px-4 py-2.5 bg-rose-50/70 border-t border-rose-100 flex items-center gap-3 shrink-0">
        <div class="relative inline-block">
          <img
            :src="selectedImage"
            alt="Preview"
            class="w-14 h-14 object-cover rounded-xl border border-red-200 shadow-sm bg-white"
          />
          <button
            type="button"
            @click="removeSelectedImage"
            class="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-0.5 shadow transition"
            :title="isEn ? 'Remove photo' : 'Hapus foto'"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
        <div class="text-xs text-slate-600">
          <span class="font-bold text-slate-800 block text-xs">
            {{ isEn ? 'Photo ready for AI analysis' : 'Foto siap dianalisa AI' }}
          </span>
          <span class="text-[11px] text-slate-500">
            {{ isEn ? 'Press send or add your question' : 'Tekan tombol kirim atau tulis pertanyaan tambahan' }}
          </span>
        </div>
      </div>

      <!-- BOTTOM INPUT BAR -->
      <div class="p-3 bg-white border-t border-slate-100 shrink-0">
        <!-- Guest Limit Reached Alert Banner -->
        <div v-if="isGuestLimitReached" class="mb-2.5 p-3 bg-gradient-to-r from-red-50 via-rose-50 to-amber-50 border border-red-200 rounded-2xl shadow-sm space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock class="w-3.5 h-3.5" />
              </div>
              <div class="text-[11px] leading-tight min-w-0">
                <span class="font-bold text-red-900 block truncate">{{ isEn ? 'Guest Chat Limit Reached (3/3)' : 'Batas 3 Obrolan Tamu Tercapai' }}</span>
                <span class="text-[10px] text-red-700 leading-tight block truncate">{{ isEn ? 'Sign in or register to continue consultation' : 'Masuk atau daftar untuk lanjut konsultasi' }}</span>
              </div>
            </div>
            <button
              type="button"
              @click="showAuthBarrierModal = true"
              class="text-[11px] text-red-600 hover:text-red-800 font-bold hover:underline shrink-0 cursor-pointer"
            >
              {{ isEn ? 'Details' : 'Lihat Detail' }} &rarr;
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              @click="handleOpenLoginModal('login')"
              class="w-full py-1.5 px-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              <LogIn class="w-3.5 h-3.5" />
              <span>{{ isEn ? 'Sign In' : 'Masuk Akun' }}</span>
            </button>
            <button
              type="button"
              @click="handleOpenLoginModal('register')"
              class="w-full py-1.5 px-2.5 rounded-xl bg-white hover:bg-red-50 border border-red-300 text-red-700 text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
            >
              <UserPlus class="w-3.5 h-3.5" />
              <span>{{ isEn ? 'Register Free' : 'Daftar Baru' }}</span>
            </button>
          </div>
        </div>

        <!-- Guest Remaining Chats Counter Pill -->
        <div v-else-if="!isLoggedIn && guestChatCount > 0" class="mb-2 px-3 py-1.5 bg-amber-50 border border-amber-200/80 rounded-xl flex items-center justify-between text-[11px] text-amber-900">
          <span class="flex items-center gap-1.5 min-w-0 truncate">
            <Sparkles class="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span class="truncate">Sisa <strong>{{ remainingGuestChats }}</strong> dari 3 chat gratis pengunjung</span>
          </span>
          <div class="flex items-center gap-2 shrink-0 text-xs font-bold">
            <button type="button" @click="handleOpenLoginModal('login')" class="text-red-600 hover:text-red-700 hover:underline cursor-pointer">
              {{ isEn ? 'Sign In' : 'Masuk' }}
            </button>
            <span class="text-slate-300">|</span>
            <button type="button" @click="handleOpenLoginModal('register')" class="text-slate-700 hover:text-red-600 hover:underline cursor-pointer">
              {{ isEn ? 'Register' : 'Daftar' }}
            </button>
          </div>
        </div>

        <!-- Hidden Image File Input -->
        <input
          v-if="showImageUpload"
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleImageUpload"
        />

        <form @submit.prevent="sendMessage" class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500 transition">
          <!-- Upload Image Button (Hidden) -->
          <button
            v-if="showImageUpload"
            type="button"
            @click="triggerFileInput"
            :title="isEn ? 'Upload lightweight steel photo' : 'Unggah foto profil baja ringan'"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition shrink-0 flex items-center justify-center cursor-pointer"
            :class="{ 'text-red-600 bg-red-50 ring-1 ring-red-200': selectedImage }"
          >
            <Paperclip class="w-4 h-4" />
          </button>

          <!-- Text Input -->
          <input
            v-model="inputMessage"
            type="text"
            :readonly="isGuestLimitReached"
            @click="isGuestLimitReached && (showAuthBarrierModal = true)"
            :placeholder="isGuestLimitReached ? (isEn ? 'Guest limit reached. Sign in or register...' : 'Batas 3 chat tercapai. Masuk atau Daftar...') : (showImageUpload ? (isEn ? 'Type your question or upload a photo...' : 'Tulis pertanyaan atau unggah foto...') : (isEn ? 'Ask MiCan anything here...' : 'Tanya apa aja ke MiCan di sini, santai aja... 😊'))"
            class="flex-1 bg-transparent text-base sm:text-sm text-slate-800 placeholder-slate-400 outline-none px-3 py-1 min-w-0"
            :class="{ 'cursor-pointer': isGuestLimitReached }"
          />

          <!-- Send / Login Action Button -->
          <button
            v-if="isGuestLimitReached"
            type="button"
            @click="showAuthBarrierModal = true"
            class="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
            :title="isEn ? 'Sign in or register to continue chat' : 'Masuk atau daftar untuk lanjut chat'"
          >
            <Lock class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">{{ isEn ? 'Unlock' : 'Buka Kunci' }}</span>
          </button>

          <button
            v-else
            type="submit"
            :disabled="(!inputMessage.trim() && (!showImageUpload || !selectedImage)) || isLoading"
            class="p-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:hover:bg-red-600 text-white transition shadow-sm flex items-center justify-center shrink-0 cursor-pointer"
            :aria-label="isEn ? 'Send Question' : 'Kirim Pertanyaan'"
          >
            <Send class="w-4 h-4 fill-white" />
          </button>
        </form>
      </div>

      <!-- FOOTER -->
      <div class="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 shrink-0 select-none">
        <div class="flex items-center gap-2">
          <span class="font-medium text-slate-500">By <strong class="font-bold text-slate-700">KENCANA</strong></span>
          <span v-if="isLoggedIn && authUser" class="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium border border-emerald-200/60">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="truncate max-w-[100px]">{{ authUser.name }}</span>
          </span>
        </div>
        <div class="flex items-center gap-1.5 text-slate-500">
          <ShieldCheck class="w-3.5 h-3.5 text-slate-400" />
          <span>{{ isEn ? 'Your data is secure with us' : 'Data Anda aman bersama kami' }}</span>
        </div>
      </div>
    </div>
  </div>
</Transition>
</div>
</template>

<style scoped>
/* Custom Scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 9999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Hide horizontal scrollbar for chips */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@keyframes bounceSubtle {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}
.animate-bounce-subtle {
  animation: bounceSubtle 3s ease-in-out infinite;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes scaleUp {
  from {
    opacity: 0.85;
    transform: scale(0.96);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.animate-scale-up {
  animation: scaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>

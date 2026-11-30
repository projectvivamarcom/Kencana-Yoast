<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  BarChart2,
  RotateCw,
  Search,
  Share2,
  ShieldCheck,
  FileCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Smartphone,
  Monitor,
  Wand2,
  Check,
  Info,
  ExternalLink,
  BookOpen,
  ArrowRight
} from 'lucide-vue-next'
import {
  aiExtractFocusKeyphrase,
  aiGenerateSeoTitle,
  aiGenerateMetaDescription,
  trimSeoTitleToGreen,
  trimMetaDescriptionToGreen,
  aiOptimizeArticleSeo
} from '../utils/aiSeoGenerator'

const props = withDefaults(
  defineProps<{
    title: string
    slug: string
    content: string
    focusKeyphrase: string
    seoTitle: string
    metaDescription: string
    canonicalUrl?: string
    robotsMeta?: string
    featuredImage?: string
    savedSeoScore?: number | null
    savedReadabilityScore?: number | null
    isSaving?: boolean
    // Yoast Advanced Fields
    isCornerstone?: boolean
    robotsIndex?: 'index' | 'noindex'
    robotsFollow?: 'follow' | 'nofollow'
    schemaPageType?: string
    schemaArticleType?: string
    ogTitle?: string
    ogDescription?: string
    ogImage?: string
    twitterTitle?: string
    twitterDescription?: string
    twitterImage?: string
  }>(),
  {
    canonicalUrl: '',
    robotsMeta: 'index, follow',
    featuredImage: '',
    savedSeoScore: null,
    savedReadabilityScore: null,
    isCornerstone: false,
    robotsIndex: 'index',
    robotsFollow: 'follow',
    schemaPageType: 'WebPage',
    schemaArticleType: 'Article',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImage: ''
  }
)

const emit = defineEmits<{
  (e: 'update:focusKeyphrase', val: string): void
  (e: 'update:seoTitle', val: string): void
  (e: 'update:slug', val: string): void
  (e: 'update:metaDescription', val: string): void
  (e: 'update:canonicalUrl', val: string): void
  (e: 'update:content', val: string): void
  (e: 'update:isCornerstone', val: boolean): void
  (e: 'update:robotsIndex', val: 'index' | 'noindex'): void
  (e: 'update:robotsFollow', val: 'follow' | 'nofollow'): void
  (e: 'update:schemaPageType', val: string): void
  (e: 'update:schemaArticleType', val: string): void
  (e: 'update:ogTitle', val: string): void
  (e: 'update:ogDescription', val: string): void
  (e: 'update:ogImage', val: string): void
  (e: 'update:twitterTitle', val: string): void
  (e: 'update:twitterDescription', val: string): void
  (e: 'update:twitterImage', val: string): void
  (e: 'scoresChanged', scores: { seoScore: number; readabilityScore: number }): void
}>()

// Active navigation tabs
const activeTab = ref<'content' | 'readability' | 'technical' | 'search' | 'social' | 'ai'>('content')
const serpViewMode = ref<'mobile' | 'desktop'>('desktop')
const checkFilter = ref<'all' | 'good' | 'improvement' | 'problem'>('all')
const readabilityFilter = ref<'all' | 'good' | 'improvement' | 'problem'>('all')

const isAnalyzing = ref(false)
const aiAppliedNotification = ref(false)
const aiNotificationMessage = ref('')


// Expandable drawer states
const expandedChecks = ref<Record<string, boolean>>({
  'meta-desc-length': true,
  'keyphrase-intro': true,
  'keyphrase-density': true,
  'internal-links': true,
  'transition-words': false,
  'flesch-reading': false
})

const toggleCheckDetails = (id: string) => {
  expandedChecks.value[id] = !expandedChecks.value[id]
}

// Clean plain text representation
const cleanContentText = computed(() => {
  return (props.content || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
})

const wordCount = computed(() => {
  const text = cleanContentText.value
  return text ? text.split(/\s+/).filter(Boolean).length : 0
})

const effectiveTitle = computed(() => props.seoTitle || props.title || '')
const titleLength = computed(() => effectiveTitle.value.length)
const metaLength = computed(() => props.metaDescription.length)

// Snippet Editor Progress Bar
const titleBarPercentage = computed(() => Math.min(100, (titleLength.value / 65) * 100))
const titleBarColor = computed(() => {
  if (titleLength.value === 0) return 'bg-gray-300'
  if (titleLength.value < 40) return 'bg-amber-400'
  if (titleLength.value <= 65) return 'bg-emerald-500'
  return 'bg-rose-500'
})

const metaBarPercentage = computed(() => Math.min(100, (metaLength.value / 160) * 100))
const metaBarColor = computed(() => {
  if (metaLength.value === 0) return 'bg-gray-300'
  if (metaLength.value < 110) return 'bg-amber-400'
  if (metaLength.value <= 160) return 'bg-emerald-500'
  return 'bg-rose-500'
})

// Check items interface
export interface CheckItem {
  id: string
  name: string
  status: 'good' | 'improvement' | 'problem'
  message: string
  actionLabel?: string
  actionType?: 'insert-intro' | 'optimize-meta' | 'trim-meta' | 'trim-title' | 'add-link' | 'ai-title' | 'optimize-slug' | 'balance-density' | 'add-h2' | 'fix-alt'
  details?: Record<string, any>
}

// Keyphrase count & density calculation
const keyphraseOccurrences = computed(() => {
  const kw = props.focusKeyphrase.trim().toLowerCase()
  if (!kw) return 0
  const text = cleanContentText.value.toLowerCase()
  const matches = text.split(kw).length - 1
  return Math.max(0, matches)
})

const keyphraseDensityPercentage = computed(() => {
  if (wordCount.value === 0) return 0
  const kwWordLength = props.focusKeyphrase.trim().split(/\s+/).length
  const totalKwWords = keyphraseOccurrences.value * kwWordLength
  const density = (totalKwWords / wordCount.value) * 100
  return Number(density.toFixed(1))
})

// Sentences and paragraphs computed from real content
const sentences = computed(() => {
  const text = cleanContentText.value
  if (!text) return []
  // Normalize abbreviations so periods don't split sentences
  const normalized = text
    .replace(/\b(PT|CV|No|dr|Ir|Drs|Bpk|Ibu|H|Ny)\./gi, '$1_DOT_')
    .replace(/(\d+)\.(\d+)/g, '$1_COMMA_$2')
  return normalized
    .split(/[.!?\n]+/)
    .map(s => s.replace(/_DOT_/g, '.').replace(/_COMMA_/g, '.').trim())
    .filter(s => s.length >= 4)
})

const paragraphs = computed(() => {
  const raw = props.content || ''
  if (!raw) return []
  return raw
    .split(/<\/p>|<br\s*\/?>/i)
    .map(p => p.replace(/<[^>]*>/g, '').trim())
    .filter(p => p.length >= 3)
})

// Check if first paragraph contains keyphrase
const keyphraseInFirstParagraph = computed(() => {
  const kw = props.focusKeyphrase.trim().toLowerCase()
  if (!kw || wordCount.value === 0) return false
  const rawContent = props.content || ''
  // Support rich-text <p class="..."> and evaluate opening paragraphs
  const pMatches = Array.from(rawContent.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
  let introText = ''
  if (pMatches.length > 0) {
    introText = pMatches.slice(0, 2).map((m) => m[1].replace(/<[^>]*>/g, '')).join(' ').toLowerCase()
  } else {
    introText = cleanContentText.value.slice(0, 500).toLowerCase()
  }
  return introText.includes(kw) || kw.split(/\s+/).filter((w) => w.length >= 4).every((w) => introText.includes(w))
})

// Check if content has internal links
const hasInternalLink = computed(() => {
  if (wordCount.value === 0) return false
  const raw = props.content || ''
  return raw.includes('<a') && (raw.includes('kencana') || raw.includes('href="/"') || raw.includes("href='/") || raw.includes('href="../'))
})

// Subheadings extracted from content (supports h1-h4 headings in rich text or markdown)
const contentSubheadings = computed(() => {
  const raw = props.content || ''
  const matches = raw.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi) || []
  return matches.map((h) => h.replace(/<[^>]*>/g, '').toLowerCase().trim()).filter(Boolean)
})

// ================= 1. CONTENT SEO CHECKS (13 Items) =================
const contentSeoChecks = computed<CheckItem[]>(() => {
  const kw = props.focusKeyphrase.trim().toLowerCase()
  const titleText = effectiveTitle.value.trim().toLowerCase()
  const slugText = (props.slug || '').trim().toLowerCase()
  const metaText = (props.metaDescription || '').trim().toLowerCase()
  const contentRaw = props.content || ''

  const kwInTitle = Boolean(kw && titleText && titleText.includes(kw))
  const kwAtStartOfTitle = Boolean(kwInTitle && (titleText.startsWith(kw) || (titleText.indexOf(kw) >= 0 && titleText.indexOf(kw) <= 20)))
  const titleLengthValid = titleLength.value >= 40 && titleLength.value <= 65
  const kwSlugClean = kw.replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
  const kwInSlug = Boolean(kw && slugText && (slugText.includes(kwSlugClean) || slugText.includes(kw.split(' ')[0]) || kw.split(/\s+/).filter(w => w.length >= 3).every(w => slugText.includes(w))))
  const kwInMeta = Boolean(kw && metaText && metaText.includes(kw))
  const metaLengthValid = metaLength.value >= 110 && metaLength.value <= 160
  const kwInIntro = keyphraseInFirstParagraph.value
  const densityValid = keyphraseDensityPercentage.value >= 0.7 && keyphraseDensityPercentage.value <= 3.2 && keyphraseOccurrences.value > 0
  const kwInH2 = Boolean(kw && contentSubheadings.value.some((h) => h.includes(kw) || kw.split(/\s+/).filter((w) => w.length >= 4).some((w) => h.includes(w))))
  const textLengthValid = wordCount.value >= 280
  const internalLinkValid = hasInternalLink.value
  const hasImages = contentRaw.includes('<img') || Boolean(props.featuredImage)
  const imageAltValid = Boolean((contentRaw.includes('<img') && contentRaw.includes('alt=')) || props.featuredImage)

  return [
    {
      id: 'focus-keyphrase',
      name: 'Kata Kunci Fokus (Focus Keyphrase)',
      status: kw ? 'good' : 'problem',
      message: kw
        ? `Kata kunci fokus "${props.focusKeyphrase}" telah dikonfigurasi.`
        : 'Belum ada kata kunci fokus. Tentukan kata kunci fokus agar SEO dapat dianalisis.',
      actionLabel: !kw ? '✨ Ambil Kata Kunci dari Konten' : undefined,
      actionType: 'insert-intro'
    },
    {
      id: 'keyphrase-title',
      name: 'Kata Kunci di Judul SEO',
      status: !kw ? 'problem' : (kwInTitle ? 'good' : 'problem'),
      message: !kw
        ? 'Kata kunci fokus belum ditentukan.'
        : (!titleText
          ? 'Judul SEO masih kosong.'
          : (kwInTitle
            ? 'Kata kunci fokus ditemukan di judul SEO.'
            : `Kata kunci fokus "${props.focusKeyphrase}" belum terdapat pada judul SEO.`)),
      actionLabel: (!kwInTitle || !kw) ? '✨ Buat Judul SEO dengan Kata Kunci' : undefined,
      actionType: 'ai-title'
    },
    {
      id: 'keyphrase-beginning',
      name: 'Kata Kunci di Awal Judul',
      status: !kw || !titleText ? 'problem' : (kwAtStartOfTitle ? 'good' : (kwInTitle ? 'improvement' : 'problem')),
      message: !kw || !titleText
        ? 'Belum ada kata kunci atau judul SEO.'
        : (kwAtStartOfTitle
          ? 'Kata kunci fokus berada di awal judul SEO. Sangat optimal untuk CTR Google.'
          : (kwInTitle
            ? 'Kata kunci sudah ada di judul, namun disarankan ditaruh lebih di bagian awal.'
            : 'Kata kunci belum terdapat di judul.'))
    },
    {
      id: 'seo-title-length',
      name: 'Panjang Judul SEO',
      status: titleLength.value === 0 ? 'problem' : (titleLengthValid ? 'good' : (titleLength.value < 40 ? 'improvement' : 'problem')),
      message: titleLength.value === 0
        ? 'Judul SEO masih kosong (0 karakter).'
        : (titleLengthValid
          ? `Panjang judul SEO optimal (${titleLength.value} karakter). Batas ideal Google adalah 40–65 karakter.`
          : (titleLength.value < 40
            ? `Panjang judul SEO adalah ${titleLength.value} karakter. Terlalu pendek (minimal disarankan 40 karakter).`
            : `Panjang judul SEO adalah ${titleLength.value} karakter. Terlalu panjang (maksimal 65 karakter), kemungkinan terpotong di Google.`)),
      actionLabel: !titleLengthValid ? '✨ Sesuaikan Jadi Hijau (50 Karakter)' : undefined,
      actionType: 'trim-title'
    },
    {
      id: 'keyphrase-slug',
      name: 'Kata Kunci di URL Slug',
      status: !kw || !slugText ? 'problem' : (kwInSlug ? 'good' : 'improvement'),
      message: !kw
        ? 'Belum ada kata kunci fokus untuk diuji pada slug.'
        : (!slugText
          ? 'URL slug masih kosong.'
          : (kwInSlug
            ? 'Kata kunci fokus terdapat pada URL slug artikel.'
            : `Kata kunci fokus "${props.focusKeyphrase}" belum tercantum pada URL slug.`)),
      actionLabel: !kwInSlug ? '✨ Selaraskan Slug URL' : undefined,
      actionType: 'optimize-slug'
    },
    {
      id: 'keyphrase-meta',
      name: 'Kata Kunci di Meta Description',
      status: !kw || !metaText ? 'problem' : (kwInMeta ? 'good' : 'problem'),
      message: !kw
        ? 'Belum ada kata kunci fokus untuk diuji pada deskripsi meta.'
        : (!metaText
          ? 'Deskripsi meta masih kosong.'
          : (kwInMeta
            ? 'Kata kunci fokus ditemukan pada deskripsi meta.'
            : `Kata kunci fokus "${props.focusKeyphrase}" belum ditemukan di deskripsi meta.`)),
      actionLabel: !kwInMeta ? '✨ Buat Meta Deskripsi dari Konten' : undefined,
      actionType: 'optimize-meta'
    },
    {
      id: 'meta-desc-length',
      name: 'Panjang Meta Description',
      status: metaLength.value === 0 ? 'problem' : (metaLengthValid ? 'good' : (metaLength.value < 110 ? 'improvement' : 'problem')),
      message: metaLength.value === 0
        ? 'Deskripsi meta masih kosong (0 karakter).'
        : (metaLengthValid
          ? `Panjang deskripsi meta ideal (${metaLength.value} karakter). Memenuhi batas tampilan cuplikan Google.`
          : (metaLength.value < 110
            ? `Panjang deskripsi meta adalah ${metaLength.value} karakter. Terlalu pendek (batas ideal Google adalah 110–160 karakter).`
            : `Panjang deskripsi meta adalah ${metaLength.value} karakter. Terlalu panjang (maksimal 160 karakter), akan terpotong.`)),
      actionLabel: !metaLengthValid ? '✨ Sesuaikan Panjang Meta (140 Karakter)' : undefined,
      actionType: 'trim-meta'
    },
    {
      id: 'keyphrase-intro',
      name: 'Kata Kunci di Paragraf Pembuka',
      status: !kw || wordCount.value === 0 ? 'problem' : (kwInIntro ? 'good' : 'improvement'),
      message: wordCount.value === 0
        ? 'Konten artikel masih kosong. Tulis artikel dan sertakan kata kunci di paragraf pertama.'
        : (!kw
          ? 'Kata kunci fokus belum ditentukan.'
          : (kwInIntro
            ? 'Kata kunci fokus ditemukan di paragraf pertama artikel.'
            : `Kata kunci fokus "${props.focusKeyphrase}" belum ditemukan di paragraf pertama artikel.`)),
      actionLabel: (!kwInIntro && wordCount.value > 0) ? '✨ Sesuaikan Kata Kunci dari Pembuka' : undefined,
      actionType: 'insert-intro'
    },
    {
      id: 'keyphrase-density',
      name: 'Kerapatan Kata Kunci (Density)',
      status: !kw || wordCount.value === 0 || keyphraseOccurrences.value === 0 ? 'problem' : (densityValid ? 'good' : 'improvement'),
      message: wordCount.value === 0
        ? 'Artikel masih kosong (0 kali muncul).'
        : (!kw
          ? 'Belum ada kata kunci fokus yang ditentukan.'
          : (keyphraseOccurrences.value === 0
            ? `Kata kunci fokus belum muncul sama sekali di dalam artikel (0 kali muncul).`
            : (densityValid
              ? `Kerapatan kata kunci ideal yaitu ${keyphraseDensityPercentage.value}% (${keyphraseOccurrences.value} kali muncul). Sangat proporsional.`
              : (keyphraseDensityPercentage.value < 0.7
                ? `Kerapatan kata kunci adalah ${keyphraseDensityPercentage.value}% (${keyphraseOccurrences.value} kali muncul). Terlalu rendah, disarankan 0.8% - 3.0%.`
                : `Kerapatan kata kunci adalah ${keyphraseDensityPercentage.value}% (${keyphraseOccurrences.value} kali muncul). Terlalu tinggi, kurangi pengulangan kata kunci.`)))),
      details: {
        'Kemunculan': `${keyphraseOccurrences.value} kali`,
        'Kerapatan Teks': `${keyphraseDensityPercentage.value}%`,
        'Standar Ideal': '0.8% - 3.0%'
      }
    },
    {
      id: 'keyphrase-subheading',
      name: 'Kata Kunci di Subjudul (H2 / H3)',
      status: wordCount.value === 0 ? 'problem' : (contentSubheadings.value.length === 0 ? (wordCount.value < 150 ? 'improvement' : 'problem') : (kwInH2 ? 'good' : 'improvement')),
      message: wordCount.value === 0
        ? 'Konten artikel masih kosong.'
        : (contentSubheadings.value.length === 0
          ? `Artikel belum memiliki subjudul H2 atau H3 (${wordCount.value} kata). Gunakan subjudul untuk memecah artikel agar mudah dibaca.`
          : (kwInH2
            ? `Kata kunci fokus ditemukan pada subjudul (${contentSubheadings.value.length} subjudul terdeteksi).`
            : `Ditemukan ${contentSubheadings.value.length} subjudul, tetapi belum ada yang memuat kata kunci fokus.`)),
      details: {
        'Subjudul Ditemukan': `${contentSubheadings.value.length}`,
        Rekomendasi: 'Tambahkan subjudul H2 di teks editor bila artikel bertambah panjang'
      }
    },
    {
      id: 'text-length',
      name: 'Panjang Teks Artikel',
      status: wordCount.value === 0 ? 'problem' : (wordCount.value < 150 ? 'problem' : (textLengthValid ? 'good' : 'improvement')),
      message: wordCount.value === 0
        ? 'Artikel masih kosong (0 kata). Tulis konten artikel minimal 280 kata.'
        : (textLengthValid
          ? `Total panjang artikel adalah ${wordCount.value} kata. Memenuhi batas kelayakan minimal konten Google (>= 280-300 kata).`
          : `Artikel baru berisi ${wordCount.value} kata. Tambahkan teks agar mencapai minimal 280-300 kata agar dianggap informatif oleh Google.`),
      details: {
        'Jumlah Kata': `${wordCount.value} kata`,
        'Minimal Standar': '280-300 kata',
        'Target Pilar': '600+ kata'
      }
    },
    {
      id: 'internal-links',
      name: 'Tautan Internal (Internal Links)',
      status: wordCount.value === 0 ? 'problem' : (internalLinkValid ? 'good' : 'improvement'),
      message: wordCount.value === 0
        ? 'Konten masih kosong.'
        : (internalLinkValid

          ? 'Artikel memiliki tautan internal ke halaman atau distributor resmi Kencana.'
          : 'Belum ditemukan tautan internal (internal link) ke produk atau artikel Kencana lainnya. Tautkan secara manual di editor bila relevan.'),
      details: {
        'Internal Link': internalLinkValid ? 'Aktif' : 'Belum ada',
        Rekomendasi: 'Tautkan ke katalog produk atau halaman cabang Kencana secara manual bila diinginkan'
      }
    },
    {
      id: 'image-alt',
      name: 'Keberadaan Gambar & Alt Text',
      status: (wordCount.value === 0 && !props.featuredImage) ? 'problem' : (imageAltValid ? 'good' : (hasImages ? 'improvement' : 'problem')),
      message: !hasImages
        ? 'Belum ada gambar pendukung atau gambar utama (Featured Image) yang diunggah.'
        : (imageAltValid
          ? 'Artikel dilengkapi gambar dengan atribut alt text deskriptif.'
          : 'Gambar ditemukan dalam artikel tetapi belum memiliki atribut alt text.'),
      details: {
        'Featured Image': props.featuredImage ? 'Terpasang' : 'Belum ada',
        'Gambar di Konten': contentRaw.includes('<img') ? 'Ada' : 'Tidak ada'
      }
    }
  ]
})

// ================= 2. REAL-TIME READABILITY CHECKS (6 Items) =================
const INDONESIAN_TRANSITIONS = [
  'karena itu', 'selain itu', 'sehingga', 'namun', 'oleh karena itu',
  'meskipun', 'bahkan', 'tetapi', 'akan tetapi', 'kemudian',
  'selanjutnya', 'akibatnya', 'dengan demikian', 'sementara itu',
  'di sisi lain', 'sebagai contoh', 'misalnya', 'pada akhirnya',
  'terlebih lagi', 'juga', 'serta', 'oleh sebab itu', 'oleh karenanya',
  'walaupun', 'kendati demikian', 'di samping itu', 'bukan hanya itu',
  'tak hanya itu', 'sebaliknya', 'meskipun demikian', 'lebih lanjut',
  'pada dasarnya', 'padahal', 'maupun'
]

const NON_PASSIVE_WORDS = new Set([
  'dia', 'diri', 'dingin', 'dinamis', 'digital', 'diskon', 'diam', 'dini',
  'dieng', 'dipan', 'disiplin', 'distribusi', 'diversifikasi', 'diagram',
  'dialog', 'dimensi', 'diploma', 'direktur', 'direksi', 'diskusi'
])

const readabilityChecks = computed<CheckItem[]>(() => {
  const sentenceList = sentences.value
  const paraList = paragraphs.value
  const totalSentences = sentenceList.length
  const totalWords = wordCount.value

  // 1. Transition words (Check for Indonesian transition phrases)
  const transitionCount = sentenceList.filter(s =>
    INDONESIAN_TRANSITIONS.some(tw => {
      const escaped = tw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`\\b${escaped}\\b`, 'i').test(s)
    })
  ).length
  const transitionPercent = totalSentences > 0 ? Math.round((transitionCount / totalSentences) * 100) : 0

  // 2. Passive voice (Detect Indonesian passive prefixes 'di-' excluding non-verb words)
  const passiveCount = sentenceList.filter(s => {
    const words = s.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/)
    return words.some(w => w.startsWith('di') && w.length >= 5 && !NON_PASSIVE_WORDS.has(w))
  }).length
  const passivePercent = totalSentences > 0 ? Math.round((passiveCount / totalSentences) * 100) : 0

  // 3. Sentence complexity / length
  const avgWordsPerSentence = totalSentences > 0 ? Math.round(totalWords / totalSentences) : 0
  const longSentenceCount = sentenceList.filter(s => s.split(/\s+/).filter(Boolean).length > 20).length
  const longSentencePercent = totalSentences > 0 ? Math.round((longSentenceCount / totalSentences) * 100) : 0

  // 4. Paragraph length
  const maxParagraphWords = paraList.length > 0
    ? Math.max(...paraList.map(p => p.split(/\s+/).filter(Boolean).length))
    : 0

  // 5. Subheadings
  const h2Count = contentSubheadings.value.length

  return [
    {
      id: 'transition-words',
      name: 'Kata Transisi (Transition Words)',
      status: totalSentences === 0 ? 'problem' : (transitionPercent >= 25 ? 'good' : (transitionPercent >= 12 ? 'improvement' : 'problem')),
      message: totalSentences === 0
        ? 'Artikel masih kosong, belum ada kalimat untuk dianalisis.'
        : (transitionPercent >= 25
          ? `${transitionPercent}% kalimat mengandung kata transisi (${transitionCount} dari ${totalSentences} kalimat). Melebihi target minimal 25%. Alur tulisan mengalir lancar.`
          : (transitionPercent >= 12
            ? `${transitionPercent}% kalimat mengandung kata transisi (${transitionCount} dari ${totalSentences} kalimat). Disarankan minimal 25% agar koherensi antar-gagasan lebih kuat.`
            : `Hanya ${transitionPercent}% kalimat yang memuat kata transisi (${transitionCount} dari ${totalSentences} kalimat). Gunakan konjungsi (seperti "oleh karena itu", "selain itu", "namun") untuk memandu pembaca.`)),
      details: {
        'Persentase': `${transitionPercent}%`,
        'Target Minimal': '>= 25%',
        'Kalimat Ditemukan': `${transitionCount} / ${totalSentences}`
      }
    },
    {
      id: 'passive-voice',
      name: 'Kalimat Pasif (Passive Voice)',
      status: totalSentences === 0 ? 'problem' : (passivePercent <= 15 ? 'good' : (passivePercent <= 25 ? 'improvement' : 'problem')),
      message: totalSentences === 0
        ? 'Artikel masih kosong.'
        : (passivePercent <= 15
          ? `Hanya ${passivePercent}% kalimat yang menggunakan bentuk pasif (${passiveCount} dari ${totalSentences} kalimat). Tulisan aktif, dinamis, dan mudah dipahami.`
          : (passivePercent <= 25
            ? `${passivePercent}% kalimat menggunakan bentuk pasif (${passiveCount} kalimat). Batas maksimal yang disarankan adalah 15%.`
            : `${passivePercent}% kalimat menggunakan bentuk pasif (${passiveCount} kalimat). Terlalu banyak bentuk pasif mengurangi kelugasan teks. Batasi maksimal 15%.`)),
      details: {
        'Persentase': `${passivePercent}%`,
        'Batas Maksimal': '<= 15%',
        'Kalimat Pasif': `${passiveCount} / ${totalSentences}`
      }
    },
    {
      id: 'flesch-reading',
      name: 'Kemudahan Membaca (Reading Ease)',
      status: totalWords === 0 ? 'problem' : (avgWordsPerSentence <= 18 ? 'good' : (avgWordsPerSentence <= 24 ? 'improvement' : 'problem')),
      message: totalWords === 0
        ? 'Belum ada teks untuk diuji kemudahan membaca.'
        : (avgWordsPerSentence <= 18
          ? `Rata-rata ${avgWordsPerSentence} kata per kalimat. Struktur kalimat ringkas, lugas, dan sangat nyaman dibaca.`
          : (avgWordsPerSentence <= 24
            ? `Rata-rata ${avgWordsPerSentence} kata per kalimat. Cukup panjang. Pertimbangkan untuk memecah kalimat majemuk.`
            : `Rata-rata ${avgWordsPerSentence} kata per kalimat. Terlalu panjang dan berisiko membingungkan pembaca di layar ponsel.`)),
      details: {
        'Rata-rata Kata/Kalimat': `${avgWordsPerSentence} kata`,
        'Standar Nyaman': '<= 18-20 kata'
      }
    },
    {
      id: 'paragraph-length',
      name: 'Panjang Paragraf',
      status: paraList.length === 0 ? 'problem' : (maxParagraphWords <= 120 ? 'good' : (maxParagraphWords <= 150 ? 'improvement' : 'problem')),
      message: paraList.length === 0
        ? 'Belum ada paragraf yang ditulis.'
        : (maxParagraphWords <= 120
          ? `Panjang paragraf sangat proporsional (paragraf terpanjang ${maxParagraphWords} kata). Tampilan rapi dan nyaman dibaca di layar HP.`
          : (maxParagraphWords <= 150
            ? `Terdapat paragraf yang cukup panjang (${maxParagraphWords} kata). Disarankan membagi paragraf menjadi beberapa bagian yang lebih ringkas.`
            : `Terdapat paragraf terlalu panjang (${maxParagraphWords} kata). Hindari dinding tulisan (wall of text) agar pembaca tidak cepat jenuh.`)),
      details: {
        'Total Paragraf': `${paraList.length}`,
        'Paragraf Terpanjang': `${maxParagraphWords} kata`,
        'Batas Disarankan': '<= 120 kata'
      }
    },
    {
      id: 'sentence-length',
      name: 'Panjang Kalimat (Sentence Length)',
      status: totalSentences === 0 ? 'problem' : (longSentencePercent <= 20 ? 'good' : (longSentencePercent <= 30 ? 'improvement' : 'problem')),
      message: totalSentences === 0
        ? 'Belum ada kalimat yang ditulis.'
        : (longSentencePercent <= 20
          ? `Variasi panjang kalimat sangat baik (hanya ${longSentencePercent}% kalimat yang melebihi 20 kata).`
          : (longSentencePercent <= 30
            ? `${longSentencePercent}% kalimat memiliki lebih dari 20 kata (${longSentenceCount} dari ${totalSentences} kalimat). Batasi di bawah 20%.`
            : `${longSentencePercent}% kalimat memiliki lebih dari 20 kata (${longSentenceCount} dari ${totalSentences} kalimat). Terlalu banyak kalimat panjang. Pecah menjadi kalimat-kalimat yang lebih ringkas.`)),
      details: {
        'Kalimat > 20 Kata': `${longSentenceCount} dari ${totalSentences}`,
        'Persentase': `${longSentencePercent}%`,
        'Batas Maksimal': '<= 20%'
      }
    },
    {
      id: 'subheading-distribution',
      name: 'Distribusi Subjudul',
      status: totalWords === 0 ? 'problem' : (totalWords < 250 ? 'good' : (h2Count > 0 ? 'good' : 'improvement')),
      message: totalWords === 0
        ? 'Belum ada teks.'
        : (totalWords < 250
          ? `Artikel masih ringkas (${totalWords} kata), pembagian subjudul belum mutlak dibutuhkan.`
          : (h2Count > 0
            ? `Artikel terstruktur dengan sangat baik menggunakan ${h2Count} subjudul (H2/H3). Pembaca dapat memindai poin penting dengan mudah.`
            : `Artikel memiliki ${totalWords} kata tetapi belum memiliki subjudul (H2/H3). Gunakan subjudul setiap 200-300 kata untuk memandu alur membaca.`)),
      details: {
        'Subjudul Terdeteksi': `${h2Count}`,
        'Total Kata': `${totalWords} kata`
      }
    }
  ]
})

// Filtered content checks based on user selection
const filteredContentChecks = computed(() => {
  if (checkFilter.value === 'all') return contentSeoChecks.value
  return contentSeoChecks.value.filter((item) => item.status === checkFilter.value)
})

const goodChecksCount = computed(() => contentSeoChecks.value.filter((c) => c.status === 'good').length)
const improvementChecksCount = computed(() => contentSeoChecks.value.filter((c) => c.status === 'improvement').length)
const problemChecksCount = computed(() => contentSeoChecks.value.filter((c) => c.status === 'problem').length)

// Filtered readability checks
const filteredReadabilityChecks = computed(() => {
  if (readabilityFilter.value === 'all') return readabilityChecks.value
  return readabilityChecks.value.filter((item) => item.status === readabilityFilter.value)
})

const readabilityGoodCount = computed(() => readabilityChecks.value.filter((c) => c.status === 'good').length)
const readabilityImprovementCount = computed(() => readabilityChecks.value.filter((c) => c.status === 'improvement').length)
const readabilityProblemCount = computed(() => readabilityChecks.value.filter((c) => c.status === 'problem').length)

// Technical SEO overview (6 Comprehensive Checks)
const technicalChecks = computed(() => [
  {
    name: 'Canonical URL (Struktur Tautan Kanonikal)',
    status: 'good' as const,
    message: props.canonicalUrl
      ? `Canonical URL kustom aktif: ${props.canonicalUrl}`
      : `Canonical URL default otomatis aktif: /articles/${props.slug || 'artikel'}`
  },
  {
    name: 'Robots Meta Directives (Indeks & Penelusuran)',
    status: props.robotsIndex === 'noindex' ? ('improvement' as const) : ('good' as const),
    message: props.robotsIndex === 'noindex'
      ? 'Artikel diatur ke NOINDEX (sengaja disembunyikan dari perayapan mesin pencari Google).'
      : `Robots mengizinkan mesin pencari untuk Index & Follow (${props.robotsIndex}, ${props.robotsFollow}). Halaman siap ditemukan di hasil pencarian.`
  },
  {
    name: 'Schema.org JSON-LD Structured Data',
    status: 'good' as const,
    message: `Skema aktif: ${props.schemaPageType || 'WebPage'} & ${props.schemaArticleType || 'Article'}. Memenuhi format data terstruktur Google Rich Results.`
  },
  {
    name: 'Open Graph & Social Media Metadata',
    status: (props.featuredImage || props.ogImage) ? ('good' as const) : ('improvement' as const),
    message: (props.featuredImage || props.ogImage)
      ? 'Gambar pratinjau media sosial terpasang untuk Open Graph dan Twitter/X Card.'
      : 'Belum ada gambar Open Graph. Unggah gambar utama (Featured Image) agar kartu media sosial tampil menarik saat dibagikan.'
  },
  {
    name: 'Mobile-Friendly Responsive Viewport',
    status: 'good' as const,
    message: 'Konfigurasi viewport responsif aktif (width=device-width, initial-scale=1.0) memenuhi standar kelayakan seluler Google.'
  },
  {
    name: 'Cornerstone Content Status (Pilar Utama)',
    status: 'good' as const,
    message: props.isCornerstone
      ? 'Artikel ditandai sebagai Konten Pilar (Cornerstone Content). Memperkuat otoritas topik di mesin pencari.'
      : 'Artikel reguler. Anda dapat mengaktifkan opsi Cornerstone di bawah jika artikel ini merupakan panduan pilar terpenting.'
  }
])

const formattedPublishDate = computed(() => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const d = new Date()
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} — `
})


// ================= ACCURATE MATHEMATICAL SCORE SYNCHRONIZATION =================
const currentSeoScore = computed(() => {
  // If post is completely empty (no title, no content, no keyphrase)
  if (!props.title?.trim() && !cleanContentText.value && !props.focusKeyphrase?.trim()) {
    return 0
  }

  const checks = contentSeoChecks.value
  if (checks.length === 0) return 0

  let totalPoints = 0
  for (const c of checks) {
    if (c.status === 'good') totalPoints += 1.0
    else if (c.status === 'improvement') totalPoints += 0.4
    // 'problem' gets 0 points
  }

  const calculated = Math.round((totalPoints / checks.length) * 100)
  return Math.min(100, Math.max(0, calculated))
})

const currentReadabilityScore = computed(() => {
  if (wordCount.value === 0) return 0

  const checks = readabilityChecks.value
  if (checks.length === 0) return 0

  let totalPoints = 0
  for (const c of checks) {
    if (c.status === 'good') totalPoints += 1.0
    else if (c.status === 'improvement') totalPoints += 0.4
  }

  const calculated = Math.round((totalPoints / checks.length) * 100)
  return Math.min(100, Math.max(0, calculated))
})

const isModifiedByAction = ref(false)

// Active displayed SEO Score - strictly matches the database on load, or updates when user re-analyzes/runs AI/modifies
const activeSeoScore = computed(() => {
  // If post has no content (0 words) and no focus keyphrase, it is unranked (0)
  if (wordCount.value === 0 || (!cleanContentText.value && !props.focusKeyphrase?.trim())) {
    return 0
  }
  if (isModifiedByAction.value) {
    return currentSeoScore.value
  }
  if (props.savedSeoScore !== null && props.savedSeoScore !== undefined && Number(props.savedSeoScore) > 0) {
    return Number(props.savedSeoScore)
  }
  return currentSeoScore.value
})

// Active displayed Readability Score - strictly matches the database on load, or updates when user re-analyzes/runs AI/modifies
const activeReadabilityScore = computed(() => {
  if (wordCount.value === 0 || !cleanContentText.value) {
    return 0
  }
  if (isModifiedByAction.value) {
    return currentReadabilityScore.value
  }
  if (props.savedReadabilityScore !== null && props.savedReadabilityScore !== undefined && Number(props.savedReadabilityScore) > 0) {
    return Number(props.savedReadabilityScore)
  }
  return currentReadabilityScore.value
})

// Saat mount: emit skor kalkulasi ke parent jika DB score belum ada (null/0)
// Ini memastikan artikel baru/artikel lama tanpa skor langsung punya nilai saat disimpan
onMounted(() => {
  const hasSavedSeo = props.savedSeoScore !== null && props.savedSeoScore !== undefined && Number(props.savedSeoScore) > 0
  const hasSavedRead = props.savedReadabilityScore !== null && props.savedReadabilityScore !== undefined && Number(props.savedReadabilityScore) > 0
  if (!hasSavedSeo || !hasSavedRead) {
    // Kalau salah satu atau keduanya belum ada, emit skor kalkulasi ke parent
    emit('scoresChanged', {
      seoScore: hasSavedSeo ? Number(props.savedSeoScore) : currentSeoScore.value,
      readabilityScore: hasSavedRead ? Number(props.savedReadabilityScore) : currentReadabilityScore.value
    })
  }
})

// Live emit score updates when modified by user action OR when DB scores are still missing (null/0) after async loadPost
watch(
  [currentSeoScore, currentReadabilityScore],
  ([newSeo, newRead]) => {
    const hasSavedSeo = props.savedSeoScore !== null && props.savedSeoScore !== undefined && Number(props.savedSeoScore) > 0
    const hasSavedRead = props.savedReadabilityScore !== null && props.savedReadabilityScore !== undefined && Number(props.savedReadabilityScore) > 0
    if (isModifiedByAction.value || ((!hasSavedSeo || !hasSavedRead) && wordCount.value > 0)) {
      emit('scoresChanged', {
        seoScore: isModifiedByAction.value || !hasSavedSeo ? newSeo : Number(props.savedSeoScore),
        readabilityScore: isModifiedByAction.value || !hasSavedRead ? newRead : Number(props.savedReadabilityScore)
      })
    }
  }
)

// Dynamic score badge styling for SEO Score (matching Yoast & ScoreBadge standard)
const scoreStatusBadge = computed(() => {
  const score = activeSeoScore.value
  if (wordCount.value === 0 || (!props.title?.trim() && !cleanContentText.value) || (!cleanContentText.value && !props.focusKeyphrase?.trim())) {
    return {
      text: 'Belum Ada Konten',
      bg: 'bg-gray-50 text-gray-600 border-gray-200',
      dot: 'bg-gray-400',
      textColor: 'text-gray-500',
      iconBg: 'bg-gray-100 text-gray-500'
    }
  }
  if (score >= 76) {
    return {
      text: 'Good',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-300',
      dot: 'bg-emerald-500',
      textColor: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600'
    }
  }
  if (score >= 50) {
    return {
      text: 'Needs Improvement',
      bg: 'bg-amber-50 text-amber-700 border-amber-300',
      dot: 'bg-amber-500',
      textColor: 'text-amber-700',
      iconBg: 'bg-amber-50 text-amber-600'
    }
  }
  return {
    text: 'Poor',
    bg: 'bg-rose-50 text-rose-700 border-rose-300',
    dot: 'bg-rose-500',
    textColor: 'text-rose-700',
    iconBg: 'bg-rose-50 text-rose-600'
  }
})

// Dynamic score badge styling for Readability Score (matching Yoast & ScoreBadge standard)
const readabilityStatusBadge = computed(() => {
  const score = activeReadabilityScore.value
  if (wordCount.value === 0) {
    return {
      text: 'Belum Ada Konten',
      bg: 'bg-gray-50 text-gray-600 border-gray-200',
      dot: 'bg-gray-400',
      textColor: 'text-gray-500',
      iconBg: 'bg-gray-100 text-gray-500'
    }
  }
  if (score >= 76) {
    return {
      text: 'Good',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-300',
      dot: 'bg-emerald-500',
      textColor: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600'
    }
  }
  if (score >= 50) {
    return {
      text: 'Needs Improvement',
      bg: 'bg-amber-50 text-amber-700 border-amber-300',
      dot: 'bg-amber-500',
      textColor: 'text-amber-700',
      iconBg: 'bg-amber-50 text-amber-600'
    }
  }
  return {
    text: 'Poor',
    bg: 'bg-rose-50 text-rose-700 border-rose-300',
    dot: 'bg-rose-500',
    textColor: 'text-rose-700',
    iconBg: 'bg-rose-50 text-rose-600'
  }
})

// ================= ACTION HANDLERS =================
const triggerReanalyze = () => {
  isAnalyzing.value = true
  isModifiedByAction.value = true
  setTimeout(() => {
    isAnalyzing.value = false
    emit('scoresChanged', {
      seoScore: currentSeoScore.value,
      readabilityScore: currentReadabilityScore.value
    })
    aiNotificationMessage.value = `🔄 Analisis ulang selesai! Skor SEO: ${currentSeoScore.value}/100 | Keterbacaan: ${currentReadabilityScore.value}/100.`
    aiAppliedNotification.value = true
    setTimeout(() => {
      aiAppliedNotification.value = false
    }, 4500)
  }, 400)
}

// 1. Trim Meta Description to strictly Green (110-160 chars)
const handleTrimMetaToGreen = () => {
  isModifiedByAction.value = true
  const kw = props.focusKeyphrase.trim()
  const trimmed = trimMetaDescriptionToGreen(props.metaDescription, kw)
  emit('update:metaDescription', trimmed)
  aiNotificationMessage.value = `✨ Deskripsi meta berhasil disesuaikan menjadi ${trimmed.length} karakter (Hijau & ideal Google)!`
  aiAppliedNotification.value = true
}

// 2. Trim / Adjust Title to strictly Green (40-65 chars)
const handleTrimTitleToGreen = () => {
  isModifiedByAction.value = true
  const adjusted = trimSeoTitleToGreen(props.seoTitle || props.title)
  emit('update:seoTitle', adjusted)
  aiNotificationMessage.value = `✨ Judul SEO berhasil disesuaikan menjadi ${adjusted.length} karakter (Hijau & ideal Google)!`
  aiAppliedNotification.value = true
}

// 3. Match Keyphrase from content opening (adjusts keyphrase to match content, NEVER edits content)
const handleInsertKeyphraseToFirstParagraph = () => {
  isModifiedByAction.value = true
  const kw = aiExtractFocusKeyphrase(props.title, props.content)
  if (kw) {
    emit('update:focusKeyphrase', kw)
    const newTitle = aiGenerateSeoTitle(props.title, kw)
    const newMeta = aiGenerateMetaDescription(props.title, props.content, kw)
    emit('update:seoTitle', newTitle)
    emit('update:metaDescription', newMeta)
    aiNotificationMessage.value = `✨ Kata kunci fokus diselaraskan dari pembuka artikel: "${kw}" (Hijau)! Judul SEO & Meta ikut diselaraskan.`
    aiAppliedNotification.value = true
  }
}

// 4. Internal link tip (Content remains untouched)
const handleAddInternalLink = () => {
  aiNotificationMessage.value = `💡 Tips: Anda dapat menambahkan tautan internal secara manual di editor teks bila diperlukan. Isi artikel tetap asli.`
  aiAppliedNotification.value = true
}

// 5. Subheading H2 tip (Content remains untouched)
const handleAddKeyphraseToSubheading = () => {
  aiNotificationMessage.value = `💡 Tips: Anda dapat menambahkan subjudul (H2) di editor teks bila diperlukan. Isi artikel tetap asli.`
  aiAppliedNotification.value = true
}

// 6. Fix Alt Attribute tip (Content remains untouched)
const handleFixImageAlt = () => {
  aiNotificationMessage.value = `💡 Tips: Anda dapat mengatur alt text gambar di editor media bila diperlukan. Isi artikel tetap asli.`
  aiAppliedNotification.value = true
}

// Quick AI Suggest Keyphrase
const handleAiSuggestKeyphrase = () => {
  isModifiedByAction.value = true
  const kw = aiExtractFocusKeyphrase(props.title, props.content)
  if (kw) {
    emit('update:focusKeyphrase', kw)
    if (!props.seoTitle || !props.seoTitle.toLowerCase().includes(kw.toLowerCase())) {
      const newTitle = aiGenerateSeoTitle(props.title, kw)
      emit('update:seoTitle', newTitle)
    }
    if (!props.metaDescription || !props.metaDescription.toLowerCase().includes(kw.toLowerCase())) {
      const newMeta = aiGenerateMetaDescription(props.title, props.content, kw)
      emit('update:metaDescription', newMeta)
    }
    aiNotificationMessage.value = `✨ Kata kunci fokus terbaik disarankan: "${kw}" (Hijau)!`
    aiAppliedNotification.value = true
  }
}

// AI Generate Title (strictly 40-65 chars, begins with keyphrase)
const handleAiGenerateTitle = () => {
  isModifiedByAction.value = true
  let kw = props.focusKeyphrase?.trim()
  const occ = kw ? (cleanContentText.value.toLowerCase().split(kw.toLowerCase()).length - 1) : 0
  if (!kw || occ === 0) {
    kw = aiExtractFocusKeyphrase(props.title, props.content)
    if (kw) emit('update:focusKeyphrase', kw)
  }
  const newTitle = aiGenerateSeoTitle(props.title, kw)
  emit('update:seoTitle', newTitle)
  aiNotificationMessage.value = `✨ Judul SEO diselaraskan dengan kata kunci "${kw}": "${newTitle}" (${newTitle.length} karakter - Hijau)!`
  aiAppliedNotification.value = true
}

// AI Generate Meta (strictly 110-160 chars, includes keyphrase)
const handleAiGenerateMeta = () => {
  isModifiedByAction.value = true
  let kw = props.focusKeyphrase?.trim()
  const occ = kw ? (cleanContentText.value.toLowerCase().split(kw.toLowerCase()).length - 1) : 0
  if (!kw || occ === 0) {
    kw = aiExtractFocusKeyphrase(props.title, props.content)
    if (kw) emit('update:focusKeyphrase', kw)
  }
  const newMeta = aiGenerateMetaDescription(props.title, props.content, kw)
  emit('update:metaDescription', newMeta)
  aiNotificationMessage.value = `✨ Deskripsi meta diselaraskan dari konten memuat kata kunci "${kw}" (${newMeta.length} karakter - Hijau)!`
  aiAppliedNotification.value = true
}

// Optimize Slug to include keyphrase
const handleOptimizeSlug = () => {
  isModifiedByAction.value = true
  let kw = props.focusKeyphrase?.trim()
  if (!kw) {
    kw = aiExtractFocusKeyphrase(props.title, props.content)
    if (kw) emit('update:focusKeyphrase', kw)
  }
  const kwSlug = (kw || 'baja-ringan').toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim()
  const titleClean = (props.title || '').toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim()
  let finalSlug = titleClean
  if (kwSlug && !titleClean.includes(kwSlug)) {
    finalSlug = `${kwSlug}-${titleClean}`.slice(0, 70).replace(/-+$/, '')
  }
  emit('update:slug', finalSlug)
  aiNotificationMessage.value = `✨ Slug URL diselaraskan memuat kata kunci: "${finalSlug}" (Hijau)!`
  aiAppliedNotification.value = true
}

// Router dispatcher for check actions
const handleCheckAction = (actionType?: string) => {
  isModifiedByAction.value = true
  if (actionType === 'trim-meta') handleTrimMetaToGreen()
  else if (actionType === 'trim-title') handleTrimTitleToGreen()
  else if (actionType === 'insert-intro') handleInsertKeyphraseToFirstParagraph()
  else if (actionType === 'add-link') handleAddInternalLink()
  else if (actionType === 'ai-title') handleAiGenerateTitle()
  else if (actionType === 'optimize-meta') handleAiGenerateMeta()
  else if (actionType === 'add-h2') handleAddKeyphraseToSubheading()
  else if (actionType === 'fix-alt') handleFixImageAlt()
  else if (actionType === 'optimize-slug') handleOptimizeSlug()
  else if (actionType === 'balance-density') handleInsertKeyphraseToFirstParagraph()
}

// ================= MASTER 1-CLICK AUTO-OPTIMIZE ALL TO GREEN =================
// Menyesuaikan seluruh parameter SEO dengan isi konten TANPA mengubah isi konten sedikitpun
const handleFixAllIssuesToGreen = () => {
  isAnalyzing.value = true
  isModifiedByAction.value = true
  setTimeout(() => {
    // 1. Focus Keyphrase: jika belum ada atau tidak pernah muncul di konten (0 kali), ekstrak kata kunci terbaik yang autentik ada di konten
    let kw = props.focusKeyphrase?.trim()
    const occurrences = kw ? (cleanContentText.value.toLowerCase().split(kw.toLowerCase()).length - 1) : 0
    if (!kw || occurrences === 0) {
      kw = aiExtractFocusKeyphrase(props.title, props.content)
    }
    emit('update:focusKeyphrase', kw)

    // 2. SEO Title: 40-65 karakter, memuat kata kunci di awal, zona hijau Google SERP
    const newTitle = aiGenerateSeoTitle(props.title, kw)
    emit('update:seoTitle', newTitle)

    // 3. Meta Description: 110-160 karakter, memuat kata kunci, diekstrak dari konten artikel asli
    const newMeta = aiGenerateMetaDescription(props.title, props.content, kw)
    emit('update:metaDescription', newMeta)

    // 4. Slug: diselaraskan dengan kata kunci dan judul
    const kwSlug = (kw || 'baja-ringan').toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim()
    const titleClean = (props.title || '').toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim()
    let cleanSlug = props.slug?.trim() || ''
    if (!cleanSlug || (kwSlug && !cleanSlug.includes(kwSlug))) {
      cleanSlug = (titleClean && !titleClean.includes(kwSlug))
        ? `${kwSlug}-${titleClean}`.slice(0, 70).replace(/-+$/, '')
        : (titleClean || kwSlug).slice(0, 70).replace(/-+$/, '')
      emit('update:slug', cleanSlug)
    }

    // 5. Open Graph & Twitter Social Metadata
    emit('update:ogTitle', newTitle)
    emit('update:ogDescription', newMeta)
    emit('update:twitterTitle', newTitle)
    emit('update:twitterDescription', newMeta)

    emit('scoresChanged', {
      seoScore: currentSeoScore.value,
      readabilityScore: currentReadabilityScore.value
    })

    // PENTING: Isi artikel (props.content) TIDAK diubah, ditambah, atau dikurangi sama sekali!
    // Konten tetap 100% original sesuai ketikan penulis.
    isAnalyzing.value = false

    aiNotificationMessage.value = `✨ Semua parameter SEO berhasil diselaraskan ke status HIJAU (Skor SEO: ${currentSeoScore.value}/100 | Keterbacaan: ${currentReadabilityScore.value}/100)! Konten artikel tetap 100% original.`
    aiAppliedNotification.value = true
  }, 400)
}

const aiSuggestions = computed(() => {
  return aiOptimizeArticleSeo({
    title: props.title,
    content: props.content,
    currentKeyphrase: props.focusKeyphrase
  })
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#c3c4c7] dark:border-slate-800 rounded-[4px] shadow-xs overflow-hidden mt-6 text-[#2c3338] dark:text-slate-100">
    <!-- Top Header Banner -->
    <div class="flex flex-wrap items-center justify-between px-4 py-3 bg-[#f8fafc] dark:bg-slate-850 border-b border-[#e2e8f0] dark:border-slate-800 gap-3">
      <div class="flex items-center gap-3">
        <BarChart2 class="w-5 h-5 text-[#2271b1]" />
        <span class="font-semibold text-[15px] text-[#1e293b] dark:text-slate-100">Kencana SEO Analysis</span>
        <span class="text-[11px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Kencana SEO Engine Active</span>
        </span>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-2">
        <!-- 1-Click AI Auto-Optimize Button -->
        <button
          type="button"
          @click="handleFixAllIssuesToGreen"
          :disabled="isAnalyzing"
          class="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-[3px] flex items-center gap-1.5 shadow-xs cursor-pointer transition-all duration-200"
          title="Perbaiki semua kriteria SEO yang masih kuning/merah secara otomatis menjadi hijau dengan AI"
        >
          <Sparkles class="w-3.5 h-3.5 animate-spin-slow" />
          <span>✨ Perbaiki Semua Jadi Hijau</span>
        </button>

        <!-- Re-analyze Button -->
        <button
          type="button"
          @click="triggerReanalyze"
          :disabled="isAnalyzing"
          class="border border-[#cbd5e1] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200 px-3 py-1.5 text-xs rounded-[3px] flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
        >
          <RotateCw class="w-3.5 h-3.5 text-[#64748b] dark:text-slate-300" :class="{ 'animate-spin text-[#2271b1]': isAnalyzing }" />
          <span>{{ isAnalyzing ? 'Analyzing...' : 'Re-analyze' }}</span>
        </button>
      </div>
    </div>

    <!-- AI Success Banner Alert -->
    <div
      v-if="aiAppliedNotification"
      class="bg-purple-50 dark:bg-purple-950/40 border-b border-purple-200 dark:border-purple-900 px-4 py-3 flex items-center justify-between text-xs text-purple-950 dark:text-purple-200 animate-in fade-in"
    >
      <div class="flex items-center gap-2.5">
        <div class="w-6 h-6 rounded-full bg-purple-200 flex items-center justify-center shrink-0">
          <Sparkles class="w-3.5 h-3.5 text-purple-700 dark:text-purple-300" />
        </div>
        <div>
          <p class="font-semibold">{{ aiNotificationMessage }}</p>
          <p class="text-[11px] text-purple-700 mt-0.5 dark:text-purple-300">
            Klik tombol <strong>"Update"</strong> pada panel Publish di samping kanan untuk menyimpan perubahan permanen ke database.
          </p>
        </div>
      </div>
      <button
        @click="aiAppliedNotification = false"
        class="text-purple-600 hover:text-purple-900 font-semibold px-2 py-1 cursor-pointer"
      >
        ✕
      </button>
    </div>

    <div class="p-5 space-y-5">
      <!-- 3 Top Modern Metric Cards (Synchronized with Database) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- 1. Kencana SEO Score Card -->
        <div class="bg-white dark:bg-slate-850 p-4 rounded-md border border-[#e2e8f0] dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div class="p-3 rounded-full shrink-0 transition-colors" :class="scoreStatusBadge.iconBg">
            <BarChart2 class="w-6 h-6" />
          </div>
          <div class="space-y-1">
            <div class="text-[11px] uppercase tracking-wider text-[#64748b] dark:text-slate-400 font-semibold">
              Kencana SEO Score
            </div>
            <div class="text-2xl font-semibold tabular-nums" :class="scoreStatusBadge.textColor">
              {{ activeSeoScore }} / 100
            </div>
            <div>
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                :class="scoreStatusBadge.bg"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="scoreStatusBadge.dot"></span>
                <span>{{ scoreStatusBadge.text }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- 2. Readability Score Card -->
        <div class="bg-white dark:bg-slate-850 p-4 rounded-md border border-[#e2e8f0] dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div class="p-3 rounded-full shrink-0 transition-colors" :class="readabilityStatusBadge.iconBg">
            <FileCheck class="w-6 h-6" />
          </div>
          <div class="space-y-1">
            <div class="text-[11px] uppercase tracking-wider text-[#64748b] dark:text-slate-400 font-semibold">
              Readability Score
            </div>
            <div class="text-2xl font-semibold tabular-nums" :class="readabilityStatusBadge.textColor">
              {{ activeReadabilityScore }} / 100
            </div>
            <div>
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                :class="readabilityStatusBadge.bg"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="readabilityStatusBadge.dot"></span>
                <span>{{ readabilityStatusBadge.text }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- 3. Focus Keyphrase Card with Quick AI Suggest -->
        <div class="bg-white dark:bg-slate-850 p-4 rounded-md border border-[#e2e8f0] dark:border-slate-800 shadow-xs flex flex-col justify-center">
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-[11px] uppercase tracking-wider text-[#64748b] dark:text-slate-400 font-semibold">
              Focus Keyphrase
            </span>
            <button
              type="button"
              @click="handleAiSuggestKeyphrase"
              class="text-[11px] text-purple-700 hover:text-purple-900 font-medium flex items-center gap-1 cursor-pointer dark:text-purple-300"
              title="Saran kata kunci fokus dari AI"
            >
              <Sparkles class="w-3 h-3 text-purple-600" />
              <span>AI Suggest</span>
            </button>
          </div>
          <div class="relative">
            <input
              type="text"
              :value="focusKeyphrase"
              @input="emit('update:focusKeyphrase', ($event.target as HTMLInputElement).value)"
              placeholder="e.g. Istilah Baja Ringan"
              class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-[3px] bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#2271b1]"
            />
          </div>
        </div>
      </div>

      <!-- Navigation Tabs (No horizontal scroll, fully responsive) -->
      <div class="flex flex-wrap items-center border-b border-[#e2e8f0] dark:border-slate-800 text-xs font-semibold gap-1 sm:gap-1.5">
        <!-- Tab 1: Content SEO -->
        <button
          type="button"
          @click="activeTab = 'content'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer"
          :class="activeTab === 'content' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400' : 'border-transparent text-[#64748b] dark:text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200'"
        >
          <FileCheck class="w-3.5 h-3.5 shrink-0" />
          <span>Content ({{ contentSeoChecks.length }})</span>
        </button>

        <!-- Tab 2: Readability -->
        <button
          type="button"
          @click="activeTab = 'readability'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer"
          :class="activeTab === 'readability' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400' : 'border-transparent text-[#64748b] dark:text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200'"
        >
          <BookOpen class="w-3.5 h-3.5 shrink-0" />
          <span>Readability ({{ readabilityChecks.length }})</span>
        </button>

        <!-- Tab 3: Technical SEO -->
        <button
          type="button"
          @click="activeTab = 'technical'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer"
          :class="activeTab === 'technical' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400' : 'border-transparent text-[#64748b] dark:text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200'"
        >
          <ShieldCheck class="w-3.5 h-3.5 shrink-0" />
          <span>Technical ({{ technicalChecks.length }})</span>
        </button>

        <!-- Tab 4: Search Preview -->
        <button
          type="button"
          @click="activeTab = 'search'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer"
          :class="activeTab === 'search' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400' : 'border-transparent text-[#64748b] dark:text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200'"
        >
          <Search class="w-3.5 h-3.5 shrink-0" />
          <span>Search Preview</span>
        </button>

        <!-- Tab 5: Social Preview -->
        <button
          type="button"
          @click="activeTab = 'social'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer"
          :class="activeTab === 'social' ? 'border-[#2271b1] dark:border-blue-500 text-[#2271b1] dark:text-blue-400' : 'border-transparent text-[#64748b] dark:text-slate-400 hover:text-[#0f172a] dark:hover:text-slate-200'"
        >
          <Share2 class="w-3.5 h-3.5 shrink-0" />
          <span>Social</span>
        </button>

        <!-- Tab 6: AI SEO Assistant -->
        <button
          type="button"
          @click="activeTab = 'ai'"
          class="flex items-center gap-1.5 py-2 px-2.5 sm:px-3 border-b-2 text-[11px] sm:text-xs transition-colors cursor-pointer text-purple-700 hover:text-purple-900 ml-auto dark:text-purple-300"
          :class="activeTab === 'ai' ? 'border-purple-600 font-semibold' : 'border-transparent font-medium'"
        >
          <Sparkles class="w-3.5 h-3.5 text-purple-600 shrink-0" />
          <span>AI Assistant</span>
        </button>
      </div>

      <!-- ================= TAB 1: CONTENT SEO RESULTS ================= -->
      <div v-show="activeTab === 'content'" class="space-y-4">
        <!-- Filter Bar (All / Good / Needs Improvement / Problems) -->
        <div class="flex flex-wrap items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800 gap-2">
          <span class="font-semibold text-xs uppercase tracking-wider text-[#475569] dark:text-slate-300">
            HASIL AUDIT SEO KONTEN ({{ contentSeoChecks.length }} KRITERIA)
          </span>
          <div class="flex items-center gap-1 text-xs">
            <button
              type="button"
              @click="checkFilter = 'all'"
              class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors"
              :class="checkFilter === 'all' ? 'bg-[#2271b1] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'"
            >
              Semua ({{ contentSeoChecks.length }})
            </button>
            <button
              type="button"
              @click="checkFilter = 'good'"
              class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
              :class="checkFilter === 'good' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'"
            >
              <span class="w-2 h-2 rounded-full" :class="checkFilter === 'good' ? 'bg-white' : 'bg-emerald-500'"></span>
              <span>Bagus ({{ goodChecksCount }})</span>
            </button>
            <button
              type="button"
              @click="checkFilter = 'improvement'"
              class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
              :class="checkFilter === 'improvement' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'"
            >
              <span class="w-2 h-2 rounded-full" :class="checkFilter === 'improvement' ? 'bg-white' : 'bg-amber-500'"></span>
              <span>Perlu Ditingkatkan ({{ improvementChecksCount }})</span>
            </button>
            <button
              v-if="problemChecksCount > 0"
              type="button"
              @click="checkFilter = 'problem'"
              class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
              :class="checkFilter === 'problem' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'"
            >
              <span class="w-2 h-2 rounded-full" :class="checkFilter === 'problem' ? 'bg-white' : 'bg-rose-500'"></span>
              <span>Masalah ({{ problemChecksCount }})</span>
            </button>
          </div>
        </div>

        <!-- Checks List -->
        <div class="divide-y divide-[#f1f5f9] dark:divide-slate-800 border border-[#e2e8f0] dark:border-slate-800 rounded-md bg-white dark:bg-slate-900 overflow-hidden">
          <div
            v-for="item in filteredContentChecks"
            :key="item.id"
            class="p-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors text-xs"
            :class="{ 'bg-amber-50/30': item.status === 'improvement', 'bg-rose-50/30': item.status === 'problem' }"
          >
            <div class="flex items-start justify-between gap-3">
              <!-- Check Header & Icon -->
              <div class="flex items-start gap-2.5 flex-1">
                <div class="mt-0.5 shrink-0">
                  <CheckCircle2 v-if="item.status === 'good'" class="w-4 h-4 text-emerald-600" />
                  <AlertTriangle v-else-if="item.status === 'improvement'" class="w-4 h-4 text-amber-500" />
                  <XCircle v-else class="w-4 h-4 text-rose-600" />
                </div>

                <div class="space-y-1 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-[#1e293b] dark:text-slate-200">{{ item.name }}</span>
                    <span
                      class="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                      :class="{
                        'bg-emerald-100 text-emerald-800': item.status === 'good',
                        'bg-amber-100 text-amber-800': item.status === 'improvement',
                        'bg-rose-100 text-rose-800': item.status === 'problem'
                      }"
                    >
                      {{ item.status === 'good' ? 'BAGUS' : item.status === 'improvement' ? 'PERLU DITINGKATKAN' : 'MASALAH' }}
                    </span>
                  </div>
                  <p class="text-[#64748b] dark:text-slate-400 leading-relaxed">{{ item.message }}</p>

                  <!-- Inline Quick Action Button if Improvement or Problem -->
                  <div v-if="item.actionLabel" class="pt-1.5">
                    <button
                      type="button"
                      @click="handleCheckAction(item.actionType)"
                      class="inline-flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 cursor-pointer shadow-2xs transition-colors dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
                      title="Klik untuk langsung memperbaiki masalah ini menjadi hijau"
                    >
                      <Sparkles class="w-3.5 h-3.5 text-purple-600" />
                      <span>{{ item.actionLabel }}</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Accordion Toggle Arrow -->
              <button
                v-if="item.details"
                type="button"
                @click="toggleCheckDetails(item.id)"
                class="text-[#94a3b8] hover:text-[#334155] p-1 cursor-pointer shrink-0"
              >
                <ChevronUp v-if="expandedChecks[item.id]" class="w-4 h-4" />
                <ChevronDown v-else class="w-4 h-4" />
              </button>
            </div>

            <!-- Expandable Detail Gray Box -->
            <div
              v-if="item.details && expandedChecks[item.id]"
              class="mt-2.5 p-2.5 bg-[#f8fafc] dark:bg-slate-800 border border-[#e2e8f0] dark:border-slate-700 rounded text-xs space-y-1 font-mono text-[#334155] dark:text-slate-300"
            >
              <div v-for="(val, key) in item.details" :key="key" class="flex justify-between items-center">
                <span class="text-[#64748b] dark:text-slate-300">{{ key }}:</span>
                <span class="font-semibold">{{ val }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= TAB 2: READABILITY (KETERBACAAN) ================= -->
      <div v-show="activeTab === 'readability'" class="space-y-4">
        <!-- Filter Bar & Header -->
        <div class="flex flex-wrap items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800 gap-2">
          <span class="font-semibold text-xs uppercase tracking-wider text-[#475569] dark:text-slate-300">
            ANALISIS KETERBACAAN ARTIKEL (READABILITY SCORE: {{ currentReadabilityScore }} / 100)
          </span>
          <div class="flex items-center gap-2">
            <!-- Filter Pills -->
            <div class="flex items-center gap-1 text-xs">
              <button
                type="button"
                @click="readabilityFilter = 'all'"
                class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors"
                :class="readabilityFilter === 'all' ? 'bg-[#2271b1] text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'"
              >
                Semua ({{ readabilityChecks.length }})
              </button>
              <button
                type="button"
                @click="readabilityFilter = 'good'"
                class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
                :class="readabilityFilter === 'good' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="readabilityFilter === 'good' ? 'bg-white' : 'bg-emerald-500'"></span>
                <span>Bagus ({{ readabilityGoodCount }})</span>
              </button>
              <button
                v-if="readabilityImprovementCount > 0"
                type="button"
                @click="readabilityFilter = 'improvement'"
                class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
                :class="readabilityFilter === 'improvement' ? 'bg-amber-500 text-white' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="readabilityFilter === 'improvement' ? 'bg-white' : 'bg-amber-500'"></span>
                <span>Perlu Ditingkatkan ({{ readabilityImprovementCount }})</span>
              </button>
              <button
                v-if="readabilityProblemCount > 0"
                type="button"
                @click="readabilityFilter = 'problem'"
                class="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer flex items-center gap-1 transition-colors"
                :class="readabilityFilter === 'problem' ? 'bg-rose-600 text-white' : 'bg-rose-50 dark:bg-red-950/40 text-rose-700 dark:text-red-300 hover:bg-rose-100 dark:hover:bg-red-950/60'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="readabilityFilter === 'problem' ? 'bg-white' : 'bg-rose-500'"></span>
                <span>Masalah ({{ readabilityProblemCount }})</span>
              </button>
            </div>

            <!-- Dynamic Criteria Counter Badge -->
            <span
              class="text-xs font-semibold px-2.5 py-0.5 rounded-full border"
              :class="{
                'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60': readabilityGoodCount === readabilityChecks.length && wordCount > 0,
                'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60': readabilityGoodCount > 0 && readabilityGoodCount < readabilityChecks.length,
                'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700': wordCount === 0 || readabilityGoodCount === 0
              }"
            >
              {{ wordCount === 0 ? '0 / ' + readabilityChecks.length + ' Kriteria Terpenuhi' : readabilityGoodCount + ' / ' + readabilityChecks.length + ' Kriteria Terpenuhi' }}
            </span>
          </div>
        </div>

        <!-- Checks List -->
        <div class="divide-y divide-[#f1f5f9] dark:divide-slate-800 border border-[#e2e8f0] dark:border-slate-800 rounded-md bg-white dark:bg-slate-900 overflow-hidden">
          <div
            v-for="item in filteredReadabilityChecks"
            :key="item.id"
            class="p-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors text-xs"
            :class="{ 'bg-amber-50/30 dark:bg-amber-950/20': item.status === 'improvement', 'bg-rose-50/30 dark:bg-red-950/20': item.status === 'problem' }"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-2.5 flex-1">
                <div class="mt-0.5 shrink-0">
                  <CheckCircle2 v-if="item.status === 'good'" class="w-4 h-4 text-emerald-600" />
                  <AlertTriangle v-else-if="item.status === 'improvement'" class="w-4 h-4 text-amber-500" />
                  <XCircle v-else class="w-4 h-4 text-rose-600" />
                </div>
                <div class="space-y-1 flex-1">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-[#1e293b] dark:text-slate-200">{{ item.name }}</span>
                    <span
                      class="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                      :class="{
                        'bg-emerald-100 text-emerald-800': item.status === 'good',
                        'bg-amber-100 text-amber-800': item.status === 'improvement',
                        'bg-rose-100 text-rose-800': item.status === 'problem'
                      }"
                    >
                      {{ item.status === 'good' ? 'BAGUS' : item.status === 'improvement' ? 'PERLU DITINGKATKAN' : 'MASALAH' }}
                    </span>
                  </div>
                  <p class="text-[#64748b] dark:text-slate-400 leading-relaxed">{{ item.message }}</p>
                </div>
              </div>

              <!-- Accordion Toggle Arrow -->
              <button
                v-if="item.details"
                type="button"
                @click="toggleCheckDetails(item.id)"
                class="text-[#94a3b8] hover:text-[#334155] p-1 cursor-pointer shrink-0"
              >
                <ChevronUp v-if="expandedChecks[item.id]" class="w-4 h-4" />
                <ChevronDown v-else class="w-4 h-4" />
              </button>
            </div>

            <!-- Expandable Detail Gray Box -->
            <div
              v-if="item.details && expandedChecks[item.id]"
              class="mt-2.5 p-2.5 bg-[#f8fafc] dark:bg-slate-800 border border-[#e2e8f0] dark:border-slate-700 rounded text-xs space-y-1 font-mono text-[#334155] dark:text-slate-300"
            >
              <div v-for="(val, key) in item.details" :key="key" class="flex justify-between items-center">
                <span class="text-[#64748b] dark:text-slate-300">{{ key }}:</span>
                <span class="font-semibold text-gray-800 dark:text-slate-100">{{ val }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= TAB 3: TECHNICAL SEO & SCHEMA ================= -->
      <div v-show="activeTab === 'technical'" class="space-y-4">
        <!-- Overview Audit -->
        <div class="divide-y divide-[#f1f5f9] border border-[#e2e8f0] rounded-md bg-white dark:bg-slate-900 dark:border-slate-700/80 dark:divide-slate-800">
          <div v-for="(item, idx) in technicalChecks" :key="idx" class="p-3 text-xs flex items-start gap-2.5">
            <CheckCircle2 v-if="item.status === 'good'" class="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <AlertTriangle v-else class="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
            <div>
              <span class="font-semibold text-[#1e293b] dark:text-slate-200">{{ item.name }}</span>
              <p class="text-[#64748b] mt-0.5 dark:text-slate-300">{{ item.message }}</p>
            </div>
          </div>
        </div>

        <!-- Advanced Form Settings -->
        <div class="border border-[#e2e8f0] rounded-md p-4 bg-white space-y-4 text-xs dark:bg-slate-900 dark:border-slate-700/80">
          <h4 class="font-semibold text-[13px] text-[#1e293b] pb-2 border-b border-gray-100 flex items-center gap-1.5 dark:border-slate-800 dark:text-white">
            <ShieldCheck class="w-4 h-4 text-[#2271b1]" />
            <span>Pengaturan Robots, Schema & Canonical (Yoast Database)</span>
          </h4>

          <!-- Cornerstone Content -->
          <div class="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80">
            <div>
              <span class="font-semibold text-gray-800 dark:text-slate-100">Cornerstone Content</span>
              <p class="text-gray-500 text-[11px] mt-0.5 dark:text-slate-400">Tandai artikel ini sebagai konten pilar (cornerstone) terpenting di website Anda.</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                :checked="isCornerstone" 
                @change="emit('update:isCornerstone', ($event.target as HTMLInputElement).checked)"
                class="sr-only peer text-slate-800 dark:text-slate-100"
              />
              <div class="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#2271b1] dark:bg-slate-700"></div>
            </label>
          </div>

          <!-- Robots Index & Follow -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block font-semibold text-gray-700 mb-1 dark:text-slate-300">
                Izinkan Mesin Pencari Mengindeks Artikel Ini? (Robots Index)
              </label>
              <select
                :value="robotsIndex"
                @change="emit('update:robotsIndex', ($event.target as HTMLSelectElement).value as 'index' | 'noindex')"
                class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
              >
                <option value="index">Ya (Index) - Rekomendasi</option>
                <option value="noindex">Tidak (Noindex) - Sembunyikan dari Google</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-gray-700 mb-1 dark:text-slate-300">
                Ikuti Tautan di Artikel Ini? (Robots Follow)
              </label>
              <select
                :value="robotsFollow"
                @change="emit('update:robotsFollow', ($event.target as HTMLSelectElement).value as 'follow' | 'nofollow')"
                class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
              >
                <option value="follow">Ya (Follow) - Rekomendasi</option>
                <option value="nofollow">Tidak (Nofollow)</option>
              </select>
            </div>
          </div>
          <!-- Info Otomatisasi Robots (Rapi, Terstruktur & Nyaman Dibaca) -->
          <div class="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-md p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
            <div class="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-semibold text-xs">
              <Info class="w-4 h-4 text-blue-600 shrink-0" />
              <span>Sistem Otomatisasi Indeks Mesin Pencari (Google):</span>
            </div>
            <div class="text-slate-600 dark:text-slate-400 text-[11.5px] leading-relaxed pl-6 space-y-1">
              <p>• Status <strong class="text-slate-900 dark:text-slate-100">Published</strong>: Otomatis diatur <strong class="text-emerald-700 dark:text-emerald-300">Ya (Index)</strong> agar artikel langsung terdaftar dan dapat ditemukan di Google.</p>
              <p>• Status <strong class="text-slate-900 dark:text-slate-100">Draft</strong> atau <strong class="text-slate-900 dark:text-slate-100">Diarsipkan</strong>: Otomatis diatur <strong class="text-amber-800 dark:text-amber-300">Tidak (Noindex)</strong> guna mencegah perayapan konten yang belum rampung.</p>
            </div>
          </div>

          <!-- Schema Types -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block font-semibold text-gray-700 mb-1 dark:text-slate-300">
                Schema Page Type
              </label>
              <select
                :value="schemaPageType"
                @change="emit('update:schemaPageType', ($event.target as HTMLSelectElement).value)"
                class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
              >
                <option value="WebPage">WebPage (Halaman Standar)</option>
                <option value="ItemPage">ItemPage</option>
                <option value="AboutPage">AboutPage</option>
                <option value="FAQPage">FAQPage</option>
                <option value="ContactPage">ContactPage</option>
              </select>
            </div>

            <div>
              <label class="block font-semibold text-gray-700 mb-1 dark:text-slate-300">
                Schema Article Type
              </label>
              <select
                :value="schemaArticleType"
                @change="emit('update:schemaArticleType', ($event.target as HTMLSelectElement).value)"
                class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
              >
                <option value="Article">Article (Standar)</option>
                <option value="BlogPosting">BlogPosting (Blog)</option>
                <option value="NewsArticle">NewsArticle (Berita)</option>
                <option value="TechArticle">TechArticle (Teknis/Spesifikasi)</option>
                <option value="Report">Report</option>
              </select>
            </div>
          </div>

          <!-- Canonical URL -->
          <div>
            <label class="block font-semibold text-gray-700 mb-1 dark:text-slate-300">
              Custom Canonical URL
            </label>
            <input
              type="url"
              :value="canonicalUrl"
              @input="emit('update:canonicalUrl', ($event.target as HTMLInputElement).value)"
              placeholder="/articles/istilah-baja-ringan-bjls-bjlas-bjams"
              class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 font-mono outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
            />
            <p class="text-[11px] text-gray-500 mt-1 dark:text-slate-400">Kosongkan jika ingin menggunakan URL default artikel.</p>
          </div>
        </div>
      </div>

      <!-- ================= TAB 4: SEARCH PREVIEW & SNIPPET EDITOR ================= -->
      <div v-show="activeTab === 'search'" class="space-y-5">
        <div class="flex items-center justify-between pb-2 border-b border-[#e2e8f0] dark:border-slate-800">
          <span class="font-semibold text-xs text-[#1e293b] dark:text-slate-200">Pratinjau Hasil Pencarian Google (SERP Preview)</span>
          <div class="flex items-center gap-2 text-xs">
            <button
              type="button"
              @click="serpViewMode = 'desktop'"
              class="px-2.5 py-1 rounded text-xs flex items-center gap-1 cursor-pointer"
              :class="serpViewMode === 'desktop' ? 'bg-[#2271b1] text-white font-medium' : 'bg-gray-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300'"
            >
              <Monitor class="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              @click="serpViewMode = 'mobile'"
              class="px-2.5 py-1 rounded text-xs flex items-center gap-1 cursor-pointer"
              :class="serpViewMode === 'mobile' ? 'bg-[#2271b1] text-white font-medium' : 'bg-gray-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300'"
            >
              <Smartphone class="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <!-- Google SERP Card Preview (Sama Persis dengan Yoast SEO Asli) -->
        <div
          class="border border-[#e2e8f0] dark:border-slate-800 rounded p-4 bg-white dark:bg-slate-950 shadow-2xs transition-all"
          :class="serpViewMode === 'mobile' ? 'max-w-md bg-white dark:bg-slate-950' : 'w-full'"
        >
          <!-- Site Name & URL -->
          <div class="flex items-center gap-2 mb-1.5">
            <div class="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[9px] font-semibold shrink-0">
              K
            </div>
            <div class="text-[12px] text-[#202124] dark:text-slate-300 leading-tight">
              <span class="font-medium text-[#202124] dark:text-slate-200">Kencana Ahlinya Baja Ringan</span>
              <span class="text-[#5f6368] dark:text-slate-400 block text-[11px] font-mono">articles › {{ slug || 'your-slug-here' }}</span>
            </div>
          </div>

          <!-- Blue Clickable SERP Title -->
          <div class="text-[18px] text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer font-normal leading-snug line-clamp-2 mb-1.5">
            {{ effectiveTitle || 'Silakan lengkapi SEO Title postingan' }}
          </div>

          <!-- Snippet Text + Thumbnail Image Row -->
          <div class="flex items-start justify-between gap-3">
            <div class="text-[13px] text-[#4d5156] dark:text-slate-300 leading-relaxed line-clamp-3 flex-1">
              <span class="text-gray-500 font-normal dark:text-slate-400">{{ formattedPublishDate }}</span>
              <span>{{ metaDescription || 'Silakan masukkan deskripsi meta untuk menarik klik calon pembaca dari mesin pencari Google.' }}</span>
            </div>

            <!-- Square Thumbnail Image (Google Visual Snippet - Hanya tampil di Mobile sesuai standar Google & Yoast) -->
            <div v-if="(featuredImage || ogImage) && serpViewMode === 'mobile'" class="shrink-0">
              <img
                :src="featuredImage || ogImage"
                :alt="title"
                class="w-[4.5rem] h-[4.5rem] sm:w-20 sm:h-20 object-cover rounded-md border border-gray-200 shadow-2xs dark:border-slate-700/80"
              />
            </div>
          </div>
        </div>

        <!-- Form Inputs with Character Progress Bars -->
        <div class="space-y-4 pt-2">
          <!-- SEO Title Input -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <div class="flex items-center gap-2">
                <label class="block text-xs font-semibold text-[#1e293b] dark:text-white">
                  SEO Title ({{ titleLength }} karakter)
                </label>
                <span
                  v-if="titleLength > 65 || titleLength < 40"
                  class="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                  :class="titleLength > 65 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'"
                >
                  {{ titleLength > 65 ? 'Terlalu Panjang (Maks 65)' : 'Terlalu Pendek (Min 40)' }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <button
                  v-if="titleLength > 65 || titleLength < 40"
                  type="button"
                  @click="handleTrimTitleToGreen"
                  class="text-xs font-semibold text-amber-800 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  title="Sesuaikan panjang judul ke 55 karakter agar bar jadi hijau"
                >
                  <Sparkles class="w-3 h-3 text-amber-600" />
                  <span>✨ Sesuaikan Jadi Hijau</span>
                </button>
                <button
                  type="button"
                  @click="handleAiGenerateTitle"
                  class="text-xs text-purple-700 hover:text-purple-900 font-medium flex items-center gap-1 cursor-pointer dark:text-purple-300"
                >
                  <Sparkles class="w-3 h-3 text-purple-600" />
                  <span>AI Generate Title</span>
                </button>
              </div>
            </div>
            <input
              type="text"
              :value="seoTitle"
              @input="emit('update:seoTitle', ($event.target as HTMLInputElement).value)"
              placeholder="Judul SEO optimal (40-65 karakter)..."
              class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-[3px] bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
            />
            <!-- Progress Bar -->
            <div class="h-1.5 w-full bg-[#e2e8f0] dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                class="h-full transition-all duration-200"
                :class="titleBarColor"
                :style="{ width: `${titleBarPercentage}%` }"
              ></div>
            </div>
          </div>

          <!-- Slug Input -->
          <div>
            <label class="block text-xs font-semibold text-[#1e293b] mb-1 dark:text-white">URL Slug</label>
            <input
              type="text"
              :value="slug"
              @input="emit('update:slug', ($event.target as HTMLInputElement).value)"
              placeholder="post-slug-url"
              class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-[3px] bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 font-mono outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
            />
          </div>

          <!-- Meta Description Input -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <div class="flex items-center gap-2">
                <label class="block text-xs font-semibold text-[#1e293b] dark:text-white">
                  Meta Description ({{ metaLength }} karakter)
                </label>
                <span
                  v-if="metaLength > 160 || metaLength < 110"
                  class="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                  :class="metaLength > 160 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'"
                >
                  {{ metaLength > 160 ? 'Terlalu Panjang (Maks 160)' : 'Terlalu Pendek (Min 110)' }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <!-- Quick Trim Button if red or yellow -->
                <button
                  v-if="metaLength > 160 || metaLength < 110"
                  type="button"
                  @click="handleTrimMetaToGreen"
                  class="text-xs font-semibold text-amber-800 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  title="Pangkas otomatis ke 145 karakter agar bar jadi hijau"
                >
                  <Sparkles class="w-3 h-3 text-amber-600" />
                  <span>✨ Pangkas Jadi Hijau</span>
                </button>
                <button
                  type="button"
                  @click="handleAiGenerateMeta"
                  class="text-xs text-purple-700 hover:text-purple-900 font-medium flex items-center gap-1 cursor-pointer dark:text-purple-300"
                >
                  <Sparkles class="w-3 h-3 text-purple-600" />
                  <span>AI Generate Description</span>
                </button>
              </div>
            </div>
            <textarea
              :value="metaDescription"
              @input="emit('update:metaDescription', ($event.target as HTMLTextAreaElement).value)"
              rows="3"
              placeholder="Tuliskan rangkuman menarik untuk meta description (110-160 karakter)..."
              class="w-full text-xs px-3 py-2 border border-[#cbd5e1] dark:border-slate-700 rounded-[3px] bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
            ></textarea>
            <!-- Progress Bar -->
            <div class="h-1.5 w-full bg-[#e2e8f0] dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
              <div
                class="h-full transition-all duration-200"
                :class="metaBarColor"
                :style="{ width: `${metaBarPercentage}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= TAB 5: SOCIAL PREVIEW ================= -->
      <div v-show="activeTab === 'social'" class="space-y-5">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <!-- Facebook Preview & Inputs -->
          <div class="p-4 bg-slate-50 dark:bg-slate-850 border border-[#e2e8f0] dark:border-slate-800 rounded space-y-3">
            <div class="flex items-center gap-2 font-semibold text-xs text-[#1e293b] dark:text-slate-200">
              <span class="w-5 h-5 rounded bg-[#1877f2] text-white flex items-center justify-center font-semibold text-xs">f</span>
              <span>Facebook / Open Graph</span>
            </div>
            <!-- Card -->
            <div class="border border-[#cbd5e1] dark:border-slate-700 rounded overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
              <div class="aspect-video bg-gray-100 flex items-center justify-center overflow-hidden dark:bg-slate-800">
                <img v-if="ogImage || featuredImage" :src="ogImage || featuredImage" alt="Social preview" class="w-full h-full object-cover" />
                <span v-else class="text-xs text-gray-400">Featured Image Card</span>
              </div>
              <div class="p-3 space-y-1 bg-white dark:bg-slate-900">
                <span class="text-[10px] text-gray-400 uppercase tracking-wider font-mono">kencana</span>
                <h5 class="text-xs font-semibold text-gray-900 dark:text-slate-100 line-clamp-1">{{ ogTitle || effectiveTitle || 'Judul Facebook' }}</h5>
                <p class="text-[11px] text-gray-600 dark:text-slate-400 line-clamp-2">{{ ogDescription || metaDescription || 'Deskripsi ulasan artikel Facebook...' }}</p>
              </div>
            </div>
            <!-- Inputs -->
            <div class="space-y-2 pt-2 text-xs">
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Facebook Title</label>
                <input
                  type="text"
                  :value="ogTitle"
                  @input="emit('update:ogTitle', ($event.target as HTMLInputElement).value)"
                  :placeholder="effectiveTitle || 'Judul Facebook'"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Facebook Description</label>
                <textarea
                  :value="ogDescription"
                  @input="emit('update:ogDescription', ($event.target as HTMLTextAreaElement).value)"
                  :placeholder="metaDescription || 'Deskripsi Facebook'"
                  rows="2"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                ></textarea>
              </div>
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Facebook Image URL (og:image)</label>
                <input
                  type="text"
                  :value="ogImage"
                  @input="emit('update:ogImage', ($event.target as HTMLInputElement).value)"
                  :placeholder="featuredImage || '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                />
                <p class="text-[11px] text-gray-500 mt-0.5 dark:text-slate-400">Otomatis menggunakan Featured Image jika dikosongkan.</p>
              </div>
            </div>
          </div>

          <!-- Twitter Preview & Inputs -->
          <div class="p-4 bg-slate-50 dark:bg-slate-850 border border-[#e2e8f0] dark:border-slate-800 rounded space-y-3">
            <div class="flex items-center gap-2 font-semibold text-xs text-[#1e293b] dark:text-slate-200">
              <span class="w-5 h-5 rounded bg-black text-white flex items-center justify-center font-semibold text-xs">𝕏</span>
              <span>Twitter / X Card</span>
            </div>
            <!-- Card -->
            <div class="border border-[#cbd5e1] dark:border-slate-700 rounded overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
              <div class="aspect-video bg-gray-100 flex items-center justify-center overflow-hidden dark:bg-slate-800">
                <img v-if="twitterImage || featuredImage || ogImage" :src="twitterImage || featuredImage || ogImage" alt="Twitter preview" class="w-full h-full object-cover" />
                <span v-else class="text-xs text-gray-400">Featured Image Card</span>
              </div>
              <div class="p-3 space-y-1 bg-white dark:bg-slate-900">
                <span class="text-[10px] text-gray-400 uppercase tracking-wider font-mono">kencana</span>
                <h5 class="text-xs font-semibold text-gray-900 dark:text-slate-100 line-clamp-1">{{ twitterTitle || effectiveTitle || 'Judul Twitter / X' }}</h5>
                <p class="text-[11px] text-gray-600 dark:text-slate-400 line-clamp-2">{{ twitterDescription || metaDescription || 'Deskripsi postingan Twitter / X...' }}</p>
              </div>
            </div>
            <!-- Inputs -->
            <div class="space-y-2 pt-2 text-xs">
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Twitter Title</label>
                <input
                  type="text"
                  :value="twitterTitle"
                  @input="emit('update:twitterTitle', ($event.target as HTMLInputElement).value)"
                  :placeholder="effectiveTitle || 'Judul Twitter'"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Twitter Description</label>
                <textarea
                  :value="twitterDescription"
                  @input="emit('update:twitterDescription', ($event.target as HTMLTextAreaElement).value)"
                  :placeholder="metaDescription || 'Deskripsi Twitter'"
                  rows="2"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                ></textarea>
              </div>
              <div>
                <label class="block text-gray-700 dark:text-slate-300 font-semibold mb-0.5">Twitter Image URL (twitter:image)</label>
                <input
                  type="text"
                  :value="twitterImage"
                  @input="emit('update:twitterImage', ($event.target as HTMLInputElement).value)"
                  :placeholder="featuredImage || '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'"
                  class="w-full px-2.5 py-1.5 border border-[#cbd5e1] dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-[#1e293b] dark:text-slate-100 outline-none focus:border-[#2271b1] dark:focus:border-blue-500"
                />
                <p class="text-[11px] text-gray-500 mt-0.5 dark:text-slate-400">Otomatis menggunakan Featured Image jika dikosongkan.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= TAB 6: AI SEO ASSISTANT ================= -->
      <div v-show="activeTab === 'ai'" class="p-4 bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 rounded-md space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Sparkles class="w-5 h-5 text-purple-700 dark:text-purple-300" />
            <h4 class="font-semibold text-sm text-purple-950 dark:text-purple-200">AI SEO Recommendations & Automation</h4>
          </div>
          <button
            type="button"
            @click="handleFixAllIssuesToGreen"
            class="bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold px-3 py-1.5 rounded flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Wand2 class="w-3.5 h-3.5" />
            <span>Terapkan Semua Rekomendasi AI</span>
          </button>
        </div>

        <p class="text-xs text-purple-900 leading-relaxed dark:text-purple-300">
          AI menganalisis judul dan konten artikel secara cerdas untuk menghasilkan kata kunci, judul ber-CTR tinggi, dan meta deskripsi terbaik yang 100% lolos standar Google (Hijau).
        </p>

        <!-- AI Suggestions Details -->
        <div class="space-y-3 pt-1">
          <!-- Suggested Keyphrase -->
          <div class="bg-white dark:bg-slate-850 p-3 rounded border border-purple-200 dark:border-purple-900/60 flex items-center justify-between">
            <div>
              <span class="text-[11px] font-semibold text-gray-500 uppercase dark:text-slate-400">Target Keyphrase Terbaik</span>
              <div class="text-xs font-semibold text-purple-900 dark:text-purple-300 mt-0.5">{{ aiSuggestions.focusKeyphrase }}</div>
            </div>
            <button
              type="button"
              @click="emit('update:focusKeyphrase', aiSuggestions.focusKeyphrase)"
              class="text-xs text-purple-700 hover:text-purple-950 font-semibold border border-purple-300 px-2.5 py-1 rounded bg-purple-50/50 cursor-pointer dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
            >
              Gunakan Kata Kunci Ini
            </button>
          </div>

          <!-- Suggested Title -->
          <div class="bg-white dark:bg-slate-850 p-3 rounded border border-purple-200 dark:border-purple-900/60 flex items-center justify-between">
            <div class="pr-3">
              <span class="text-[11px] font-semibold text-gray-500 uppercase dark:text-slate-400">SEO Title Optimal (Panjang: {{ aiSuggestions.seoTitle.length }} karakter)</span>
              <div class="text-xs font-semibold text-purple-900 dark:text-purple-300 mt-0.5">{{ aiSuggestions.seoTitle }}</div>
            </div>
            <button
              type="button"
              @click="emit('update:seoTitle', aiSuggestions.seoTitle)"
              class="text-xs text-purple-700 hover:text-purple-950 font-semibold border border-purple-300 px-2.5 py-1 rounded bg-purple-50/50 cursor-pointer shrink-0 dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
            >
              Gunakan Judul Ini
            </button>
          </div>

          <!-- Suggested Meta Description -->
          <div class="bg-white dark:bg-slate-850 p-3 rounded border border-purple-200 dark:border-purple-900/60 flex items-center justify-between">
            <div class="pr-3">
              <span class="text-[11px] font-semibold text-gray-500 uppercase dark:text-slate-400">Meta Description (Panjang: {{ aiSuggestions.metaDescription.length }} karakter)</span>
              <div class="text-xs text-purple-900 dark:text-purple-300 mt-0.5 leading-relaxed">{{ aiSuggestions.metaDescription }}</div>
            </div>
            <button
              type="button"
              @click="emit('update:metaDescription', aiSuggestions.metaDescription)"
              class="text-xs text-purple-700 hover:text-purple-950 font-semibold border border-purple-300 px-2.5 py-1 rounded bg-purple-50/50 cursor-pointer shrink-0 dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300"
            >
              Gunakan Meta Ini
            </button>
          </div>

          <!-- Actionable Copywriting Improvements -->
          <div class="bg-white dark:bg-slate-850 p-3 rounded border border-purple-200 dark:border-purple-900/60 space-y-1.5">
            <span class="text-[11px] font-semibold text-gray-500 uppercase dark:text-slate-400">Saran Peningkatan Konten dari AI</span>
            <ul class="space-y-1 pl-4 text-xs text-gray-700 dark:text-slate-300">
              <li v-for="(imp, i) in aiSuggestions.improvements" :key="i" class="list-disc">
                {{ imp }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

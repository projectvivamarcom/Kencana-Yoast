<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Mail,
  Send,
  Sparkles,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Eraser,
  Code,
  ImagePlus,
  Loader2,
  LayoutTemplate,
  FileCode2,
  Plus,
  Trash2,
  Copy,
  Check,
  Monitor,
  Smartphone,
  Palette,
  Layers,
  ArrowUp,
  ArrowDown,
  Scissors,
  ChevronDown,
  History
} from 'lucide-vue-next'
import {
  subscriberCampaignService,
  type CreateCampaignPayload,
  type EmailImageBlock,
  type PromoCardItem,
  type SubscriberCampaign
} from '../../services/subscriberCampaignService'
import { subscriberService } from '../../services/subscriberService'
import FigmaImageSlicerModal from './components/FigmaImageSlicerModal.vue'

const route = useRoute()
const router = useRouter()

const logoUrl = `${import.meta.env.BASE_URL}images/logo/logo-kencana-white.png`

// Page data loading state
const isInitializing = ref(true)
const totalActiveSubscribers = ref(0)
const selectedSubscriberIds = ref<number[]>([])
const recentCampaigns = ref<SubscriberCampaign[]>([])

// Live Preview device toggle
const previewDevice = ref<'desktop' | 'mobile'>('desktop')

// Design Mode
const designMode = ref<'visual' | 'image_blocks' | 'custom_html'>('visual')
const headerColor = ref('#C8102E')
const presetColors = [
  { label: 'Merah Kencana', value: '#C8102E' },
  { label: 'Merah Gelap', value: '#991B1B' },
  { label: 'Hijau Segar', value: '#00B14F' },
  { label: 'Biru Korporat', value: '#1D4ED8' },
  { label: 'Slate Gelap', value: '#0F172A' }
]

// Form State
const selectedPreset = ref<'promo' | 'event' | 'product' | 'custom'>('promo')
const category = ref<string>('promo')
const isCustomCategory = ref(false)
const customCategory = ref('')
const categorySelect = computed<string>({
  get: () => (isCustomCategory.value ? '__custom' : category.value),
  set: (val) => {
    if (val === '__custom') {
      isCustomCategory.value = true
      category.value = customCategory.value.trim()
    } else {
      isCustomCategory.value = false
      category.value = val
    }
  }
})
watch(customCategory, (val) => {
  if (isCustomCategory.value) category.value = val.trim().slice(0, 50)
})

const title = ref('')
const previewText = ref('')
const heroImage = ref('')
const body = ref('')
const customHtml = ref('')
const ctaText = ref('')
const ctaUrl = ref('')
const promoSectionTitle = ref('Pilihan Terbaik untuk Proyek Anda')
const promoCards = ref<PromoCardItem[]>([])
const imageBlocks = ref<EmailImageBlock[]>([])

const figmaUrl = ref('')
const figmaSingleImage = ref(false)
const isImportingFigma = ref(false)
const figmaNotice = ref<{ type: 'success' | 'error'; message: string } | null>(null)
const showFigmaApiBox = ref(false)
const showSlicerModal = ref(false)
const slicerInitialFile = ref<File | null>(null)
const slicerFileInputRef = ref<HTMLInputElement | null>(null)

const showSenderSettings = ref(false)
const showBlockDetails = ref<Record<number, boolean>>({})
const showRecentPicker = ref(false)
const senderName = ref('KENCANA Baja Ringan')
const senderEmail = ref('noreply@kencanaindonesia.co.id')

// Target & Schedule
const targetType = ref<'all_active' | 'selected'>('all_active')
const scheduleMode = ref<'immediate' | 'scheduled'>('immediate')
const scheduledDateTime = ref('')

// Test Send State
const testEmail = ref('')
const isSendingTest = ref(false)
const testNotice = ref<{ type: 'success' | 'error'; message: string } | null>(null)

// Submission State
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const showConfirmModal = ref(false)

// Editor & Upload State
const isCodeView = ref(false)
const editorRef = ref<HTMLDivElement | null>(null)
const imageInputRef = ref<HTMLInputElement | null>(null)
const heroInputRef = ref<HTMLInputElement | null>(null)
const customAssetInputRef = ref<HTMLInputElement | null>(null)
const imageBlocksInputRef = ref<HTMLInputElement | null>(null)
const cardFileInputRefs = ref<(HTMLInputElement | null)[]>([])

const isUploadingImage = ref(false)
const isUploadingHero = ref(false)
const isUploadingCustomAsset = ref(false)
const isUploadingImageBlocks = ref(false)
const isDraggingImageBlocks = ref(false)
const uploadingCardIndex = ref<number | null>(null)
const uploadedAssets = ref<{ name: string; url: string }[]>([])
const copiedAssetUrl = ref<string | null>(null)

const toLocalDateTimeInput = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const minScheduleDateTime = computed(() => toLocalDateTimeInput(new Date()))

const presets = {
  promo: {
    category: 'promo' as const,
    title: 'Diskon Eksklusif Kencana: Hemat Spesial Hingga 20% untuk Baja Ringan SNI!',
    previewText: 'Nikmati potongan harga terbaik produk atap & truss Kencana untuk proyek hunian Anda.',
    ctaText: 'Klaim Diskon Sekarang',
    ctaUrl: 'https://kencanaindonesia.co.id/promo',
    body: `<p>Halo Sahabat Kencana,</p>
<p>Kabar gembira bagi Anda yang sedang merencanakan pembangunan maupun renovasi rumah impian! Kami mempersembahkan penawaran eksklusif:</p>
<blockquote style="border-left: 4px solid #C8102E; padding: 10px 14px; margin: 16px 0; background-color: #fef2f2; color: #475569;">
  <strong>DISKON HINGGA 20%</strong> untuk pemesanan produk Rangka Baja Ringan Truss, Reng, dan Atap Metal Kencana bergaransi resmi SNI.
</blockquote>
<p>Gunakan kode voucher berikut saat berkonsultasi atau bertransaksi di jaringan resmi Kencana:</p>
<p style="text-align: center; margin: 18px 0;">
  <span style="display: inline-block; background-color: #fff1f2; border: 2px dashed #e11d48; color: #e11d48; font-weight: 800; font-size: 18px; padding: 10px 24px; border-radius: 8px; letter-spacing: 2px;">KENCANAHEMAT20</span>
</p>`
  },
  event: {
    category: 'event' as const,
    title: 'Undangan Eksklusif: Kunjungi Booth Kencana di Expo Konstruksi & Bangunan 2026',
    previewText: 'Temui tim ahli konstruksi Kencana dan dapatkan suvenir spesial.',
    ctaText: 'Konfirmasi Kehadiran',
    ctaUrl: 'https://kencanaindonesia.co.id/event',
    body: `<p>Yth. Mitra &amp; Sahabat Kencana,</p>
<p>Kami mengundang Anda untuk mengunjungi booth resmi <strong>PT Kencana Maju Bersama</strong>:</p>
<ul>
  <li><strong>Acara:</strong> Indonesia Building &amp; Construction Expo 2026</li>
  <li><strong>Waktu:</strong> 10.00 - 20.00 WIB</li>
  <li><strong>Lokasi:</strong> Grand City Convention Hall, Surabaya</li>
</ul>`
  },
  product: {
    category: 'product' as const,
    title: 'Inovasi Terbaru Kencana: Rangkaian Profil Baja Ringan Generasi Mutakhir',
    previewText: 'Telah hadir decking dan reng berpresisi tinggi dengan proteksi anti-karat ganda.',
    ctaText: 'Lihat Katalog Produk',
    ctaUrl: 'https://kencanaindonesia.co.id/produk',
    body: `<p>Halo Sahabat Kencana,</p>
<p>PT Kencana Maju Bersama kembali memperkenalkan solusi struktural terbaru untuk proyek Anda:</p>
<ul>
  <li><strong>Ecodeck NT Profil Baru:</strong> Efisiensi bentang lebih lebar dengan bobot optimal</li>
  <li><strong>Coating Proteksi Ganda:</strong> Perlindungan ekstra terhadap kelembapan tinggi</li>
</ul>`
  },
  custom: {
    category: 'announcement' as const,
    title: '',
    previewText: '',
    ctaText: 'Kunjungi Website Kencana',
    ctaUrl: 'https://kencanaindonesia.co.id',
    body: `<p>Halo Sahabat Kencana,</p><p>Tuliskan isi pesan Anda di sini...</p><p>Salam hangat,<br><strong>PT Kencana Maju Bersama</strong></p>`
  }
}

const starterCustomHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Promo Spesial Kencana</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#334155;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f1f5f9">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background-color:#C8102E;padding:18px 26px;">
              <img src="/uploads/newsletter/samples/logo-kencana-white.png" alt="KENCANA" height="30" style="display:block;height:30px;width:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="padding:0;">
              <img src="/uploads/newsletter/samples/hero-promo.jpg" alt="Promo KENCANA" width="600" style="display:block;width:100%;height:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="padding:28px 24px;">
              <h1 style="margin:0 0 12px;font-size:22px;color:#C8102E;">Atap &amp; Rangka Kokoh dari KENCANA</h1>
              <p style="margin:0 0 18px;font-size:14px;line-height:1.6;">
                Halo <strong>{email}</strong>, nikmati penawaran spesial produk baja ringan SNI resmi untuk proyek Anda.
              </p>
              <a href="https://kencanaindonesia.co.id/produk" style="display:inline-block;background-color:#C8102E;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:8px;">
                LIHAT PRODUK KENCANA &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

const applyPreset = (key: 'promo' | 'event' | 'product' | 'custom') => {
  selectedPreset.value = key
  const p = presets[key]
  isCustomCategory.value = false
  customCategory.value = ''
  category.value = p.category
  title.value = p.title
  previewText.value = p.previewText
  ctaText.value = p.ctaText
  ctaUrl.value = p.ctaUrl
  body.value = p.body
  if (editorRef.value) {
    editorRef.value.innerHTML = p.body
  }
}

const populateFromCampaign = (camp: SubscriberCampaign) => {
  designMode.value =
    camp.design_mode === 'custom_html'
      ? 'custom_html'
      : camp.design_mode === 'image_blocks'
        ? 'image_blocks'
        : 'visual'
  headerColor.value = camp.header_color || '#C8102E'

  const standardCategories = ['promo', 'event', 'product', 'announcement']
  if (standardCategories.includes(camp.category)) {
    isCustomCategory.value = false
    customCategory.value = ''
    category.value = camp.category
  } else {
    isCustomCategory.value = true
    customCategory.value = camp.category
    category.value = camp.category
  }

  title.value = camp.title || ''
  previewText.value = camp.preview_text || ''
  heroImage.value = camp.hero_image || ''
  body.value = camp.body || ''
  customHtml.value = camp.custom_html || ''
  ctaText.value = camp.cta_text || ''
  ctaUrl.value = camp.cta_url || ''
  promoSectionTitle.value = camp.promo_section_title || 'Pilihan Terbaik untuk Proyek Anda'
  promoCards.value = Array.isArray(camp.promo_cards)
    ? camp.promo_cards.slice(0, 3).map((c) => ({
        image: c.image || '',
        title: c.title || '',
        url: c.url || 'https://kencanaindonesia.co.id/produk'
      }))
    : []
  imageBlocks.value = Array.isArray(camp.image_blocks)
    ? camp.image_blocks.slice(0, 12).map((b) =>
        Array.isArray(b.columns) && b.columns.length > 0
          ? {
              columns: b.columns.slice(0, 5).map((col) => ({
                image: col.image || '',
                url: col.url || '',
                alt: col.alt || '',
                width_pct: col.width_pct ?? null,
                detected_text: col.detected_text || ''
              }))
            }
          : {
              image: b.image || '',
              url: b.url || '',
              alt: b.alt || '',
              detected_text: b.detected_text || ''
            }
      )
    : []
  senderName.value = camp.sender_name || 'KENCANA Baja Ringan'
  senderEmail.value = camp.sender_email || 'noreply@kencanaindonesia.co.id'
  showRecentPicker.value = false

  if (editorRef.value) {
    editorRef.value.innerHTML = body.value
  }
}

onMounted(async () => {
  isInitializing.value = true

  const now = new Date()
  now.setMinutes(now.getMinutes() + 15)
  scheduledDateTime.value = toLocalDateTimeInput(now)

  const selectedParam = String(route.query.selected || '')
  if (selectedParam) {
    selectedSubscriberIds.value = selectedParam
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0)
    if (selectedSubscriberIds.value.length > 0) {
      targetType.value = 'selected'
    }
  }

  try {
    const [subsRes, campsRes] = await Promise.all([
      subscriberService.getSubscribers({ per_page: 1 }),
      subscriberCampaignService.getCampaigns({ per_page: 8 })
    ])
    totalActiveSubscribers.value = subsRes.stats.subscribed
    recentCampaigns.value = campsRes.data || []

    const duplicateId = parseInt(String(route.query.duplicate || ''), 10)
    if (!isNaN(duplicateId) && duplicateId > 0) {
      const camp = await subscriberCampaignService.getCampaign(duplicateId)
      populateFromCampaign(camp)
    } else {
      applyPreset('promo')
    }
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat data newsletter.'
    if (!title.value) applyPreset('promo')
  } finally {
    isInitializing.value = false
  }
})

// Shared Image Uploader
const uploadImageFile = async (file: File): Promise<string | null> => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    errorMessage.value = 'Format gambar harus JPG, PNG, WEBP, atau GIF.'
    return null
  }
  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Ukuran gambar maksimal 5MB.'
    return null
  }

  errorMessage.value = null
  try {
    const res = await subscriberCampaignService.uploadImage(file)
    const imageSrc = res.relative_url || res.url
    uploadedAssets.value.unshift({ name: file.name, url: imageSrc })
    return imageSrc
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal mengunggah gambar.'
    return null
  }
}

// Editor commands
const onEditorInput = () => {
  if (editorRef.value) body.value = editorRef.value.innerHTML
}
const formatDoc = (cmd: string, val: string | null = null) => {
  document.execCommand(cmd, false, val || undefined)
  if (editorRef.value) body.value = editorRef.value.innerHTML
}
const addLink = () => {
  const url = prompt('Masukkan tautan URL (contoh: https://kencanaindonesia.co.id):')
  if (url) formatDoc('createLink', url)
}
const insertVariable = (variable: string) => formatDoc('insertText', variable)
const triggerImageUpload = () => imageInputRef.value?.click()

const handleImageUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return

  isUploadingImage.value = true
  try {
    const imageSrc = await uploadImageFile(file)
    if (!imageSrc) return
    const imgHtml = `<p style="text-align: center; margin: 16px 0;"><img src="${imageSrc}" alt="Gambar Newsletter" style="max-width: 100%; height: auto; border-radius: 8px; display: inline-block;" /></p>`
    if (isCodeView.value) {
      body.value = `${body.value}\n${imgHtml}`
    } else if (editorRef.value) {
      editorRef.value.focus()
      const inserted = document.execCommand('insertHTML', false, imgHtml)
      if (!inserted) editorRef.value.innerHTML += imgHtml
      body.value = editorRef.value.innerHTML
    } else {
      body.value += imgHtml
    }
  } finally {
    isUploadingImage.value = false
  }
}

const handleHeroUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  isUploadingHero.value = true
  try {
    const imageSrc = await uploadImageFile(file)
    if (imageSrc) heroImage.value = imageSrc
  } finally {
    isUploadingHero.value = false
  }
}

const addPromoCard = () => {
  if (promoCards.value.length >= 3) return
  promoCards.value.push({ image: '', title: '', url: 'https://kencanaindonesia.co.id/produk' })
}
const removePromoCard = (index: number) => promoCards.value.splice(index, 1)
const triggerCardImageUpload = (index: number) => cardFileInputRefs.value[index]?.click()
const handleCardImageUpload = async (index: number, event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  uploadingCardIndex.value = index
  try {
    const imageSrc = await uploadImageFile(file)
    if (imageSrc && promoCards.value[index]) promoCards.value[index].image = imageSrc
  } finally {
    uploadingCardIndex.value = null
  }
}

const handleCustomAssetUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return
  isUploadingCustomAsset.value = true
  try {
    await uploadImageFile(file)
  } finally {
    isUploadingCustomAsset.value = false
  }
}

// Image Blocks (Figma / Canva)
const appendUploadedImageBlocks = async (files: FileList | File[]) => {
  const fileArray = Array.from(files)
  if (fileArray.length === 0) return
  const remainingSlots = 30 - imageBlocks.value.length
  if (remainingSlots <= 0) {
    errorMessage.value = 'Maksimal 30 baris gambar per email.'
    return
  }

  isUploadingImageBlocks.value = true
  try {
    for (const file of fileArray.slice(0, remainingSlots)) {
      const imageSrc = await uploadImageFile(file)
      if (imageSrc) {
        imageBlocks.value.push({
          image: imageSrc,
          url: '',
          alt: file.name.replace(/\.[^.]+$/, '')
        })
      }
    }
  } finally {
    isUploadingImageBlocks.value = false
  }
}

const handleImageBlocksUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return
  await appendUploadedImageBlocks(files)
  target.value = ''
}

const handleImageBlocksDrop = async (event: DragEvent) => {
  isDraggingImageBlocks.value = false
  const files = event.dataTransfer?.files
  if (!files || files.length === 0) return
  await appendUploadedImageBlocks(files)
}

const selectDesignMode = (mode: 'visual' | 'image_blocks' | 'custom_html') => {
  designMode.value = mode
  if (mode === 'image_blocks' && imageBlocks.value.length === 0 && ctaText.value === presets.promo.ctaText) {
    ctaText.value = ''
    ctaUrl.value = ''
  }
}

const quickLinkPresets = [
  { label: 'Beranda', url: 'https://kencanaindonesia.co.id' },
  { label: 'Produk', url: 'https://kencanaindonesia.co.id/produk' },
  { label: 'Cabang', url: 'https://kencanaindonesia.co.id/kontak' },
  { label: 'Kalkulator', url: 'https://kencanaindonesia.co.id/kalkulator-kencana' },
  { label: 'Promo', url: 'https://kencanaindonesia.co.id/promo' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@kencanaindonesia' },
  { label: 'Instagram', url: 'https://www.instagram.com/kencanaindonesia.id' },
  { label: 'YouTube', url: 'https://www.youtube.com/@KENCANABajaRingan' }
]

const openSlicerFromInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0] || null
  target.value = ''
  slicerInitialFile.value = file
  showSlicerModal.value = true
}

const handleSlicerApplied = (blocks: EmailImageBlock[]) => {
  imageBlocks.value = blocks
  if (ctaText.value === presets.promo.ctaText) {
    ctaText.value = ''
    ctaUrl.value = ''
  }
}

const importFromFigma = async () => {
  if (!figmaUrl.value.trim()) {
    figmaNotice.value = { type: 'error', message: 'Masukkan link Frame Figma terlebih dahulu.' }
    return
  }
  isImportingFigma.value = true
  figmaNotice.value = null
  errorMessage.value = null
  try {
    const res = await subscriberCampaignService.importFigma(figmaUrl.value.trim(), figmaSingleImage.value)
    imageBlocks.value = res.data.blocks || []
    if (!title.value.trim() || title.value === presets.promo.title) {
      title.value = res.data.frame_name || title.value
    }
    if (ctaText.value === presets.promo.ctaText) {
      ctaText.value = ''
      ctaUrl.value = ''
    }
    figmaNotice.value = { type: 'success', message: res.message }
  } catch (err: any) {
    figmaNotice.value = {
      type: 'error',
      message: err?.response?.data?.message || 'Gagal mengambil desain dari link Figma.'
    }
  } finally {
    isImportingFigma.value = false
  }
}

const addEmptyImageBlock = () => {
  if (imageBlocks.value.length >= 30) return
  imageBlocks.value.push({ image: '', url: '', alt: '' })
}

const addMultiColumnBlock = () => {
  if (imageBlocks.value.length >= 30) return
  imageBlocks.value.push({
    columns: [
      { image: '', url: 'https://kencanaindonesia.co.id/produk', alt: '' },
      { image: '', url: 'https://kencanaindonesia.co.id/produk', alt: '' }
    ]
  })
}

const addColumnToBlock = (rowIndex: number) => {
  const block = imageBlocks.value[rowIndex]
  if (!block?.columns || block.columns.length >= 10) return
  block.columns.push({ image: '', url: 'https://kencanaindonesia.co.id/produk', alt: '' })
}

const removeColumnFromBlock = (rowIndex: number, colIndex: number) => {
  const block = imageBlocks.value[rowIndex]
  if (!block?.columns) return
  block.columns.splice(colIndex, 1)
  if (block.columns.length === 1) {
    const remaining = block.columns[0]
    imageBlocks.value[rowIndex] = {
      image: remaining.image,
      url: remaining.url || '',
      alt: remaining.alt || ''
    }
  } else if (block.columns.length === 0) {
    imageBlocks.value.splice(rowIndex, 1)
  }
}

const moveImageBlock = (index: number, direction: -1 | 1) => {
  const targetIndex = index + direction
  if (targetIndex < 0 || targetIndex >= imageBlocks.value.length) return
  const updated = [...imageBlocks.value]
  const [moved] = updated.splice(index, 1)
  updated.splice(targetIndex, 0, moved)
  imageBlocks.value = updated
}

const removeImageBlock = (index: number) => imageBlocks.value.splice(index, 1)

const loadImageBlocksExample = () => {
  if (!title.value.trim()) title.value = 'Promo Spesial KENCANA Baja Ringan!'
  previewText.value = 'Cek penawaran material baja ringan SNI terbaru dari KENCANA.'
  imageBlocks.value = [
    {
      image: '/uploads/newsletter/samples/hero-promo.jpg',
      url: 'https://kencanaindonesia.co.id/promo',
      alt: 'Banner Utama Promo KENCANA'
    },
    {
      columns: [
        { image: '/uploads/newsletter/samples/card-ecodeck.jpg', url: 'https://kencanaindonesia.co.id/produk', alt: 'Ecodeck NT', width_pct: 33.33 },
        { image: '/uploads/newsletter/samples/card-kf620.jpg', url: 'https://kencanaindonesia.co.id/produk', alt: 'Furing KF 620', width_pct: 33.33 },
        { image: '/uploads/newsletter/samples/card-wiremesh.jpg', url: 'https://kencanaindonesia.co.id/kalkulator-kencana', alt: 'Wiremesh SNI', width_pct: 33.34 }
      ]
    }
  ]
  ctaText.value = ''
  ctaUrl.value = ''
}

const copyAssetUrl = async (url: string) => {
  try {
    await navigator.clipboard.writeText(url)
    copiedAssetUrl.value = url
    setTimeout(() => {
      if (copiedAssetUrl.value === url) copiedAssetUrl.value = null
    }, 1800)
  } catch {
    // ignore
  }
}

const insertImageIntoCustomHtml = (url: string) => {
  const tag = `<img src="${url}" alt="Asset Newsletter" style="display:block;width:100%;height:auto;border:0;" />`
  customHtml.value = customHtml.value ? `${customHtml.value}\n${tag}` : tag
}

const loadStarterCustomHtml = () => {
  if (customHtml.value.trim() && !confirm('Ganti isi HTML saat ini dengan contoh template?')) return
  customHtml.value = starterCustomHtml
  if (!title.value.trim()) title.value = 'Atap & Rangka Kokoh dari KENCANA!'
}

const loadVisualExample = () => {
  applyPreset('promo')
  headerColor.value = '#C8102E'
  heroImage.value = '/uploads/newsletter/samples/hero-promo.jpg'
  promoSectionTitle.value = 'Pilihan terbaik untuk proyek Anda'
  promoCards.value = [
    { image: '/uploads/newsletter/samples/card-ecodeck.jpg', title: 'Ecodeck NT', url: 'https://kencanaindonesia.co.id/produk' },
    { image: '/uploads/newsletter/samples/card-kf620.jpg', title: 'Furing KF 620', url: 'https://kencanaindonesia.co.id/produk' },
    { image: '/uploads/newsletter/samples/card-wiremesh.jpg', title: 'Wiremesh SNI', url: 'https://kencanaindonesia.co.id/produk' }
  ]
}

const setScheduleShortcut = (hoursFromNow: number) => {
  const d = new Date()
  d.setHours(d.getHours() + hoursFromNow)
  scheduledDateTime.value = toLocalDateTimeInput(d)
  scheduleMode.value = 'scheduled'
}

const setScheduleTomorrowMorning = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  scheduledDateTime.value = toLocalDateTimeInput(d)
  scheduleMode.value = 'scheduled'
}

const recipientCount = computed(() =>
  targetType.value === 'selected' ? selectedSubscriberIds.value.length : totalActiveSubscribers.value
)

const categoryBadgeText = computed(() => {
  const map: Record<string, string> = {
    promo: 'Promo Diskon',
    event: 'Undangan Acara',
    product: 'Produk Baru',
    announcement: 'Pengumuman'
  }
  return map[category.value] || category.value || 'Newsletter'
})

const validPromoCards = computed(() =>
  promoCards.value.filter((c) => c.image.trim() || c.title.trim())
)

const validImageBlocks = computed(() =>
  imageBlocks.value.filter((b) =>
    Array.isArray(b.columns) && b.columns.length > 0
      ? b.columns.some((col) => Boolean(col.image?.trim()))
      : Boolean(b.image?.trim())
  )
)

const previewCustomHtml = computed(() => {
  const raw = customHtml.value || '<p style="padding:24px;font-family:sans-serif;color:#64748b;">Belum ada kode HTML.</p>'
  return raw
    .replace(/\{email\}/g, 'pelanggan@example.com')
    .replace(/\{unsubscribe_url\}/g, '#unsubscribe-preview')
})

const buildContentPayload = () => ({
  title: title.value.trim(),
  category: category.value,
  design_mode: designMode.value,
  header_color: headerColor.value,
  preview_text: previewText.value?.trim() || undefined,
  hero_image: designMode.value === 'visual' ? heroImage.value?.trim() || undefined : undefined,
  body: designMode.value === 'visual' ? body.value : '',
  custom_html: designMode.value === 'custom_html' ? customHtml.value : undefined,
  cta_text: designMode.value !== 'custom_html' ? ctaText.value?.trim() || undefined : undefined,
  cta_url: designMode.value !== 'custom_html' ? ctaUrl.value?.trim() || undefined : undefined,
  promo_section_title:
    designMode.value === 'visual' && validPromoCards.value.length > 0
      ? promoSectionTitle.value?.trim() || undefined
      : undefined,
  promo_cards:
    designMode.value === 'visual' && validPromoCards.value.length > 0
      ? validPromoCards.value.map((c) => ({
          image: c.image.trim(),
          title: c.title.trim(),
          url: c.url.trim() || 'https://kencanaindonesia.co.id/produk'
        }))
      : undefined,
  image_blocks:
    designMode.value === 'image_blocks'
      ? validImageBlocks.value.map((b) =>
          Array.isArray(b.columns) && b.columns.length > 0
            ? {
                columns: b.columns
                  .filter((col) => col.image.trim())
                  .map((col) => ({
                    image: col.image.trim(),
                    url: col.url?.trim() || undefined,
                    alt: col.alt?.trim() || undefined,
                    width_pct: col.width_pct ?? undefined
                  }))
              }
            : {
                image: (b.image || '').trim(),
                url: b.url?.trim() || undefined,
                alt: b.alt?.trim() || undefined
              }
        )
      : undefined,
  sender_name: senderName.value?.trim() || undefined,
  sender_email: senderEmail.value?.trim() || undefined
})

const validateContent = (): string | null => {
  if (!title.value.trim()) return 'Judul email wajib diisi.'
  if (isCustomCategory.value && !customCategory.value.trim()) return 'Nama kategori wajib diisi.'
  if (designMode.value === 'visual') {
    if (!body.value.trim() || body.value === '<p><br></p>') return 'Isi pesan email tidak boleh kosong.'
  } else if (designMode.value === 'image_blocks') {
    if (validImageBlocks.value.length === 0) return 'Tambahkan minimal 1 gambar terlebih dahulu.'
  } else {
    if (!customHtml.value.trim()) return 'Kode HTML email tidak boleh kosong.'
  }
  return null
}

const sendTest = async () => {
  if (!testEmail.value || !testEmail.value.includes('@')) {
    testNotice.value = { type: 'error', message: 'Masukkan alamat email yang valid.' }
    return
  }
  const contentErr = validateContent()
  if (contentErr) {
    testNotice.value = { type: 'error', message: contentErr }
    return
  }

  isSendingTest.value = true
  testNotice.value = null
  try {
    await subscriberCampaignService.sendTestEmail({
      test_email: testEmail.value,
      ...buildContentPayload()
    })
    testNotice.value = {
      type: 'success',
      message: `Contoh email berhasil dikirim ke ${testEmail.value}. Silakan cek inbox Anda.`
    }
  } catch (err: any) {
    testNotice.value = {
      type: 'error',
      message: err?.response?.data?.message || 'Gagal mengirim contoh email.'
    }
  } finally {
    isSendingTest.value = false
  }
}

const handleOpenConfirm = () => {
  const contentErr = validateContent()
  if (contentErr) {
    errorMessage.value = contentErr
    return
  }
  if (scheduleMode.value === 'scheduled') {
    if (!scheduledDateTime.value) {
      errorMessage.value = 'Silakan pilih tanggal dan jam pengiriman.'
      return
    }
    const parsedSchedule = new Date(scheduledDateTime.value)
    if (isNaN(parsedSchedule.getTime())) {
      errorMessage.value = 'Format tanggal dan jam tidak valid.'
      return
    }
    if (parsedSchedule.getTime() < Date.now() - 60000) {
      errorMessage.value = 'Jadwal pengiriman harus lebih besar dari waktu sekarang.'
      return
    }
  }
  if (recipientCount.value === 0) {
    errorMessage.value = 'Belum ada penerima aktif untuk menerima email ini.'
    return
  }
  errorMessage.value = null
  showConfirmModal.value = true
}

const submitCampaign = async () => {
  isSubmitting.value = true
  errorMessage.value = null
  try {
    const payload: CreateCampaignPayload = {
      ...buildContentPayload(),
      target_type: targetType.value,
      target_ids: targetType.value === 'selected' ? selectedSubscriberIds.value : undefined,
      send_immediately: scheduleMode.value === 'immediate',
      scheduled_at: scheduleMode.value === 'scheduled' ? new Date(scheduledDateTime.value).toISOString() : undefined
    }

    const res = await subscriberCampaignService.createCampaign(payload)
    showConfirmModal.value = false
    router.push({
      path: '/subscribers',
      query: {
        tab: 'campaigns',
        notice: res.data.status === 'sent' ? 'sent' : 'scheduled',
        sent_count: String(res.data.total_sent || 0)
      }
    })
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memproses broadcast newsletter.'
    showConfirmModal.value = false
  } finally {
    isSubmitting.value = false
  }
}

const saveAsDraft = async () => {
  isSubmitting.value = true
  errorMessage.value = null
  try {
    const payload: any = {
      ...buildContentPayload(),
      target_type: targetType.value,
      target_ids: targetType.value === 'selected' ? selectedSubscriberIds.value : undefined,
      is_draft: true,
    }
    await subscriberCampaignService.createCampaign(payload)
    showConfirmModal.value = false
    router.push({
      path: '/subscribers',
      query: {
        tab: 'campaigns',
        notice: 'draft',
      }
    })
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan draft newsletter.'
    showConfirmModal.value = false
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="space-y-5 pb-10">
    <!-- Top Sticky Bar -->
    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="router.push({ path: '/subscribers', query: { tab: 'campaigns' } })"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>

        <div>
          <h1 class="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            Buat Broadcast Newsletter
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Isi di sebelah kiri, tampilan email langsung muncul di kanan.
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <!-- Reuse from past campaign -->
        <div class="relative" v-if="recentCampaigns.length > 0">
          <button
            type="button"
            @click="showRecentPicker = !showRecentPicker"
            class="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <History class="w-3.5 h-3.5 text-slate-500" />
            <span>Pakai Template Lama</span>
            <ChevronDown class="w-3.5 h-3.5 text-slate-400" />
          </button>

          <div
            v-if="showRecentPicker"
            class="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-40 max-h-72 overflow-y-auto"
          >
            <div class="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Pilih dari riwayat sebelumnya
            </div>
            <button
              v-for="camp in recentCampaigns"
              :key="camp.id"
              type="button"
              @click="populateFromCampaign(camp)"
              class="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs transition cursor-pointer border-t border-slate-100 dark:border-slate-800"
            >
              <p class="font-semibold text-slate-800 dark:text-slate-100 truncate">{{ camp.title }}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">
                {{ camp.design_mode === 'image_blocks' ? 'Desain Gambar' : (camp.design_mode === 'custom_html' ? 'Kode HTML' : 'Template Siap Pakai') }}
              </p>
            </button>
          </div>
        </div>

        <button
          type="button"
          @click="handleOpenConfirm"
          :disabled="isSubmitting || isInitializing"
          class="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-xl bg-[#C8102E] hover:bg-red-700 text-white transition shadow-xs cursor-pointer disabled:opacity-60"
        >
          <component :is="scheduleMode === 'immediate' ? Send : Calendar" class="w-3.5 h-3.5" />
          <span>{{ scheduleMode === 'immediate' ? `Kirim (${recipientCount})` : `Jadwalkan (${recipientCount})` }}</span>
        </button>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="errorMessage" class="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
      <AlertCircle class="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
      <div class="flex-1">{{ errorMessage }}</div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="isInitializing" class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-16 text-center space-y-3">
      <Loader2 class="w-6 h-6 animate-spin text-[#C8102E] mx-auto" />
      <p class="text-xs text-slate-500">Menyiapkan ruang kerja newsletter...</p>
    </div>

    <!-- SPLIT-SCREEN STUDIO: LEFT EDITOR / RIGHT STICKY PREVIEW -->
    <div v-else class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

      <!-- LEFT: COMPOSER (7 cols) -->
      <div class="xl:col-span-7 space-y-5">

        <!-- 1. Info Singkat -->
        <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              1. Informasi Email
            </span>
            <button
              type="button"
              @click="showSenderSettings = !showSenderSettings"
              class="text-[11px] font-medium text-slate-500 hover:text-[#C8102E] cursor-pointer"
            >
              {{ showSenderSettings ? 'Tutup pengirim' : `Pengirim: ${senderName} • Ubah` }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Judul Email (Subjek) <span class="text-red-500">*</span>
              </label>
              <input
                v-model="title"
                type="text"
                placeholder="Contoh: Promo Spesial Baja Ringan Kencana"
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 focus:border-[#C8102E]"
              />
            </div>

            <div v-if="designMode !== 'custom_html'">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Ringkasan di Inbox (Opsional)
              </label>
              <input
                v-model="previewText"
                type="text"
                placeholder="Teks singkat di sebelah judul..."
                class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 focus:border-[#C8102E]"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Kategori</label>
              <select
                v-model="categorySelect"
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-800 dark:text-slate-100"
              >
                <option value="promo">🏷️ Promo &amp; Diskon</option>
                <option value="event">🎪 Acara &amp; Kegiatan</option>
                <option value="product">🚀 Produk &amp; Katalog</option>
                <option value="announcement">📢 Pengumuman</option>
                <option value="__custom">✏️ Lainnya (Tulis Sendiri)</option>
              </select>
              <input
                v-if="isCustomCategory"
                v-model="customCategory"
                type="text"
                maxlength="50"
                placeholder="Tulis nama kategori..."
                class="mt-2 w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Kirim Kepada</label>
              <div class="flex flex-wrap items-center gap-4 pt-2">
                <label class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input type="radio" v-model="targetType" value="all_active" class="text-[#C8102E] focus:ring-[#C8102E]/20" />
                  <span>Semua aktif ({{ totalActiveSubscribers }})</span>
                </label>
                <label v-if="selectedSubscriberIds.length > 0" class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input type="radio" v-model="targetType" value="selected" class="text-[#C8102E] focus:ring-[#C8102E]/20" />
                  <span>Terpilih ({{ selectedSubscriberIds.length }})</span>
                </label>
              </div>
            </div>
          </div>

          <div v-if="showSenderSettings" class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Nama Pengirim</label>
              <input v-model="senderName" type="text" class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Email Balasan</label>
              <input v-model="senderEmail" type="email" class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
            </div>
          </div>
        </div>

        <!-- 2. Cara Membuat Desain & Isi Email -->
        <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
          <div class="space-y-3">
            <span class="block text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              2. Isi &amp; Desain Email
            </span>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                @click="selectDesignMode('visual')"
                class="flex items-start gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'visual'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'"
              >
                <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'visual' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'">
                  <LayoutTemplate class="w-3.5 h-3.5" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Template Siap Pakai</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Isi teks, banner &amp; tombol</p>
                </div>
              </button>

              <button
                type="button"
                @click="selectDesignMode('image_blocks')"
                class="flex items-start gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'image_blocks'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'"
              >
                <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'image_blocks' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'">
                  <Layers class="w-3.5 h-3.5" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Dari Desain Gambar</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Upload / potong dari Figma</p>
                </div>
              </button>

              <button
                type="button"
                @click="selectDesignMode('custom_html')"
                class="flex items-start gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'custom_html'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'"
              >
                <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'custom_html' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'">
                  <FileCode2 class="w-3.5 h-3.5" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Kode HTML</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">File HTML jadi</p>
                </div>
              </button>
            </div>
          </div>

          <!-- MODE A: TEMPLATE SIAP PAKAI -->
          <div v-if="designMode === 'visual'" class="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <!-- Preset & Theme Color -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  v-for="item in [
                    { key: 'promo', label: 'Promo' },
                    { key: 'event', label: 'Acara' },
                    { key: 'product', label: 'Produk' },
                    { key: 'custom', label: 'Kosong' }
                  ]"
                  :key="item.key"
                  type="button"
                  @click="applyPreset(item.key as any)"
                  class="px-2.5 py-1 text-xs rounded-lg border transition cursor-pointer"
                  :class="selectedPreset === item.key
                    ? 'border-[#C8102E] bg-red-50/60 text-[#C8102E] font-semibold'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'"
                >
                  {{ item.label }}
                </button>
                <button
                  type="button"
                  @click="loadVisualExample"
                  class="px-2.5 py-1 text-xs font-medium rounded-lg text-[#C8102E] hover:bg-red-50 cursor-pointer"
                >
                  ✨ Isi Contoh Lengkap
                </button>
              </div>

              <div class="flex items-center gap-1.5">
                <Palette class="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                <button
                  v-for="c in presetColors"
                  :key="c.value"
                  type="button"
                  @click="headerColor = c.value"
                  :title="c.label"
                  class="w-5 h-5 rounded-full border-2 cursor-pointer transition"
                  :style="{ backgroundColor: c.value }"
                  :class="headerColor.toUpperCase() === c.value ? 'border-slate-900 dark:border-white scale-110' : 'border-white dark:border-slate-700'"
                ></button>
                <input v-model="headerColor" type="color" class="w-5 h-5 p-0 border-0 rounded cursor-pointer bg-transparent" />
              </div>
            </div>

            <!-- Banner Atas -->
            <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">Gambar Banner Atas (Opsional)</span>
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    @click="heroInputRef?.click()"
                    :disabled="isUploadingHero"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    <Loader2 v-if="isUploadingHero" class="w-3.5 h-3.5 animate-spin" />
                    <ImagePlus v-else class="w-3.5 h-3.5" />
                    <span>{{ heroImage ? 'Ganti Gambar' : 'Upload Banner' }}</span>
                  </button>
                  <button
                    v-if="heroImage"
                    type="button"
                    @click="heroImage = ''"
                    class="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                  <input ref="heroInputRef" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleHeroUpload" />
                </div>
              </div>
              <div v-if="heroImage" class="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 max-h-40 bg-white">
                <img :src="heroImage" alt="Banner" class="w-full h-full object-cover max-h-40" />
              </div>
            </div>

            <!-- Rich Text Editor -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-semibold text-slate-700 dark:text-slate-200">Isi Pesan <span class="text-red-500">*</span></label>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="insertVariable('{email}')"
                    class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
                    title="Otomatis terisi email penerima"
                  >
                    + Email Penerima
                  </button>
                  <button
                    type="button"
                    @click="isCodeView = !isCodeView"
                    class="text-[11px] text-slate-400 hover:text-slate-700 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Code class="w-3 h-3" /> {{ isCodeView ? 'Mode Teks' : 'HTML' }}
                  </button>
                </div>
              </div>

              <div class="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                <div v-if="!isCodeView" class="p-1.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1 text-slate-600 dark:text-slate-300">
                  <button type="button" @click="formatDoc('bold')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><Bold class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="formatDoc('italic')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><Italic class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="formatDoc('underline')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><Underline class="w-3.5 h-3.5" /></button>
                  <div class="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>
                  <button type="button" @click="formatDoc('insertUnorderedList')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><List class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="formatDoc('insertOrderedList')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><ListOrdered class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="formatDoc('formatBlock', '<blockquote>')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><Quote class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="addLink" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"><LinkIcon class="w-3.5 h-3.5" /></button>
                  <button type="button" @click="triggerImageUpload" :disabled="isUploadingImage" class="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer text-xs">
                    <Loader2 v-if="isUploadingImage" class="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                    <ImagePlus v-else class="w-3.5 h-3.5 text-[#C8102E]" />
                    <span>Sisipkan Gambar</span>
                  </button>
                  <input ref="imageInputRef" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleImageUpload" />
                  <button type="button" @click="formatDoc('removeFormat')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer ml-auto"><Eraser class="w-3.5 h-3.5" /></button>
                </div>

                <div
                  v-if="!isCodeView"
                  ref="editorRef"
                  contenteditable="true"
                  @input="onEditorInput"
                  class="p-4 text-xs min-h-[170px] max-h-[300px] overflow-y-auto outline-none leading-relaxed text-slate-800 dark:text-slate-100 prose prose-sm dark:prose-invert max-w-none"
                  v-html="body"
                ></div>
                <textarea
                  v-else
                  v-model="body"
                  class="w-full p-4 text-xs font-mono min-h-[170px] outline-none bg-slate-900 text-slate-100 resize-y"
                ></textarea>
              </div>
            </div>

            <!-- Tombol Aksi -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30">
              <div>
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Teks Tombol Utama</label>
                <input v-model="ctaText" type="text" placeholder="Contoh: Klaim Diskon Sekarang" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
              <div>
                <label class="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Link Tujuan Tombol</label>
                <input v-model="ctaUrl" type="url" placeholder="https://kencanaindonesia.co.id/promo" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
            </div>

            <!-- Kartu Produk Tambahan -->
            <div class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">Kartu Produk Tambahan (Opsional, maks 3)</span>
                <button
                  type="button"
                  @click="addPromoCard"
                  :disabled="promoCards.length >= 3"
                  class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 cursor-pointer disabled:opacity-40"
                >
                  <Plus class="w-3.5 h-3.5" /> Tambah Kartu
                </button>
              </div>

              <div v-if="promoCards.length > 0" class="space-y-2.5">
                <input v-model="promoSectionTitle" type="text" placeholder="Judul bagian produk..." class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div v-for="(card, idx) in promoCards" :key="idx" class="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2">
                    <div class="flex items-center justify-between text-[11px] font-semibold">
                      <span>Kartu {{ idx + 1 }}</span>
                      <button type="button" @click="removePromoCard(idx)" class="text-red-500 cursor-pointer"><Trash2 class="w-3.5 h-3.5" /></button>
                    </div>
                    <img v-if="card.image" :src="card.image" class="w-full h-20 object-cover rounded border border-slate-200" />
                    <button type="button" @click="triggerCardImageUpload(idx)" class="w-full py-1 text-[11px] rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer">
                      {{ uploadingCardIndex === idx ? 'Mengunggah...' : 'Upload Foto' }}
                    </button>
                    <input :ref="(el) => (cardFileInputRefs[idx] = el as HTMLInputElement | null)" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleCardImageUpload(idx, $event)" />
                    <input v-model="card.title" type="text" placeholder="Nama produk..." class="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
                    <input v-model="card.url" type="url" placeholder="Link produk..." class="w-full px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- MODE B: DARI DESAIN GAMBAR (FIGMA / CANVA) -->
          <div v-else-if="designMode === 'image_blocks'" class="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <!-- Primary Action: Cut 1 full image OR Drop multiple slices -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                @click="slicerFileInputRef?.click()"
                class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:border-[#C8102E] text-left transition cursor-pointer space-y-1.5"
              >
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-[#C8102E]">
                  <Scissors class="w-4 h-4" />
                  <span>Upload Gambar &amp; Pasang Area Link</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">
                  Upload 1 gambar utuh dari Figma/Canva, lalu tarik kotak di atas tombol, produk &amp; ikon footer agar bisa diklik.
                </p>
                <input ref="slicerFileInputRef" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="openSlicerFromInput" />
              </button>

              <div
                @dragover.prevent="isDraggingImageBlocks = true"
                @dragleave.prevent="isDraggingImageBlocks = false"
                @drop.prevent="handleImageBlocksDrop"
                @click="imageBlocksInputRef?.click()"
                class="p-4 rounded-xl border-2 border-dashed text-left transition cursor-pointer space-y-1.5"
                :class="isDraggingImageBlocks ? 'border-[#C8102E] bg-red-50/40' : 'border-slate-300 dark:border-slate-700 hover:border-[#C8102E]'"
              >
                <div class="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <Loader2 v-if="isUploadingImageBlocks" class="w-4 h-4 animate-spin text-[#C8102E]" />
                  <ImagePlus v-else class="w-4 h-4 text-[#C8102E]" />
                  <span>{{ isUploadingImageBlocks ? 'Mengunggah...' : 'Tarik Potongan Gambar ke Sini' }}</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">
                  Jika sudah punya beberapa file potongan gambar, pilih sekaligus di sini.
                </p>
                <input ref="imageBlocksInputRef" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleImageBlocksUpload" />
              </div>
            </div>

            <!-- Quick Actions row -->
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Susunan Bagian ({{ imageBlocks.length }})
              </span>
              <div class="flex items-center gap-1.5">
                <button type="button" @click="loadImageBlocksExample" class="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-[#C8102E] cursor-pointer">
                  ✨ Contoh
                </button>
                <button type="button" @click="addEmptyImageBlock" :disabled="imageBlocks.length >= 30" class="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer">
                  + 1 Bagian
                </button>
                <button type="button" @click="addMultiColumnBlock" :disabled="imageBlocks.length >= 30" class="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 cursor-pointer">
                  + Sejajar
                </button>
              </div>
            </div>

            <!-- Image Rows List -->
            <div v-if="imageBlocks.length > 0" class="space-y-3">
              <div
                v-for="(block, idx) in imageBlocks"
                :key="idx"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                      Bagian {{ idx + 1 }}
                    </span>
                    <span class="text-[11px] text-slate-500">
                      {{ block.columns && block.columns.length > 0 ? `${block.columns.length} gambar sejajar` : '1 gambar penuh' }}
                    </span>
                  </div>
                  <div class="flex items-center gap-1">
                    <button v-if="!block.columns" type="button" @click="showBlockDetails[idx] = !showBlockDetails[idx]" class="px-2 py-1 text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer">
                      {{ showBlockDetails[idx] ? 'Tutup detail' : 'Detail' }}
                    </button>
                    <button v-if="block.columns && block.columns.length < 10" type="button" @click="addColumnToBlock(idx)" class="px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-white hover:bg-slate-100 cursor-pointer">
                      + Kolom
                    </button>
                    <button type="button" @click="moveImageBlock(idx, -1)" :disabled="idx === 0" class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowUp class="w-3.5 h-3.5" /></button>
                    <button type="button" @click="moveImageBlock(idx, 1)" :disabled="idx === imageBlocks.length - 1" class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-30 cursor-pointer"><ArrowDown class="w-3.5 h-3.5" /></button>
                    <button type="button" @click="removeImageBlock(idx)" class="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"><Trash2 class="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                <!-- Multi-Column -->
                <div v-if="block.columns && block.columns.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <div v-for="(col, cIdx) in block.columns" :key="cIdx" class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2">
                    <div class="flex items-center justify-between text-[11px] font-semibold">
                      <span>Kolom {{ cIdx + 1 }}</span>
                      <button type="button" @click="removeColumnFromBlock(idx, cIdx)" class="text-red-500 cursor-pointer"><Trash2 class="w-3 h-3" /></button>
                    </div>
                    <div class="h-16 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                      <img v-if="col.image" :src="col.image" class="max-h-full max-w-full object-contain" />
                      <span v-else class="text-[11px] text-slate-400">Kosong</span>
                    </div>
                    <input v-model="col.url" type="url" placeholder="Link saat diklik..." class="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
                    <div class="flex flex-wrap gap-1">
                      <button v-for="preset in quickLinkPresets" :key="preset.label" type="button" @click="col.url = preset.url" class="px-1.5 py-0.5 text-[10px] rounded border border-slate-200 hover:bg-slate-100 cursor-pointer">
                        {{ preset.label }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Single Column -->
                <div v-else class="flex flex-col sm:flex-row gap-3 items-start">
                  <div class="w-full sm:w-28 h-20 rounded-lg border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                    <img v-if="block.image" :src="block.image" class="w-full h-full object-contain" />
                    <span v-else class="text-[11px] text-slate-400">Kosong</span>
                  </div>
                  <div class="flex-1 w-full space-y-1.5">
                    <input v-model="block.url" type="url" placeholder="Link saat gambar diklik (opsional, https://...)" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                    <div class="flex flex-wrap items-center gap-1">
                      <span class="text-[10px] text-slate-400 mr-1">Tujuan cepat:</span>
                      <button v-for="preset in quickLinkPresets" :key="preset.label" type="button" @click="block.url = preset.url" class="px-2 py-0.5 text-[10px] rounded border border-slate-200 bg-white hover:bg-slate-100 cursor-pointer">
                        {{ preset.label }}
                      </button>
                      <button v-if="block.url" type="button" @click="block.url = ''" class="px-2 py-0.5 text-[10px] text-red-500 hover:bg-red-50 rounded cursor-pointer">Kosongkan</button>
                    </div>
                    <div v-if="showBlockDetails[idx]" class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <input v-model="block.alt" type="text" placeholder="Keterangan gambar..." class="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white" />
                      <input v-model="block.image" type="text" placeholder="URL / path gambar..." class="w-full px-2.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 bg-white text-slate-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Optional Bottom CTA -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30">
              <input v-model="ctaText" type="text" placeholder="Tombol tambahan di bawah (opsional)..." class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              <input v-model="ctaUrl" type="url" placeholder="Link tombol (https://...)" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </div>

            <!-- Quiet optional Figma API link -->
            <div>
              <button type="button" @click="showFigmaApiBox = !showFigmaApiBox" class="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer">
                <ChevronDown class="w-3.5 h-3.5 transition-transform" :class="showFigmaApiBox ? 'rotate-180' : ''" />
                <span>Opsi lanjutan: Ambil langsung lewat link Figma (khusus akun berbayar)</span>
              </button>
              <div v-if="showFigmaApiBox" class="mt-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 space-y-2">
                <div class="flex gap-2">
                  <input v-model="figmaUrl" type="url" placeholder="https://www.figma.com/design/...?node-id=..." class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white" />
                  <button type="button" @click="importFromFigma" :disabled="isImportingFigma" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white cursor-pointer">
                    {{ isImportingFigma ? 'Mengambil...' : 'Ambil' }}
                  </button>
                </div>
                <label class="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input type="checkbox" v-model="figmaSingleImage" class="rounded text-[#C8102E]" />
                  <span>Ambil sebagai 1 gambar utuh</span>
                </label>
                <div v-if="figmaNotice" class="p-2 rounded-lg text-xs" :class="figmaNotice.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'">
                  {{ figmaNotice.message }}
                </div>
              </div>
            </div>
          </div>

          <!-- MODE C: KODE HTML -->
          <div v-else class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
              <span class="text-xs text-slate-600">Upload aset gambar agar otomatis mendapat URL siap pakai:</span>
              <div class="flex items-center gap-2">
                <button type="button" @click="customAssetInputRef?.click()" :disabled="isUploadingCustomAsset" class="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white cursor-pointer">
                  {{ isUploadingCustomAsset ? 'Mengunggah...' : 'Upload Gambar' }}
                </button>
                <button type="button" @click="loadStarterCustomHtml" class="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 cursor-pointer">
                  Contoh HTML
                </button>
                <input ref="customAssetInputRef" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleCustomAssetUpload" />
              </div>
            </div>

            <div v-if="uploadedAssets.length > 0" class="space-y-1">
              <div v-for="asset in uploadedAssets" :key="asset.url" class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
                <span class="truncate font-mono text-slate-600">{{ asset.url }}</span>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" @click="copyAssetUrl(asset.url)" class="px-2 py-0.5 rounded border border-slate-200 bg-white cursor-pointer">
                    <Check v-if="copiedAssetUrl === asset.url" class="w-3 h-3 text-emerald-600 inline" />
                    <Copy v-else class="w-3 h-3 inline" /> Salin
                  </button>
                  <button type="button" @click="insertImageIntoCustomHtml(asset.url)" class="px-2 py-0.5 rounded bg-[#C8102E] text-white cursor-pointer">+ &lt;img&gt;</button>
                </div>
              </div>
            </div>

            <textarea
              v-model="customHtml"
              rows="12"
              placeholder="Tempel kode HTML lengkap di sini..."
              class="w-full p-4 text-xs font-mono rounded-xl border border-slate-200 bg-slate-900 text-slate-100 outline-none resize-y"
            ></textarea>
          </div>
        </div>

        <!-- 3. Waktu Kirim & Kirim Contoh -->
        <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Clock class="w-4 h-4 text-[#C8102E]" />
                3. Waktu Pengiriman
              </span>
              <span class="text-[11px] text-slate-400">WIB</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition" :class="scheduleMode === 'immediate' ? 'border-[#C8102E] bg-red-50/30' : 'border-slate-200 dark:border-slate-700'">
                <input type="radio" v-model="scheduleMode" value="immediate" class="mt-0.5 text-[#C8102E]" />
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Kirim Sekarang</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Langsung dikirim ke {{ recipientCount }} pelanggan.</p>
                </div>
              </label>

              <label class="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition" :class="scheduleMode === 'scheduled' ? 'border-[#C8102E] bg-red-50/30' : 'border-slate-200 dark:border-slate-700'">
                <input type="radio" v-model="scheduleMode" value="scheduled" class="mt-0.5 text-[#C8102E]" />
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Jadwalkan Nanti</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Terkirim otomatis sesuai jadwal.</p>
                </div>
              </label>
            </div>

            <div v-if="scheduleMode === 'scheduled'" class="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
              <input v-model="scheduledDateTime" type="datetime-local" :min="minScheduleDateTime" class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold" />
              <div class="flex items-center gap-1.5">
                <button type="button" @click="setScheduleShortcut(1)" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer">+1 Jam</button>
                <button type="button" @click="setScheduleShortcut(3)" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer">+3 Jam</button>
                <button type="button" @click="setScheduleTomorrowMorning" class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer">Besok 09:00</button>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div>
              <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Mail class="w-4 h-4 text-[#C8102E]" />
                Kirim Contoh ke Email Anda Dulu
              </span>
              <p class="text-[11px] text-slate-500 mt-0.5">Cek hasil aslinya di inbox Anda sebelum dikirim ke semua pelanggan.</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input v-model="testEmail" type="email" placeholder="Masukkan alamat email Anda..." class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" />
              <button type="button" @click="sendTest" :disabled="isSendingTest" class="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer disabled:opacity-60 shrink-0">
                {{ isSendingTest ? 'Mengirim...' : 'Kirim Contoh' }}
              </button>
            </div>
            <div v-if="testNotice" class="p-2.5 rounded-xl text-xs flex items-center gap-2" :class="testNotice.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'">
              <CheckCircle2 v-if="testNotice.type === 'success'" class="w-4 h-4 shrink-0" />
              <AlertCircle v-else class="w-4 h-4 shrink-0" />
              <span>{{ testNotice.message }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: STICKY LIVE PREVIEW (5 cols) -->
      <div class="xl:col-span-5 xl:sticky xl:top-5 space-y-3">
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <!-- Preview Toolbar -->
          <div class="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-2">
            <div>
              <span class="text-xs font-semibold text-slate-900 dark:text-white">Tampilan Email di Penerima</span>
              <p class="text-[11px] text-slate-500 truncate max-w-[220px]">{{ title || 'Subjek belum diisi' }}</p>
            </div>

            <div class="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                @click="previewDevice = 'desktop'"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition"
                :class="previewDevice === 'desktop' ? 'bg-slate-900 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
              >
                <Monitor class="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                @click="previewDevice = 'mobile'"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition"
                :class="previewDevice === 'mobile' ? 'bg-slate-900 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
              >
                <Smartphone class="w-3.5 h-3.5" /> HP
              </button>
            </div>
          </div>

          <!-- Simulated Inbox Meta -->
          <div class="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-0.5 bg-white dark:bg-slate-900">
            <div><strong class="text-slate-700 dark:text-slate-300">Dari:</strong> {{ senderName }} &lt;{{ senderEmail }}&gt;</div>
            <div v-if="previewText && designMode !== 'custom_html'" class="truncate"><strong class="text-slate-700 dark:text-slate-300">Ringkasan:</strong> {{ previewText }}</div>
          </div>

          <!-- Live Render Canvas -->
          <div class="bg-slate-100 dark:bg-slate-950 p-4 max-h-[72vh] overflow-y-auto flex justify-center">
            <!-- Custom HTML Preview -->
            <div
              v-if="designMode === 'custom_html'"
              class="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 transition-all duration-200 w-full"
              :style="{ maxWidth: previewDevice === 'mobile' ? '360px' : '100%' }"
            >
              <iframe :srcdoc="previewCustomHtml" sandbox="allow-same-origin" class="w-full bg-white border-0" style="height: 520px;"></iframe>
            </div>

            <!-- Image Blocks Preview -->
            <div
              v-else-if="designMode === 'image_blocks'"
              class="space-y-3 transition-all duration-200 w-full"
              :style="{ maxWidth: previewDevice === 'mobile' ? '360px' : '100%' }"
            >
              <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
                <div v-if="validImageBlocks.length === 0" class="p-10 text-center text-xs text-slate-400">
                  Upload atau potong gambar di sebelah kiri untuk melihat hasilnya langsung di sini.
                </div>
                <template v-else>
                  <div v-for="(block, idx) in validImageBlocks" :key="idx">
                    <div v-if="block.columns && block.columns.length > 0" class="flex items-stretch w-full">
                      <div v-for="(col, cIdx) in block.columns" :key="cIdx" :style="{ width: col.width_pct ? `${col.width_pct}%` : `${100 / block.columns.length}%` }">
                        <a v-if="col.url" :href="col.url" target="_blank" class="block"><img :src="col.image" class="w-full h-auto block" /></a>
                        <img v-else :src="col.image" class="w-full h-auto block" />
                      </div>
                    </div>
                    <template v-else>
                      <a v-if="block.url" :href="block.url" target="_blank" class="block"><img :src="block.image" class="w-full h-auto block" /></a>
                      <img v-else :src="block.image" class="w-full h-auto block" />
                    </template>
                  </div>
                </template>
                <div v-if="ctaText" class="px-5 py-5 text-center bg-white">
                  <a :href="ctaUrl || '#'" target="_blank" class="inline-block text-white font-bold text-xs px-6 py-2.5 rounded-full" :style="{ backgroundColor: headerColor }">
                    {{ ctaText }} &rarr;
                  </a>
                </div>
              </div>

              <div class="bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-center text-[11px] text-slate-500">
                <div class="bg-slate-100 rounded-lg p-2 text-[10px]">
                  Anda menerima email ini karena terdaftar di newsletter Kencana.<br />
                  <span class="underline font-semibold" :style="{ color: headerColor }">Berhenti Berlangganan (Unsubscribe)</span>
                </div>
              </div>
            </div>

            <!-- Template Siap Pakai Preview -->
            <div
              v-else
              class="space-y-3 transition-all duration-200 w-full"
              :style="{ maxWidth: previewDevice === 'mobile' ? '360px' : '100%' }"
            >
              <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs text-slate-800">
                <div class="px-5 py-3.5 flex items-center justify-between" :style="{ backgroundColor: headerColor }">
                  <img :src="logoUrl" alt="KENCANA" class="h-6 w-auto object-contain" />
                  <span class="inline-block bg-white/20 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                    {{ categoryBadgeText }}
                  </span>
                </div>
                <div v-if="heroImage" class="w-full bg-slate-100">
                  <img :src="heroImage" class="w-full h-auto block" />
                </div>
                <div class="p-5 space-y-3">
                  <h1 class="text-base font-extrabold leading-snug" :style="{ color: headerColor }">
                    {{ title || 'Judul Email Broadcast' }}
                  </h1>
                  <div class="prose prose-sm max-w-none text-slate-700 text-xs leading-relaxed" v-html="body"></div>
                  <div v-if="ctaText" class="pt-1">
                    <a :href="ctaUrl || '#'" target="_blank" class="inline-block text-white font-bold text-xs px-5 py-2.5 rounded-lg" :style="{ backgroundColor: headerColor }">
                      {{ ctaText }} &rarr;
                    </a>
                  </div>
                </div>
              </div>

              <div v-if="validPromoCards.length > 0" class="bg-white rounded-2xl border border-slate-200 shadow-xs p-4">
                <h2 class="text-xs font-extrabold text-slate-900 mb-2.5">{{ promoSectionTitle || 'Pilihan Terbaik' }}</h2>
                <div class="grid gap-2.5" :class="previewDevice === 'mobile' ? 'grid-cols-1' : (validPromoCards.length === 1 ? 'grid-cols-1' : (validPromoCards.length === 2 ? 'grid-cols-2' : 'grid-cols-3'))">
                  <a v-for="(card, idx) in validPromoCards" :key="idx" :href="card.url || '#'" target="_blank" class="block rounded-xl overflow-hidden border border-slate-200 bg-white">
                    <img v-if="card.image" :src="card.image" class="w-full h-20 object-cover block" />
                    <div v-if="card.title" class="p-2 text-[11px] font-bold text-slate-900 leading-snug">{{ card.title }}</div>
                  </a>
                </div>
              </div>

              <div class="bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-center text-[11px] text-slate-500">
                <div class="bg-slate-100 rounded-lg p-2 text-[10px]">
                  Anda menerima email ini karena terdaftar di newsletter Kencana.<br />
                  <span class="underline font-semibold" :style="{ color: headerColor }">Berhenti Berlangganan (Unsubscribe)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
        <div class="w-11 h-11 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center mx-auto">
          <Send class="w-5 h-5" />
        </div>
        <div class="text-center space-y-1">
          <h4 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ scheduleMode === 'immediate' ? 'Kirim Email Sekarang?' : 'Jadwalkan Email?' }}
          </h4>
          <p class="text-xs text-slate-500">
            {{ scheduleMode === 'immediate'
              ? `Email akan segera dikirim ke ${recipientCount} pelanggan aktif.`
              : `Email akan dikirim otomatis pada ${new Date(scheduledDateTime).toLocaleString('id-ID')} WIB ke ${recipientCount} pelanggan.`
            }}
          </p>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs space-y-1">
          <div><strong>Judul:</strong> {{ title }}</div>
          <div><strong>Penerima:</strong> {{ recipientCount }} Pelanggan</div>
          <div><strong>Waktu:</strong> {{ scheduleMode === 'immediate' ? 'Sekarang' : scheduledDateTime + ' WIB' }}</div>
        </div>
        <div class="flex items-center gap-2 pt-1">
          <button type="button" @click="showConfirmModal = false" class="flex-1 py-2 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            Periksa Lagi
          </button>
          <button type="button" @click="saveAsDraft" :disabled="isSubmitting" class="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60">
            Simpan Draft
          </button>
          <button type="button" @click="submitCampaign" :disabled="isSubmitting" class="flex-1 py-2 text-xs font-semibold rounded-xl bg-[#C8102E] hover:bg-red-700 text-white cursor-pointer disabled:opacity-60">
            {{ isSubmitting ? 'Memproses...' : (scheduleMode === 'immediate' ? 'Ya, Kirim Sekarang' : 'Ya, Jadwalkan') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Image Slicer -->
    <FigmaImageSlicerModal
      :isOpen="showSlicerModal"
      :initialFile="slicerInitialFile"
      @close="showSlicerModal = false"
      @applied="handleSlicerApplied"
    />
  </div>
</template>

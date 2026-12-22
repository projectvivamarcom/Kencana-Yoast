<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  X,
  Mail,
  Send,
  Sparkles,
  Calendar,
  Clock,
  Eye,
  Edit3,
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
  ChevronDown
} from 'lucide-vue-next'
import FigmaImageSlicerModal from './FigmaImageSlicerModal.vue'
import {
  subscriberCampaignService,
  type CreateCampaignPayload,
  type EmailImageBlock,
  type PromoCardItem,
  type SubscriberCampaign
} from '../../../services/subscriberCampaignService'
import type { SubscriberItem } from '../../../services/subscriberService'

const props = defineProps<{
  isOpen: boolean
  totalActiveSubscribers: number
  selectedSubscribers?: SubscriberItem[]
  initialCampaign?: SubscriberCampaign | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', campaign: any): void
}>()

const logoUrl = `${import.meta.env.BASE_URL}images/logo/logo-kencana-white.png`

// Active tab inside modal
const activeTab = ref<'compose' | 'preview'>('compose')
const previewDevice = ref<'desktop' | 'mobile'>('desktop')

// Design Mode ('visual' = Template GrabMart | 'image_blocks' = Potongan Gambar Figma | 'custom_html' = Full HTML)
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
const senderName = ref('KENCANA Baja Ringan')
const senderEmail = ref('promo@kencanaindonesia.co.id')

// Target Selection
const targetType = ref<'all_active' | 'selected'>('all_active')

// Schedule Selection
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

// Editor & Asset Upload State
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

const minScheduleDateTime = computed(() => {
  return toLocalDateTimeInput(new Date())
})

// Templates Presets
const presets = {
  promo: {
    category: 'promo' as const,
    title: 'Diskon Eksklusif Kencana: Hemat Spesial Hingga 20% untuk Baja Ringan SNI!',
    previewText: 'Nikmati potongan harga terbaik produk atap & truss Kencana untuk proyek hunian Anda.',
    ctaText: 'Klaim Diskon Sekarang',
    ctaUrl: 'https://kencanaindonesia.co.id/promo',
    body: `<p>Halo Sahabat Kencana,</p>
<p>Kabar gembira bagi Anda yang sedang merencanakan pembangunan maupun renovasi rumah impian! Sebagai wujud apresiasi kepada pelanggan setia newsletter Kencana, kami mempersembahkan penawaran eksklusif:</p>
<blockquote style="border-left: 4px solid #C8102E; padding: 10px 14px; margin: 16px 0; background-color: #fef2f2; color: #475569;">
  <strong>DISKON HINGGA 20%</strong> untuk pemesanan produk Rangka Baja Ringan Truss, Reng, dan Atap Metal Kencana bergaransi resmi SNI.
</blockquote>
<p>Gunakan kode voucher khusus pelanggan newsletter berikut saat berkonsultasi atau bertransaksi di jaringan resmi Kencana:</p>
<p style="text-align: center; margin: 18px 0;">
  <span style="display: inline-block; background-color: #fff1f2; border: 2px dashed #e11d48; color: #e11d48; font-weight: 800; font-size: 18px; padding: 10px 24px; border-radius: 8px; letter-spacing: 2px;">KENCANAHEMAT20</span>
</p>
<p><em>*Promo berlaku untuk periode terbatas hingga akhir bulan ini.</em></p>`
  },
  event: {
    category: 'event' as const,
    title: 'Undangan Eksklusif: Kunjungi Booth Kencana di Expo Konstruksi & Bangunan 2026',
    previewText: 'Temui tim ahli konstruksi Kencana, saksikan demo uji kekuatan, dan dapatkan suvenir spesial.',
    ctaText: 'Konfirmasi Kehadiran & Dapatkan Tiket',
    ctaUrl: 'https://kencanaindonesia.co.id/event',
    body: `<p>Yth. Mitra & Sahabat Kencana,</p>
<p>Kami mengundang Anda secara khusus untuk menghadiri pameran konstruksi terbesar tahun ini dan mengunjungi booth resmi <strong>PT Kencana Maju Bersama</strong>.</p>
<ul>
  <li><strong>Nama Acara:</strong> Indonesia Building &amp; Construction Expo 2026</li>
  <li><strong>Waktu:</strong> 10.00 - 20.00 WIB</li>
  <li><strong>Lokasi:</strong> Grand City Convention &amp; Exhibition Hall, Surabaya</li>
</ul>
<p>Dapatkan konsultasi gratis desain rangka atap &amp; estimasi biaya bersama tim engineering Kencana.</p>`
  },
  product: {
    category: 'product' as const,
    title: 'Inovasi Terbaru Kencana: Rangkaian Profil Baja Ringan Generasi Mutakhir',
    previewText: 'Telah hadir decking dan reng berpresisi tinggi dengan proteksi anti-karat ganda.',
    ctaText: 'Unduh E-Katalog Produk Baru',
    ctaUrl: 'https://kencanaindonesia.co.id/produk',
    body: `<p>Halo Sahabat Kencana,</p>
<p>PT Kencana Maju Bersama kembali memperkenalkan solusi struktural terbaru yang dirancang untuk menjawab tantangan konstruksi modern di iklim tropis Indonesia.</p>
<ul>
  <li><strong>Ecodeck NT Profil Baru:</strong> Efisiensi bentang lebih lebar dengan bobot optimal</li>
  <li><strong>Coating Proteksi Ganda:</strong> Perlindungan ekstra terhadap kelembapan tinggi</li>
  <li><strong>Sistem Penguncian Presisi:</strong> Pemasangan lebih cepat dan kokoh</li>
</ul>`
  },
  custom: {
    category: 'announcement' as const,
    title: '',
    previewText: '',
    ctaText: 'Kunjungi Website Kencana',
    ctaUrl: 'https://kencanaindonesia.co.id',
    body: `<p>Halo Sahabat Kencana,</p><p>Tuliskan isi pesan pengumuman atau informasi Anda di sini...</p><p>Salam hangat,<br><strong>PT Kencana Maju Bersama</strong></p>`
  }
}

const starterCustomHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Promo Spesial Kencana Baja Ringan</title>
  <style>
    @media only screen and (max-width: 620px) {
      .email-wrapper { padding: 14px 8px !important; }
      .email-container { width: 100% !important; border-radius: 12px !important; }
      .email-body { padding: 22px 18px !important; }
      .promo-col { display: block !important; width: 100% !important; padding: 0 0 12px 0 !important; }
      .btn-cta { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#334155;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f1f5f9">
    <tr>
      <td align="center" class="email-wrapper" style="padding:28px 14px;">

        <!-- CARD 1: Header Logo + Full-Width Hero Banner + Konten + CTA -->
        <table role="presentation" class="email-container" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <!-- Header Bar Logo -->
          <tr>
            <td style="background-color:#C8102E;padding:18px 26px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" valign="middle">
                    <img src="/uploads/newsletter/samples/logo-kencana-white.png" alt="KENCANA Baja Ringan" height="30" style="display:block;height:30px;width:auto;border:0;" />
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:rgba(255,255,255,0.2);color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.7px;text-transform:uppercase;padding:4px 10px;border-radius:9999px;">
                      PROMO SPESIAL
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Full-Width Hero Banner -->
          <tr>
            <td style="padding:0;line-height:0;font-size:0;background:#f8fafc;">
              <img src="/uploads/newsletter/samples/hero-promo.jpg" alt="Atap &amp; Baja Ringan Kencana" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
            </td>
          </tr>

          <!-- Konten Utama -->
          <tr>
            <td class="email-body" style="padding:28px 28px 30px 28px;">
              <h1 style="margin:0 0 12px 0;font-size:22px;font-weight:800;color:#C8102E;line-height:1.3;">
                Atap &amp; Rangka Kokoh Siap Kirim dari KENCANA
              </h1>
              <p style="margin:0 0 14px 0;font-size:14.5px;line-height:1.7;color:#334155;">
                Halo <strong>{email}</strong>, lagi bangun atau renovasi rumah? Pastikan rangka atap dan penutupnya pakai baja ringan bersertifikat SNI resmi agar tahan karat dan awet puluhan tahun.
              </p>
              <p style="margin:0 0 18px 0;font-size:14.5px;line-height:1.7;color:#334155;">
                Khusus pelanggan newsletter, dapatkan <strong>konsultasi gratis kalkulasi material</strong> plus potongan spesial hingga <strong>20%</strong> di depo resmi Kencana terdekat!
              </p>

              <!-- Tombol CTA -->
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" style="border-radius:8px;background-color:#C8102E;">
                    <a href="https://kencanaindonesia.co.id/kalkulator-kencana" target="_blank" class="btn-cta" style="display:inline-block;background-color:#C8102E;color:#ffffff;text-decoration:none;font-weight:700;font-size:13.5px;padding:12px 26px;border-radius:8px;">
                      HITUNG KEBUTUHAN SEKARANG &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Jeda Antar Card -->
        <table role="presentation" width="600" style="max-width:600px;width:100%;" cellspacing="0" cellpadding="0">
          <tr><td style="height:14px;line-height:14px;">&nbsp;</td></tr>
        </table>

        <!-- CARD 2: Grid Produk Pilihan (3 Kolom ala GrabMart) -->
        <table role="presentation" class="email-container" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:24px 22px 22px 22px;">
              <h2 style="margin:0 0 16px 6px;font-size:17px;font-weight:800;color:#0f172a;">
                Pilihan terbaik untuk proyek Anda
              </h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td class="promo-col" width="33.33%" valign="top" style="padding:0 6px;">
                    <a href="https://kencanaindonesia.co.id/produk" target="_blank" style="display:block;text-decoration:none;color:#0f172a;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                      <img src="/uploads/newsletter/samples/card-ecodeck.jpg" alt="Ecodeck Kencana" style="display:block;width:100%;height:auto;border:0;" />
                      <div style="padding:10px;font-size:12.5px;font-weight:700;color:#0f172a;">Ecodeck NT</div>
                    </a>
                  </td>
                  <td class="promo-col" width="33.33%" valign="top" style="padding:0 6px;">
                    <a href="https://kencanaindonesia.co.id/produk" target="_blank" style="display:block;text-decoration:none;color:#0f172a;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                      <img src="/uploads/newsletter/samples/card-kf620.jpg" alt="Furing KF 620" style="display:block;width:100%;height:auto;border:0;" />
                      <div style="padding:10px;font-size:12.5px;font-weight:700;color:#0f172a;">Furing KF 620</div>
                    </a>
                  </td>
                  <td class="promo-col" width="33.33%" valign="top" style="padding:0 6px;">
                    <a href="https://kencanaindonesia.co.id/produk" target="_blank" style="display:block;text-decoration:none;color:#0f172a;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                      <img src="/uploads/newsletter/samples/card-wiremesh.jpg" alt="Wiremesh Kencana" style="display:block;width:100%;height:auto;border:0;" />
                      <div style="padding:10px;font-size:12.5px;font-weight:700;color:#0f172a;">Wiremesh SNI</div>
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Jeda Antar Card -->
        <table role="presentation" width="600" style="max-width:600px;width:100%;" cellspacing="0" cellpadding="0">
          <tr><td style="height:14px;line-height:14px;">&nbsp;</td></tr>
        </table>

        <!-- FOOTER -->
        <table role="presentation" class="email-container" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#f8fafc;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:20px 24px;text-align:center;font-size:11px;color:#64748b;line-height:1.6;">
              <strong style="color:#475569;">KENCANA Baja Ringan &bull; Tidak Tipu-Tipu</strong><br />
              Jl. Bubutan No. 127-135 Surabaya<br /><br />
              Email ini dikirim ke <strong>{email}</strong> karena Anda terdaftar di newsletter resmi Kencana.<br />
              <a href="{unsubscribe_url}" target="_blank" style="color:#C8102E;text-decoration:underline;font-weight:600;">Berhenti Berlangganan (Unsubscribe)</a>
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
                bg_color: col.bg_color || null,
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
  senderEmail.value = camp.sender_email || 'promo@kencanaindonesia.co.id'

  if (editorRef.value) {
    editorRef.value.innerHTML = body.value
  }
}

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      activeTab.value = 'compose'
      errorMessage.value = null
      testNotice.value = null
      showConfirmModal.value = false
      uploadedAssets.value = []

      if (props.selectedSubscribers && props.selectedSubscribers.length > 0) {
        targetType.value = 'selected'
      } else {
        targetType.value = 'all_active'
      }

      const now = new Date()
      now.setMinutes(now.getMinutes() + 15)
      scheduledDateTime.value = toLocalDateTimeInput(now)

      if (props.initialCampaign) {
        populateFromCampaign(props.initialCampaign)
      } else {
        designMode.value = 'visual'
        headerColor.value = '#C8102E'
        heroImage.value = ''
        customHtml.value = ''
        promoSectionTitle.value = 'Pilihan Terbaik untuk Proyek Anda'
        promoCards.value = []
        imageBlocks.value = []
        applyPreset('promo')
      }
    }
  }
)

// Shared image uploader helper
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

// Editor Formatting Commands
const onEditorInput = () => {
  if (editorRef.value) {
    body.value = editorRef.value.innerHTML
  }
}

const formatDoc = (cmd: string, val: string | null = null) => {
  document.execCommand(cmd, false, val || undefined)
  if (editorRef.value) {
    body.value = editorRef.value.innerHTML
  }
}

const addLink = () => {
  const url = prompt('Masukkan tautan URL (contoh: https://kencanaindonesia.co.id):')
  if (url) {
    formatDoc('createLink', url)
  }
}

const insertVariable = (variable: string) => {
  formatDoc('insertText', variable)
}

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

    const imgHtml = `<p style="text-align: center; margin: 16px 0;"><img src="${imageSrc}" alt="Gambar Newsletter Kencana" style="max-width: 100%; height: auto; border-radius: 8px; display: inline-block;" /></p>`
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

// Hero Image Upload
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

// Promo Cards Management
const addPromoCard = () => {
  if (promoCards.value.length >= 3) return
  promoCards.value.push({
    image: '',
    title: '',
    url: 'https://kencanaindonesia.co.id/produk'
  })
}

const removePromoCard = (index: number) => {
  promoCards.value.splice(index, 1)
}

const triggerCardImageUpload = (index: number) => {
  cardFileInputRefs.value[index]?.click()
}

const handleCardImageUpload = async (index: number, event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file) return

  uploadingCardIndex.value = index
  try {
    const imageSrc = await uploadImageFile(file)
    if (imageSrc && promoCards.value[index]) {
      promoCards.value[index].image = imageSrc
    }
  } finally {
    uploadingCardIndex.value = null
  }
}

// Custom HTML Asset Helpers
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

// Image Blocks (Figma slices) Helpers
const appendUploadedImageBlocks = async (files: FileList | File[]) => {
  const fileArray = Array.from(files)
  if (fileArray.length === 0) return

  const remainingSlots = 10 - imageBlocks.value.length
  if (remainingSlots <= 0) {
    errorMessage.value = 'Maksimal 10 potongan gambar per kampanye.'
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
  { label: 'Produk', url: 'https://kencanaindonesia.co.id/produk' },
  { label: 'Cabang', url: 'https://kencanaindonesia.co.id/kontak' },
  { label: 'Kalkulator', url: 'https://kencanaindonesia.co.id/kalkulator-kencana' },
  { label: 'Promo', url: 'https://kencanaindonesia.co.id/promo' },
  { label: 'Beranda', url: 'https://kencanaindonesia.co.id' }
]

const openSlicerFromInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0] || null
  target.value = ''
  slicerInitialFile.value = file
  showSlicerModal.value = true
}

const openSlicerBlank = () => {
  slicerInitialFile.value = null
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
    figmaNotice.value = {
      type: 'success',
      message: res.message
    }
  } catch (err: any) {
    figmaNotice.value = {
      type: 'error',
      message: err?.response?.data?.message || 'Gagal mengimpor desain dari link Figma.'
    }
  } finally {
    isImportingFigma.value = false
  }
}

const addEmptyImageBlock = () => {
  if (imageBlocks.value.length >= 12) return
  imageBlocks.value.push({ image: '', url: '', alt: '' })
}

const addMultiColumnBlock = () => {
  if (imageBlocks.value.length >= 12) return
  imageBlocks.value.push({
    columns: [
      { image: '', url: 'https://kencanaindonesia.co.id/produk', alt: '' },
      { image: '', url: 'https://kencanaindonesia.co.id/produk', alt: '' }
    ]
  })
}

const addColumnToBlock = (rowIndex: number) => {
  const block = imageBlocks.value[rowIndex]
  if (!block?.columns || block.columns.length >= 5) return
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
      alt: remaining.alt || '',
      detected_text: remaining.detected_text || ''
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

const removeImageBlock = (index: number) => {
  imageBlocks.value.splice(index, 1)
}

const loadImageBlocksExample = () => {
  if (!title.value.trim()) {
    title.value = 'Promo Spesial KENCANA Baja Ringan!'
  }
  previewText.value = 'Cek penawaran material baja ringan SNI terbaru dari KENCANA.'
  imageBlocks.value = [
    {
      image: '/uploads/newsletter/samples/hero-promo.jpg',
      url: 'https://kencanaindonesia.co.id/promo',
      alt: 'Banner Utama Promo KENCANA'
    },
    {
      image: '/uploads/newsletter/samples/card-ecodeck.jpg',
      url: 'https://kencanaindonesia.co.id/produk',
      alt: 'Ecodeck NT Kencana'
    },
    {
      image: '/uploads/newsletter/samples/card-wiremesh.jpg',
      url: 'https://kencanaindonesia.co.id/kalkulator-kencana',
      alt: 'Wiremesh SNI Kencana'
    }
  ]
  ctaText.value = 'Lihat Semua Produk KENCANA'
  ctaUrl.value = 'https://kencanaindonesia.co.id/produk'
}

const copyAssetUrl = async (url: string) => {
  try {
    await navigator.clipboard.writeText(url)
    copiedAssetUrl.value = url
    setTimeout(() => {
      if (copiedAssetUrl.value === url) copiedAssetUrl.value = null
    }, 1800)
  } catch {
    // Fallback ignored
  }
}

const insertImageIntoCustomHtml = (url: string) => {
  const tag = `<img src="${url}" alt="Asset Newsletter" style="display:block;width:100%;height:auto;border:0;" />`
  customHtml.value = customHtml.value ? `${customHtml.value}\n${tag}` : tag
}

const loadStarterCustomHtml = () => {
  if (customHtml.value.trim() && !confirm('Ganti isi HTML saat ini dengan contoh template?')) {
    return
  }
  customHtml.value = starterCustomHtml
  if (!title.value.trim()) {
    title.value = 'Atap & Rangka Kokoh Siap Kirim dari KENCANA!'
  }
}

const loadVisualExample = () => {
  applyPreset('promo')
  headerColor.value = '#C8102E'
  heroImage.value = '/uploads/newsletter/samples/hero-promo.jpg'
  promoSectionTitle.value = 'Pilihan terbaik untuk proyek Anda'
  promoCards.value = [
    {
      image: '/uploads/newsletter/samples/card-ecodeck.jpg',
      title: 'Ecodeck NT',
      url: 'https://kencanaindonesia.co.id/produk'
    },
    {
      image: '/uploads/newsletter/samples/card-kf620.jpg',
      title: 'Furing KF 620',
      url: 'https://kencanaindonesia.co.id/produk'
    },
    {
      image: '/uploads/newsletter/samples/card-wiremesh.jpg',
      title: 'Wiremesh SNI',
      url: 'https://kencanaindonesia.co.id/produk'
    }
  ]
}

// Quick schedule shortcuts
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

const recipientCount = computed(() => {
  if (targetType.value === 'selected') {
    return props.selectedSubscribers?.length || 0
  }
  return props.totalActiveSubscribers
})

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
                    width_pct: col.width_pct ?? undefined,
                    bg_color: col.bg_color || undefined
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
  if (!title.value.trim()) return 'Subjek email wajib diisi.'
  if (isCustomCategory.value && !customCategory.value.trim()) return 'Nama kategori kustom wajib diisi.'
  if (designMode.value === 'visual') {
    if (!body.value.trim() || body.value === '<p><br></p>') return 'Isi konten email tidak boleh kosong.'
  } else if (designMode.value === 'image_blocks') {
    if (validImageBlocks.value.length === 0) return 'Upload minimal 1 potongan gambar dari Figma.'
  } else {
    if (!customHtml.value.trim()) return 'Kode HTML email wajib diisi pada Mode Full HTML.'
  }
  return null
}

// Send test email
const sendTest = async () => {
  if (!testEmail.value || !testEmail.value.includes('@')) {
    testNotice.value = { type: 'error', message: 'Masukkan alamat email uji coba yang valid.' }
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
      message: `Email uji coba berhasil dikirim ke ${testEmail.value}. Silakan periksa inbox Anda.`
    }
  } catch (err: any) {
    testNotice.value = {
      type: 'error',
      message: err?.response?.data?.message || 'Gagal mengirim email uji coba.'
    }
  } finally {
    isSendingTest.value = false
  }
}

// Submit Campaign
const handleOpenConfirm = () => {
  const contentErr = validateContent()
  if (contentErr) {
    errorMessage.value = contentErr
    return
  }
  if (scheduleMode.value === 'scheduled') {
    if (!scheduledDateTime.value) {
      errorMessage.value = 'Silakan pilih tanggal dan jam pengiriman email yang dijadwalkan.'
      return
    }
    const parsedSchedule = new Date(scheduledDateTime.value)
    if (isNaN(parsedSchedule.getTime())) {
      errorMessage.value = 'Format tanggal dan jam jadwal pengiriman tidak valid.'
      return
    }
    if (parsedSchedule.getTime() < Date.now() - 60000) {
      errorMessage.value = 'Waktu jadwal pengiriman harus lebih besar dari waktu saat ini.'
      return
    }
  }
  if (recipientCount.value === 0) {
    errorMessage.value = 'Tidak ada penerima aktif yang dipilih untuk menerima email ini.'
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
      target_ids: targetType.value === 'selected' ? props.selectedSubscribers?.map((s) => s.id) : undefined,
      send_immediately: scheduleMode.value === 'immediate',
      scheduled_at: scheduleMode.value === 'scheduled' ? new Date(scheduledDateTime.value).toISOString() : undefined
    }

    const res = await subscriberCampaignService.createCampaign(payload)
    showConfirmModal.value = false
    emit('created', res.data)
    emit('close')
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal membuat kampanye email broadcast.'
    showConfirmModal.value = false
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-950/60 backdrop-blur-xs">
    <div class="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">

      <!-- Timeless Modal Header -->
      <div class="px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 text-[#C8102E] flex items-center justify-center border border-red-100 dark:border-red-900/40">
            <Send class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-base font-semibold text-slate-900 dark:text-white">
              Buat Broadcast Newsletter
            </h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Susun pesan, cek tampilan di HP &amp; desktop, lalu kirim atau jadwalkan.
            </p>
          </div>
        </div>

        <button
          @click="emit('close')"
          class="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Tabs -->
      <div class="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
        <div class="flex items-center space-x-2">
          <button
            @click="activeTab = 'compose'"
            class="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
            :class="activeTab === 'compose'
              ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Edit3 class="w-3.5 h-3.5" />
            <span>1. Isi &amp; Desain Email</span>
          </button>

          <button
            @click="activeTab = 'preview'"
            class="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-colors cursor-pointer border-b-2"
            :class="activeTab === 'preview'
              ? 'border-[#C8102E] text-[#C8102E] bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>2. Cek Tampilan</span>
          </button>
        </div>

        <div class="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-300 pb-2.5">
          <Users class="w-3.5 h-3.5 text-[#C8102E]" />
          <span>Penerima: <strong class="text-slate-900 dark:text-white">{{ recipientCount }}</strong> pelanggan</span>
        </div>
      </div>

      <!-- Modal Body -->
      <div class="p-6 overflow-y-auto space-y-6 flex-1 bg-white dark:bg-slate-900">
        <div v-if="errorMessage" class="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          <div class="flex-1">{{ errorMessage }}</div>
        </div>

        <!-- TAB 1: COMPOSE -->
        <div v-show="activeTab === 'compose'" class="space-y-6">

          <!-- BAGIAN 1: JUDUL & PENERIMA -->
          <div class="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
                Informasi Email
              </span>
              <button
                type="button"
                @click="showSenderSettings = !showSenderSettings"
                class="text-[11px] font-medium text-slate-500 hover:text-[#C8102E] cursor-pointer"
              >
                {{ showSenderSettings ? 'Tutup pengaturan pengirim' : `Pengirim: ${senderName} • Ubah` }}
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Judul Email (Subjek) <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="title"
                  type="text"
                  placeholder="Contoh: Promo Spesial Baja Ringan Kencana"
                  class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 focus:border-[#C8102E]"
                />
              </div>

              <div v-if="designMode !== 'custom_html'">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Ringkasan di Inbox (Opsional)
                </label>
                <input
                  v-model="previewText"
                  type="text"
                  placeholder="Teks singkat yang tampil di sebelah judul email..."
                  class="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 focus:border-[#C8102E]"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Kategori
                </label>
                <select
                  v-model="categorySelect"
                  class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/15 focus:border-[#C8102E]"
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
                  placeholder="Tulis nama kategori, mis. Ucapan Hari Raya"
                  class="mt-2 w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Kirim Kepada
                </label>
                <div class="flex items-center gap-4 pt-2">
                  <label class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input type="radio" v-model="targetType" value="all_active" class="text-[#C8102E] focus:ring-[#C8102E]/20" />
                    <span>Semua pelanggan aktif ({{ totalActiveSubscribers }})</span>
                  </label>

                  <label v-if="selectedSubscribers && selectedSubscribers.length > 0" class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input type="radio" v-model="targetType" value="selected" class="text-[#C8102E] focus:ring-[#C8102E]/20" />
                    <span>Pelanggan terpilih ({{ selectedSubscribers.length }})</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- Collapsible Sender Identity -->
            <div v-if="showSenderSettings" class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/80 dark:border-slate-700/80">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Nama Pengirim</label>
                <input
                  v-model="senderName"
                  type="text"
                  placeholder="KENCANA Baja Ringan"
                  class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Email Balasan</label>
                <input
                  v-model="senderEmail"
                  type="email"
                  placeholder="promo@kencanaindonesia.co.id"
                  class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <!-- BAGIAN 2: PILIH CARA BUAT DESAIN -->
          <div class="space-y-3">
            <span class="block text-xs font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
              Pilih Cara Membuat Desain Email
            </span>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                @click="selectDesignMode('visual')"
                class="flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'visual'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-300'"
              >
                <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'visual' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'">
                  <LayoutTemplate class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Template Siap Pakai</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Isi teks, gambar banner, dan tombol aksi.</p>
                </div>
              </button>

              <button
                type="button"
                @click="selectDesignMode('image_blocks')"
                class="flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'image_blocks'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-300'"
              >
                <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'image_blocks' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'">
                  <Layers class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Dari Desain Gambar</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Upload &amp; potong gambar dari Figma atau Canva.</p>
                </div>
              </button>

              <button
                type="button"
                @click="selectDesignMode('custom_html')"
                class="flex items-start gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer"
                :class="designMode === 'custom_html'
                  ? 'border-[#C8102E] bg-red-50/40 dark:bg-red-950/20 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 hover:border-slate-300'"
              >
                <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" :class="designMode === 'custom_html' ? 'bg-[#C8102E] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'">
                  <FileCode2 class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-semibold text-slate-900 dark:text-white">Kode HTML</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Khusus file HTML jadi dari desainer / IT.</p>
                </div>
              </button>
            </div>
          </div>

          <!-- 1. Preset Template & Warna Header (Mode Visual) -->
          <div v-if="designMode === 'visual'" class="bg-slate-50/70 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles class="w-4 h-4 text-amber-500" />
                  Pilih Contoh Tulisan
                </span>
                <button
                  type="button"
                  @click="loadVisualExample"
                  class="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-[#C8102E] dark:text-red-300 cursor-pointer transition"
                >
                  Isi Contoh Lengkap
                </button>
              </div>

              <!-- Warna Header Bar -->
              <div class="flex items-center gap-2">
                <span class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Palette class="w-3.5 h-3.5" /> Warna Tema:
                </span>
                <div class="flex items-center gap-1.5">
                  <button
                    v-for="c in presetColors"
                    :key="c.value"
                    type="button"
                    @click="headerColor = c.value"
                    :title="c.label"
                    class="w-5 h-5 rounded-full border-2 transition cursor-pointer"
                    :style="{ backgroundColor: c.value }"
                    :class="headerColor.toUpperCase() === c.value ? 'border-slate-900 dark:border-white scale-110' : 'border-white dark:border-slate-700'"
                  ></button>
                  <input
                    v-model="headerColor"
                    type="color"
                    title="Pilih warna kustom"
                    class="w-6 h-6 p-0 border-0 rounded cursor-pointer bg-transparent"
                  />
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                @click="applyPreset('promo')"
                class="p-2.5 text-left rounded-xl border text-xs transition cursor-pointer"
                :class="selectedPreset === 'promo'
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'"
              >
                🏷️ Promo Diskon
              </button>
              <button
                type="button"
                @click="applyPreset('event')"
                class="p-2.5 text-left rounded-xl border text-xs transition cursor-pointer"
                :class="selectedPreset === 'event'
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'"
              >
                🎪 Undangan Acara
              </button>
              <button
                type="button"
                @click="applyPreset('product')"
                class="p-2.5 text-left rounded-xl border text-xs transition cursor-pointer"
                :class="selectedPreset === 'product'
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'"
              >
                🚀 Info Produk Baru
              </button>
              <button
                type="button"
                @click="applyPreset('custom')"
                class="p-2.5 text-left rounded-xl border text-xs transition cursor-pointer"
                :class="selectedPreset === 'custom'
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20 text-[#C8102E] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'"
              >
                ✍️ Tulis Bebas
              </button>
            </div>
          </div>

          <!-- MODE VISUAL: HERO BANNER + RICH TEXT + CTA + PROMO CARDS -->
          <template v-if="designMode === 'visual'">
            <!-- Hero Banner Upload -->
            <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <ImagePlus class="w-4 h-4 text-[#C8102E]" />
                    Banner Hero Utama (Full-Width, Opsional)
                  </span>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Rekomendasi lebar 1200px (JPG/PNG). Tampil penuh tepat di bawah header logo.
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="heroInputRef?.click()"
                    :disabled="isUploadingHero"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition cursor-pointer disabled:opacity-60"
                  >
                    <Loader2 v-if="isUploadingHero" class="w-3.5 h-3.5 animate-spin" />
                    <ImagePlus v-else class="w-3.5 h-3.5" />
                    <span>{{ isUploadingHero ? 'Mengunggah...' : (heroImage ? 'Ganti Banner' : 'Upload Banner') }}</span>
                  </button>
                  <button
                    v-if="heroImage"
                    type="button"
                    @click="heroImage = ''"
                    class="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition cursor-pointer"
                    title="Hapus banner"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref="heroInputRef"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    class="hidden"
                    @change="handleHeroUpload"
                  />
                </div>
              </div>

              <input
                v-model="heroImage"
                type="text"
                placeholder="Atau tempel URL gambar banner (https://... atau /uploads/...)"
                class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
              />

              <div v-if="heroImage" class="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-white max-h-48">
                <img :src="heroImage" alt="Hero Banner Preview" class="w-full h-full object-cover max-h-48" />
              </div>
            </div>

            <!-- Content Editor -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Konten Email <span class="text-red-500">*</span>
                </label>

                <div class="flex items-center gap-1.5 text-xs">
                  <span class="text-slate-400">Variabel:</span>
                  <button
                    type="button"
                    @click="insertVariable('{email}')"
                    class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-xs cursor-pointer"
                    title="Sisipkan email penerima"
                  >
                    {email}
                  </button>
                  <button
                    type="button"
                    @click="isCodeView = !isCodeView"
                    class="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <Code class="w-3 h-3" />
                    <span>{{ isCodeView ? 'Mode Visual' : 'Mode HTML' }}</span>
                  </button>
                </div>
              </div>

              <div class="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                <div v-if="!isCodeView" class="p-1.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1 text-slate-600 dark:text-slate-300">
                  <button type="button" @click="formatDoc('bold')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Tebal">
                    <Bold class="w-3.5 h-3.5" />
                  </button>
                  <button type="button" @click="formatDoc('italic')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Miring">
                    <Italic class="w-3.5 h-3.5" />
                  </button>
                  <button type="button" @click="formatDoc('underline')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Garis Bawah">
                    <Underline class="w-3.5 h-3.5" />
                  </button>
                  <div class="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>
                  <button type="button" @click="formatDoc('formatBlock', '<h2>')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs">H2</button>
                  <button type="button" @click="formatDoc('formatBlock', '<h3>')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs">H3</button>
                  <button type="button" @click="formatDoc('formatBlock', '<p>')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer font-semibold text-xs">P</button>
                  <div class="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>
                  <button type="button" @click="formatDoc('insertUnorderedList')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Bullet List">
                    <List class="w-3.5 h-3.5" />
                  </button>
                  <button type="button" @click="formatDoc('insertOrderedList')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Numbered List">
                    <ListOrdered class="w-3.5 h-3.5" />
                  </button>
                  <button type="button" @click="formatDoc('formatBlock', '<blockquote>')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Quote Box">
                    <Quote class="w-3.5 h-3.5" />
                  </button>
                  <button type="button" @click="addLink" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer" title="Sisipkan Link">
                    <LinkIcon class="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    @click="triggerImageUpload"
                    :disabled="isUploadingImage"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-50 text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    <Loader2 v-if="isUploadingImage" class="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                    <ImagePlus v-else class="w-3.5 h-3.5 text-[#C8102E]" />
                    <span>{{ isUploadingImage ? 'Mengunggah...' : 'Gambar' }}</span>
                  </button>
                  <input ref="imageInputRef" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" @change="handleImageUpload" />
                  <button type="button" @click="formatDoc('removeFormat')" class="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer ml-auto" title="Hapus Format">
                    <Eraser class="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  v-if="!isCodeView"
                  ref="editorRef"
                  contenteditable="true"
                  @input="onEditorInput"
                  class="p-4 text-xs min-h-[200px] max-h-[340px] overflow-y-auto outline-none focus:ring-0 leading-relaxed text-slate-800 dark:text-slate-100 prose prose-sm dark:prose-invert max-w-none"
                  v-html="body"
                ></div>

                <textarea
                  v-else
                  v-model="body"
                  class="w-full p-4 text-xs font-mono min-h-[200px] max-h-[340px] overflow-y-auto outline-none bg-slate-900 text-slate-100 border-none resize-y leading-relaxed"
                ></textarea>
              </div>
            </div>

            <!-- Call To Action (CTA) Button -->
            <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <ExternalLink class="w-4 h-4 text-[#C8102E]" />
                Tombol CTA Utama
              </span>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Teks Tombol</label>
                  <input
                    v-model="ctaText"
                    type="text"
                    placeholder="Contoh: Klaim Diskon Sekarang"
                    class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">URL Tujuan</label>
                  <input
                    v-model="ctaUrl"
                    type="url"
                    placeholder="https://kencanaindonesia.co.id/promo"
                    class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20 focus:border-[#C8102E]"
                  />
                </div>
              </div>
            </div>

            <!-- Section Kartu Promo / Produk (Card 2 ala GrabMart) -->
            <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Section Kartu Promo / Produk (Opsional, Maks 3 Kolom)
                  </span>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Tampil sebagai kartu terpisah di bawah konten utama seperti "Pilihan terbaik".
                  </p>
                </div>
                <button
                  type="button"
                  @click="addPromoCard"
                  :disabled="promoCards.length >= 3"
                  class="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer disabled:opacity-40 shrink-0"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>Tambah Kartu</span>
                </button>
              </div>

              <div v-if="promoCards.length > 0" class="space-y-3 pt-1">
                <div>
                  <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Judul Section Kartu</label>
                  <input
                    v-model="promoSectionTitle"
                    type="text"
                    placeholder="Pilihan Terbaik untuk Proyek Anda"
                    class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div
                    v-for="(card, idx) in promoCards"
                    :key="idx"
                    class="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">Kartu #{{ idx + 1 }}</span>
                      <button
                        type="button"
                        @click="removePromoCard(idx)"
                        class="text-red-500 hover:text-red-700 p-1 rounded cursor-pointer"
                        title="Hapus kartu"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div v-if="card.image" class="h-24 rounded overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50">
                      <img :src="card.image" alt="Promo Card" class="w-full h-full object-cover" />
                    </div>

                    <button
                      type="button"
                      @click="triggerCardImageUpload(idx)"
                      :disabled="uploadingCardIndex === idx"
                      class="w-full py-1.5 px-2 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Loader2 v-if="uploadingCardIndex === idx" class="w-3 h-3 animate-spin" />
                      <ImagePlus v-else class="w-3 h-3 text-[#C8102E]" />
                      <span>{{ uploadingCardIndex === idx ? 'Mengunggah...' : 'Upload Gambar' }}</span>
                    </button>
                    <input
                      :ref="(el) => (cardFileInputRefs[idx] = el as HTMLInputElement | null)"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      class="hidden"
                      @change="handleCardImageUpload(idx, $event)"
                    />

                    <input
                      v-model="card.image"
                      type="text"
                      placeholder="URL gambar..."
                      class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                    <input
                      v-model="card.title"
                      type="text"
                      placeholder="Judul kartu (mis. Rangka Truss)"
                      class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                    <input
                      v-model="card.url"
                      type="url"
                      placeholder="https://kencanaindonesia.co.id/..."
                      class="w-full px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          </template>

          <!-- MODE IMAGE BLOCKS: POTONG 1 GAMBAR UTUH + SUSUN GAMBAR -->
          <template v-else-if="designMode === 'image_blocks'">
            <!-- 1. Potong 1 Gambar Utuh dari Figma / Canva -->
            <div class="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Scissors class="w-4 h-4 text-[#C8102E]" />
                    Potong dari 1 Gambar Utuh
                  </span>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Export desain dari Figma/Canva sebagai 1 file PNG/JPG, lalu tentukan bagian yang bisa diklik di sini.
                  </p>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    @click="slicerFileInputRef?.click()"
                    class="px-4 py-2 text-xs font-semibold rounded-xl bg-[#C8102E] hover:bg-red-700 text-white transition cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Scissors class="w-3.5 h-3.5" />
                    <span>Pilih Gambar &amp; Potong</span>
                  </button>
                  <input
                    ref="slicerFileInputRef"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    class="hidden"
                    @change="openSlicerFromInput"
                  />
                </div>
              </div>

              <!-- Optional Collapsible: Import via Figma API -->
              <div class="pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  @click="showFigmaApiBox = !showFigmaApiBox"
                  class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <ChevronDown class="w-3.5 h-3.5 transition-transform" :class="showFigmaApiBox ? 'rotate-180' : ''" />
                  <span>Gunakan link Figma langsung (khusus akun Figma berbayar)</span>
                </button>

                <div v-if="showFigmaApiBox" class="mt-3 space-y-2.5">
                  <div class="flex flex-col sm:flex-row items-center gap-2">
                    <input
                      v-model="figmaUrl"
                      type="url"
                      placeholder="https://www.figma.com/design/...?node-id=..."
                      class="w-full sm:flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      @click="importFromFigma"
                      :disabled="isImportingFigma"
                      class="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-900 text-white transition disabled:opacity-60 cursor-pointer shrink-0 inline-flex items-center justify-center gap-1.5"
                    >
                      <Loader2 v-if="isImportingFigma" class="w-3.5 h-3.5 animate-spin" />
                      <Sparkles v-else class="w-3.5 h-3.5" />
                      <span>{{ isImportingFigma ? 'Mengambil...' : 'Ambil Desain' }}</span>
                    </button>
                  </div>

                  <label class="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" v-model="figmaSingleImage" class="rounded text-[#C8102E] focus:ring-[#C8102E]/20" />
                    <span>Ambil sebagai 1 gambar utuh</span>
                  </label>

                  <div
                    v-if="figmaNotice"
                    class="p-2.5 rounded-xl text-xs flex items-center gap-2"
                    :class="figmaNotice.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200'"
                  >
                    <CheckCircle2 v-if="figmaNotice.type === 'success'" class="w-4 h-4 shrink-0" />
                    <AlertCircle v-else class="w-4 h-4 shrink-0" />
                    <span>{{ figmaNotice.message }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-slate-50/70 dark:bg-slate-800/30 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Layers class="w-4 h-4 text-[#C8102E]" />
                    Susunan Gambar di Email ({{ imageBlocks.length }})
                  </span>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Atur urutan dari atas ke bawah dan isi halaman tujuan saat gambar diklik.
                  </p>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    @click="loadImageBlocksExample"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-[#C8102E] dark:text-red-300 cursor-pointer"
                  >
                    <Sparkles class="w-3.5 h-3.5" />
                    <span>Contoh</span>
                  </button>
                  <button
                    type="button"
                    @click="addEmptyImageBlock"
                    :disabled="imageBlocks.length >= 12"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    <span>1 Bagian</span>
                  </button>
                  <button
                    type="button"
                    @click="addMultiColumnBlock"
                    :disabled="imageBlocks.length >= 12"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
                  >
                    <Plus class="w-3.5 h-3.5" />
                    <span>Sejajar</span>
                  </button>
                </div>
              </div>

              <!-- Multi-Upload Dropzone -->
              <div
                @dragover.prevent="isDraggingImageBlocks = true"
                @dragleave.prevent="isDraggingImageBlocks = false"
                @drop.prevent="handleImageBlocksDrop"
                @click="imageBlocksInputRef?.click()"
                class="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition"
                :class="isDraggingImageBlocks
                  ? 'border-[#C8102E] bg-red-50/50 dark:bg-red-950/20'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-[#C8102E]/60'"
              >
                <Loader2 v-if="isUploadingImageBlocks" class="w-6 h-6 animate-spin text-[#C8102E] mx-auto mb-1.5" />
                <ImagePlus v-else class="w-6 h-6 text-[#C8102E] mx-auto mb-1.5" />
                <p class="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {{ isUploadingImageBlocks ? 'Sedang mengunggah gambar...' : 'Sudah punya beberapa potongan? Klik atau tarik gambar ke sini' }}
                </p>
                <p class="text-[11px] text-slate-400 mt-0.5">
                  Format JPG atau PNG (maksimal 5MB per file)
                </p>
                <input
                  ref="imageBlocksInputRef"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  class="hidden"
                  @change="handleImageBlocksUpload"
                />
              </div>

              <!-- List of Stacked Image Blocks (1-column or Multi-column) -->
              <div v-if="imageBlocks.length > 0" class="space-y-3">
                <div
                  v-for="(block, idx) in imageBlocks"
                  :key="idx"
                  class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3"
                >
                  <!-- Row Header -->
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold">
                        Bagian {{ idx + 1 }}
                      </span>
                      <span class="text-xs text-slate-500">
                        {{ block.columns && block.columns.length > 0 ? `${block.columns.length} gambar sejajar` : '1 gambar penuh' }}
                      </span>
                    </div>

                    <div class="flex items-center gap-1">
                      <button
                        v-if="!block.columns"
                        type="button"
                        @click="showBlockDetails[idx] = !showBlockDetails[idx]"
                        class="px-2 py-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {{ showBlockDetails[idx] ? 'Tutup detail' : 'Detail' }}
                      </button>
                      <button
                        v-if="block.columns && block.columns.length < 5"
                        type="button"
                        @click="addColumnToBlock(idx)"
                        class="px-2 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        + Kolom
                      </button>
                      <button
                        type="button"
                        @click="moveImageBlock(idx, -1)"
                        :disabled="idx === 0"
                        class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title="Naikkan"
                      >
                        <ArrowUp class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        @click="moveImageBlock(idx, 1)"
                        :disabled="idx === imageBlocks.length - 1"
                        class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title="Turunkan"
                      >
                        <ArrowDown class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        @click="removeImageBlock(idx)"
                        class="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Hapus bagian"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <!-- Multi-Column Row Editor -->
                  <div
                    v-if="block.columns && block.columns.length > 0"
                    class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                  >
                    <div
                      v-for="(col, cIdx) in block.columns"
                      :key="cIdx"
                      class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 space-y-2"
                    >
                      <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <span>Kolom {{ cIdx + 1 }}</span>
                        <button type="button" @click="removeColumnFromBlock(idx, cIdx)" class="text-red-500 hover:text-red-700 cursor-pointer">
                          <Trash2 class="w-3 h-3" />
                        </button>
                      </div>
                      <div class="h-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white overflow-hidden flex items-center justify-center">
                        <img v-if="col.image" :src="col.image" :alt="col.alt || `Kolom ${cIdx + 1}`" class="max-h-full max-w-full object-contain" />
                        <span v-else class="text-[11px] text-slate-400">Belum ada gambar</span>
                      </div>
                      <input
                        v-model="col.url"
                        type="url"
                        placeholder="Link saat diklik (opsional)"
                        class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <div class="flex flex-wrap gap-1">
                        <button
                          v-for="preset in quickLinkPresets"
                          :key="preset.label"
                          type="button"
                          @click="col.url = preset.url"
                          class="px-1.5 py-0.5 text-[10px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          {{ preset.label }}
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Single-Column Row Editor -->
                  <div v-else class="flex flex-col sm:flex-row gap-3 items-start">
                    <div class="w-full sm:w-36 h-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                      <img v-if="block.image" :src="block.image" :alt="block.alt || `Bagian ${idx + 1}`" class="w-full h-full object-contain" />
                      <span v-else class="text-xs text-slate-400">Belum ada gambar</span>
                    </div>

                    <div class="flex-1 w-full space-y-2">
                      <div>
                        <label class="block text-[11px] font-medium text-slate-500 mb-1">Link saat gambar diklik (opsional)</label>
                        <input
                          v-model="block.url"
                          type="url"
                          placeholder="https://kencanaindonesia.co.id/..."
                          class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                        />
                      </div>
                      <div class="flex flex-wrap items-center gap-1">
                        <span class="text-[10px] text-slate-400 mr-1">Tujuan cepat:</span>
                        <button
                          v-for="preset in quickLinkPresets"
                          :key="preset.label"
                          type="button"
                          @click="block.url = preset.url"
                          class="px-2 py-0.5 text-[10px] rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
                        >
                          {{ preset.label }}
                        </button>
                        <button
                          v-if="block.url"
                          type="button"
                          @click="block.url = ''"
                          class="px-2 py-0.5 text-[10px] rounded-md text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          Kosongkan
                        </button>
                      </div>

                      <div v-if="showBlockDetails[idx]" class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <input
                          v-model="block.alt"
                          type="text"
                          placeholder="Keterangan gambar (opsional)"
                          class="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        />
                        <input
                          v-model="block.image"
                          type="text"
                          placeholder="URL / path gambar..."
                          class="w-full px-2.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Optional Bottom CTA Button -->
            <div class="bg-slate-50/70 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ExternalLink class="w-4 h-4 text-[#C8102E]" />
                Tombol Tambahan di Bawah Gambar (Opsional)
              </span>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  v-model="ctaText"
                  type="text"
                  placeholder="Teks tombol (kosongkan jika sudah ada di gambar)"
                  class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
                <input
                  v-model="ctaUrl"
                  type="url"
                  placeholder="https://kencanaindonesia.co.id/produk"
                  class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </template>

          <!-- MODE CUSTOM HTML: FULL HTML EDITOR + MEDIA ASSET UPLOADER -->
          <template v-else>
            <div class="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <ImagePlus class="w-4 h-4 text-[#C8102E]" />
                    Upload Asset Gambar (dari Figma / Komputer)
                  </span>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    Upload gambar untuk mendapatkan path URL yang otomatis di-embed saat email dikirim.
                  </p>
                </div>
                <button
                  type="button"
                  @click="customAssetInputRef?.click()"
                  :disabled="isUploadingCustomAsset"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition cursor-pointer shrink-0"
                >
                  <Loader2 v-if="isUploadingCustomAsset" class="w-3.5 h-3.5 animate-spin" />
                  <ImagePlus v-else class="w-3.5 h-3.5" />
                  <span>{{ isUploadingCustomAsset ? 'Mengunggah...' : 'Upload Asset' }}</span>
                </button>
                <input
                  ref="customAssetInputRef"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  class="hidden"
                  @change="handleCustomAssetUpload"
                />
              </div>

              <div v-if="uploadedAssets.length > 0" class="space-y-1.5 pt-1">
                <div
                  v-for="asset in uploadedAssets"
                  :key="asset.url"
                  class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <span class="truncate font-mono text-slate-600 dark:text-slate-300">{{ asset.url }}</span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      @click="copyAssetUrl(asset.url)"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-xs cursor-pointer"
                    >
                      <Check v-if="copiedAssetUrl === asset.url" class="w-3 h-3 text-emerald-600" />
                      <Copy v-else class="w-3 h-3" />
                      <span>{{ copiedAssetUrl === asset.url ? 'Disalin' : 'Salin' }}</span>
                    </button>
                    <button
                      type="button"
                      @click="insertImageIntoCustomHtml(asset.url)"
                      class="px-2 py-0.5 rounded bg-[#C8102E] text-white hover:bg-red-700 text-xs font-medium cursor-pointer"
                    >
                      + &lt;img&gt;
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Kode HTML Lengkap <span class="text-red-500">*</span>
                  <span class="font-normal text-slate-400 ml-1">(Variabel: <code>{email}</code>, <code>{unsubscribe_url}</code>)</span>
                </label>
                <button
                  type="button"
                  @click="loadStarterCustomHtml"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Sparkles class="w-3.5 h-3.5 text-amber-500" />
                  <span>Muat Contoh HTML</span>
                </button>
              </div>
              <textarea
                v-model="customHtml"
                rows="12"
                placeholder="Paste kode HTML email lengkap di sini (mis. hasil export dari Figma, Stripo, MJML)..."
                class="w-full p-4 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-900 text-slate-100 outline-none focus:ring-2 focus:ring-[#C8102E]/30 resize-y leading-relaxed"
              ></textarea>
            </div>
          </template>

          <!-- 6. JADWAL PENGIRIMAN -->
          <div class="bg-slate-50/70 dark:bg-slate-800/30 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wider">
                <Clock class="w-4 h-4 text-[#C8102E]" />
                Waktu Pengiriman
              </span>
              <span class="text-[11px] font-medium text-slate-400">Zona Waktu WIB</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                class="flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer"
                :class="scheduleMode === 'immediate'
                  ? 'border-[#C8102E] bg-white dark:bg-slate-800 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50'"
              >
                <input type="radio" v-model="scheduleMode" value="immediate" class="mt-0.5 text-[#C8102E] focus:ring-[#C8102E]/20" />
                <div>
                  <p class="text-xs font-semibold text-slate-800 dark:text-slate-100">Kirim Sekarang</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Langsung dikirim ke {{ recipientCount }} pelanggan.</p>
                </div>
              </label>

              <label
                class="flex items-start gap-3 p-3.5 rounded-xl border transition cursor-pointer"
                :class="scheduleMode === 'scheduled'
                  ? 'border-[#C8102E] bg-white dark:bg-slate-800 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50'"
              >
                <input type="radio" v-model="scheduleMode" value="scheduled" class="mt-0.5 text-[#C8102E] focus:ring-[#C8102E]/20" />
                <div>
                  <p class="text-xs font-semibold text-slate-800 dark:text-slate-100">Jadwalkan Nanti</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Terkirim otomatis sesuai tanggal &amp; jam pilihan.</p>
                </div>
              </label>
            </div>

            <div v-if="scheduleMode === 'scheduled'" class="pt-3 border-t border-slate-200/80 dark:border-slate-700 space-y-3">
              <div class="flex flex-col sm:flex-row sm:items-center gap-3">
                <div class="flex-1">
                  <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal &amp; Jam Kirim (WIB)</label>
                  <input
                    v-model="scheduledDateTime"
                    type="datetime-local"
                    :min="minScheduleDateTime"
                    class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold"
                  />
                </div>
                <div class="sm:pt-5 flex flex-wrap items-center gap-1.5">
                  <button type="button" @click="setScheduleShortcut(1)" class="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 cursor-pointer">+1 Jam</button>
                  <button type="button" @click="setScheduleShortcut(3)" class="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 cursor-pointer">+3 Jam</button>
                  <button type="button" @click="setScheduleTomorrowMorning" class="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 cursor-pointer">Besok 09:00</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 7. UJI COBA EMAIL -->
          <div class="bg-slate-50/70 dark:bg-slate-800/30 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div>
              <span class="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Mail class="w-4 h-4 text-[#C8102E]" />
                Kirim Contoh ke Email Saya Dulu
              </span>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Sangat disarankan untuk memeriksa hasil akhirnya di inbox Anda sebelum dikirim ke semua pelanggan.
              </p>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-2">
              <input
                v-model="testEmail"
                type="email"
                placeholder="Masukkan alamat email Anda..."
                class="w-full sm:flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                @click="sendTest"
                :disabled="isSendingTest"
                class="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition disabled:opacity-60 cursor-pointer shrink-0"
              >
                {{ isSendingTest ? 'Mengirim...' : 'Kirim Contoh' }}
              </button>
            </div>

            <div
              v-if="testNotice"
              class="p-2.5 rounded-lg text-xs flex items-center gap-2"
              :class="testNotice.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200'"
            >
              <CheckCircle2 v-if="testNotice.type === 'success'" class="w-4 h-4 shrink-0" />
              <AlertCircle v-else class="w-4 h-4 shrink-0" />
              <span>{{ testNotice.message }}</span>
            </div>
          </div>
        </div>

        <!-- TAB 2: LIVE EMAIL PREVIEW -->
        <div v-show="activeTab === 'preview'" class="space-y-4">
          <!-- Preview Header Info & Device Switcher -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <div class="space-y-0.5 text-slate-600 dark:text-slate-300">
              <div><strong>Dari:</strong> {{ senderName }} &lt;{{ senderEmail }}&gt;</div>
              <div><strong>Subjek:</strong> {{ title || '(Subjek belum diisi)' }}</div>
              <div v-if="previewText && designMode !== 'custom_html'" class="text-slate-400 italic">{{ previewText }}</div>
            </div>
            <div class="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700 self-start sm:self-center">
              <button
                type="button"
                @click="previewDevice = 'desktop'"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition"
                :class="previewDevice === 'desktop' ? 'bg-slate-800 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
              >
                <Monitor class="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                @click="previewDevice = 'mobile'"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition"
                :class="previewDevice === 'mobile' ? 'bg-slate-800 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
              >
                <Smartphone class="w-3.5 h-3.5" /> HP
              </button>
            </div>
          </div>

          <!-- Preview Canvas -->
          <div class="bg-slate-100 dark:bg-slate-950/60 p-4 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-center">
            <!-- Mode Custom HTML Preview inside isolated iframe -->
            <div
              v-if="designMode === 'custom_html'"
              class="bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200 transition-all duration-200"
              :style="{ width: previewDevice === 'mobile' ? '375px' : '620px', maxWidth: '100%' }"
            >
              <iframe
                :srcdoc="previewCustomHtml"
                sandbox="allow-same-origin"
                class="w-full bg-white border-0"
                style="height: 540px;"
              ></iframe>
            </div>

            <!-- Mode Image Blocks Preview (Potongan Figma) -->
            <div
              v-else-if="designMode === 'image_blocks'"
              class="space-y-3.5 transition-all duration-200 w-full"
              :style="{ maxWidth: previewDevice === 'mobile' ? '375px' : '600px' }"
            >
              <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                <div v-if="validImageBlocks.length === 0" class="p-12 text-center text-xs text-slate-400">
                  Belum ada potongan gambar yang di-upload.
                </div>
                <template v-else>
                  <div v-for="(block, idx) in validImageBlocks" :key="idx">
                    <div
                      v-if="block.columns && block.columns.length > 0"
                      class="flex items-stretch w-full"
                    >
                      <div
                        v-for="(col, cIdx) in block.columns"
                        :key="cIdx"
                        :style="{ width: col.width_pct ? `${col.width_pct}%` : `${100 / block.columns.length}%`, backgroundColor: col.bg_color || undefined }"
                      >
                        <a v-if="col.url" :href="col.url" target="_blank" class="block">
                          <img :src="col.image" :alt="col.alt || `Kolom ${cIdx + 1}`" class="w-full h-auto block" />
                        </a>
                        <img v-else :src="col.image" :alt="col.alt || `Kolom ${cIdx + 1}`" class="w-full h-auto block" />
                      </div>
                    </div>
                    <template v-else>
                      <a v-if="block.url" :href="block.url" target="_blank" class="block">
                        <img :src="block.image" :alt="block.alt || `Blok ${idx + 1}`" class="w-full h-auto block" />
                      </a>
                      <img v-else :src="block.image" :alt="block.alt || `Blok ${idx + 1}`" class="w-full h-auto block" />
                    </template>
                  </div>
                </template>

                <div v-if="ctaText" class="px-6 py-6 text-center bg-white">
                  <a
                    :href="ctaUrl || '#'"
                    target="_blank"
                    class="inline-block text-white font-bold text-xs px-7 py-3 rounded-full shadow-sm"
                    :style="{ backgroundColor: headerColor }"
                  >
                    {{ ctaText }} &rarr;
                  </a>
                </div>
              </div>

              <!-- Footer Card -->
              <div class="bg-slate-50 rounded-2xl border border-slate-200 px-6 py-5 text-center text-xs text-slate-500 space-y-2">
                <p class="font-bold text-slate-700">KENCANA Baja Ringan &bull; Tidak Tipu-Tipu</p>
                <p class="text-[11px] text-slate-400">Jl. Bubutan No. 127-135 Surabaya</p>
                <div class="bg-slate-100 rounded-lg p-2.5 text-[11px] text-slate-500">
                  Anda menerima email ini karena terdaftar dalam program newsletter resmi Kencana.<br />
                  <span class="underline font-semibold" :style="{ color: headerColor }">Berhenti Berlangganan (Unsubscribe)</span>
                </div>
              </div>
            </div>

            <!-- Mode Visual GrabMart-style Preview -->
            <div
              v-else
              class="space-y-3.5 transition-all duration-200 w-full"
              :style="{ maxWidth: previewDevice === 'mobile' ? '375px' : '600px' }"
            >
              <!-- Card 1 -->
              <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm text-slate-800">
                <!-- Brand Header Bar -->
                <div class="px-6 py-4 flex items-center justify-between" :style="{ backgroundColor: headerColor }">
                  <img :src="logoUrl" alt="KENCANA" class="h-7 w-auto object-contain" />
                  <span class="inline-block bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {{ categoryBadgeText }}
                  </span>
                </div>

                <!-- Full-Width Hero Banner -->
                <div v-if="heroImage" class="w-full bg-slate-100">
                  <img :src="heroImage" alt="Banner Promo" class="w-full h-auto block" />
                </div>

                <!-- Content Body + CTA -->
                <div class="p-6 space-y-4">
                  <h1 class="text-xl font-extrabold leading-snug" :style="{ color: headerColor }">
                    {{ title || 'Judul Email Broadcast' }}
                  </h1>
                  <div class="prose prose-sm max-w-none text-slate-700 text-xs leading-relaxed" v-html="body"></div>
                  <div v-if="ctaText" class="pt-1">
                    <a
                      :href="ctaUrl || '#'"
                      target="_blank"
                      class="inline-block text-white font-bold text-xs px-6 py-3 rounded-lg shadow-sm"
                      :style="{ backgroundColor: headerColor }"
                    >
                      {{ ctaText }} &rarr;
                    </a>
                  </div>
                </div>
              </div>

              <!-- Card 2: Promo Cards -->
              <div v-if="validPromoCards.length > 0" class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <h2 class="text-sm font-extrabold text-slate-900 mb-3">
                  {{ promoSectionTitle || 'Pilihan Terbaik untuk Proyek Anda' }}
                </h2>
                <div
                  class="grid gap-3"
                  :class="previewDevice === 'mobile'
                    ? 'grid-cols-1'
                    : (validPromoCards.length === 1 ? 'grid-cols-1' : (validPromoCards.length === 2 ? 'grid-cols-2' : 'grid-cols-3'))"
                >
                  <a
                    v-for="(card, idx) in validPromoCards"
                    :key="idx"
                    :href="card.url || '#'"
                    target="_blank"
                    class="block rounded-xl overflow-hidden border border-slate-200 bg-white hover:shadow-xs transition"
                  >
                    <img v-if="card.image" :src="card.image" :alt="card.title" class="w-full h-28 object-cover block" />
                    <div v-if="card.title" class="p-2.5 text-xs font-bold text-slate-900 leading-snug">
                      {{ card.title }}
                    </div>
                  </a>
                </div>
              </div>

              <!-- Footer Card -->
              <div class="bg-slate-50 rounded-2xl border border-slate-200 px-6 py-5 text-center text-xs text-slate-500 space-y-2">
                <p class="font-bold text-slate-700">KENCANA Baja Ringan &bull; Tidak Tipu-Tipu</p>
                <p class="text-[11px] text-slate-400">Jl. Bubutan No. 127-135 Surabaya</p>
                <div class="bg-slate-100 rounded-lg p-2.5 text-[11px] text-slate-500">
                  Anda menerima email ini karena terdaftar dalam program newsletter resmi Kencana.<br />
                  <span class="underline font-semibold" :style="{ color: headerColor }">Berhenti Berlangganan (Unsubscribe)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          type="button"
          @click="emit('close')"
          class="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          Batal
        </button>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="activeTab = activeTab === 'compose' ? 'preview' : 'compose'"
            class="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer flex items-center gap-1.5"
          >
            <component :is="activeTab === 'compose' ? Eye : Edit3" class="w-3.5 h-3.5" />
            <span>{{ activeTab === 'compose' ? 'Cek Tampilan' : 'Kembali Edit' }}</span>
          </button>

          <button
            type="button"
            @click="handleOpenConfirm"
            :disabled="isSubmitting"
            class="px-5 py-2 text-xs font-semibold rounded-xl bg-[#C8102E] hover:bg-red-700 text-white transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <component :is="scheduleMode === 'immediate' ? Send : Calendar" class="w-4 h-4" />
            <span>{{ scheduleMode === 'immediate' ? 'Kirim (' + recipientCount + ')' : 'Jadwalkan' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Final Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/50 text-[#C8102E] flex items-center justify-center mx-auto">
          <Send class="w-6 h-6" />
        </div>

        <div class="text-center space-y-1.5">
          <h4 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ scheduleMode === 'immediate' ? 'Konfirmasi Kirim Broadcast Email' : 'Konfirmasi Jadwalkan Email' }}
          </h4>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            {{ scheduleMode === 'immediate'
              ? `Email akan segera dikirimkan ke ${recipientCount} pelanggan newsletter aktif secara bersamaan.`
              : `Email akan dijadwalkan dan dikirimkan otomatis oleh server pada ${new Date(scheduledDateTime).toLocaleString('id-ID')} WIB ke ${recipientCount} pelanggan.`
            }}
          </p>
        </div>

        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs space-y-1">
          <div><strong class="text-slate-600 dark:text-slate-300">Subjek:</strong> {{ title }}</div>
          <div><strong class="text-slate-600 dark:text-slate-300">Mode:</strong> {{ designMode === 'custom_html' ? 'Full Custom HTML' : (designMode === 'image_blocks' ? 'Blok Gambar (Figma)' : 'Template Visual') }}</div>
          <div><strong class="text-slate-600 dark:text-slate-300">Target:</strong> {{ recipientCount }} Subscriber</div>
          <div><strong class="text-slate-600 dark:text-slate-300">Waktu:</strong> {{ scheduleMode === 'immediate' ? 'Sekarang' : scheduledDateTime + ' WIB' }}</div>
        </div>

        <div class="flex items-center gap-2 pt-2">
          <button
            type="button"
            @click="showConfirmModal = false"
            class="flex-1 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            @click="submitCampaign"
            :disabled="isSubmitting"
            class="flex-1 py-2 text-xs font-semibold rounded-lg bg-[#C8102E] hover:bg-red-700 text-white transition shadow-sm cursor-pointer disabled:opacity-60"
          >
            {{ isSubmitting ? 'Memproses...' : (scheduleMode === 'immediate' ? 'Ya, Kirim Sekarang' : 'Ya, Jadwalkan') }}
          </button>
        </div>
      </div>
    </div>
    <!-- Interactive Image Slicer Modal (Works 100% offline/locally with zero API limits) -->
    <FigmaImageSlicerModal
      :isOpen="showSlicerModal"
      :initialFile="slicerInitialFile"
      @close="showSlicerModal = false"
      @applied="handleSlicerApplied"
    />
  </div>
</template>

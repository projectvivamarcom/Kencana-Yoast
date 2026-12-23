<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { trackPixelLead } from '~/composables/useMetaPixel'
import {
  Building2,
  Sparkles,
  Calculator,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronUp,
  Hash,
  Ruler,
  Info,
  Settings2,
  Compass,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  User,
  MapPin,
  FileText,
  History,
  BookmarkCheck,
  Phone,
  Eye,
  ArrowUpRight,
  Grid,
  Layers,
  Maximize2,
  X,
  AlertTriangle
} from 'lucide-vue-next'
import { useMemberAuth } from '~/composables/useMemberAuth'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

definePageMeta({
  alias: ['/kalkulator-baja-ringan-kencana', '/kalkulator']
})

import type {
  RoofInputs,
  MaterialCostConfig,
  CalculationResults,
  ParaParaInputs,
  ParaParaResults,
  FuringInputs,
  FuringResults,
  AtapInputs,
  AtapResults
} from '~/types/kalkulator'

import {
  DEFAULT_ROOF_INPUTS,
  DEFAULT_ROOF_PRICES,
  DEFAULT_PARAPARA_INPUTS,
  DEFAULT_FURING_INPUTS,
  DEFAULT_ATAP_INPUTS,
  SLOPE_ANGLE_COS_MAP
} from '~/types/kalkulator'

import {
  calculateRoofEstimates,
  calculateParaParaEstimates,
  calculateFuringEstimates,
  calculateAtapEstimates,
  formatNumber,
  ATAP_PROFILES,
  getAtapProfileLabel
} from '~/utils/kalkulator'

useHead(() => ({
  title: locale.value === 'en'
    ? 'KENCANA Lightweight Steel Calculator | Save Costs & Precise Estimates'
    : `${t('calculator.title', {}, 'Kalkulator Baja Ringan KENCANA')} Membantu Menghemat Biaya`,
  meta: [
    {
      name: 'description',
      content: locale.value === 'en'
        ? 'Calculate precise and instant estimates for lightweight steel truss, roof covering, trellis slats, and furring ceiling with KENCANA Calculator.'
        : t('calculator.subtitle', {}, 'Hitung estimasi kebutuhan baja ringan, penutup atap, para-para, dan furing secara presisi, instan, dan hemat biaya dengan Kalkulator KENCANA.')
    }
  ],
}))

// Tab Navigation
type TabType = 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing'
const activeTab = ref<TabType>('rangkaAtap')

const tabs = computed(() => [
  {
    id: 'rangkaAtap' as TabType,
    label: t('calculator.roof_tab', {}, 'Rangka Atap'),
    description: locale.value === 'en' ? 'C-Channel & Batten' : 'Kanal C & Reng',
    imageSrc: '/assets/img/kalkulator/rangka-atap.webp'
  },
  {
    id: 'kebutuhanAtap' as TabType,
    label: t('calculator.roofing_tab', {}, 'Penutup Atap'),
    description: locale.value === 'en' ? 'Spandek & Trimdeck' : 'Spandek & Trimdeck',
    imageSrc: '/assets/img/kalkulator/penutup-atap.webp'
  },
  {
    id: 'paraPara' as TabType,
    label: t('calculator.parapara_tab', {}, 'Para-Para'),
    description: locale.value === 'en' ? 'Hollow Slats Trellis' : 'Hollow Slats Trellis',
    imageSrc: '/assets/img/kalkulator/para-para.webp'
  },
  {
    id: 'furing' as TabType,
    label: t('calculator.ceiling_tab', {}, 'Furing'),
    description: locale.value === 'en' ? 'Ceiling & Wall Angle' : 'Plafon & Wall Angle',
    imageSrc: '/assets/img/kalkulator/furing.webp'
  }
])

// 1. RANGKA ATAP STATE
const roofInputs = ref<RoofInputs>({ ...DEFAULT_ROOF_INPUTS })
const roofPrices = ref<MaterialCostConfig>({ ...DEFAULT_ROOF_PRICES })
const roofResults = ref<CalculationResults | null>(null)

// 2. ATAP STATE
const atapInputs = ref<AtapInputs>({ ...DEFAULT_ATAP_INPUTS })
const atapResults = ref<AtapResults | null>(null)

// State tambahan untuk validasi input Jumlah Gording
const gordingError = ref('')

// === PREVIEW GAMBAR PROFIL ATAP ===
const atapImageError = ref(false)

// Profil yang membutuhkan input Jumlah Gording
const isProfilGording = computed(() => {
  const upper = (atapInputs.value.jenisAtap || '').toUpperCase().replace(/[-\s]/g, '')
  return ['ECOCLIP1000', 'ECOCLIP690', 'ECOSNAP'].includes(upper)
})

// Validasi input gording sebelum hitung
const validasiGording = (): boolean => {
  if (!isProfilGording.value) return true
  const n = atapInputs.value.jumlahGording
  if (n === undefined || n === null || String(n) === '') {
    gordingError.value = locale.value === 'en' ? 'Number of purlins is required.' : 'Jumlah gording wajib diisi.'
    return false
  }
  if (!Number.isInteger(n) || n < 1) {
    gordingError.value = locale.value === 'en' ? 'Purlins must be a whole number ≥ 1.' : 'Jumlah gording harus bilangan bulat minimal 1.'
    return false
  }
  gordingError.value = ''
  return true
}

watch(() => atapInputs.value.jenisAtap, () => {
  gordingError.value = ''
  atapImageError.value = false
})

// === PREVIEW GAMBAR PROFIL ATAP (MODERN SHOWCASE) ===
interface AtapMetaItem {
  image: string
  lebarEfektif: string
  kategori: { id: string; en: string }
  keunggulan: { id: string; en: string }
  link: string
}

const ATAP_PROFILES_META: Record<string, AtapMetaItem> = {
  'ECOTRIM': {
    image: '/images/products/atap-kalkulator/ecotrim.png',
    lebarEfektif: '1060 mm',
    kategori: { id: 'Gelombang Lebar', en: 'Wide Profile' },
    keunggulan: { id: 'Profil Lebar Ekonomis & Efisiensi Maksimal', en: 'Wide Economic Profile & Max Efficiency' },
    link: '/detail-produk-roofingwailing-atap-ecotrim-1060'
  },
  'ECONINE': {
    image: '/images/products/atap-kalkulator/econine.png',
    lebarEfektif: '765 mm',
    kategori: { id: '9 Gelombang', en: '9 Ribs Profile' },
    keunggulan: { id: '9 Gelombang Kokoh Berdaya Tampung Baik', en: '9 Ribs Sturdy With Good Flow' },
    link: '/detail-produk-roofingwailing-atap-econine'
  },
  'ECOSPAN': {
    image: '/images/products/atap-kalkulator/ecospan.png',
    lebarEfektif: '1000 mm',
    kategori: { id: 'Minimalis Modern', en: 'Modern Minimalist' },
    keunggulan: { id: 'Estetika Modern & Efisiensi Pemasangan', en: 'Modern Aesthetics & Easy Installation' },
    link: '/detail-produk-roofingwailing-atap-ecospan-7501000'
  },
  'KR3760': {
    image: '/images/products/atap-kalkulator/kr3.png',
    lebarEfektif: '760 mm',
    kategori: { id: '3 Gelombang Klasik', en: '3 Waves Classic' },
    keunggulan: { id: '3 Gelombang Tangguh Standar Proyek', en: '3 Waves Sturdy Project Standard' },
    link: '/detail-produk-roofingwailing-atap-kr3-760'
  },
  'KR5': {
    image: '/images/products/atap-kalkulator/kr5.png',
    lebarEfektif: '750 mm',
    kategori: { id: '5 Gelombang Industri', en: '5 Waves Industrial' },
    keunggulan: { id: 'Standar Industri Kekuatan & Daya Alir Tinggi', en: 'Industrial Standard High Load & Flow' },
    link: '/detail-produk-roofingwailing-atap-kr5-750'
  },
  'KR9': {
    image: '/images/products/atap-kalkulator/kr9.png',
    lebarEfektif: '680 mm',
    kategori: { id: '9 Gelombang Rapat', en: '9 Dense Waves' },
    keunggulan: { id: 'Gelombang Rapat Berdaya Tahan Ekstra', en: 'Dense Ribs with Extra Durability' },
    link: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930'
  },
  'KR10': {
    image: '/images/products/atap-kalkulator/kr10.png',
    lebarEfektif: '760 mm',
    kategori: { id: '10 Gelombang', en: '10 Ribs Profile' },
    keunggulan: { id: 'Daya Tampung Air Hujan Tinggi & Kuat', en: 'High Rainwater Discharge & Strength' },
    link: '/detail-produk-roofing-wailing-atap-kr10-760'
  },
  'KR12': {
    image: '/images/products/atap-kalkulator/kr12.png',
    lebarEfektif: '930 mm',
    kategori: { id: '12 Gelombang Ekstra', en: '12 Ribs Wide' },
    keunggulan: { id: 'Cakupan Lebar & Tampungan Luas', en: 'Maximum Coverage & High Capacity' },
    link: '/detail-produk-roofing-wailing-atap-kr12-930'
  },
  'GELBUL': {
    image: '/images/products/atap-kalkulator/gelombang-bulat.png',
    lebarEfektif: '750 mm',
    kategori: { id: 'Gelombang Bulat', en: 'Round Wave' },
    keunggulan: { id: 'Profil Gelombang Bulat Alami & Fleksibel', en: 'Natural Round Corrugated & Flexible' },
    link: '/detail-produk-roofingwailing-atap-gelombang-bulat'
  },
  'TRIMLOCK': {
    image: '/images/products/atap-kalkulator/trimlock.png',
    lebarEfektif: '760 mm',
    kategori: { id: 'Boltless Lock', en: 'Boltless System' },
    keunggulan: { id: 'Sistem Kunci Klip Bebas Lubang Baut Luar', en: 'Concealed Fastening Leak-Free System' },
    link: '/detail-produk-roofing-wailing-atap-trimlock'
  },
  'ECOSNAP': {
    image: '/images/products/atap-kalkulator/ecosnap.png',
    lebarEfektif: '445 mm',
    kategori: { id: 'Standing Seam Snap', en: 'Standing Seam Snap' },
    keunggulan: { id: 'Sistem Standing Seam Snap-Lock Anti Bocor', en: 'Standing Seam Snap-Lock Leak-Proof' },
    link: '/detail-produk-roofing-wailing-atap-ecosnap'
  },
  'ECOCLIP 690': {
    image: '/images/products/atap-kalkulator/ecoclip.png',
    lebarEfektif: '690 mm',
    kategori: { id: 'Boltless Clip-Lock', en: 'Boltless Clip-Lock' },
    keunggulan: { id: 'Sistem Klip Pengunci Tersembunyi Bebas Bocor', en: 'Concealed Fixing Clip Leak-Free' },
    link: '/detail-produk-roofingwailing-atap-ecolip'
  },
  'ECOCLIP 1000': {
    image: '/images/products/atap-kalkulator/ecoclip.png',
    lebarEfektif: '1000 mm',
    kategori: { id: 'Clip-Lock Lebar', en: 'Wide Clip-Lock' },
    keunggulan: { id: 'Klip Pengunci Lebar 1000mm Bebas Bocor', en: '1000mm Wide Clip-Lock Leak-Free' },
    link: '/detail-produk-roofingwailing-atap-ecolip'
  },
  'UPVC': {
    image: '/images/products/atap-kalkulator/upvc.png',
    lebarEfektif: '750 mm',
    kategori: { id: 'Premium uPVC', en: 'Premium uPVC' },
    keunggulan: { id: 'Tahan Korosi Kimia & Meredam Panas Suara', en: 'Corrosion-Resistant, Thermal & Acoustic Insulation' },
    link: '/detail-produk-roofingwailing-atap-upvc'
  }
}

const currentAtapMeta = computed(() => {
  if (atapImageError.value) return null
  const key = atapInputs.value.jenisAtap
  return key && ATAP_PROFILES_META[key] ? ATAP_PROFILES_META[key] : null
})

const atapProfileImage = computed(() => {
  return currentAtapMeta.value?.image || null
})

// 3. PARA-PARA STATE
const paraParaInputs = ref<ParaParaInputs>({ ...DEFAULT_PARAPARA_INPUTS })
const paraParaResults = ref<ParaParaResults | null>(null)
const paraParaVisualMode = ref<'grid' | 'anatomi'>('grid')
const isParaParaModalOpen = ref(false)

const spasiOptions = [
  {
    value: 0,
    labelId: 'Spasi 0 (Kerapatan 42 mm)',
    labelEn: 'Gap 0 (42 mm Pitch)',
    pitch: '42 mm',
    descId: 'Celah antar kisi sangat rapat (jarak terpadat untuk privasi maksimal & nuansa solid).',
    descEn: 'Very dense slat gap (closest spacing for maximum privacy & solid look).',
    image: '/images/kalkulator/para-para/spasi-0.png',
  },
  {
    value: 1,
    labelId: 'Spasi 1 (Kerapatan 54 mm)',
    labelEn: 'Gap 1 (54 mm Pitch)',
    pitch: '54 mm',
    descId: 'Celah kisi sedang dengan jeda 1 slot (standar estetika arsitektural modern).',
    descEn: 'Medium slat gap with 1-slot interval (modern architectural aesthetic standard).',
    image: '/images/kalkulator/para-para/spasi-1.png',
  },
  {
    value: 2,
    labelId: 'Spasi 2 (Kerapatan 60 mm)',
    labelEn: 'Gap 2 (60 mm Pitch)',
    pitch: '60 mm',
    descId: 'Celah kisi lebar dengan jeda 2 slot (sirkulasi udara & pencahayaan lebih terbuka).',
    descEn: 'Wide slat gap with 2-slot interval (more open airflow & natural lighting).',
    image: '/images/kalkulator/para-para/spasi-2.png',
  },
  {
    value: 3,
    labelId: 'Spasi 3 (Kerapatan 75 mm)',
    labelEn: 'Gap 3 (75 mm Pitch)',
    pitch: '75 mm',
    descId: 'Celah kisi ekstra lebar dengan jeda 3 slot (paling renggang & hemat material).',
    descEn: 'Extra-wide slat gap with 3-slot interval (widest spacing & most economical).',
    image: '/images/kalkulator/para-para/spasi-3.png',
  }
]

const currentSpasiOption = computed(() => {
  return spasiOptions.find(s => s.value === Number(paraParaInputs.value.jarakSpasi)) || spasiOptions[0]
})

// 4. FURING STATE
const furingInputs = ref<FuringInputs>({ ...DEFAULT_FURING_INPUTS })
const furingResults = ref<FuringResults | null>(null)

// Calculated state for each tab (initially false so results are hidden until Hitung Estimasi is clicked)
const hasCalculated = ref<Record<TabType, boolean>>({
  rangkaAtap: false,
  kebutuhanAtap: false,
  paraPara: false,
  furing: false
})

// Calculation loading animation
const isCalculating = ref(false)
const calcStepIndex = ref(0)

const calculationSteps = computed(() => {
  const isEn = locale.value === 'en'
  switch (activeTab.value) {
    case 'rangkaAtap':
      return isEn ? [
        'Analyzing roof construction type...',
        'Evaluating roof slope pitch angle...',
        'Calculating surface area volume (m²)...',
        'Calculating KENCANA C-Channel requirements...',
        'Evaluating KENCANA batten requirements...',
        'Estimating self-drilling screws...',
        'Finalizing material breakdown estimate...'
      ] : [
        'Menganalisis jenis konstruksi atap...',
        'Mengevaluasi sudut kemiringan atap...',
        'Menghitung volume luas permukaan (m²)...',
        'Menghitung kebutuhan batang Kanal C KENCANA...',
        'Mengevaluasi kebutuhan reng KENCANA...',
        'Mengestimasi kebutuhan sekrup (screws)...',
        'Menyelesaikan rincian kebutuhan material...'
      ]
    case 'kebutuhanAtap':
      return isEn ? [
        'Analyzing roof span dimensions...',
        'Loading KENCANA roof effective width profile...',
        'Calculating roof sheets required per slope...',
        'Calculating total linear meter requirements...',
        'Evaluating KENCANA Fixing Strap accessories...',
        'Estimating specialized fasteners...',
        'Finalizing roof covering estimate...'
      ] : [
        'Menganalisis dimensi bentangan atap...',
        'Membaca profil spesifikasi lebar efektif penutup atap KENCANA...',
        'Menghitung kebutuhan lembar penutup atap per sisi...',
        'Mengkalkulasi total meter lari (meter) kebutuhan...',
        'Mengevaluasi kebutuhan aksesoris Fixing Strap KENCANA...',
        'Mengestimasi jumlah kebutuhan sekrup khusus...',
        'Menyusun rincian estimasi penutup atap...'
      ]
    case 'paraPara':
      return isEn ? [
        'Analyzing para-para area dimensions...',
        'Evaluating grid spacing configuration...',
        'Calculating total linear length...',
        'Estimating KENCANA Hollow bars count...',
        'Estimating cross-fixation screws...',
        'Finalizing total material requirements...'
      ] : [
        'Menganalisis dimensi area para-para...',
        'Mengevaluasi konfigurasi jarak spasi grid...',
        'Menghitung total panjang kebutuhan linear...',
        'Mengestimasi jumlah batang Hollow KENCANA...',
        'Mengestimasi kebutuhan sekrup fiksasi silang...',
        'Mengkalkulasi total kebutuhan material...'
      ]
    case 'furing':
      return isEn ? [
        'Analyzing ceiling room surface area...',
        'Evaluating main & cross furring spacing...',
        'Calculating total furring requirements...',
        'Calculating Wall Angle L bracket requirements...',
        'Evaluating permissible deflection & safety limits...',
        'Finalizing total material requirements...'
      ] : [
        'Menganalisis dimensi luas plafon ruangan...',
        'Mengevaluasi spasi furing utama & pembagi...',
        'Mengkalkulasi total kebutuhan furing...',
        'Menghitung kebutuhan siku Wall Angle L...',
        'Mengevaluasi batas lendutan izin & keamanan...',
        'Mengkalkulasi total kebutuhan material...'
      ]
  }
})

// Auto linkage for Furing
const handleJarakFuringChange = (val: number) => {
  furingInputs.value.jarakFuring = val
  if (val === 600) furingInputs.value.jarakHanger = 1200
  else if (val === 1200) furingInputs.value.jarakHanger = 600
}

const handleJarakHangerChange = (val: number) => {
  furingInputs.value.jarakHanger = val
  if (val === 1200) furingInputs.value.jarakFuring = 600
  else if (val === 600) furingInputs.value.jarakFuring = 1200
}

// Tab Switching
const setTab = (tab: TabType) => {
  activeTab.value = tab
  isCalculating.value = false
  calcStepIndex.value = 0
}

const { user, isLoggedIn, openAuthModal, saveEstimation, openHistoryDrawer } = useMemberAuth()
const saveSuccessToast = ref(false)
const lastWaUrl = ref('')

// Core calculation logic (results displayed, but NOT saved to history until Penawaran is submitted)
const executeCalculation = () => {
  // Validasi gording sebelum mulai kalkulasi
  if (activeTab.value === 'kebutuhanAtap' && !validasiGording()) {
    return
  }

  isCalculating.value = true
  calcStepIndex.value = 0

  const steps = calculationSteps.value
  let current = 0
  const interval = setInterval(() => {
    current++
    calcStepIndex.value = current
    if (current >= steps.length) {
      clearInterval(interval)
      isCalculating.value = false
      if (activeTab.value === 'rangkaAtap') {
        roofResults.value = calculateRoofEstimates(roofInputs.value, roofPrices.value)
      } else if (activeTab.value === 'kebutuhanAtap') {
        atapResults.value = calculateAtapEstimates(atapInputs.value)
      } else if (activeTab.value === 'paraPara') {
        paraParaResults.value = calculateParaParaEstimates(paraParaInputs.value)
      } else if (activeTab.value === 'furing') {
        furingResults.value = calculateFuringEstimates(furingInputs.value)
      }

      // Show results dashboard for this tab
      hasCalculated.value[activeTab.value] = true

      // Smooth scroll down to results section
      nextTick(() => {
        const el = document.getElementById('results-section')
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    }
  }, 250)
}

// Auth-Gated Calculation: requires member login/registration popup
const runCalculation = () => {
  if (activeTab.value === 'kebutuhanAtap' && !validasiGording()) {
    return
  }

  if (!isLoggedIn.value) {
    openAuthModal({
      mode: 'login',
      title: locale.value === 'en' ? 'Sign In to Calculate Estimates' : 'Masuk untuk Menghitung Estimasi',
      subtitle: locale.value === 'en' 
        ? 'Please sign in or create a KENCANA account first to calculate material requirements.' 
        : 'Silakan masuk atau buat akun KENCANA terlebih dahulu untuk menghitung kebutuhan material.',
      onSuccess: () => {
        executeCalculation()
      }
    })
    return
  }

  executeCalculation()
}

// Resets
const resetRoof = () => {
  roofInputs.value = { ...DEFAULT_ROOF_INPUTS }
  roofPrices.value = { ...DEFAULT_ROOF_PRICES }
  roofResults.value = null
  isCalculating.value = false
  hasCalculated.value.rangkaAtap = false
}

const resetAtap = () => {
  atapInputs.value = { ...DEFAULT_ATAP_INPUTS }
  atapResults.value = null
  gordingError.value = ''
  isCalculating.value = false
  hasCalculated.value.kebutuhanAtap = false
}

const resetParaPara = () => {
  paraParaInputs.value = { ...DEFAULT_PARAPARA_INPUTS }
  paraParaResults.value = null
  isCalculating.value = false
  hasCalculated.value.paraPara = false
  paraParaVisualMode.value = 'grid'
}

const resetFuring = () => {
  furingInputs.value = { ...DEFAULT_FURING_INPUTS }
  furingResults.value = null
  isCalculating.value = false
  hasCalculated.value.furing = false
}

// Initialize default calculation so user immediately sees real data and features
onMounted(() => {
  roofResults.value = calculateRoofEstimates(roofInputs.value, roofPrices.value)
  atapResults.value = calculateAtapEstimates(atapInputs.value)
  paraParaResults.value = calculateParaParaEstimates(paraParaInputs.value)
  furingResults.value = calculateFuringEstimates(furingInputs.value)
})

// Visualizer Geometry
const roofHeightPx = computed(() => {
  const { lebarAtap, sudutKemiringan } = roofInputs.value
  const maxDim = Math.max(lebarAtap, roofInputs.value.panjangAtap, 10)
  const scale = 220 / maxDim
  return Math.min(100, (lebarAtap / 2) * Math.tan((sudutKemiringan * Math.PI) / 180) * scale * 0.8)
})

const overstekPx = computed(() => {
  const maxDim = Math.max(roofInputs.value.lebarAtap, roofInputs.value.panjangAtap, 10)
  const scale = 220 / maxDim
  return roofInputs.value.overstek * scale
})

// Para-para Geometry
const paraParaGeometry = computed(() => {
  const p = paraParaInputs.value
  const maxDim = Math.max(p.panjangArea / 1000, p.lebarArea / 1000, 4)
  const scale = 180 / maxDim
  return {
    w: (p.lebarArea / 1000) * scale,
    l: (p.panjangArea / 1000) * scale,
    wM: (p.lebarArea / 1000).toFixed(1),
    lM: (p.panjangArea / 1000).toFixed(1)
  }
})

// Furing Geometry
const furingGeometry = computed(() => {
  const f = furingInputs.value
  const maxDim = Math.max(f.panjangArea / 1000, f.lebarArea / 1000, 4)
  const scale = 180 / maxDim
  return {
    w: (f.lebarArea / 1000) * scale,
    l: (f.panjangArea / 1000) * scale,
    wM: (f.lebarArea / 1000).toFixed(1),
    lM: (f.panjangArea / 1000).toFixed(1)
  }
})

// Consultation form state
const clientName = ref('')
const clientPhone = ref('')
const clientSource = ref('Website')
const billboardCity = ref('')
const billboardOtherCity = ref('')
const consultError = ref('')
const isSubmittingConsultation = ref(false)

// Watch user profile and pre-fill consultation name and phone
watch(
  user,
  (newVal) => {
    if (newVal) {
      if (!clientName.value) {
        clientName.value = newVal.name || newVal.username || ''
      }
      if (!clientPhone.value && newVal.phone) {
        clientPhone.value = newVal.phone
      }
    }
  },
  { immediate: true }
)

const referralSources = computed(() => locale.value === 'en' ? [
  'Website',
  'Billboard',
  'Instagram',
  'TikTok',
  'Construction Expo',
  'Contractor / Builder Recommendation',
  'Television / Radio'
] : [
  'Website',
  'Billboard',
  'Instagram',
  'TikTok',
  'Pameran Konstruksi',
  'Rekomendasi Kontraktor / Tukang',
  'Televisi / Radio'
])

const isOtherCity = computed(() => billboardCity.value === 'Lainnya' || billboardCity.value === 'Other')

const billboardCities = computed(() => [
  'Surabaya',
  'Jakarta Arah Bandara',
  'Bandung',
  'Bogor',
  'Cirebon',
  'Semarang',
  'Makassar',
  'Banjarmasin',
  'Samarinda',
  'Kendari',
  'Palu',
  'Manado',
  'Lampung',
  'Palembang',
  'Jambi',
  'Pekanbaru',
  locale.value === 'en' ? 'Other' : 'Lainnya'
])

const handleConsultationSubmit = async () => {
  if (!clientName.value.trim()) {
    consultError.value = locale.value === 'en' ? 'Please enter your full name first.' : 'Silakan masukkan nama lengkap Anda terlebih dahulu.'
    return
  }

  if (!clientPhone.value.trim()) {
    consultError.value = locale.value === 'en' ? 'Please enter your active WhatsApp / phone number.' : 'Silakan masukkan nomor WhatsApp / telepon aktif Anda.'
    return
  }

  let finalSource = clientSource.value
  if (clientSource.value === 'Billboard') {
    if (!billboardCity.value) {
      consultError.value = locale.value === 'en' ? 'Please select the Billboard location you saw.' : 'Silakan pilih lokasi Billboard yang Anda lihat.'
      return
    }
    if (isOtherCity.value) {
      if (!billboardOtherCity.value.trim()) {
        consultError.value = locale.value === 'en' ? 'Please specify the Billboard city location.' : 'Silakan sebutkan kota lokasi Billboard.'
        return
      }
      finalSource = `Billboard (${billboardOtherCity.value.trim()})`
    } else {
      finalSource = `Billboard (${billboardCity.value})`
    }
  }

  // Prompt member login if guest submits quotation
  if (!isLoggedIn.value) {
    openAuthModal({
      mode: 'login',
      title: locale.value === 'en' ? 'Sign In to Submit Quotation' : 'Masuk untuk Mengirim Penawaran',
      subtitle: locale.value === 'en' 
        ? 'Please sign in or create a KENCANA account so your quotation and estimation history are recorded in your account.'
        : 'Silakan masuk atau buat akun KENCANA terlebih dahulu agar penawaran dan riwayat estimasi Anda tercatat di akun Anda.',
      onSuccess: () => {
        handleConsultationSubmit()
      }
    })
    return
  }

  consultError.value = ''
  isSubmittingConsultation.value = true

  let categoryName = ''
  let rincianMaterial = ''
  let estimasiKebutuhan = ''

  if (activeTab.value === 'rangkaAtap' && roofResults.value) {
    categoryName = `Rangka Atap Baja Ringan (${roofInputs.value.roofType})`
    rincianMaterial = [
      'Kategori: Rangka Atap Baja Ringan',
      `Model atap: ${roofInputs.value.roofType}`,
      `Dimensi bangunan: ${roofInputs.value.lebarAtap}m x ${roofInputs.value.panjangAtap}m`,
      `Kemiringan atap: ${roofInputs.value.sudutKemiringan}°`,
      `Overstek: ${roofInputs.value.overstek}m`,
      `Estimasi luas atap: ${roofResults.value.volumeAtap} m²`
    ].join('\n')
    estimasiKebutuhan = [
      `- Kanal C KENCANA: ${roofResults.value.jumlahKanalCRounded} Batang`,
      `- Reng KENCANA: ${roofResults.value.jumlahRengRounded} Batang`,
      `- Sekrup SDS: ${formatNumber(roofResults.value.jumlahSekrup)} Pcs`
    ].join('\n')
  } else if (activeTab.value === 'kebutuhanAtap' && atapResults.value) {
    categoryName = `Penutup Atap (${getAtapProfileLabel(atapInputs.value.jenisAtap)})`
    const isEcosnap = (atapInputs.value.jenisAtap || '').toUpperCase().includes('ECOSNAP')
    const fixingLabel = isEcosnap ? 'Fixing Snap' : 'Fixing Strap'

    const rincianList = [
      'Kategori: Penutup Atap',
      `Profil atap: ${getAtapProfileLabel(atapInputs.value.jenisAtap)}`,
      `Model atap: ${atapInputs.value.modelAtap}`,
      `Dimensi bangunan: Panjang Lereng ${atapInputs.value.panjangAtap}m x Lebar Bentang ${atapInputs.value.lebarAtap}m`
    ]
    if (isProfilGording.value && atapInputs.value.jumlahGording) {
      rincianList.push(`Jumlah Gording: ${atapInputs.value.jumlahGording} per sisi`)
    }
    rincianMaterial = rincianList.join('\n')

    const estimasiList = [
      `- Total Lembar Order: ${atapResults.value.totalLembarOrder} Lembar`,
      `- Total Meter Order: ${atapResults.value.totalMeterOrder} m'`
    ]
    if (atapResults.value.fixingStrap > 0) {
      estimasiList.push(`- ${fixingLabel}: ${formatNumber(atapResults.value.fixingStrap)} Pcs`)
    }
    estimasiList.push(`- Sekrup Pengikat: ${formatNumber(atapResults.value.jumlahSekrup)} Pcs`)
    estimasiKebutuhan = estimasiList.join('\n')
  } else if (activeTab.value === 'paraPara' && paraParaResults.value) {
    categoryName = `Para-Para (${paraParaInputs.value.tipeParaPara})`
    rincianMaterial = [
      'Kategori: Para-Para',
      `Tipe para-para: ${paraParaInputs.value.tipeParaPara}`,
      `Dimensi area: ${paraParaInputs.value.panjangArea / 1000}m x ${paraParaInputs.value.lebarArea / 1000}m (${paraParaResults.value.area} m²)`
    ].join('\n')
    estimasiKebutuhan = [
      `- Batang Hollow KENCANA: ${paraParaResults.value.jumlahParaPara} Batang`,
      `- Total Panjang Hollow: ${paraParaResults.value.totalPanjangParaPara} m`,
      `- Gantungan Hanger: ${paraParaResults.value.jumlahHanger} Batang`,
      `- Braket L: ${paraParaResults.value.braketL} Pcs`,
      `- Tie Rod: ${paraParaResults.value.tieRod} Pcs`
    ].join('\n')
  } else if (activeTab.value === 'furing' && furingResults.value) {
    categoryName = `Furing Plafon (${furingInputs.value.tipeFuring})`
    rincianMaterial = [
      'Kategori: Furing Plafon',
      `Tipe furing: ${furingInputs.value.tipeFuring} (${furingInputs.value.tebalFuring} mm)`,
      `Dimensi plafon: ${furingInputs.value.panjangArea / 1000}m x ${furingInputs.value.lebarArea / 1000}m`,
      `Status keamanan: ${furingResults.value.statusIzin} (Lendutan ${furingResults.value.lendutanMaksimum} mm <= Izin ${furingResults.value.izin} mm)`
    ].join('\n')
    estimasiKebutuhan = [
      `- Batang Furing: ${furingResults.value.jumlahBatangFuring} Batang (${furingResults.value.totalPanjangFuringM} m)`,
      `- Batang Hanger: ${furingResults.value.jumlahBatangHanger} Batang`,
      `- Bracket L: ${furingResults.value.jumlahBracketL} Pcs`,
      `- Tie Rod: ${furingResults.value.jumlahTieRod} Pcs`
    ].join('\n')
  }

  // Save Quotation Lead & Estimation into Member History Database
  const inputsMap: Record<string, any> = {
    rangkaAtap: roofInputs.value,
    kebutuhanAtap: atapInputs.value,
    paraPara: paraParaInputs.value,
    furing: furingInputs.value
  }
  const resultsMap: Record<string, any> = {
    rangkaAtap: roofResults.value,
    kebutuhanAtap: atapResults.value,
    paraPara: paraParaResults.value,
    furing: furingResults.value
  }

  const displaySource = finalSource === 'Website' ? 'Website KENCANA' : finalSource

  const message = `Halo KENCANA 👋

Saya ingin berkonsultasi mengenai kebutuhan material baja ringan berdasarkan hasil estimasi kalkulator KENCANA. Saya juga ingin mendapatkan informasi harga dan ketersediaan material dari distributor resmi terdekat.

INFORMASI PEMOHON
Nama: ${clientName.value.trim()}
No. Telepon/WhatsApp: ${clientPhone.value.trim()}
Sumber informasi: ${displaySource}

RINCIAN ESTIMASI KEBUTUHAN MATERIAL
${rincianMaterial}

ESTIMASI KEBUTUHAN MATERIAL
${estimasiKebutuhan}

Mohon informasi mengenai:

1. Ketersediaan material dan distributor resmi KENCANA terdekat.
2. Estimasi harga material sesuai kebutuhan di atas.
3. Konsultasi teknis serta layanan analisis gambar kerja MaxiCAD apabila diperlukan.

Mohon bantuannya untuk meninjau hasil estimasi tersebut sebelum saya melanjutkan pembelian.

Terima kasih.`

  const waUrl = `https://wa.me/6281130189000?text=${encodeURIComponent(message)}`
  lastWaUrl.value = waUrl

  // Deteksi perangkat HP / mobile (Android, iOS Safari, iPhone, iPad)
  const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

  // Di browser desktop, buka reference tab baru secara sinkron dari user gesture klik
  // agar TIDAK dicegat oleh pop-up blocker browser setelah operasi async (await)
  let desktopPopup: Window | null = null
  if (!isMobile && typeof window !== 'undefined') {
    desktopPopup = window.open('about:blank', '_blank')
  }

  try {
    // Simpan ke database estimasi dengan safeguard timeout (maks 2.5s) agar pengguna tidak tertahan
    await Promise.race([
      saveEstimation({
        calculation_type: activeTab.value,
        title: `Penawaran: ${categoryName}`,
        inputs: {
          ...inputsMap[activeTab.value],
          client_name: clientName.value.trim(),
          client_phone: clientPhone.value.trim(),
          source: finalSource
        },
        results: resultsMap[activeTab.value] || {},
        total_cost: resultsMap[activeTab.value]?.totalBiayaMaterial || undefined,
        notes: `Sumber Info: ${displaySource} | Pemohon: ${clientName.value.trim()} (WA: ${clientPhone.value.trim()})`
      }),
      new Promise((resolve) => setTimeout(resolve, 2500))
    ])

    saveSuccessToast.value = true
    trackPixelLead({
      content_name: `Kalkulator: ${categoryName}`,
      content_category: 'Kalkulator Penawaran',
      source: finalSource
    })
    setTimeout(() => {
      saveSuccessToast.value = false
    }, 8000)
  } catch (err) {
    console.error('Gagal mencatat riwayat penawaran estimasi:', err)
  } finally {
    isSubmittingConsultation.value = false
  }

  // Buka WhatsApp
  if (typeof window !== 'undefined') {
    const w = window as any
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({
      event: 'whatsapp_form_submit',
      wa_url: waUrl
    })
    if (isMobile) {
      // Di HP (iOS Safari / Android), window.location.href langsung memicu Universal Link
      // ke aplikasi WhatsApp native tanpa diblokir pop-up blocker
      window.location.href = waUrl
    } else {
      // Di desktop, arahkan tab baru yang sudah dibuka sebelumnya
      if (desktopPopup && !desktopPopup.closed) {
        desktopPopup.location.href = waUrl
      } else {
        window.location.href = waUrl
      }
    }
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-red-600 selection:text-white pb-20">
  

    <!-- ========== MAIN CALCULATOR CONTAINER ========== -->
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 lg:pt-10">
      <div data-reveal="fade-up" class="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/80 p-5 sm:p-8 space-y-8">

        <!-- Info & Disclaimer Bar -->
        <div class="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 flex items-center gap-3 text-xs sm:text-sm text-amber-950 font-medium shadow-xs">
          <Info class="w-5 h-5 text-amber-600 shrink-0" />
          <span>{{ locale === 'en' ? 'This calculator provides on-site real material requirement estimates. For certified truss structural analysis, consult for free with the Kencana MaxiCAD engineering team.' : 'Kalkulator ini memberikan estimasi jumlah kebutuhan material riil di lapangan. Untuk analisis struktur kuda-kuda bersertifikat, konsultasikan gratis ke tim MaxiCAD Kencana.' }}</span>
        </div>

        <!-- Category Navigation Cards (4 Categories with images) -->
        <div>
          <div class="flex items-center gap-2 mb-3">
            <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-bold font-mono">1</span>
            <h2 class="text-xs font-bold tracking-wider text-slate-700">
              {{ t('calculator.select_category', {}, 'Pilih Kategori Produk KENCANA') }}
            </h2>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              @click="setTab(tab.id)"
              class="flex flex-col group cursor-pointer focus:outline-none transition-all duration-200 text-left"
              :aria-label="`Pilih kategori ${tab.label}`"
            >
              <!-- Thumbnail Card -->
              <div
                class="relative w-full aspect-[4/3] rounded-2xl overflow-hidden p-2 flex items-center justify-center transition-all duration-300 border bg-white"
                :class="activeTab === tab.id
                  ? 'border-2 border-red-600 shadow-md ring-2 ring-red-500/20 scale-[1.02]'
                  : 'border-slate-200/90 hover:border-red-300 hover:shadow-sm group-hover:scale-[1.01]'"
              >
                <!-- Active Indicator Pulse -->
                <div
                  v-if="activeTab === tab.id"
                  class="absolute top-2 right-2 z-20 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-white shadow-xs animate-pulse"
                />

                <!-- Real Product Image -->
                <img
                  :src="tab.imageSrc"
                  :alt="tab.label"
                  loading="lazy"
                  class="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <!-- Bottom Label Pill -->
              <div
                class="mt-2 w-full py-2 px-3 rounded-xl text-center text-xs sm:text-sm font-extrabold transition-all duration-200 shadow-xs"
                :class="activeTab === tab.id
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/25 ring-1 ring-red-600'
                  : 'bg-red-600 text-white opacity-90 group-hover:opacity-100 group-hover:bg-red-700'"
              >
                {{ tab.label }}
              </div>
            </button>
          </div>
        </div>

        <!-- Contextual Description Banner & Member History Link -->
        <div class="bg-red-50/70 border border-red-100 p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 shrink-0 mt-0.5">
              <Sparkles :size="16" />
            </div>
            <div>
              <h3 class="text-xs font-bold tracking-widest text-red-800">
                <span v-if="activeTab === 'rangkaAtap'">{{ locale === 'en' ? 'KENCANA Roof Truss Estimate' : 'Perhitungan Rangka Atap KENCANA' }}</span>
                <span v-else-if="activeTab === 'kebutuhanAtap'">{{ locale === 'en' ? 'KENCANA Roof Covering Estimate' : 'Perhitungan Penutup Atap KENCANA' }}</span>
                <span v-else-if="activeTab === 'paraPara'">{{ locale === 'en' ? 'KENCANA Trellis Slats Estimate' : 'Perhitungan Grid Para-Para KENCANA' }}</span>
                <span v-else-if="activeTab === 'furing'">{{ locale === 'en' ? 'KENCANA Furring System Estimate' : 'Perhitungan Furing System KENCANA' }}</span>
              </h3>
              <p class="text-xs text-red-700 mt-1 leading-relaxed">
                <span v-if="activeTab === 'rangkaAtap'">{{ locale === 'en' ? 'Calculate SNI certified KENCANA C-Channel, batten tie, and fastener screw requirements according to your roof pitch and model.' : 'Hitung kebutuhan profil Kanal C, Reng pengikat, serta sekrup pengunci KENCANA berstandar SNI sesuai model atap Anda.' }}</span>
                <span v-else-if="activeTab === 'kebutuhanAtap'">{{ locale === 'en' ? 'Calculate KENCANA roof sheets (Spandek, Trimdeck, Corrugated) along with Fixing Straps and fasteners.' : 'Hitung kebutuhan lembar penutup atap KENCANA (Spandek, Trimdeck, Gelombang) beserta Fixing Strap dan sekrup pengikat.' }}</span>
                <span v-else-if="activeTab === 'paraPara'">{{ locale === 'en' ? 'Calculate KENCANA suspended trellis hollow profile requirements based on grid spacing and hanger supports.' : 'Hitung kebutuhan profil hollow kisi-kisi para-para gantung KENCANA berdasarkan jarak spasi grid dan penggantung hanger.' }}</span>
                <span v-else-if="activeTab === 'furing'">{{ locale === 'en' ? 'Calculate furring channels, Wall Angle brackets, and drywall screws for ceiling installations, complete with safety deflection evaluation.' : 'Hitung kebutuhan batang furing, siku Wall Angle, dan sekrup drywall untuk plafon ruangan, lengkap dengan evaluasi lendutan keselamatan.' }}</span>
              </p>
            </div>
          </div>

          <!-- Riwayat Estimasi Button for Logged in Member -->
          <div v-if="isLoggedIn" class="shrink-0 flex items-center gap-2">
            <button
              type="button"
              @click="openHistoryDrawer('estimations')"
              class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 hover:border-red-300 shadow-sm transition-all cursor-pointer"
            >
              <History class="w-3.5 h-3.5" />
              <span>{{ t('calculator.my_estimations', {}, 'Riwayat Estimasi Saya') }}</span>
            </button>
          </div>
        </div>

        <!-- Toast Success Notification -->
        <Transition name="fade">
          <div 
            v-if="saveSuccessToast"
            class="fixed bottom-6 right-4 sm:right-6 left-4 sm:left-auto z-50 bg-emerald-700 text-white px-4 sm:px-5 py-3.5 rounded-2xl shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-bold border border-emerald-500/40 backdrop-blur-sm"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <BookmarkCheck class="w-4 h-4 shrink-0 text-emerald-300" />
              <span class="truncate sm:whitespace-normal">{{ locale === 'en' ? 'Quotation saved & connecting to WhatsApp...' : 'Penawaran tersimpan & menghubungkan ke WhatsApp...' }}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0 ml-auto sm:ml-2">
              <a
                v-if="lastWaUrl"
                :href="lastWaUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="bg-white text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all"
              >
                <MessageCircle :size="14" />
                <span>{{ locale === 'en' ? 'Open WhatsApp' : 'Buka WhatsApp' }}</span>
              </a>
              <button
                type="button"
                @click="openHistoryDrawer('estimations')"
                class="bg-emerald-800 hover:bg-emerald-900 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-emerald-100 hover:text-white cursor-pointer transition-colors"
              >
                {{ locale === 'en' ? 'History' : 'Riwayat' }}
              </button>
              <button
                type="button"
                @click="saveSuccessToast = false"
                class="text-emerald-200 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                title="Tutup"
              >
                <X :size="14" />
              </button>
            </div>
          </div>
        </Transition>

        <!-- Split Layout: Left = Form, Right = Visualizer Diagram -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <!-- ========== LEFT: INPUT FORM ========== -->
          <div class="lg:col-span-7 space-y-6">

            <!-- TAB 1 FORM: RANGKA ATAP -->
            <form v-if="activeTab === 'rangkaAtap'" @submit.prevent="runCalculation" class="space-y-6">
              <!-- Model Atap Selector -->
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                <label class="text-xs font-bold tracking-widest text-slate-500 flex items-center gap-2">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">2</span>
                  {{ locale === 'en' ? 'Select Roof Design Model' : 'Pilih Model Desain Atap' }}
                </label>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Pelana -->
                  <button
                    type="button"
                    @click="roofInputs.roofType = 'Pelana'"
                    class="group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[180px] cursor-pointer"
                    :class="roofInputs.roofType === 'Pelana'
                      ? 'border-red-600 bg-red-50/20 ring-4 ring-red-500/5'
                      : 'border-slate-200 hover:border-slate-300 bg-white'"
                  >
                    <div class="aspect-video w-full rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center relative p-1">
                      <svg viewBox="0 0 160 140" class="w-full h-full max-h-[105px] group-hover:scale-105 transition-transform duration-300" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <polygon points="20,100 75,123 75,73 20,53" fill="#ef4444" />
                        <polygon points="75,123 135,99 135,49 105,24 75,73" fill="#b91c1c" />
                        <polygon points="50,4 105,24 75,73 20,53" fill="#94a3b8" />
                        <line x1="20" y1="53" x2="75" y2="73" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                        <line x1="75" y1="73" x2="105" y2="24" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                        <line x1="105" y1="24" x2="135" y2="49" stroke="#cbd5e1" stroke-width="1" stroke-linecap="round" />
                        <line x1="20" y1="53" x2="50" y2="4" stroke="#cbd5e1" stroke-width="1" stroke-linecap="round" />
                        <line x1="50" y1="4" x2="105" y2="24" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                      </svg>
                    </div>
                    <div class="flex items-center justify-between w-full mt-2">
                      <h4 class="text-sm font-bold text-slate-800">{{ locale === 'en' ? 'Gable Roof (Pelana)' : 'Atap Pelana' }}</h4>
                      <div class="w-5 h-5 rounded-full flex items-center justify-center transition-all"
                        :class="roofInputs.roofType === 'Pelana' ? 'bg-red-600 text-white' : 'border border-slate-300'">
                        <Check v-if="roofInputs.roofType === 'Pelana'" :size="12" />
                      </div>
                    </div>
                  </button>

                  <!-- Limas -->
                  <button
                    type="button"
                    @click="roofInputs.roofType = 'Limas'"
                    class="group relative text-left rounded-xl overflow-hidden border-2 transition-all p-3 flex flex-col justify-between h-[180px] cursor-pointer"
                    :class="roofInputs.roofType === 'Limas'
                      ? 'border-red-600 bg-red-50/20 ring-4 ring-red-500/5'
                      : 'border-slate-200 hover:border-slate-300 bg-white'"
                  >
                    <div class="aspect-video w-full rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center relative p-1">
                      <svg viewBox="0 0 160 140" class="w-full h-full max-h-[105px] group-hover:scale-105 transition-transform duration-300" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <polygon points="20,100 75,123 75,73 20,53" fill="#ef4444" />
                        <polygon points="75,123 135,99 135,49 75,73" fill="#b91c1c" />
                        <polygon points="20,53 75,73 62.5,22" fill="#94a3b8" />
                        <polygon points="75,73 135,49 92.5,14 62.5,22" fill="#64748b" />
                        <line x1="20" y1="53" x2="75" y2="73" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                        <line x1="75" y1="73" x2="135" y2="49" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                        <line x1="62.5" y1="22" x2="92.5" y2="14" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round" />
                      </svg>
                    </div>
                    <div class="flex items-center justify-between w-full mt-2">
                      <h4 class="text-sm font-bold text-slate-800">{{ locale === 'en' ? 'Hip Roof (Limas / Perisai)' : 'Atap Limas / Perisai' }}</h4>
                      <div class="w-5 h-5 rounded-full flex items-center justify-center transition-all"
                        :class="roofInputs.roofType === 'Limas' ? 'bg-red-600 text-white' : 'border border-slate-300'">
                        <Check v-if="roofInputs.roofType === 'Limas'" :size="12" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <!-- Dimensions Input Card -->
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                <label class="text-xs font-bold tracking-widest text-slate-500 flex items-center gap-2">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">3</span>
                  {{ locale === 'en' ? 'Building Dimensions & Pitch Angle' : 'Dimensi Luas Bangunan & Sudut' }}
                </label>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <!-- Lebar -->
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Roof Width (m)' : 'Lebar Atap (m)' }}</label>
                    <div class="relative flex items-center">
                      <input
                        v-model.number="roofInputs.lebarAtap"
                        type="number"
                        min="2"
                        max="100"
                        step="0.5"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                      <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Meters' : 'Meter' }}</span>
                    </div>
                  </div>

                  <!-- Panjang -->
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Roof Length (m)' : 'Panjang Atap (m)' }}</label>
                    <div class="relative flex items-center">
                      <input
                        v-model.number="roofInputs.panjangAtap"
                        type="number"
                        min="2"
                        max="100"
                        step="0.5"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                      <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Meters' : 'Meter' }}</span>
                    </div>
                  </div>

                  <!-- Sudut Kemiringan -->
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Slope Pitch Angle (Degrees)' : 'Sudut Kemiringan (Derajat)' }}</label>
                    <select
                      v-model.number="roofInputs.sudutKemiringan"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option v-for="(cosVal, deg) in SLOPE_ANGLE_COS_MAP" :key="deg" :value="Number(deg)">
                        {{ deg }}° (cos: {{ cosVal }}) {{ Number(deg) === 30 ? (locale === 'en' ? '— Standard Popular' : '— Standar Populer') : '' }}
                      </option>
                    </select>
                  </div>

                  <!-- Overstek -->
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Overhang / Eaves (m)' : 'Overstek / Teritisan (m)' }}</label>
                    <div class="relative flex items-center">
                      <input
                        v-model.number="roofInputs.overstek"
                        type="number"
                        min="0"
                        max="3"
                        step="0.1"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                      <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Meters' : 'Meter' }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex items-center gap-3">
                <button
                  type="submit"
                  :disabled="isCalculating"
                  class="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Calculator :size="18" />
                  <span>{{ isCalculating ? t('calculator.calculating', {}, 'Mengkalkulasi...') : t('calculator.calculate_btn', {}, 'Hitung Estimasi Kebutuhan') }}</span>
                </button>
                <button
                  type="button"
                  @click="resetRoof"
                  class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  :title="t('calculator.reset_btn', {}, 'Reset')"
                >
                  <RotateCcw :size="16" />
                  <span>{{ t('calculator.reset_btn', {}, 'Reset') }}</span>
                </button>
              </div>
            </form>

            <!-- TAB 2 FORM: PENUTUP ATAP -->
            <form v-else-if="activeTab === 'kebutuhanAtap'" @submit.prevent="runCalculation" class="space-y-6">
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
                <label class="text-xs font-bold tracking-widest text-slate-500 flex items-center gap-2">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">2</span>
                  {{ locale === 'en' ? 'KENCANA Roof Covering Parameters' : 'Parameter Penutup Atap KENCANA' }}
                </label>

                <!-- Jenis Profil Atap -->
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Hash :size="14" class="text-slate-400" />
                    {{ locale === 'en' ? 'Metal Roof Profile / Type' : 'Jenis / Profil Atap Logam' }}
                  </label>
                  <select
                    v-model="atapInputs.jenisAtap"
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                  >
                    <option v-for="prof in ATAP_PROFILES" :key="prof.value" :value="prof.value">
                      {{ prof.label }}
                    </option>
                  </select>

                  <!-- Preview Gambar Profil Atap Modern Showcase -->
                  <Transition name="atap-preview-fade">
                    <div
                      v-if="currentAtapMeta"
                      class="mt-3 relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 shadow-xs hover:shadow-md transition-all duration-300 group"
                    >
                      <!-- Subtle Background Grid -->
                      <div class="absolute inset-0 opacity-[0.035] pointer-events-none bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:14px_14px]"></div>

                      <!-- Header Showcase -->
                      <div class="relative px-3.5 pt-3 pb-2 flex items-center justify-between border-b border-slate-100/90">
                        <div class="flex items-center gap-1.5">
                          <span class="inline-flex items-center justify-center w-5 h-5 rounded-md bg-red-100/80 text-red-600">
                            <Eye :size="12" />
                          </span>
                          <span class="text-[11px] font-bold text-slate-700 tracking-wide uppercase">
                            {{ locale === 'en' ? 'Profile Visual Preview' : 'Visual Profil Fisik' }}
                          </span>
                        </div>

                        <div class="flex items-center gap-1.5">
                          <!-- Kategori Badge -->
                          <span class="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200/60">
                            {{ currentAtapMeta.kategori[locale === 'en' ? 'en' : 'id'] }}
                          </span>
                          <!-- Effective Width Badge -->
                          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold border border-red-200/60 font-mono">
                            <span class="text-red-400 font-sans font-normal text-[9px]">Eff:</span>
                            {{ currentAtapMeta.lebarEfektif }}
                          </span>
                        </div>
                      </div>

                      <!-- Showcase Stage / Product Image -->
                      <div class="relative py-4 px-6 flex items-center justify-center min-h-[140px] sm:min-h-[155px] overflow-hidden">
                        <!-- Neutral Stage Backdrop -->
                        <div class="absolute inset-x-12 top-1/2 -translate-y-1/2 h-20 bg-slate-200/30 rounded-full blur-xl pointer-events-none"></div>

                        <img
                          :key="currentAtapMeta.image"
                          :src="currentAtapMeta.image"
                          :alt="`Profil Atap ${getAtapProfileLabel(atapInputs.jenisAtap)}`"
                          class="relative max-h-28 sm:max-h-32 w-auto max-w-full object-contain filter drop-shadow-[0_10px_20px_rgba(15,23,42,0.12)] group-hover:drop-shadow-[0_14px_28px_rgba(15,23,42,0.18)] group-hover:scale-[1.04] transition-all duration-300 select-none"
                          @error="atapImageError = true"
                        />
                      </div>

                      <!-- Bottom Spec Bar & CTA -->
                      <div class="relative px-3.5 py-1.5 bg-slate-50/80 backdrop-blur-xs border-t border-slate-100 flex items-center justify-end">
                        <NuxtLink
                          :to="currentAtapMeta.link"
                          target="_blank"
                          class="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 bg-red-50/70 hover:bg-red-100/80 px-2 py-0.5 rounded-md transition-colors group/link"
                        >
                          <span>{{ locale === 'en' ? 'Product Specs' : 'Detail Spesifikasi' }}</span>
                          <ArrowUpRight :size="12" class="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                        </NuxtLink>
                      </div>
                    </div>
                  </Transition>
                </div>

                <!-- Model Atap -->
                <div class="space-y-2">
                  <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Ruler :size="14" class="text-slate-400" />
                    {{ locale === 'en' ? 'Roof Construction Model' : 'Model Konstruksi Atap' }}
                  </label>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      @click="atapInputs.modelAtap = 'Pelana'"
                      class="group relative text-left rounded-xl border-2 p-3 sm:p-3.5 flex items-center gap-3.5 transition-all cursor-pointer min-h-[96px]"
                      :class="atapInputs.modelAtap === 'Pelana'
                        ? 'border-red-600 bg-red-50/20 ring-2 ring-red-500/10'
                        : 'border-slate-200 hover:border-slate-300 bg-white'"
                    >
                      <!-- Radio Check Indicator -->
                      <div
                        class="absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                        :class="atapInputs.modelAtap === 'Pelana' ? 'bg-red-600 text-white' : 'border border-slate-300 bg-white'"
                      >
                        <Check v-if="atapInputs.modelAtap === 'Pelana'" :size="10" />
                      </div>

                      <!-- 3D Roof Model Thumbnail -->
                      <div class="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1 group-hover:scale-105 transition-transform">
                        <img
                          src="/images/kalkulator/model-atap-pelana.png"
                          :alt="locale === 'en' ? 'Gable Roof Model' : 'Model Atap Pelana'"
                          class="w-full h-full object-contain filter drop-shadow-xs"
                        />
                      </div>

                      <!-- Content -->
                      <div class="flex-1 min-w-0 pr-5">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="text-xs sm:text-[13px] font-bold text-slate-800 leading-tight">
                            {{ locale === 'en' ? 'Gable Roof' : 'Atap Pelana' }}
                          </span>
                          <span
                            class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold tracking-tight whitespace-nowrap"
                            :class="atapInputs.modelAtap === 'Pelana' ? 'bg-red-100/90 text-red-700' : 'bg-slate-100 text-slate-600'"
                          >
                            {{ locale === 'en' ? '2 Slopes' : '2 Sisi' }}
                          </span>
                        </div>
                        <p class="text-[11px] text-slate-500 leading-snug mt-1 line-clamp-2">
                          {{ locale === 'en' ? 'Consists of two symmetrical sloping planes.' : 'Terdiri dari 2 bidang miring kembar kiri dan kanan.' }}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      @click="atapInputs.modelAtap = 'Skillion'"
                      class="group relative text-left rounded-xl border-2 p-3 sm:p-3.5 flex items-center gap-3.5 transition-all cursor-pointer min-h-[96px]"
                      :class="atapInputs.modelAtap === 'Skillion'
                        ? 'border-red-600 bg-red-50/20 ring-2 ring-red-500/10'
                        : 'border-slate-200 hover:border-slate-300 bg-white'"
                    >
                      <!-- Radio Check Indicator -->
                      <div
                        class="absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-all"
                        :class="atapInputs.modelAtap === 'Skillion' ? 'bg-red-600 text-white' : 'border border-slate-300 bg-white'"
                      >
                        <Check v-if="atapInputs.modelAtap === 'Skillion'" :size="10" />
                      </div>

                      <!-- 3D Roof Model Thumbnail -->
                      <div class="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1 group-hover:scale-105 transition-transform">
                        <img
                          src="/images/kalkulator/model-atap-skillion.png"
                          :alt="locale === 'en' ? 'Skillion Roof Model' : 'Model Atap Skillion'"
                          class="w-full h-full object-contain filter drop-shadow-xs"
                        />
                      </div>

                      <!-- Content -->
                      <div class="flex-1 min-w-0 pr-5">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="text-xs sm:text-[13px] font-bold text-slate-800 leading-tight">
                            {{ locale === 'en' ? 'Skillion Roof' : 'Atap Miring / Skillion' }}
                          </span>
                          <span
                            class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold tracking-tight whitespace-nowrap"
                            :class="atapInputs.modelAtap === 'Skillion' ? 'bg-red-100/90 text-red-700' : 'bg-slate-100 text-slate-600'"
                          >
                            {{ locale === 'en' ? '1 Slope' : '1 Sisi' }}
                          </span>
                        </div>
                        <p class="text-[11px] text-slate-500 leading-snug mt-1 line-clamp-2">
                          {{ locale === 'en' ? 'Single sloping plane or canopy porch.' : 'Atap satu bidang miring tunggal / kanopi teras.' }}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <!-- Dimensi -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Roof Slope Length (m)' : 'Panjang Lereng Atap (m)' }}</label>
                    <div class="relative flex items-center">
                      <input
                        v-model.number="atapInputs.panjangAtap"
                        type="number"
                        min="1"
                        max="100"
                        step="0.1"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                      <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Meters' : 'Meter' }}</span>
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Roof Span Width (m)' : 'Lebar Bentangan Atap (m)' }}</label>
                    <div class="relative flex items-center">
                      <input
                        v-model.number="atapInputs.lebarAtap"
                        type="number"
                        min="1"
                        max="100"
                        step="0.1"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                      />
                      <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Meters' : 'Meter' }}</span>
                    </div>
                  </div>
                </div>

                <!-- Input Khusus ECOCLIP 1000, ECOCLIP 690, ECOSNAP: Jumlah Gording (per sisi) -->
                <div v-if="isProfilGording" class="space-y-1.5 pt-1">
                  <div class="flex justify-between items-center">
                    <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Hash :size="14" class="text-slate-400" />
                      {{ locale === 'en' ? 'Number of Purlins (per slope)' : 'Jumlah Gording (per sisi)' }}
                    </label>
                    <span class="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full font-semibold">
                      {{ locale === 'en' ? 'Required for Fixing Strap/Snap' : 'Wajib untuk Fixing Strap/Snap' }}
                    </span>
                  </div>
                  <div class="relative flex items-center">
                    <input
                      v-model.number="atapInputs.jumlahGording"
                      type="number"
                      min="1"
                      step="1"
                      placeholder="mis. 20"
                      @input="gordingError = ''"
                      class="w-full bg-slate-50 border rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                      :class="gordingError ? 'border-red-500 bg-red-50/20 ring-1 ring-red-500' : 'border-slate-200'"
                    />
                    <span class="absolute right-3 text-xs text-slate-400 font-semibold">{{ locale === 'en' ? 'Batang' : 'Batang' }}</span>
                  </div>
                  <p v-if="gordingError" class="text-xs text-red-600 font-medium flex items-center gap-1 mt-1">
                    <AlertCircle :size="12" />
                    {{ gordingError }}
                  </p>
                </div>
              </div>

              <!-- Buttons -->
              <div class="flex items-center gap-3">
                <button
                  type="submit"
                  :disabled="isCalculating"
                  class="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Calculator :size="18" />
                  <span>{{ isCalculating ? t('calculator.calculating', {}, 'Mengkalkulasi...') : t('calculator.calculate_btn', {}, 'Hitung Estimasi Kebutuhan') }}</span>
                </button>
                <button
                  type="button"
                  @click="resetAtap"
                  class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  :title="t('calculator.reset_btn', {}, 'Reset')"
                >
                  <RotateCcw :size="16" />
                  <span>{{ t('calculator.reset_btn', {}, 'Reset') }}</span>
                </button>
              </div>
            </form>

            <!-- TAB 3 FORM: PARA-PARA -->
            <form v-else-if="activeTab === 'paraPara'" @submit.prevent="runCalculation" class="space-y-6">
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
                <label class="text-xs font-bold tracking-widest text-slate-500 flex items-center gap-2">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">2</span>
                  {{ locale === 'en' ? 'KENCANA Trellis Slats Design Parameters' : 'Parameter Desain Para-Para KENCANA' }}
                </label>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Hash :size="14" class="text-slate-400" />
                      {{ locale === 'en' ? 'Trellis Profile Type' : 'Tipe Profil Para-Para' }}
                    </label>
                    <select
                      v-model="paraParaInputs.tipeParaPara"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option value="30x54">{{ locale === 'en' ? 'Para-Para 30x54 (Standard)' : 'Para-Para 30x54 (Standar)' }}</option>
                      <option value="30x79">{{ locale === 'en' ? 'Para-Para 30x79 (Wide)' : 'Para-Para 30x79 (Lebar)' }}</option>
                    </select>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Ruler :size="14" class="text-slate-400" />
                      {{ locale === 'en' ? 'Hanger Suspension Spacing' : 'Jarak Gantungan Hanger' }}
                    </label>
                    <select
                      v-model.number="paraParaInputs.jarakHanger"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option :value="1200">{{ locale === 'en' ? '1200 mm (Standard)' : '1200 mm (Standar Umum)' }}</option>
                      <option :value="1500">{{ locale === 'en' ? '1500 mm (Wide Spacing)' : '1500 mm (Jarak Lebar)' }}</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Area Length (mm)' : 'Panjang Area (mm)' }}</label>
                      <span class="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded font-semibold">
                        {{ (paraParaInputs.panjangArea / 1000).toFixed(2) }} m
                      </span>
                    </div>
                    <input
                      v-model.number="paraParaInputs.panjangArea"
                      type="number"
                      min="500"
                      step="100"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>

                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Area Width (mm)' : 'Lebar Area (mm)' }}</label>
                      <span class="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded font-semibold">
                        {{ (paraParaInputs.lebarArea / 1000).toFixed(2) }} m
                      </span>
                    </div>
                    <input
                      v-model.number="paraParaInputs.lebarArea"
                      type="number"
                      min="500"
                      step="100"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>
                </div>

                <!-- Jarak Spasi Antar Kisi -->
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Slat Grid Spacing (Gap)' : 'Jarak Spasi Antar Kisi (Grid Gap)' }}</label>
                    <span class="text-[10px] text-red-600 font-bold bg-red-50 border border-red-100 px-2 py-0.5 rounded-full font-mono">
                      {{ currentSpasiOption.pitch }}
                    </span>
                  </div>
                  <select
                    v-model.number="paraParaInputs.jarakSpasi"
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                  >
                    <option v-for="opt in spasiOptions" :key="opt.value" :value="opt.value">
                      {{ locale === 'en' ? opt.labelEn : opt.labelId }}
                    </option>
                  </select>

                  <!-- Preview Gambar Potongan Spasi Otomatis -->
                  <div class="mt-2.5 bg-gradient-to-b from-slate-50 to-slate-100/70 border border-slate-200 rounded-xl p-3 space-y-2 transition-all">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-bold text-slate-800 flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                        {{ locale === 'en' ? 'Visual Cross-Section Preview' : 'Preview Potongan Penampang Kisi' }}
                      </span>
                      <span class="text-[11px] font-extrabold text-slate-700 font-mono">
                        {{ currentSpasiOption.pitch }}
                      </span>
                    </div>

                    <!-- Container Gambar Spasi -->
                    <div class="relative w-full h-[95px] sm:h-[110px] bg-white rounded-lg border border-slate-200/90 p-2 flex items-center justify-center overflow-hidden shadow-2xs">
                      <img
                        :src="currentSpasiOption.image"
                        :alt="currentSpasiOption.labelId"
                        class="w-full h-full object-contain transition-all duration-300"
                        loading="lazy"
                      />
                    </div>

                  </div>
                </div>
              </div>

              <!-- Buttons -->
              <div class="flex items-center gap-3">
                <button
                  type="submit"
                  :disabled="isCalculating"
                  class="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Calculator :size="18" />
                  <span>{{ isCalculating ? t('calculator.calculating', {}, 'Mengkalkulasi...') : t('calculator.calculate_btn', {}, 'Hitung Estimasi Kebutuhan') }}</span>
                </button>
                <button
                  type="button"
                  @click="resetParaPara"
                  class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  :title="t('calculator.reset_btn', {}, 'Reset')"
                >
                  <RotateCcw :size="16" />
                  <span>{{ t('calculator.reset_btn', {}, 'Reset') }}</span>
                </button>
              </div>
            </form>

            <!-- TAB 4 FORM: FURING -->
            <form v-else-if="activeTab === 'furing'" @submit.prevent="runCalculation" class="space-y-6">
              <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
                <label class="text-xs font-bold tracking-widest text-slate-500 flex items-center gap-2">
                  <span class="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-mono font-bold">2</span>
                  {{ locale === 'en' ? 'KENCANA Furring Ceiling Design Parameters' : 'Parameter Desain Plafon Furing KENCANA' }}
                </label>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Furring Channel Type' : 'Tipe Batang Furing' }}</label>
                    <select
                      v-model="furingInputs.tipeFuring"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option value="33x15">{{ locale === 'en' ? 'Furring 33x15 (Standard)' : 'Furing 33x15 (Standar)' }}</option>
                      <option value="35x15">{{ locale === 'en' ? 'Furring 35x15 (Extra Sturdy)' : 'Furing 35x15 (Ekstra Kokoh)' }}</option>
                    </select>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Furring Steel Thickness (BMT)' : 'Tebal Baja Furing (BMT)' }}</label>
                    <select
                      v-model.number="furingInputs.tebalFuring"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option :value="0.35">{{ locale === 'en' ? '0.35 mm (Residential Standard)' : '0.35 mm (Standar Plafon Rumah)' }}</option>
                      <option :value="0.40">0.40 mm</option>
                      <option :value="0.45">0.45 mm</option>
                      <option :value="0.50">0.50 mm</option>
                      <option :value="0.55">{{ locale === 'en' ? '0.55 mm (Commercial Grade)' : '0.55 mm (Tebal Proyek Komersial)' }}</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Furring Frame Spacing' : 'Jarak Rangka Furing' }}</label>
                    <select
                      :value="furingInputs.jarakFuring"
                      @change="handleJarakFuringChange(Number(($event.target as HTMLSelectElement).value))"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option :value="600">{{ locale === 'en' ? '600 mm (Standard Recommendation)' : '600 mm (Rekomendasi Standar)' }}</option>
                      <option :value="1200">1200 mm</option>
                    </select>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Hanger Suspension Spacing' : 'Jarak Hanger Penggantung' }}</label>
                    <select
                      :value="furingInputs.jarakHanger"
                      @change="handleJarakHangerChange(Number(($event.target as HTMLSelectElement).value))"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                    >
                      <option :value="1200">{{ locale === 'en' ? '1200 mm (Standard)' : '1200 mm (Standar)' }}</option>
                      <option :value="600">{{ locale === 'en' ? '600 mm (Dense Spacing)' : '600 mm (Ekstra Kerapatan)' }}</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Room Length (mm)' : 'Panjang Ruang (mm)' }}</label>
                    </div>
                    <input
                      v-model.number="furingInputs.panjangArea"
                      type="number"
                      min="500"
                      step="100"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>

                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center">
                      <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Room Width (mm)' : 'Lebar Ruang (mm)' }}</label>
                    </div>
                    <input
                      v-model.number="furingInputs.lebarArea"
                      type="number"
                      min="500"
                      step="100"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'Ceiling Load (kg/m²)' : 'Beban Plafon (kg/m²)' }}</label>
                    <input
                      v-model.number="furingInputs.beratPlafon"
                      type="number"
                      min="1"
                      max="50"
                      class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <!-- Buttons -->
              <div class="flex items-center gap-3">
                <button
                  type="submit"
                  :disabled="isCalculating"
                  class="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm py-3 px-6 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Calculator :size="18" />
                  <span>{{ isCalculating ? t('calculator.calculating', {}, 'Mengkalkulasi...') : t('calculator.calculate_btn', {}, 'Hitung Estimasi Kebutuhan') }}</span>
                </button>
                <button
                  type="button"
                  @click="resetFuring"
                  class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  :title="t('calculator.reset_btn', {}, 'Reset')"
                >
                  <RotateCcw :size="16" />
                  <span>{{ t('calculator.reset_btn', {}, 'Reset') }}</span>
                </button>
              </div>
            </form>

            <!-- Loading Steps Animation Card -->
            <div v-if="isCalculating" class="bg-red-50/70 border border-red-200 rounded-xl p-5 space-y-3 animate-fadeIn">
              <div class="flex items-center gap-2 text-xs font-bold tracking-wider text-red-700">
                <div class="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                <span>{{ locale === 'en' ? 'KENCANA Structural Calculation in Progress...' : 'Proses Perhitungan Struktur KENCANA Sedang Berjalan...' }}</span>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-600 pl-6">
                <li
                  v-for="(step, idx) in calculationSteps"
                  :key="idx"
                  class="flex items-center gap-2 transition-all duration-200"
                  :class="idx <= calcStepIndex ? 'text-slate-900 font-bold' : 'text-slate-400 opacity-60'"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    :class="idx <= calcStepIndex ? 'bg-red-600' : 'bg-slate-300'"
                  />
                  <span>{{ step }}</span>
                </li>
              </ul>
            </div>

          </div>

          <!-- ========== RIGHT: INTERACTIVE SVG VISUALIZER ========== -->
          <div class="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div class="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm relative overflow-hidden min-h-[340px] flex flex-col justify-between">
              <!-- Visualizer Header -->
              <div class="flex items-center justify-between pb-3 border-b border-slate-200/80">
                <div>
                  <span class="text-[10px] font-bold text-slate-400 tracking-widest block">Interactive Diagram</span>
                  <h4 class="text-xs sm:text-sm font-bold text-slate-800">
                    <span v-if="activeTab === 'rangkaAtap'">{{ locale === 'en' ? 'Roof Truss Structure' : 'Visualisasi Struktur Atap' }}</span>
                    <span v-else-if="activeTab === 'kebutuhanAtap'">{{ locale === 'en' ? 'Roof Covering Layout' : 'Pola Pasang Penutup Atap' }}</span>
                    <span v-else-if="activeTab === 'paraPara'">{{ paraParaVisualMode === 'anatomi' ? (locale === 'en' ? 'Suspension System Anatomy' : 'Anatomi Struktur Sistem Gantung') : (locale === 'en' ? 'Trellis Slats Grid' : 'Rancangan Grid Para-Para') }}</span>
                    <span v-else-if="activeTab === 'furing'">{{ locale === 'en' ? 'Furring Ceiling Framing' : 'Pola Rangka Plafon Furing' }}</span>
                  </h4>
                </div>
                <span class="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-600 shadow-xs">
                  <span class="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                  Live View
                </span>
              </div>

              <!-- Tab Switcher khusus Para-Para (Opsi 1) -->
              <div v-if="activeTab === 'paraPara'" class="mt-3 flex items-center p-1 bg-white border border-slate-200 rounded-xl gap-1 shadow-2xs">
                <button
                  type="button"
                  @click="paraParaVisualMode = 'grid'"
                  class="flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  :class="paraParaVisualMode === 'grid' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
                >
                  <Grid :size="13" />
                  <span>{{ locale === 'en' ? '2D Grid Layout' : 'Denah Grid 2D' }}</span>
                </button>
                <button
                  type="button"
                  @click="paraParaVisualMode = 'anatomi'"
                  class="flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  :class="paraParaVisualMode === 'anatomi' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
                >
                  <Layers :size="13" />
                  <span>{{ locale === 'en' ? '3D Anatomy' : 'Anatomi Rangka (3D)' }}</span>
                </button>
              </div>

              <!-- SVG Canvas (Tampil saat bukan tab Para-Para atau saat mode Grid) -->
              <div
                v-if="activeTab !== 'paraPara' || paraParaVisualMode === 'grid'"
                class="w-full h-[220px] flex items-center justify-center my-4 overflow-visible"
              >
                <svg viewBox="0 0 500 260" class="w-full h-full drop-shadow-sm overflow-visible">
                  <defs>
                    <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626" />
                    </marker>
                    <marker id="arrow-slate" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b" />
                    </marker>
                    <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#991b1b" />
                      <stop offset="100%" stopColor="#dc2626" />
                    </linearGradient>
                    <linearGradient id="roofGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fee2e2" />
                      <stop offset="100%" stopColor="#fca5a5" />
                    </linearGradient>
                  </defs>

                  <!-- 1. Rangka Atap: Pelana -->
                  <g v-if="activeTab === 'rangkaAtap' && roofInputs.roofType === 'Pelana'">
                    <g transform="translate(30, 20)">
                      <rect x="50" y="140" width="120" height="60" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round" />
                      <rect x="70" y="155" width="22" height="30" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
                      <rect x="128" y="155" width="22" height="30" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5" />
                      <polygon
                        :points="`110,${140 - roofHeightPx} ${50 - overstekPx},140 ${170 + overstekPx},140`"
                        fill="url(#roofGrad)"
                        stroke="#7f1d1d"
                        stroke-width="2.5"
                        stroke-linejoin="round"
                      />
                      <line x1="110" y1="140" x2="110" :y2="140 - roofHeightPx" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="3 3" />
                      <text x="110" y="215" fill="#1e293b" font-size="9" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'FRONT VIEW' : 'TAMPAK DEPAN' }} ({{ roofInputs.sudutKemiringan }}°)</text>
                    </g>
                    <g transform="translate(250, 20)">
                      <rect x="20" y="50" width="160" height="110" fill="url(#roofGrad2)" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" />
                      <line x1="100" y1="50" x2="100" y2="160" stroke="#dc2626" stroke-width="2.5" />
                      <line x1="20" y1="180" x2="180" y2="180" stroke="#1e293b" stroke-width="1" marker-end="url(#arrow-slate)" marker-start="url(#arrow-slate)" />
                      <text x="100" y="195" fill="#1e293b" font-size="9" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'Length' : 'Panjang' }}: {{ roofInputs.panjangAtap }}m</text>
                      <line x1="195" y1="50" x2="195" y2="160" stroke="#1e293b" stroke-width="1" marker-end="url(#arrow-slate)" marker-start="url(#arrow-slate)" />
                      <text x="205" y="110" fill="#1e293b" font-size="9" font-weight="bold">{{ locale === 'en' ? 'Width' : 'Lebar' }}: {{ roofInputs.lebarAtap }}m</text>
                      <text x="100" y="40" fill="#64748b" font-size="9" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'TOP VIEW' : 'TAMPAK ATAS' }}</text>
                    </g>
                  </g>

                  <!-- 2. Rangka Atap: Limas -->
                  <g v-else-if="activeTab === 'rangkaAtap' && roofInputs.roofType === 'Limas'">
                    <g transform="translate(30, 20)">
                      <rect x="50" y="140" width="120" height="60" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round" />
                      <polygon
                        :points="`75,${140 - roofHeightPx} 145,${140 - roofHeightPx} ${170 + overstekPx},140 ${50 - overstekPx},140`"
                        fill="url(#roofGrad)"
                        stroke="#7f1d1d"
                        stroke-width="2.5"
                        stroke-linejoin="round"
                      />
                      <text x="110" y="215" fill="#1e293b" font-size="9" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'FRONT VIEW (HIP)' : 'TAMPAK DEPAN (LIMAS)' }}</text>
                    </g>
                    <g transform="translate(250, 20)">
                      <rect x="20" y="50" width="160" height="110" fill="url(#roofGrad2)" stroke="#1e293b" stroke-width="2" stroke-linejoin="round" />
                      <polygon points="20,50 60,105 20,160" fill="#dc2626" fill-opacity="0.1" stroke="#dc2626" stroke-width="1.5" />
                      <polygon points="180,50 140,105 180,160" fill="#dc2626" fill-opacity="0.1" stroke="#dc2626" stroke-width="1.5" />
                      <line x1="60" y1="105" x2="140" y2="105" stroke="#dc2626" stroke-width="2.5" />
                      <line x1="20" y1="50" x2="60" y2="105" stroke="#dc2626" stroke-width="2" />
                      <line x1="20" y1="160" x2="60" y2="105" stroke="#dc2626" stroke-width="2" />
                      <line x1="180" y1="50" x2="140" y2="105" stroke="#dc2626" stroke-width="2" />
                      <line x1="180" y1="160" x2="140" y2="105" stroke="#dc2626" stroke-width="2" />
                      <text x="100" y="40" fill="#64748b" font-size="9" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'TOP VIEW (HIP)' : 'TAMPAK ATAS (JURAI)' }}</text>
                      <text x="100" y="125" fill="#dc2626" font-size="8" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'Center Ridge' : 'Nok Tengah' }}</text>
                    </g>
                  </g>

                  <!-- 3. Penutup Atap -->
                  <g v-else-if="activeTab === 'kebutuhanAtap'">
                    <g transform="translate(80, 25)">
                      <rect x="20" y="30" width="220" height="140" fill="#fef2f2" stroke="#dc2626" stroke-width="2" rx="4" />
                      <!-- Corrugation lines -->
                      <line v-for="n in 9" :key="n" :x1="20 + n * 22" y1="30" :x2="20 + n * 22" y2="170" stroke="#fca5a5" stroke-width="1.5" />
                      <line x1="20" y1="190" x2="240" y2="190" stroke="#1e293b" stroke-width="1" marker-end="url(#arrow-slate)" marker-start="url(#arrow-slate)" />
                      <text x="130" y="205" fill="#1e293b" font-size="10" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'Span Width' : 'Lebar Bentangan' }}: {{ atapInputs.lebarAtap }} m</text>
                      <line x1="255" y1="30" x2="255" y2="170" stroke="#1e293b" stroke-width="1" marker-end="url(#arrow-slate)" marker-start="url(#arrow-slate)" />
                      <text x="265" y="105" fill="#1e293b" font-size="10" font-weight="bold">{{ locale === 'en' ? 'Slope Length' : 'Panjang Lereng' }}: {{ atapInputs.panjangAtap }} m</text>
                      <text x="130" y="20" fill="#7f1d1d" font-size="10" font-weight="bold" text-anchor="middle">{{ locale === 'en' ? 'Profile' : 'Profil' }}: {{ getAtapProfileLabel(atapInputs.jenisAtap) }}</text>
                    </g>
                  </g>

                  <!-- 4. Para-para -->
                  <g v-else-if="activeTab === 'paraPara'">
                    <g transform="translate(130, 25)">
                      <rect
                        :x="(240 - paraParaGeometry.w) / 2"
                        :y="(160 - paraParaGeometry.l) / 2"
                        :width="paraParaGeometry.w"
                        :height="paraParaGeometry.l"
                        fill="#f8fafc"
                        stroke="#334155"
                        stroke-width="2.5"
                      />
                      <line
                        v-for="i in 5"
                        :key="`h-${i}`"
                        :x1="(240 - paraParaGeometry.w) / 2"
                        :y1="(160 - paraParaGeometry.l) / 2 + (paraParaGeometry.l * i) / 6"
                        :x2="(240 - paraParaGeometry.w) / 2 + paraParaGeometry.w"
                        :y2="(160 - paraParaGeometry.l) / 2 + (paraParaGeometry.l * i) / 6"
                        stroke="#ef4444"
                        stroke-width="1.5"
                      />
                      <line
                        v-for="i in 5"
                        :key="`v-${i}`"
                        :x1="(240 - paraParaGeometry.w) / 2 + (paraParaGeometry.w * i) / 6"
                        :y1="(160 - paraParaGeometry.l) / 2"
                        :x2="(240 - paraParaGeometry.w) / 2 + (paraParaGeometry.w * i) / 6"
                        :y2="(160 - paraParaGeometry.l) / 2 + paraParaGeometry.l"
                        stroke="#dc2626"
                        stroke-width="1"
                      />
                      <text x="120" y="200" fill="#1e293b" font-size="9" font-weight="bold" text-anchor="middle">
                        {{ locale === 'en' ? 'Length' : 'Panjang' }}: {{ paraParaGeometry.lM }}m × {{ locale === 'en' ? 'Width' : 'Lebar' }}: {{ paraParaGeometry.wM }}m
                      </text>
                    </g>
                  </g>

                  <!-- 5. Furing -->
                  <g v-else-if="activeTab === 'furing'">
                    <g transform="translate(130, 25)">
                      <rect
                        :x="(240 - furingGeometry.w) / 2"
                        :y="(160 - furingGeometry.l) / 2"
                        :width="furingGeometry.w"
                        :height="furingGeometry.l"
                        fill="#f8fafc"
                        stroke="#334155"
                        stroke-width="2.5"
                      />
                      <line
                        v-for="i in 4"
                        :key="`fh-${i}`"
                        :x1="(240 - furingGeometry.w) / 2"
                        :y1="(160 - furingGeometry.l) / 2 + (furingGeometry.l * i) / 5"
                        :x2="(240 - furingGeometry.w) / 2 + furingGeometry.w"
                        :y2="(160 - furingGeometry.l) / 2 + (furingGeometry.l * i) / 5"
                        stroke="#ef4444"
                        stroke-width="1.5"
                      />
                      <line
                        v-for="i in 4"
                        :key="`fv-${i}`"
                        :x1="(240 - furingGeometry.w) / 2 + (furingGeometry.w * i) / 5"
                        :y1="(160 - furingGeometry.l) / 2"
                        :x2="(240 - furingGeometry.w) / 2 + (furingGeometry.w * i) / 5"
                        :y2="(160 - furingGeometry.l) / 2 + furingGeometry.l"
                        stroke="#0284c7"
                        stroke-width="1.5"
                        stroke-dasharray="3 3"
                      />
                      <text x="120" y="200" fill="#1e293b" font-size="9" font-weight="bold" text-anchor="middle">
                        {{ locale === 'en' ? 'Ceiling Furring' : 'Furing Plafon' }}: {{ furingGeometry.lM }}m × {{ furingGeometry.wM }}m
                      </text>
                    </g>
                  </g>
                </svg>
              </div>

              <!-- 3D Anatomy Diagram for Para-Para (Opsi 1) -->
              <div
                v-else-if="activeTab === 'paraPara' && paraParaVisualMode === 'anatomi'"
                class="w-full flex flex-col items-center justify-center my-3"
              >
                <div class="relative w-full rounded-xl overflow-hidden border border-slate-200 bg-white p-2.5 group shadow-2xs">
                  <img
                    src="/images/kalkulator/para-para/keterangan-para-para.png"
                    alt="Diagram Anatomi Rangka Para-Para Kencana"
                    class="w-full h-[200px] sm:h-[220px] object-contain cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
                    @click="isParaParaModalOpen = true"
                  />
                  <button
                    type="button"
                    @click="isParaParaModalOpen = true"
                    class="absolute bottom-2.5 right-2.5 bg-slate-900/85 hover:bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded-md backdrop-blur-xs flex items-center gap-1 transition-all cursor-pointer shadow-md"
                  >
                    <Maximize2 :size="11" />
                    <span>{{ locale === 'en' ? 'Enlarge' : 'Perbesar' }}</span>
                  </button>
                </div>
                <p class="text-[10px] text-slate-500 text-center mt-2 flex items-center justify-center gap-1 font-medium">
                  <Info :size="12" class="text-red-500 shrink-0" />
                  <span>{{ locale === 'en' ? 'Components: Bracket (L), Tie Rod M4, Hanger, & Slats.' : 'Komponen: Braket (L), Tie Rod M4, Hanger Plafon, & Kisi-kisi.' }}</span>
                </p>
              </div>

              <!-- Visualizer Footer Specs -->
              <div class="pt-3 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between">
                <span class="flex items-center gap-1 font-semibold text-slate-700">
                  <Compass :size="13" class="text-red-600" />
                  {{ locale === 'en' ? 'Kencana Geometric Precision' : 'Presisi Geometris Kencana' }}
                </span>
                <span class="text-slate-400">
                  <span v-if="activeTab === 'paraPara' && paraParaVisualMode === 'anatomi'">
                    {{ locale === 'en' ? '3D Technical Cutaway Diagram' : 'Diagram Potongan 3D Komponen' }}
                  </span>
                  <span v-else>
                    {{ locale === 'en' ? 'Dimensions updated automatically' : 'Dimensi diperbarui otomatis' }}
                  </span>
                </span>
              </div>
            </div>

            <!-- Helpful Tips Card -->
            <div class="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2">
              <div class="font-bold text-slate-800 flex items-center gap-1.5">
                <Info :size="14" class="text-red-600" />
                {{ locale === 'en' ? 'SNI Installation Tips' : 'Tips Pemasangan SNI' }}
              </div>
              <p class="text-[11px] leading-relaxed text-slate-500">
                {{ locale === 'en' ? 'Use original rust-resistant galvanized SDS screws so the structure lasts decades and does not loosen from wind vibrations.' : 'Gunakan sekrup original SDS berlapis galvanis tahan karat agar struktur awet puluhan tahun dan tidak mudah longgar akibat getaran angin.' }}
              </p>
            </div>
          </div>

        </div>

        <!-- ========== RESULTS DASHBOARD (SHOWN ONLY AFTER HITUNG ESTIMASI) ========== -->
        <div id="results-section" v-if="hasCalculated[activeTab]" class="pt-6 border-t border-slate-200 space-y-6 animate-fadeIn">

          <!-- 1. RESULTS: RANGKA ATAP -->
          <div v-if="activeTab === 'rangkaAtap' && roofResults" class="space-y-6">
            <!-- Big Banner -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div class="space-y-2 z-10">
                <div class="flex items-center gap-2">
                  <span class="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Sparkles :size="10" />
                    {{ locale === 'en' ? 'Estimation Completed' : 'Estimasi Selesai' }}
                  </span>
                  <span class="text-xs text-slate-500 font-medium">{{ locale === 'en' ? `Based on ${roofInputs.roofType} Roof Dimensions` : `Berdasarkan Dimensi Atap ${roofInputs.roofType}` }}</span>
                </div>
                <span class="text-xs font-bold text-red-500 tracking-wider block">{{ locale === 'en' ? 'Roof Surface Area Volume' : 'Luas Volume Bidang Atap' }}</span>
                <h3 class="text-3xl sm:text-4xl font-mono font-bold text-red-600 tracking-tight">
                  {{ formatNumber(roofResults.volumeAtap, 1) }} m²
                </h3>
                <p class="text-xs text-slate-500 max-w-md leading-relaxed">
                  {{ locale === 'en' ? 'Estimated requirements for SNI-certified KENCANA C-Channel, batten tie, and SDS screws.' : 'Estimasi kebutuhan profil Kanal C, Reng pengikat, dan sekrup SDS tersertifikasi SNI.' }}
                </p>
              </div>

              <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-right space-y-1 self-start md:self-auto">
                <span class="text-[10px] font-bold text-slate-500 tracking-wider block">{{ locale === 'en' ? 'Total Main Material' : 'Total Material Utama' }}</span>
                <div class="text-lg sm:text-xl font-mono font-black text-slate-900">
                  {{ roofResults.jumlahKanalCRounded + roofResults.jumlahRengRounded }} {{ locale === 'en' ? 'Bars' : 'Batang' }}
                </div>
                <span class="text-[10px] text-slate-500 italic block">{{ roofResults.jumlahKanalCRounded }} C75/C80 + {{ roofResults.jumlahRengRounded }} {{ locale === 'en' ? 'Batten' : 'Reng' }}</span>
              </div>
            </div>

            <!-- Material Table Card -->
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div class="mb-4">
                <h4 class="text-sm font-bold text-slate-800 tracking-tight">
                  {{ locale === 'en' ? 'KENCANA Material Requirement Breakdown' : 'Rincian Kebutuhan Material KENCANA' }}
                </h4>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider">
                      <th class="pb-3">{{ locale === 'en' ? 'Product Description' : 'Deskripsi Produk' }}</th>
                      <th class="pb-3">{{ locale === 'en' ? 'Application / Function' : 'Peruntukan / Fungsi' }}</th>
                      <th class="pb-3 text-right">{{ locale === 'en' ? 'Required Volume' : 'Volume Kebutuhan' }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-xs text-slate-700">
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">KENCANA Kanal C</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Lightweight Steel Profile C75 / C80' : 'Profil Baja Ringan C75 / C80' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Main Roof Framing (Truss & Rafters)' : 'Rangka Atap Utama (Kuda-kuda & Usuk)' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ roofResults.jumlahKanalCRounded }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">KENCANA Reng</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Tie Batten Profile' : 'Profil Reng Pengikat' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Batten Support for KENCANA Roof Tiles' : 'Reng Tumpuan Genteng / Atap KENCANA' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ roofResults.jumlahRengRounded }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'KENCANA Fasteners' : 'Sekrup KENCANA' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Lightweight Steel Self-Drilling Screws (SDS)' : 'Self-Drilling Screw (SDS) Baja Ringan' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Fastener Screws for Profile & Batten Joints' : 'Sekrup Pengikat Sambungan Profil & Reng' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ formatNumber(roofResults.jumlahSekrup) }} Pcs</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="bg-red-50/50 border border-red-100 rounded-xl p-3.5 flex gap-2.5 mt-5 text-[11px] text-red-800 leading-relaxed italic">
                <Info :size="16" class="text-red-600 shrink-0 mt-0.5" />
                <span>{{ locale === 'en' ? 'SNI profiles and fasteners have been rounded up for purchasing practicality at official KENCANA distributors & retail partners.' : 'Batang profil SNI dan pengencang telah dibulatkan ke atas demi kepraktisan pembelian di mitra toko & distributor resmi KENCANA.' }}</span>
              </div>
            </div>
          </div>

          <!-- 2. RESULTS: PENUTUP ATAP -->
          <div v-else-if="activeTab === 'kebutuhanAtap' && atapResults" class="space-y-6">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div class="space-y-2 z-10">
                <div class="flex items-center gap-2">
                  <span class="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Sparkles :size="10" />
                    {{ locale === 'en' ? 'Estimation Completed' : 'Estimasi Selesai' }}
                  </span>
                  <span class="text-xs text-slate-500 font-medium">{{ locale === 'en' ? `Model ${atapResults.modelAtap}` : `Model ${atapResults.modelAtap}` }}</span>
                </div>
                <span class="text-xs font-bold text-red-500 tracking-wider block">{{ locale === 'en' ? 'Main Roof Covering Requirement' : 'Kebutuhan Utama Lembar Penutup' }}</span>
                <h3 class="text-3xl sm:text-4xl font-mono font-bold text-red-600 tracking-tight">
                  {{ formatNumber(atapResults.totalMeterOrder, 1) }} m'
                </h3>
                <p class="text-xs text-slate-500 max-w-md leading-relaxed">
                  {{ locale === 'en' ? `Total linear meters of ${getAtapProfileLabel(atapInputs.jenisAtap)} sheets to order.` : `Total panjang meter lari lembaran ${getAtapProfileLabel(atapInputs.jenisAtap)} yang perlu dipesan.` }}
                </p>
              </div>

              <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-right space-y-1 self-start md:self-auto">
                <span class="text-[10px] font-bold text-slate-600 tracking-wider block">{{ locale === 'en' ? 'Total Sheet Order' : 'Total Lembaran Order' }}</span>
                <div class="text-xl sm:text-2xl font-mono font-black text-slate-900">
                  {{ atapResults.totalLembarOrder }} {{ locale === 'en' ? 'Sheets' : 'Lembar' }}
                </div>
                <span class="text-[10px] text-slate-500 italic block">{{ atapResults.jumlahLembarSatuSisi }} {{ locale === 'en' ? 'sheets per slope' : 'lembar per sisi' }}</span>
              </div>
            </div>

            <!-- Material Table Card -->
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h4 class="text-sm font-bold text-slate-800 tracking-tight mb-4">
                {{ locale === 'en' ? 'Roof Covering & Accessories Breakdown' : 'Rincian Kebutuhan Penutup Atap & Aksesoris' }}
              </h4>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider">
                      <th class="pb-3">{{ locale === 'en' ? 'Material Description' : 'Deskripsi Material' }}</th>
                      <th class="pb-3">{{ locale === 'en' ? 'Detailed Specification' : 'Spesifikasi Detail' }}</th>
                      <th class="pb-3 text-right">{{ locale === 'en' ? 'Quantity / Volume' : 'Jumlah / Volume' }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-xs text-slate-700">
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'KENCANA Roof Sheets' : 'Lembar Atap KENCANA' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ getAtapProfileLabel(atapInputs.jenisAtap) }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Effective Width' : 'Lebar Efektif' }} {{ (atapResults.lebarEfektif * 1000).toFixed(0) }} mm</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ atapResults.totalLembarOrder }} {{ locale === 'en' ? 'Sheets' : 'Lembar' }} ({{ atapResults.totalMeterOrder }} m')</td>
                    </tr>
                    <tr v-if="atapResults.fixingStrap > 0">
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ (atapInputs.jenisAtap || '').toUpperCase().includes('ECOSNAP') ? 'Fixing Snap KENCANA' : 'Fixing Strap KENCANA' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Concealed Fixing Clip (Clip-lock)' : 'Klip Pengikat Tersembunyi (Clip-lock)' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Roof Sheet Retaining Clamp' : 'Klem Pengait Lembar Atap' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ formatNumber(atapResults.fixingStrap) }} Pcs</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'Roof Fastener Screws' : 'Sekrup Pengikat Atap' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Self-Drilling Screw with Leakproof EPDM Washer' : 'Self-Drilling Screw dengan Karet EPDM Anti Bocor' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Fasteners to Batten / Purlin Frame' : 'Pengencang ke Reng / Gording Baja Ringan' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ formatNumber(atapResults.jumlahSekrup) }} Pcs</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 3. RESULTS: PARA-PARA -->
          <div v-else-if="activeTab === 'paraPara' && paraParaResults" class="space-y-6">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div class="space-y-2 z-10">
                <div class="flex items-center gap-2">
                  <span class="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Sparkles :size="10" />
                    {{ locale === 'en' ? 'Estimation Completed' : 'Estimasi Selesai' }}
                  </span>
                  <span class="text-xs text-slate-500 font-medium">{{ locale === 'en' ? `Type ${paraParaInputs.tipeParaPara}` : `Tipe ${paraParaInputs.tipeParaPara}` }}</span>
                </div>
                <span class="text-xs font-bold text-red-500 tracking-wider block">{{ locale === 'en' ? 'Trellis Slats Surface Area' : 'Luas Area Para-Para' }}</span>
                <h3 class="text-3xl sm:text-4xl font-mono font-bold text-red-600 tracking-tight">
                  {{ formatNumber(paraParaResults.area, 1) }} m²
                </h3>
                <p class="text-xs text-slate-500 max-w-md leading-relaxed">
                  {{ locale === 'en' ? 'Estimated requirements for hollow slats, hanger suspension, and L-bracket clips.' : 'Estimasi kebutuhan kisi-kisi hollow, gantungan hanger, dan bracket L pengikat.' }}
                </p>
              </div>

              <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-right space-y-1 self-start md:self-auto">
                <span class="text-[10px] font-bold text-slate-600 tracking-wider block">{{ locale === 'en' ? 'Main Hollow Bars' : 'Batang Hollow Utama' }}</span>
                <div class="text-xl sm:text-2xl font-mono font-black text-slate-900">
                  {{ paraParaResults.jumlahParaPara }} {{ locale === 'en' ? 'Bars' : 'Batang' }}
                </div>
                <span class="text-[10px] text-slate-500 italic block">{{ locale === 'en' ? `Total ${paraParaResults.totalPanjangParaPara} linear m` : `Total ${paraParaResults.totalPanjangParaPara} m linear` }}</span>
              </div>
            </div>

            <!-- Material Table Card -->
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h4 class="text-sm font-bold text-slate-800 tracking-tight mb-4">
                {{ locale === 'en' ? 'KENCANA Trellis Slats Grid Breakdown' : 'Rincian Komponen Grid Para-Para KENCANA' }}
              </h4>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider">
                      <th class="pb-3">{{ locale === 'en' ? 'Grid Component' : 'Komponen Grid' }}</th>
                      <th class="pb-3">{{ locale === 'en' ? 'Technical Details' : 'Keterangan Teknis' }}</th>
                      <th class="pb-3 text-right">{{ locale === 'en' ? 'Volume' : 'Volume' }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-xs text-slate-700">
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'KENCANA Hollow Profile' : 'Profil Hollow KENCANA' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? `Type ${paraParaInputs.tipeParaPara}` : `Tipe ${paraParaInputs.tipeParaPara}` }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? `Cut length @${paraParaResults.panjangParaPara} m` : `Panjang potong @${paraParaResults.panjangParaPara} m` }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ paraParaResults.jumlahParaPara }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'Trellis End Caps' : 'Tutup Ujung Para-Para' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Aesthetic End Cap' : 'End Cap Estetik' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Covers both ends of hollow bars' : 'Penutup kedua sisi batang hollow' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ paraParaResults.jumlahTutupParaPara }} Pcs</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'Suspension Hanger Rods' : 'Batang Gantungan Hanger' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? `Hanger Spacing ${paraParaInputs.jarakHanger} mm` : `Spasi Gantungan ${paraParaInputs.jarakHanger} mm` }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? `Total length ${paraParaResults.totalPanjangHanger} m` : `Total panjang ${paraParaResults.totalPanjangHanger} m` }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ paraParaResults.jumlahHanger }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'L-Bracket & Tie Rod' : 'Braket L & Tie Rod' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Main Structure Anchors' : 'Pengait Struktur Utama' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Ceiling fasteners to concrete slab / top roof frame' : 'Pengencang plafon ke dak beton / rangka atas' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ paraParaResults.braketL }} {{ locale === 'en' ? 'Sets' : 'Set' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 4. RESULTS: FURING -->
          <div v-else-if="activeTab === 'furing' && furingResults" class="space-y-6">
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-red-600 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div class="space-y-2 z-10">
                <div class="flex items-center gap-2">
                  <span class="bg-red-600 text-white font-mono text-[9px] font-bold tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Sparkles :size="10" />
                    {{ locale === 'en' ? 'Estimation Completed' : 'Estimasi Selesai' }}
                  </span>
                  <span class="text-xs text-slate-500 font-medium">{{ locale === 'en' ? `Type ${furingInputs.tipeFuring} (${furingInputs.tebalFuring} mm)` : `Tipe ${furingInputs.tipeFuring} (${furingInputs.tebalFuring} mm)` }}</span>
                </div>
                <span class="text-xs font-bold text-red-500 tracking-wider block">{{ locale === 'en' ? 'Structural Deflection Safety Evaluation' : 'Evaluasi Keamanan Lendutan Konstruksi' }}</span>
                <div class="flex items-center gap-3">
                  <span
                    class="text-xl sm:text-2xl font-black px-3.5 py-1.5 rounded-xl border font-mono"
                    :class="furingResults.statusIzin.includes('AMAN')
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-red-50 text-red-700 border-red-300'"
                  >
                    {{ furingResults.statusIzin.includes('AMAN') ? (locale === 'en' ? 'SAFE' : 'AMAN') : furingResults.statusIzin }}
                  </span>
                  <span class="text-xs text-slate-500">
                    {{ locale === 'en' ? 'Deflection:' : 'Lendutan:' }} <b class="text-slate-800">{{ furingResults.lendutanMaksimum }} mm</b> {{ locale === 'en' ? `(Allowable Limit: ${furingResults.izin} mm)` : `(Batas Izin: ${furingResults.izin} mm)` }}
                  </span>
                </div>
              </div>

              <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-right space-y-1 self-start md:self-auto">
                <span class="text-[10px] font-bold text-slate-600 tracking-wider block">{{ locale === 'en' ? 'Main Furring Bars' : 'Batang Furing Utama' }}</span>
                <div class="text-xl sm:text-2xl font-mono font-black text-slate-900">
                  {{ furingResults.jumlahBatangFuring }} {{ locale === 'en' ? 'Bars' : 'Batang' }}
                </div>
                <span class="text-[10px] text-slate-500 italic block">{{ locale === 'en' ? `Total ${furingResults.totalPanjangFuringM} linear m` : `Total ${furingResults.totalPanjangFuringM} m linear` }}</span>
              </div>
            </div>

            <!-- Material Table Card -->
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h4 class="text-sm font-bold text-slate-800 tracking-tight mb-4">
                {{ locale === 'en' ? 'KENCANA Furring Ceiling Breakdown' : 'Rincian Komponen Plafon Furing KENCANA' }}
              </h4>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider">
                      <th class="pb-3">{{ locale === 'en' ? 'Furring Component' : 'Komponen Furing' }}</th>
                      <th class="pb-3">{{ locale === 'en' ? 'Technical Details' : 'Keterangan Teknis' }}</th>
                      <th class="pb-3 text-right">{{ locale === 'en' ? 'Volume' : 'Volume' }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-xs text-slate-700">
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'KENCANA Furring Channel' : 'Batang Furing KENCANA' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? `Type ${furingInputs.tipeFuring} (BMT ${furingInputs.tebalFuring} mm)` : `Tipe ${furingInputs.tipeFuring} (BMT ${furingInputs.tebalFuring} mm)` }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Support Frame for Gypsum / GRC Boards' : 'Rangka Tumpuan Papan Gypsum / GRC' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ furingResults.jumlahBatangFuring }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'Suspension Hanger Rods' : 'Batang Hanger Penggantung' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Ceiling Frame Suspension' : 'Gantungan Rangka Plafon' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? `Hanger Spacing ${furingInputs.jarakHanger} mm` : `Spasi Hanger ${furingInputs.jarakHanger} mm` }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ furingResults.jumlahBatangHanger }} {{ locale === 'en' ? 'Bars' : 'Batang' }}</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'L-Bracket Locking Clip' : 'Bracket L Pengunci' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Cross Channel Connector' : 'Penyambung Batang Silang' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Joint Clip for Furring & Hanger' : 'Klip Sambungan Furing & Hanger' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ furingResults.jumlahBracketL }} Pcs</td>
                    </tr>
                    <tr>
                      <td class="py-3.5 pr-2">
                        <div class="font-bold text-slate-800">{{ locale === 'en' ? 'Tie Rod Accessories' : 'Aksesoris Tie Rod' }}</div>
                        <div class="text-[10px] text-slate-400 mt-0.5">{{ locale === 'en' ? 'Ceiling Level Alignment Adjuster' : 'Pengatur Level Kerataan Plafon' }}</div>
                      </td>
                      <td class="py-3.5 text-slate-500 italic text-[11px]">{{ locale === 'en' ? 'Threaded Suspension Rods' : 'Batang Kawat Ulir Penggantung' }}</td>
                      <td class="py-3.5 text-right font-mono font-extrabold text-slate-900">{{ furingResults.jumlahTieRod }} Pcs</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- ========== DISCLAIMER PERNYATAAN PENGGUNAAN HASIL ESTIMASI ========== -->
          <div class="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-slate-800 shadow-2xs">
            <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div class="text-xs sm:text-sm leading-relaxed space-y-1">
              <h5 class="font-bold text-slate-900">
                {{ t('calculator.disclaimer_title', {}, locale === 'en' ? 'Estimation Results Disclaimer' : 'Pernyataan Penggunaan Hasil Estimasi') }}
              </h5>
              <p class="text-slate-700">
                {{ t('calculator.disclaimer_body', {}, locale === 'en'
                  ? 'This calculation is an initial estimate and must be confirmed with KENCANA before being used as a reference. Any risk of building failure resulting from using this estimate without further confirmation is not the responsibility of KENCANA.'
                  : 'Hasil kalkulasi ini merupakan estimasi awal dan wajib dikonfirmasi kepada pihak KENCANA sebelum digunakan sebagai acuan. Segala risiko kegagalan bangunan akibat penggunaan estimasi tanpa konfirmasi lebih lanjut bukan menjadi tanggung jawab KENCANA.') }}
              </p>
            </div>
          </div>

          <!-- ========== CONSULTATION VIA WHATSAPP (DIRECT TO HALO KENCANA) ========== -->
          <div class="bg-gradient-to-br from-kencana-red via-kencana-redDark to-[#7C0000] text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden space-y-6">
            <div class="relative z-10 max-w-2xl space-y-2">
              <div class="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                <MessageCircle :size="14" />
                <span>{{ locale === 'en' ? 'Kencana MaxiCAD Technical Consultation' : 'Konsultasi Teknis Tim MaxiCAD Kencana' }}</span>
              </div>
              <h3 class="text-xl sm:text-2xl font-extrabold tracking-tight">
                {{ locale === 'en' ? 'Get Official Price Quotation & Structural Analysis' : 'Dapatkan Penawaran Harga & Analisis Struktur Resmi' }}
              </h3>
              <p class="text-xs sm:text-sm text-white/90 leading-relaxed">
                {{ locale === 'en' ? 'Need certified CAD shop drawings, wind/earthquake structural testing, or authorized distributor pricing in your area? Send these estimation results directly to Halo KENCANA official WhatsApp.' : 'Ingin kepastian gambar kerja CAD, sertifikat uji kekuatan angin/gempa, atau harga distributor terdekat di kota Anda? Kirim hasil estimasi ini langsung ke WhatsApp resmi Halo KENCANA.' }}
              </p>
            </div>

            <form @submit.prevent="handleConsultationSubmit" class="relative z-10 bg-white/10 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-white/20 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-white flex items-center gap-1.5">
                    <User :size="14" />
                    {{ locale === 'en' ? 'Your Full Name' : 'Nama Lengkap Anda' }} <span class="text-red-300">*</span>
                  </label>
                  <input
                    v-model="clientName"
                    type="text"
                    required
                    :placeholder="locale === 'en' ? 'Example: John Doe' : 'Contoh: Bpk. Hendra Wijaya'"
                    class="w-full bg-white text-slate-900 rounded-lg px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-red-400 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-white flex items-center gap-1.5">
                    <Phone :size="14" />
                    {{ locale === 'en' ? 'WhatsApp / Phone Number' : 'No. WhatsApp / Telepon' }} <span class="text-red-300">*</span>
                  </label>
                  <input
                    v-model="clientPhone"
                    type="tel"
                    required
                    :placeholder="locale === 'en' ? 'Example: 08123456789' : 'Contoh: 08123456789'"
                    class="w-full bg-white text-slate-900 rounded-lg px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-red-400 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="text-xs font-bold text-white flex items-center gap-1.5">
                  <MapPin :size="14" />
                  {{ locale === 'en' ? 'How did you hear about KENCANA?' : 'Dari mana Anda mengetahui KENCANA?' }}
                </label>
                <select
                  v-model="clientSource"
                  class="w-full bg-white text-slate-900 rounded-lg px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-red-400 outline-none cursor-pointer"
                >
                  <option v-for="src in referralSources" :key="src" :value="src">
                    {{ src }}
                  </option>
                </select>
              </div>

              <!-- Billboard City Selection if Billboard picked -->
              <div v-if="clientSource === 'Billboard'" class="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-white">{{ locale === 'en' ? 'Billboard City Location' : 'Lokasi Kota Billboard' }}</label>
                  <select
                    v-model="billboardCity"
                    class="w-full bg-white text-slate-900 rounded-lg px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-red-400 outline-none cursor-pointer"
                  >
                    <option value="" disabled>{{ locale === 'en' ? 'Select Billboard City Location' : 'Pilih Kota Lokasi Billboard' }}</option>
                    <option v-for="city in billboardCities" :key="city" :value="city">
                      {{ city }}
                    </option>
                  </select>
                </div>

                <div v-if="isOtherCity" class="space-y-1.5">
                  <label class="text-xs font-bold text-white">{{ locale === 'en' ? 'Specify Other City' : 'Sebutkan Kota Lainnya' }}</label>
                  <input
                    v-model="billboardOtherCity"
                    type="text"
                    :placeholder="locale === 'en' ? 'City name...' : 'Nama kota...'"
                    class="w-full bg-white text-slate-900 rounded-lg px-3.5 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-red-400 outline-none"
                  />
                </div>
              </div>

              <!-- Error Alert -->
              <div v-if="consultError" class="bg-red-500/80 border border-white/30 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-2">
                <AlertCircle :size="14" />
                <span>{{ consultError }}</span>
              </div>

              <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
                <p class="text-[11px] text-white/80 italic">
                  {{ locale === 'en' ? '*WhatsApp message will be auto-filled with calculation summary and saved to your account.' : '*Pesan WhatsApp akan terisi otomatis dengan ringkasan kalkulasi dan tersimpan di akun Anda.' }}
                </p>

                <button
                  type="submit"
                  :disabled="isSubmittingConsultation"
                  class="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-extrabold text-sm py-3 px-7 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <MessageCircle :size="18" />
                  <span>{{ isSubmittingConsultation ? (locale === 'en' ? 'Saving & Connecting...' : 'Menyimpan & Menghubungkan...') : (locale === 'en' ? 'Send Quotation to Halo KENCANA WhatsApp' : 'Kirim Penawaran ke WhatsApp Halo KENCANA') }}</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  </div>

  <!-- Modal Lightbox Keterangan Anatomi Para-Para -->
  <Teleport to="body">
    <div
      v-if="isParaParaModalOpen"
      class="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
      @click.self="isParaParaModalOpen = false"
    >
      <div class="relative bg-white rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[90vh]">
        <!-- Header Modal -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers :size="18" class="text-red-600" />
              {{ locale === 'en' ? 'Trellis Ceiling Suspension System Anatomy' : 'Anatomi Struktur Sistem Gantung Plafon Para-Para' }}
            </h3>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ locale === 'en' ? 'Component breakdown: Bracket (L), Tie Rod M4, Ceiling Hanger, and Hollow Profile' : 'Rincian komponen: Braket (L), Tie Rod M4, Hanger Plafon, dan Profil Hollow Para-Para' }}
            </p>
          </div>
          <button
            type="button"
            @click="isParaParaModalOpen = false"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X :size="18" />
          </button>
        </div>

        <!-- Body Modal: Image -->
        <div class="my-4 overflow-auto flex-1 flex items-center justify-center bg-slate-50 rounded-xl p-2 sm:p-4 border border-slate-200/80">
          <img
            src="/images/kalkulator/para-para/keterangan-para-para.png"
            alt="Diagram Lengkap Anatomi Rangka Para-Para Kencana"
            class="max-w-full max-h-[65vh] object-contain rounded-lg"
          />
        </div>

        <!-- Footer Modal -->
        <div class="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{{ locale === 'en' ? 'Original PT Kencana Maju Bersama Technical Specification' : 'Spesifikasi Teknis Orisinal PT Kencana Maju Bersama' }}</span>
          <button
            type="button"
            @click="isParaParaModalOpen = false"
            class="px-4 py-1.5 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {{ locale === 'en' ? 'Close' : 'Tutup' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>

</template>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fadeIn {
  animation: fadeIn 0.25s ease-out forwards;
}

/* Transition preview gambar profil atap */
.atap-preview-fade-enter-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.atap-preview-fade-leave-active {
  transition: all 0.2s ease-in;
}
.atap-preview-fade-enter-from,
.atap-preview-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
</style>
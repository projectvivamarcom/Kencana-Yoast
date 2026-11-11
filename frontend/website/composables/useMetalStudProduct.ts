import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem,
  RoofingShowcaseItem
} from '~/types/roofing'

export const useMetalStudProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedColor = ref<ColorSwatchItem | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectColor = (swatch: ColorSwatchItem) => {
    selectedColor.value = swatch
  }

  // Exact 4 navigation tabs matching standard template & live site
  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // 3 Pure HTML Anatomy cards replacing baked text graphic
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: isEn.value ? 'Maximum Protection' : 'Proteksi Maksimal',
      title: isEn.value ? 'Precision Profile' : 'Profil presisi',
      description: isEn.value
        ? 'Non-combustible lightweight steel material prevents fire spread and is 100% immune to termite attacks, ensuring long-term safety for high-rise and residential buildings.'
        : 'Material baja ringan non-combustible tidak merambatkan api dan 100% kebal serangan rayap, menjamin keamanan jangka panjang gedung bertingkat dan residensial.',
      image: '/assets/struktural/part-metal-stud-tahanapi.webp',
      imageAlt: isEn.value ? 'KENCANA Metal Stud Precision Profile' : 'Metal Stud Profil Presisi KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Utility Feature' : 'Fitur Utilitas',
      title: isEn.value ? 'Equipped with Utility Access' : 'Dilengkapi jalur utilitas',
      description: isEn.value
        ? 'Equipped with integrated utility punch holes for electrical cabling and plumbing runs without manual on-site profile perforation. Knurling ribs prevent screw slippage.'
        : 'Dilengkapi punch hole utilitas terintegrasi untuk instalasi jalur kabel listrik dan pipa air tanpa perlu melubangi profil manual di lapangan. Rusuk knurling mencegah sekrup meleset.',
      image: '/assets/struktural/part-metal-stud-jalurkabel.webp',
      imageAlt: isEn.value ? 'KENCANA Metal Stud with Utility Pathways' : 'Metal Stud Dilengkapi Jalur Utilitas KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: isEn.value ? 'Installation Efficiency' : 'Efisiensi Instalasi',
      title: isEn.value ? 'Lightweight and Sturdy' : 'Ringan dan kokoh',
      description: isEn.value
        ? 'Lightweight profile significantly reduces building dead loads, simplifies vertical material transport on site, and accelerates construction schedules.'
        : 'Bobot ringan mengurangi beban mati struktur bangunan secara signifikan, mempermudah mobilisasi vertikal di lokasi proyek, serta mempercepat durasi konstruksi.',
      image: '/assets/struktural/part-metal-stud-ringan.webp',
      imageAlt: isEn.value ? 'KENCANA Lightweight & Sturdy Metal Stud' : 'Metal Stud Ringan & Kokoh KENCANA',
      fit: 'cover'
    }
  ])

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '73 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '26 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = computed(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '73 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '26 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Key core specs matching live website
  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '73 mm' },
    { label: isEn.value ? 'Width' : 'Lebar', value: '26 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.50 mm' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2017'
    }
  ])

  // The 8 EXACT Features from live site
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Lightweight & practical' : 'Ringan dan praktis',
      description: isEn.value ? 'Light weight simplifies partition installation' : 'Bobot ringan mempermudah pemasangan partisi',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Fire resistant' : 'Tahan api',
      description: isEn.value ? 'Non-combustible steel material prevents flame spread' : 'Material baja tahan rambatan api non-combustible',
      iconName: 'fire-prevention 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'No repainting needed' : 'Tanpa pengecetan ulang',
      description: isEn.value ? 'Galvalume coating finish requires no repainting' : 'Finishing lapisan galvalum tidak perlu dicat ulang',
      iconName: 'paint 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Easy installation' : 'Pemasangan mudah',
      description: isEn.value ? 'Precision interlocking system accelerates partition wall construction' : 'Sistem interlocking presisi mempercepat pengerjaan dinding partisi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Stiff & rigid' : 'Kaku & rigid',
      description: isEn.value ? 'Rigid cross-section maintains vertical wall alignment' : 'Profil berpenampang kaku menjaga dinding partisi tetap tegak lurus',
      iconName: 'collapse 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Termite proof' : 'Anti rayap',
      description: isEn.value ? 'Immune to termite infestation for life' : 'Tahan serangan hama rayap seumur hidup',
      iconName: 'bug_690870 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Visible steel spangle pattern' : 'Spangle/bunga baja nampak jelas',
      description: isEn.value ? 'Clear spangle crystallization indicates optimal coating quality' : 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Rust resistant' : 'Tahan karat',
      description: isEn.value ? 'Zinc-Aluminium coating provides maximum corrosion protection' : 'Lapisan Zinc-Aluminium memberikan proteksi maksimal dari karat',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list matching original dimensional specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Metal Stud 73×26 Standar (0.35 mm)',
      code: 'STUD-73-035',
      lebarEfektif: isEn.value ? '73 mm (Web Width)' : '73 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '26 mm (Flange Width)' : '26 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Economical choice for dry interior partitions, residential homes, and non-structural dividers.'
        : 'Panjang 3.00 M — Pilihan ekonomis untuk partisi interior ruangan kering, rumah tinggal, dan penyekat non-struktural.'
    },
    {
      name: 'Metal Stud 73×26 Medium (0.40 – 0.45 mm)',
      code: 'STUD-73-040',
      lebarEfektif: isEn.value ? '73 mm (Web Width)' : '73 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '26 mm (Flange Width)' : '26 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Balanced thickness for office partitions, meeting rooms, and medium-traffic corridors.'
        : 'Panjang 3.00 M — Ketebalan seimbang untuk partisi gedung kantor, ruang pertemuan, dan koridor dengan lalu lintas menengah.'
    },
    {
      name: 'Metal Stud 73×26 Heavy Duty (0.50 mm)',
      code: 'STUD-73-050',
      lebarEfektif: isEn.value ? '73 mm (Web Width)' : '73 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '26 mm (Flange Width)' : '26 mm (Sayap Flange)',
      aplikasi: isEn.value
        ? '3.00 M Length — Extra rigid profile for high-wall ceiling partitions, hospitals, and double-gypsum acoustic assemblies.'
        : 'Panjang 3.00 M — Profil ekstra rigid untuk partisi dinding tinggi (high-wall ceiling), rumah sakit, dan peredam akustik dobel gipsum.'
    }
  ])

  // Compatible accessories matching partition drywall system
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'U Runner KENCANA 75×31',
      subtitle: isEn.value ? 'Horizontal Base Frame for Metal Stud' : 'Rangka Bantalan Horizontal Dudukan Metal Stud',
      image: '/assets/struktural/prod-sub-u-runner.webp',
      badge: isEn.value ? 'Official Pair' : 'Pasangan Resmi',
      description: isEn.value
        ? 'Precision U-track profile serving as top (ceiling) and bottom (floor) runners for Kencana Metal Stud studs to keep partition walls sturdy and square at 90°.'
        : 'Profil track U presisi sebagai dudukan atas (plafon) dan bawah (lantai) tiang Metal Stud Kencana agar dinding sekat kokoh dan tegak 90°.',
      specs: [
        { label: isEn.value ? 'Dimensions' : 'Dimensi', value: '75 × 31 mm' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '3.00 Meters' : '3.00 Meter' },
        { label: 'Material', value: 'Zinium G550' }
      ]
    },
    {
      name: isEn.value ? 'Drywall Screw / Gypsum Screw' : 'Drywall Screw / Sekrup Gypsum',
      subtitle: isEn.value ? 'Sharp Bugle Head Partition Screws' : 'Sekrup Khusus Papan Partisi Kepala Bugle Tajam',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Partition Fastener' : 'Fastener Partisi',
      description: isEn.value
        ? 'Sharp threaded drywall screws with rust-resistant black phosphate coating, gripping firmly into knurled Metal Stud ribs without tearing gypsum paper.'
        : 'Sekrup gypsum berulir tajam dengan lapisan black phosphated anti karat, mencengkeram kuat ke rusuk knurling Metal Stud tanpa merusak kertas gipsum.',
      specs: [
        { label: isEn.value ? 'Size Options' : 'Pilihan Ukuran', value: '6 × 1" | 6 × 1¼" | 6 × 1⅝"' },
        { label: isEn.value ? 'Point / Head' : 'Mata Bor', value: 'Sharp Point / Bugle Head' },
        { label: 'Finishing', value: 'Black Phosphate Coated' }
      ]
    },
    {
      name: 'Dynabolt & Ramset Fastener',
      subtitle: isEn.value ? 'Anchors for Securing U-Runner Track to Concrete Floors & Beams' : 'Angkur Pengikat Track U Runner ke Lantai & Balok Beton',
      image: '/assets/pendukung/baut_dynabolt_hd.png',
      badge: 'Base Anchor',
      description: isEn.value
        ? 'High-strength steel expansion anchor bolts to lock U-Runner securely into concrete subfloors or slabs.'
        : 'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi U-Runner ke lantai semen atau plat lantai beton dengan stabil.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: isEn.value ? 'Material' : 'Bahan', value: isEn.value ? 'Compression-Resistant Galvanized Steel' : 'Baja Galvanis Tahan Tekan' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'U-Runner Anchor to Concrete Floor' : 'Anchor U-Runner ke Lantai Beton' }
      ]
    }
  ])

  // 5-step installation steps matching string[]
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine the partition wall axis on the floor and ceiling using a laser level or waterpass to ensure perfect plumb vertical alignment.',
    'Install Kencana U-Runner tracks on the floor and ceiling slab, then secure with dynabolts or powder-actuated fasteners every 60 cm maximum.',
    'Cut Kencana Metal Stud profiles to room height minus 5 mm. Insert vertically into the U-Runner track with a 60 cm spacing module (or 40 cm for heavy loads/acoustic walls).',
    'Run electrical wiring and plumbing through integrated utility punch holes on the Metal Stud web without manual drilling.',
    'Install partition boards (gypsum or fiber cement boards) and fasten with drywall screws spaced 20-30 cm, then finish seams with joint compound.'
  ] : [
    'Tentukan garis as dinding partisi pada lantai dan langit-langit (plafon) menggunakan laser level atau waterpass untuk memastikan bidang tegak lurus sempurna.',
    'Pasang profil bantalan U-Runner Kencana pada lantai dan dak plafon, lalu kencangkan dengan dynabolt atau ramset paku tembak setiap jarak maksimal 60 cm.',
    'Potong profil Metal Stud Kencana setinggi celah ruangan dikurangi 5 mm. Selipkan ke dalam track U-Runner secara vertikal dengan modul jarak 60 cm (atau 40 cm untuk beban berat/akustik).',
    'Tarik kabel instalasi listrik dan pipa melalui lubang utilitas terintegrasi pada badan Metal Stud tanpa perlu melubangi rangka secara manual.',
    'Pasang lembaran papan partisi (gypsum / GRC board) dan kencangkan dengan sekrup drywall berjarak 20-30 cm, lalu rapikan sambungan dengan joint compound.'
  ])

  const productData = computed(() => ({
    title: 'Metal Stud',
    category: 'Metal Stud',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Partition Framing' : 'Rangka Partisi',
    subCategoryUrl: '/produk-sub-struktural-rangka-partisi',
    heroBgImage: '/assets/struktural/hero-metal-stud.webp',
    sideImage: '/assets/struktural/prod-metal-stud-clean.png',
    horizontalProductImage: '/assets/struktural/prod-metal-stud-clean.png',
    model3dUrl: '/assets/struktural/Metal-Stud.glb',
    has3dModel: true,
    productImage: '/assets/struktural/prod-metal-stud-clean.png',
    introHeading: isEn.value
      ? 'KENCANA Metal Stud, High-Precision Partition Wall Framing'
      : 'Metal Stud KENCANA Rangka Tiang Dinding Partisi Presisi',
    introDescription: isEn.value
      ? 'Metal Stud serves as precision lightweight steel framing for interior partition walls. Equipped with utility cable pathways for practical and clean installation.'
      : 'Metal Stud hadir sebagai rangka dinding baja ringan yang presisi untuk kebutuhan partisi interior. Dilengkapi lubang jalur kabel yang membantu pemasangan lebih praktis dan rapi.',
    technicalDrawingImage: '/assets/struktural/spek-metal-stud.png',
    technicalBannerBg: '/assets/struktural/anatomy-metal-stud-ringan.jpg',
    technicalBannerText: isEn.value
      ? 'Metal Stud is equipped with utility pathways that facilitate installation for greater practicality and efficiency.'
      : 'Metal Stud dilengkapi lubang jalur kabel yang memudahkan instalasi sehingga lebih praktis dan efisien.'
  }))

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    showcaseItems,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}

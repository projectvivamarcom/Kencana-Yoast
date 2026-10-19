import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface InsulasiVariant {
  id: string
  code: string
  subTypeLines: string[]
  spec: string
  specSub?: string
  size: string
  area: string
  diameter: string
  thicknessWeight: string
}

export const useInsulasiProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const productInfo = computed(() => ({
    title: 'Bubble Insulation',
    category: isEn.value ? 'SUPPORTING' : 'PENDUKUNG',
    parentCategory: isEn.value ? 'Supporting' : 'Pendukung',
    parentCategoryUrl: '/produk-pendukung',
    subCategory: 'Bubble Insulation',
    subCategoryUrl: '/detail-produk-pendukung-bubble-insulation',

    // Section 1: Hero Banner
    heroTitle: 'Bubble Insulation',
    heroDescription: isEn.value
      ? 'Functions to prevent heat transfer from high-temperature areas to lower-temperature areas, keeping room temperature stable and comfortable all day long. Compared to Glass Wool which is increasingly phased out, KENCANA Bubble Insulation is a Green-Earth solution that is safer, durable, and environmentally friendly.'
      : 'Berfungsi mencegah perpindahan panas dari area bersuhu tinggi ke area bersuhu lebih rendah, menjaga suhu ruangan tetap stabil dan nyaman sepanjang hari. Dibandingkan dengan Glass Wool yang mulai ditinggalkan, Bubble Insulation KENCANA adalah solusi Green-Earth yang lebih aman, tahan lama, dan ramah lingkungan.',
    heroBgImage: '/assets/pendukung/bubble_hero_banner_bg.png',

    // Section 2: Why Choose Bubble Insulation?
    whyChooseHeading1: isEn.value ? 'Why Choose' : 'Mengapa Memilih',
    whyChooseHeading2: isEn.value ? 'Bubble Insulation?' : 'Bubble Insulation?',
    whyChooseDescription: isEn.value
      ? 'KENCANA Bubble Insulation is engineered with advanced technology, comprising thousands of sealed air bubbles enclosed between two layers of high-grade reflective foil to effectively block heat transfer. Featuring an R-Value of up to 15.4 and heat reduction capability of 20°C-30°C, it is an optimal choice to enhance cooling efficiency and room comfort.'
      : 'Bubble Insulation KENCANA dirancang dengan teknologi canggih, terdiri dari ribuan kantong udara yang terperangkap di antara dua lapisan reflective foil berkualitas tinggi, sehingga efektif menghalangi perpindahan panas. Dengan R-Value hingga 15.4 dan kemampuan mengurangi suhu hingga 20°C-30°C, insulasi ini menjadi pilihan ideal untuk meningkatkan efisiensi pendinginan dan kenyamanan ruangan.',
    rollImage: '/assets/pendukung/bubble_insulation_catalog.png',

    // Section 4: QR & Roof Installation
    qrImage: '/assets/pendukung/bubble_qr_hd.png',
    qrText: isEn.value ? 'Scan QR to get\nmore detailed information' : 'Scan QR untuk dapatkan\ninformasi lebih lengkap',
    roofImage: '/assets/pendukung/bubble_roof_hd.png'
  }))

  const variants = computed<InsulasiVariant[]>(() => [
    {
      id: 'ki-01-bm',
      code: 'KI-01 BM',
      subTypeLines: [
        'Foil Laminated Air Bubble (FLAB)',
        'Bubble Metalizing Double Side'
      ],
      spec: 'MPET + Bubble + MPET',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m²',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 5 kg (per roll)'
    },
    {
      id: 'ki-01-bac',
      code: 'KI-01 BAC (Glossy/Doff)',
      subTypeLines: [
        'Foil Laminated Air Bubble (FLAB)',
        'Bubble Aluminium Coating Double Side'
      ],
      spec: 'Alu Co. + Bubble + Alu Co.',
      size: '+/- (25 m x 1,2 m)',
      area: '+/- 30 m²',
      diameter: '+/- 34 cm',
      thicknessWeight: '4 mm | +/- 9 kg (per roll)'
    },
    {
      id: 'kia-1000-lite',
      code: 'KIA-1000 (Lite)',
      subTypeLines: [
        'Bubble Aluminium Insulation FR'
      ],
      spec: 'AL Foil - Bubble - AL Foil',
      specSub: '(7 mic)             (7 mic)',
      size: '+/- (30 m x 1,2 m)',
      area: '+/- 36 m²',
      diameter: '+/- 3,5 cm',
      thicknessWeight: '10 mm | +/- 350 gsm'
    }
  ])

  const seoData = computed(() => ({
    title: isEn.value
      ? 'Bubble Insulation - Kencana Lightweight Steel Expert'
      : 'Bubble Insulation - Kencana Ahlinya Baja Ringan',
    description: isEn.value
      ? 'KENCANA Bubble Insulation: Functions to prevent heat transfer from high-temperature areas to lower-temperature areas, keeping room temperature stable and comfortable.'
      : 'Bubble Insulation KENCANA: Berfungsi mencegah perpindahan panas dari area bersuhu tinggi ke area bersuhu lebih rendah, menjaga suhu ruangan tetap stabil dan nyaman sepanjang hari.',
    ogImage: '/assets/pendukung/bubble_insulation_catalog.png'
  }))

  return {
    productInfo,
    variants,
    seoData
  }
}

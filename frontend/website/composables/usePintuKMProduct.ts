import { ref } from 'vue'
import type { DoorModel, PintuColorSwatchItem } from '~/types/pintu'

export function usePintuKMProduct() {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedModelId = ref('frosta')
  const activeSwatchId = ref<string | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const productData = {
    title: 'Pintu Kamar Mandi',
    parentCategory: 'Pintu',
    category: 'Dekoratif',
    tagline:
      'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area lembap.',
    secondaryTagline:
      'Memiliki daya tahan luar biasa terhadap kelembaban, karat, serta bebas dari rayap dan pelapukan',
    heroBgImage: '/assets/pintu/km-classic/detil-produk-pintu-kamar-mandi-1.webp',
    technicalBannerBg: '/assets/pintu/km-classic/Group-48096581-1-scaled.jpg',
    technicalDrawingImage: '/assets/pintu/spekpintukm.png',
    illustrationImage:
      '/assets/pintu/km-classic/Pintu-kamar-mandi-horizontal-kaca-samping-bukaan-kanan-coklat-ranayapu-3-5.png',
    featuresBanner: '/assets/pintu/km-classic/Group-48096501-1-scaled.png',
    typesBanner: '/assets/pintu/km-classic/Group-48096583-1-scaled.png',
    accessoriesImage: '/assets/pintu/km-classic/Group-48096474.png',
    installationVideoId: 'FpJ1VMfHloM',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM',
    navSections: [
      { id: 'Spesifikasi', label: 'Spesifikasi' },
      { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
      { id: 'Tipe', label: 'Tipe' },
      { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
      { id: 'Instalasi', label: 'Instalasi' }
    ]
  }

  const doorModels: DoorModel[] = [
    {
      id: 'velva',
      name: 'Velva',
      image: '/assets/pintu/km-classic/KM-Velva.webp',
      description: 'Desain modern dengan panel buram atas, menjaga privasi maksimal sekaligus estetis.',
      tag: 'Best Privacy'
    },
    {
      id: 'serra',
      name: 'Serra',
      image: '/assets/pintu/km-classic/KM-Serra.webp',
      description: 'Pintu kamar mandi bermotif kisi horizontal dengan ventilasi sirkulasi optimal.',
      tag: 'Ventilated'
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/km-classic/KM-Fuerte.webp',
      description: 'Model solid minimalis dengan ketahanan maksimal terhadap cipratan air konstan.',
      tag: 'Waterproof'
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2',
      image: '/assets/pintu/km-classic/KM-Fuerte-2.webp',
      description: 'Varian Fuerte dengan aksen lis kontemporer untuk kamar mandi hotel dan residensial.',
      tag: 'Modern Line'
    },
    {
      id: 'frosta',
      name: 'Frosta',
      image: '/assets/pintu/km-classic/KM-Frosta.webp',
      description: 'Dilengkapi kaca buram estetis yang meneruskan pencahayaan alami tanpa silau.',
      tag: 'Recommended'
    },
    {
      id: 'brisa',
      name: 'Brisa',
      image: '/assets/pintu/km-classic/KM-Brisa.webp',
      description: 'Pintu kamar mandi dengan louver sirkulasi bawah agar ruang selalu segar & bebas lembap.',
      tag: 'Fresh Air'
    }
  ]

  const colorSwatches: PintuColorSwatchItem[] = [
    {
      id: 'coklat-ranayapu',
      name: 'Coklat Ranayapu',
      icon: '/assets/pintu/km-classic/Group-48096289-1-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-6-300x216.png'
    },
    {
      id: 'oak-km',
      name: 'Kayu Oak Kamar Mandi',
      icon: '/assets/pintu/km-classic/Group-48096290-2.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-5-300x216.png'
    },
    {
      id: 'putih-solid',
      name: 'Putih Solid / Grey',
      icon: '/assets/pintu/km-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/km-classic/Mask-group-1-6-300x216.png'
    }
  ]

  const features = [
    {
      title: '100% Bebas Lapuk & Rayap',
      desc: 'Tidak keropos atau berjamur saat terpapar air dan kelembaban ruangan kamar mandi setiap hari.'
    },
    {
      title: 'Tahan Karat Korosi Tinggi',
      desc: 'Lapisan pelindung galvanis/zincalume bermutu tinggi tahan terhadap uap air dan sabun pembersih.'
    },
    {
      title: 'Sirkulasi Udara Terintegrasi',
      desc: 'Tersedia pilihan louver dan kisi ventilasi agar sirkulasi udara lancar dan tidak pengap.'
    },
    {
      title: 'Perawatan Sangat Mudah',
      desc: 'Cukup dilap dengan kain bersih, permukaan pintu kembali mengkilap tanpa noda kerak air.'
    }
  ]

  const accessoriesList = [
    {
      name: 'Kusen Baja Khusus Kamar Mandi',
      desc: 'Profil kusen kokoh anti-keropos dengan seal penahan cipratan air ke luar area basah.'
    },
    {
      name: 'Handle & Kunci Putar (Thumbturn)',
      desc: 'Sistem penguncian dalam darurat (emergency release) tahan korosi air dan uap lembap.'
    },
    {
      name: 'Engsel Stainless Steel 304',
      desc: 'Material baja tahan karat kelas laut yang tidak akan macet atau berkarat karena air.'
    },
    {
      name: 'Kaca Buram Tempered / Louver Airflow',
      desc: 'Menjaga privasi penuh dengan opsi transmisi cahaya alami atau kisi pertukaran udara.'
    }
  ]

  return {
    productData,
    doorModels,
    colorSwatches,
    features,
    accessoriesList,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedModelId,
    activeSwatchId,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}

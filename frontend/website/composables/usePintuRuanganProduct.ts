import { ref } from 'vue'
import type { DoorModel, PintuColorSwatchItem } from '~/types/pintu'

export function usePintuRuanganProduct() {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedModelId = ref('calisto')
  const activeSwatchId = ref<string | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const productData = {
    title: 'Pintu Ruangan',
    parentCategory: 'Pintu',
    category: 'Dekoratif',
    tagline:
      'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan, kuat dan cocok untuk berbagai desain bangunan.',
    secondaryTagline:
      'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan',
    heroBgImage: '/assets/pintu/ruangan-classic/detil-produk-pintu-ruangan-1.webp',
    technicalBannerBg: '/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg',
    technicalDrawingImage: '/assets/pintu/spekpinturk.png',
    illustrationImage: '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png',
    featuresBanner: '/assets/pintu/ruangan-classic/fitur-keunggulan-detil-pintu-ruangan-17-scaled.png',
    typesBanner: '/assets/pintu/ruangan-classic/Group-48096571-1-scaled.png',
    accessoriesImage: '/assets/pintu/ruangan-classic/Group-48096474.png',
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
      id: 'sentinel',
      name: 'Sentinel',
      image: '/assets/pintu/ruangan-classic/R-Sentinel.webp',
      description: 'Aksen garis vertikal modern dengan ketegasan profil baja ringan elegan.',
      tag: 'Best Design'
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/ruangan-classic/R-Fuerte.webp',
      description: 'Desain minimalis solid yang kuat, cocok untuk kamar tidur dan ruang privasi.',
      tag: 'Heavy Duty'
    },
    {
      id: 'esencia',
      name: 'Esencia',
      image: '/assets/pintu/ruangan-classic/R-Esencia.webp',
      description: 'Sentuhan estetik kontemporer dengan lekukan aksen yang artistik dan halus.',
      tag: 'Contemporary'
    },
    {
      id: 'cova',
      name: 'Cova',
      image: '/assets/pintu/ruangan-classic/R-Cova.webp',
      description: 'Pintu dengan profil permukaan dinamis berpadu dengan motif serat kayu mewah.',
      tag: 'Popular Choice'
    },
    {
      id: 'celeste',
      name: 'Celeste',
      image: '/assets/pintu/ruangan-classic/R-Celeste.webp',
      description: 'Tampilan bersih dan minimalis modern, memberi kesan lapang dan terang.',
      tag: 'Minimalist'
    },
    {
      id: 'calisto',
      name: 'Calisto',
      image: '/assets/pintu/ruangan-classic/R-Calisto.webp',
      description: 'Model klasik modern favorit keluarga Indonesia dengan durabilitas tinggi.',
      tag: 'Recommended'
    }
  ]

  const colorSwatches: PintuColorSwatchItem[] = [
    {
      id: 'oak',
      name: 'Kayu Oak Natural',
      icon: '/assets/pintu/ruangan-classic/Group-48096289-3.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-3-1.png'
    },
    {
      id: 'teak',
      name: 'Jati Klasik',
      icon: '/assets/pintu/ruangan-classic/Group-48096290-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-2.png'
    },
    {
      id: 'walnut',
      name: 'Walnut Mewah',
      icon: '/assets/pintu/ruangan-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-1.png'
    },
    {
      id: 'mahogany',
      name: 'Mahoni Elegan',
      icon: '/assets/pintu/ruangan-classic/Group-48096292-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-1-2.png'
    }
  ]

  const features = [
    {
      title: 'Anti Rayap & Anti Karat',
      desc: 'Terbuat dari baja lapis Zinc-Aluminium berstandar SNI yang kebal terhadap rayap dan karat seumur hidup.'
    },
    {
      title: 'Tahan Cuaca & Tidak Memuai',
      desc: 'Dimensi presisi tidak menyusut atau melengkung meskipun suhu ruangan berubah ekstrem.'
    },
    {
      title: 'Beban Ringan & Struktur Kokoh',
      desc: 'Bobot optimal meringankan beban engsel dan dinding bangunan dengan kekuatan mekanis tinggi.'
    },
    {
      title: 'Finishing Serat Kayu Natural',
      desc: 'Tampilan estetis seindah kayu asli dengan perawatan mudah tanpa perlu pengecatan ulang berkala.'
    }
  ]

  const accessoriesList = [
    {
      name: 'Kusen Baja Ringan Presisi',
      desc: 'Didesain khusus pas dengan daun pintu untuk peredaman optimal dan kemudahan pemasangan.'
    },
    {
      name: 'Sistem Handle & Kunci Lockset',
      desc: 'Kompatibel dengan beragam model kunci standar residensial maupun komersial berbahan stainless.'
    },
    {
      name: 'Engsel Heavy-Duty Stainless Steel',
      desc: 'Menjamin ayunan buka-tutup halus dan senyap tanpa gesekan berlebih.'
    },
    {
      name: 'Karet Peredam (Rubber Seal)',
      desc: 'Menutup celah kusen untuk meredam benturan suara serta transmisi debu ruangan.'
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

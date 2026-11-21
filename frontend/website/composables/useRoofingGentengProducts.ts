import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export type GentengCategory = 'all' | 'pasir' | 'polos'

export interface GentengProduct {
  id: string
  name: string
  modelTag: string
  category: GentengCategory
  categoryLabel: string
  image: string
  href: string
  description: string
  specs: string[]
}

export interface GentengCategoryFilter {
  id: GentengCategory
  label: string
}

export interface GentengProjectCard {
  id: string
  title: string
  subtitle: string
  image: string
  link: string
}

export const useRoofingGentengProducts = () => {
  const { locale } = useI18n()

  const filterCategories = computed<GentengCategoryFilter[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { id: 'all', label: isEn ? 'All Metal Tiles' : 'Semua Genteng' },
      { id: 'pasir', label: isEn ? 'Sand-Coated Metal Tile' : 'Genteng Metal Pasir' },
      { id: 'polos', label: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos' }
    ]
  })

  const gentengProducts = computed<GentengProduct[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'genteng-cakra',
        name: isEn ? 'Cakra Metal Tile' : 'Genteng Cakra',
        modelTag: isEn ? 'Multi-Wave' : 'Multi Gelombang',
        category: 'polos',
        categoryLabel: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos',
        image: '/assets/roofing-walling/genteng/genteng-cakra.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-cakra',
        description: isEn
          ? 'Color-coated high-capacity metal tile with symmetrical multi-wave curves. Effectively drains rainwater and minimizes leak risks.'
          : 'Genteng metal berpenampilan mengkilap (color coated) dengan profil multi-gelombang simetris. Mampu menampung debit air hujan deras lebih optimal dan meminimalkan risiko kebocoran.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Wave Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Dimensions: (770x800) / (385x800) mm' : 'Ukuran: (770×800) / (385×800) mm',
          isEn ? 'Thickness: (0.25 - 0.40) mm' : 'Ketebalan: (0.25 – 0.40) mm'
        ]
      },
      {
        id: 'genteng-klasik',
        name: isEn ? 'Classic Metal Tile' : 'Genteng Klasik',
        modelTag: 'Classic Timeless',
        category: 'polos',
        categoryLabel: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos',
        image: '/assets/roofing-walling/genteng/genteng-klasik.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-klasik',
        description: isEn
          ? 'Color-coated glossy metal tile with timeless traditional aesthetics. Ultra lightweight, durable, and highly economical on roof truss structures.'
          : 'Genteng metal berpenampilan mengkilap (color coated gloss) dengan estetika tradisional yang timeless. Berbobot sangat ringan, kuat, dan hemat struktur rangka.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Wave Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Dimensions: (770x800) / (385x800) mm' : 'Ukuran: (770×800) / (385×800) mm',
          isEn ? 'Thickness: (0.25 - 0.40) mm' : 'Ketebalan: (0.25 – 0.40) mm'
        ]
      },
      {
        id: 'genteng-rocky',
        name: isEn ? 'Rocky Metal Tile' : 'Genteng Rocky',
        modelTag: 'Wide Curve Rib',
        category: 'pasir',
        categoryLabel: isEn ? 'Sand-Coated Metal Tile' : 'Genteng Metal Pasir',
        image: '/assets/roofing-walling/genteng/genteng-rocky.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-rocky',
        description: isEn
          ? 'BjLAS Zinium metal tile with extra-deep valley curves for superior rainwater drainage capacity during torrential tropical storms.'
          : 'Perpaduan genteng metal BjLAS Zinium dengan profil cekungan ekstra besar untuk daya tampung dan laju alir air hujan deras lebih optimal tanpa risiko tampias.',
        specs: [
          isEn ? 'Finish: Natural Stone Granules' : 'Finishing: Taburan Pasir Batu Alam',
          isEn ? 'Wave Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Dimensions: (770x800) / (385x800) mm' : 'Ukuran: (770×800) / (385×800) mm',
          isEn ? 'Thickness: (0.25 - 0.40) mm' : 'Ketebalan: (0.25 – 0.40) mm'
        ]
      },
      {
        id: 'genteng-toratora',
        name: isEn ? 'Tora-Tora Metal Tile' : 'Genteng Tora-Tora',
        modelTag: 'Modern Interlock',
        category: 'polos',
        categoryLabel: isEn ? 'Classic / Plain Metal Tile' : 'Genteng Metal Klasik / Polos',
        image: '/assets/roofing-walling/genteng/genteng-toratora.png',
        href: '/detail-produk-roofing-wailing-genteng-genteng-tora-tora',
        description: isEn
          ? 'Modern textured metal tile with crisp minimalist lines, providing robust wind storm resistance and contemporary architectural curb appeal.'
          : 'Genteng metal modern bertekstur kokoh dengan lekuk tegas minimalis, memberikan ketahanan tinggi terhadap terpaan angin badai dan tampilan arsitektur modern.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Wave Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Dimensions: (770x800) / (385x800) mm' : 'Ukuran: (770×800) / (385×800) mm',
          isEn ? 'Thickness: (0.25 - 0.40) mm' : 'Ketebalan: (0.25 – 0.40) mm'
        ]
      }
    ]
  })

  const expandingProjectCards = computed<GentengProjectCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'tanda-ganti',
        title: isEn ? 'Tile Replacement' : 'Pergantian Genteng',
        subtitle: isEn
          ? '3 Signs Metal Tiles Need Replacement: Check your home roof condition immediately! Learn maintenance and inspection guides from construction experts.'
          : '3 Tanda Genteng Metal Perlu Diganti, Yuk Segera Cek Kondisi Atap di Rumah! Pelajari panduan perawatan dan inspeksi dari para ahli konstruksi.',
        image: '/assets/roofing-walling/genteng/proyek/tanda-ganti.jpg',
        link: '/berita/tanda-genteng-metal-perlu-diganti'
      },
      {
        id: 'peredam-bising',
        title: isEn ? 'Sound Dampening' : 'Peredam Suara',
        subtitle: isEn
          ? 'Tips to overcome rain noise on metal tiles during heavy rainfall using KENCANA natural stone coating technology.'
          : 'Tips Atasi Suara Bising pada Genteng Metal Saat Hujan Deras dengan Teknologi Pelapis Pasir Alami KENCANA.',
        image: '/assets/roofing-walling/genteng/proyek/suara-bising.jpg',
        link: '/berita/tips-atasi-suara-bising-pada-genteng-metal-saat-hujan'
      },
      {
        id: 'rangka-kompatibel',
        title: isEn ? 'Truss Compatibility' : 'Kompatibilitas Rangka',
        subtitle: isEn
          ? 'Light steel trusses with clay tiles vs metal tiles: Which is best for your building structure load?'
          : 'Rangka Baja Ringan feat Atap Genteng Tanah Liat vs Genteng Metal, Mana yang Paling Tepat untuk Beban Bangunan Anda?',
        image: '/assets/roofing-walling/Bentuk-Atap-Limasan-dok.-Instagram.com-@dougsibb.jpg',
        link: '/berita/rangka-baja-ringan-feat-atap-genteng-tanah-liat-apakah-cocok'
      },
      {
        id: 'perawatan-metal',
        title: isEn ? 'Long-Term Durability' : 'Ketahanan Jangka Panjang',
        subtitle: isEn
          ? 'Care guide for stone-coated metal tiles to stay clean, moss-free, and maintain vibrant colors for decades.'
          : 'Panduan Perawatan Genteng Metal Berpasir agar Tetap Bersih Bebas Lumut dan Menjaga Ketahanan Warna Cerah Puluhan Tahun.',
        image: '/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg',
        link: '/berita/genteng-metal-pasir-gampang-lumutan-begini-cara-merawatnya-agar-lebih-awet'
      }
    ]
  })

  const projectBanner = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore various implementations of KENCANA metal tiles across modern residential clusters, resort villas, and public buildings throughout Indonesia.'
        : 'Eksplorasi ragam implementasi genteng metal KENCANA pada berbagai kawasan perumahan modern, vila peristirahatan, hingga fasilitas umum di penjuru Indonesia.',
      image: '/assets/roofing-walling/atap/Mask-group-1.png',
      href: '/proyek-kencana'
    }
  })

  const preFooterBanner = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA',
      image: '/assets/img/prefoot.png',
      alt: isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'
    }
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Roofing Sub Products / Metal Tiles - Kencana Light Steel Specialist'
        : 'Sub Produk Roofing & Walling / Genteng - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'SNI-certified Zinium metal tile collection from KENCANA. Natural stone-coated sound-dampening metal tiles (Genteng Cakra, Genteng Rocky, Genteng Tora-Tora) and classic metal tiles (Genteng Klasik).'
        : 'Koleksi genteng metal berstandar SNI (Zinium) dari KENCANA. Pilihan genteng metal berpasir alami peredam bising (Genteng Cakra, Genteng Rocky, Genteng Tora-Tora) dan genteng metal klasik (Genteng Klasik).',
      ogImage: '/assets/roofing-walling/genteng/genteng-cakra.png'
    }
  })

  return {
    filterCategories,
    gentengProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner,
    seoData
  }
}

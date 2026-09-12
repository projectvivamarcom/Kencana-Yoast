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
  const filterCategories: GentengCategoryFilter[] = [
    { id: 'all', label: 'Semua Genteng' },
    { id: 'pasir', label: 'Genteng Metal Pasir' },
    { id: 'polos', label: 'Genteng Metal Klasik / Polos' }
  ]

  const gentengProducts: GentengProduct[] = [
    {
      id: 'genteng-cakra',
      name: 'Genteng Cakra',
      modelTag: 'Textured Granule',
      category: 'pasir',
      categoryLabel: 'Genteng Metal Pasir',
      image: '/assets/roofing-walling/genteng/genteng-cakra.png',
      href: '/detail-produk-roofing-wailing-genteng-genteng-cakra',
      description: 'Genteng metal berlapis batuan pasir alami (stone coated) dengan profil lekuk simetris elegan. Meredam suara rintik hujan dan panas matahari secara superior.',
      specs: [
        'Finishing: Taburan Pasir Vulkanik Alami',
        'Material: Baja Zinium® G300 / G550 SNI',
        'Alur Kapiler Ganda Anti Bocor'
      ]
    },
    {
      id: 'genteng-klasik',
      name: 'Genteng Klasik',
      modelTag: 'Classic Timeless',
      category: 'polos',
      categoryLabel: 'Genteng Metal Klasik / Polos',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      href: '/detail-produk-roofing-wailing-genteng-genteng-klasik',
      description: 'Genteng metal berpenampilan mengkilap (color coated gloss) dengan estetika tradisional yang timeless. Berbobot sangat ringan, kuat, dan hemat struktur rangka.',
      specs: [
        'Finishing: Color Coated Glossy Paint',
        'Pola Gelombang: 2x4 (8 Daun Tradisional)',
        'Bobot Ringan & Tahan Cuaca Tropis'
      ]
    },
    {
      id: 'genteng-rocky',
      name: 'Genteng Rocky',
      modelTag: 'Wide Curve Rib',
      category: 'pasir',
      categoryLabel: 'Genteng Metal Pasir',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      href: '/detail-produk-roofing-wailing-genteng-genteng-rocky',
      description: 'Perpaduan genteng metal BjLAS Zinium® dengan profil cekungan ekstra besar untuk daya tampung dan laju alir air hujan deras lebih optimal tanpa risiko tampias.',
      specs: [
        'Profil Cekungan Dalam Berdaya Alir Tinggi',
        'Finishing: Granule Sand Coating Anti Karat',
        'Overlapping Presisi dengan Kunci Mekanis'
      ]
    },
    {
      id: 'genteng-toratora',
      name: 'Genteng Tora-Tora',
      modelTag: 'Modern Interlock',
      category: 'pasir',
      categoryLabel: 'Genteng Metal Pasir',
      image: '/assets/roofing-walling/genteng/genteng-toratora.png',
      href: '/detail-produk-roofing-wailing-genteng-genteng-tora-tora',
      description: 'Genteng metal modern bertekstur kokoh dengan lekuk tegas minimalis, memberikan ketahanan tinggi terhadap terpaan angin badai dan tampilan arsitektur modern.',
      specs: [
        'Sistem Kuncian Interlock Anti Lepas',
        'Finishing: Taburan Pasir Tebal & Awet',
        'Tahan Benturan dan Anti Jamur'
      ]
    }
  ]

  const expandingProjectCards: GentengProjectCard[] = [
    {
      id: 'tanda-ganti',
      title: 'Pergantian Genteng',
      subtitle: '3 Tanda Genteng Metal Perlu Diganti, Yuk Segera Cek Kondisi Atap di Rumah! Pelajari panduan perawatan dan inspeksi dari para ahli konstruksi.',
      image: '/assets/roofing-walling/genteng/proyek/tanda-ganti.jpg',
      link: '/proyek'
    },
    {
      id: 'peredam-bising',
      title: 'Peredam Suara',
      subtitle: 'Tips Atasi Suara Bising pada Genteng Metal Saat Hujan Deras dengan Teknologi Pelapis Pasir Alami KENCANA®.',
      image: '/assets/roofing-walling/genteng/proyek/suara-bising.jpg',
      link: '/proyek'
    },
    {
      id: 'rangka-kompatibel',
      title: 'Kompatibilitas Rangka',
      subtitle: 'Rangka Baja Ringan feat Atap Genteng Tanah Liat vs Genteng Metal, Mana yang Paling Tepat untuk Beban Bangunan Anda?',
      image: '/assets/roofing-walling/Bentuk-Atap-Limasan-dok.-Instagram.com-@dougsibb.jpg',
      link: '/proyek'
    },
    {
      id: 'perawatan-metal',
      title: 'Ketahanan Jangka Panjang',
      subtitle: 'Panduan Perawatan Genteng Metal Berpasir agar Tetap Bersih Bebas Lumut dan Menjaga Ketahanan Warna Cerah Puluhan Tahun.',
      image: '/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg',
      link: '/proyek'
    }
  ]

  const projectBanner = {
    title: 'Referensi Proyek Genteng KENCANA®',
    tagline: 'PORTOFOLIO & INSPIRASI ARSITEKTUR',
    description: 'Eksplorasi ragam implementasi genteng metal KENCANA® pada berbagai kawasan perumahan modern, vila peristirahatan, hingga fasilitas umum di penjuru Indonesia.',
    image: '/assets/roofing-walling/atap/Mask-group-1.png',
    href: '/proyek'
  }

  const preFooterBanner = {
    title: 'Membangun Negeri Bersama KENCANA®',
    image: '/assets/roofing-walling/atap/Group-48096489.png',
    alt: 'Membangun Negeri Bersama KENCANA'
  }

  return {
    filterCategories,
    gentengProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner
  }
}


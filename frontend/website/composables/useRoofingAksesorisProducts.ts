export type AksesorisCategory = 'all' | 'nok' | 'ventilasi'

export interface AksesorisProduct {
  id: string
  name: string
  modelTag: string
  category: AksesorisCategory
  categoryLabel: string
  image: string
  href: string
  description: string
  specs: string[]
}

export interface AksesorisCategoryFilter {
  id: AksesorisCategory
  label: string
}

export interface AksesorisProjectCard {
  id: string
  categoryBadge: string
  title: string
  subtitle: string
  image: string
  link: string
}

export const useRoofingAksesorisProducts = () => {
  const filterCategories: AksesorisCategoryFilter[] = [
    { id: 'all', label: 'Semua Aksesoris' },
    { id: 'nok', label: 'Nok / Ridge Capping' },
    { id: 'ventilasi', label: 'Ventilasi & Sirkulasi' }
  ]

  const aksesorisProducts: AksesorisProduct[] = [
    {
      id: 'nok-cropping',
      name: 'Nok Cropping',
      modelTag: 'Precision Interlock',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-cropping.png',
      href: '/detail-produk-roofing-wailing-aksesoris-nokcropping',
      description: 'Nok penutup bubungan atap dengan profil lekukan sirip presisi yang mencengkeram gelombang atap baja ringan secara sempurna, mencegah tampias air dan masuknya hama.',
      specs: [
        'Profil: Cropping lekuk gelombang presisi',
        'Material: Baja Lapis Zinium® SNI 4096:2007',
        'Efektif Mencegah Tampias Hujan Badai'
      ]
    },
    {
      id: 'nok-genteng',
      name: 'Nok Genteng',
      modelTag: 'Classic Ridge Cap',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      href: '/detail-produk-struktural-atap-nok-genteng',
      description: 'Nok bubungan khusus atap genteng metal (Cakra, Klasik, Rocky, Tora-Tora). Memiliki sayap penutup proporsional untuk tampilan atap hunian yang rapi dan estetis.',
      specs: [
        'Finishing: Color Coated & Natural Sand Coated',
        'Material: Baja Zinium® G300 / G550 Berkualitas',
        'Presisi Sambungan Kuncian Anti Retak'
      ]
    },
    {
      id: 'nok-bulat',
      name: 'Nok Bulat',
      modelTag: 'Half-Round Curve',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      href: '/detail-produk-roofing-wailing-aksesoris-nokbulat',
      description: 'Nok wuwungan berprofil kurva setengah lingkaran dengan emboss ribbed pengaku struktural. Menghadirkan siluet atap yang lembut, aerodinamis, dan bebas rembes.',
      specs: [
        'Desain: Setengah Lingkaran dengan Rib Penguat',
        'Material: Zinium® Tahan Karat Optimal',
        'Aliran Air Hujan Simetris dan Lancar'
      ]
    },
    {
      id: 'nok-standar-segitiga',
      name: 'Nok Standar (Segitiga)',
      modelTag: 'Universal V-Ridge',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
      href: '/detail-produk-struktural-atap-nok-atap-standart',
      description: 'Nok bubungan bentuk sudut V universal yang fleksibel untuk berbagai kemiringan atap pelana, limasan, maupun jurai. Mudah dipasang dengan proteksi maksimal.',
      specs: [
        'Bentuk: Segitiga V-Flange Universal',
        'Material: Baja Zinium® AZ 70 - AZ 100',
        'Sayap Lebar Efektif Menutup Celah Atap'
      ]
    },
    {
      id: 'nok-lengkung',
      name: 'Nok Lengkung',
      modelTag: 'Crimped Curved',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
      href: '/detail-produk-roofing-wailing-aksesoris-atap-lengkung',
      description: 'Nok bumbungan kurva dengan tekukan crimping presisi pabrikasi untuk menyambung puncak kanopi dan atap berprofil lengkung arsitektural tanpa celah.',
      specs: [
        'Pabrikasi: Crimping Lekuk Mesin Presisi',
        'Material: High Tensile Steel Zinium® SNI',
        'Sempurna untuk Kubah & Kanopi Lengkung'
      ]
    },
    {
      id: 'nok-spc',
      name: 'Nok SPC',
      modelTag: 'Standing Seam Ridge',
      category: 'nok',
      categoryLabel: 'Nok / Ridge Capping',
      image: '/assets/roofing-walling/aksesoris/nok-spc.png',
      href: '/detail-produk-struktural-atap-nok-spc',
      description: 'Nok profil modern dengan flange pengunci khusus bergaya standing seam / clip lock. Meminimalisir sekrup tembus untuk ketahanan ekstra dari kebocoran.',
      specs: [
        'Model: SPC Flange Profil Modern',
        'Material: Zinium® Anti Korosi Maksimal',
        'Tampilan Bersih & Tahan Terpaan Angin Kencang'
      ]
    },
    {
      id: 'turbin-ventilator',
      name: 'Turbin Ventilator',
      modelTag: 'Wind-Driven Eco Ventilator',
      category: 'ventilasi',
      categoryLabel: 'Ventilasi & Sirkulasi',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
      href: '/detail-produk-struktural-atap-turbin-ventilator',
      description: 'Alat sirkulasi pembuang panas dan udara lembab alami bertenaga hembusan angin tanpa listrik 24 jam nonstop. Menggunakan bearing presisi yang hening dan tahan cuaca tropis.',
      specs: [
        'Operasional: Otomatis Tenaga Angin (Bebas Listrik)',
        'Material: Zinium® / Aluminium Anti Karat Kuat',
        'Sistem Bearing Tertutup Anti Bising & Awet'
      ]
    }
  ]

  const expandingProjectCards: AksesorisProjectCard[] = [
    {
      id: 'pantang-karat',
      categoryBadge: 'NOK',
      title: 'Pantang Lakukan Ini Kalau Tidak Mau Baja Ringan Cepat Berkarat!',
      subtitle: 'Panduan teknis pencegahan korosi dini pada nok dan rangka atap baja ringan.',
      image: '/assets/roofing-walling/aksesoris/proyek/pantang-karat.jpg',
      link: '/pantang-lakukan-ini-kalau-tidak-mau-baja-ringan-cepat-berkarat/'
    },
    {
      id: 'turbin-berisik',
      categoryBadge: 'TURBIN',
      title: 'Turbin Ventilator Berisik?',
      subtitle: 'Solusi mengatasi suara bising dan tips memilih turbin ventilator berkualitas tanpa gangguan bunyi.',
      image: '/assets/roofing-walling/aksesoris/proyek/turbin-berisik.jpg',
      link: '/turbin-ventilator-berisik/'
    },
    {
      id: 'rangka-kayu-vs-baja',
      categoryBadge: 'NOK',
      title: 'Baja Ringan vs Kayu untuk Rangka Atap Rumah Type 36, Lebih Murah Mana?',
      subtitle: 'Analisis perbandingan biaya riil pemasangan atap, nok, dan rangka baja ringan versus kayu.',
      image: '/assets/roofing-walling/aksesoris/proyek/rangka-kayu-vs-baja.webp',
      link: '/perhitungan-biaya-baja-ringan-vs-kayu-rangka-atap-rumah-type-36/'
    },
    {
      id: 'kesalahan-baja-berkarat',
      categoryBadge: 'NOK',
      title: 'Awas, 4 Kesalahan Ini Membuat Baja Ringan Berkarat!',
      subtitle: 'Ketahui faktor kritis penyimpanan, pemotongan, dan pemasangan nok yang sering diabaikan di lapangan.',
      image: '/assets/roofing-walling/aksesoris/proyek/kesalahan-baja-berkarat.webp',
      link: '/awas-4-kesalahan-ini-membuat-baja-ringan-berkarat/'
    }
  ]

  const projectBanner = {
    title: 'Referensi Proyek & Aplikasi Aksesoris KENCANA®',
    tagline: 'PORTOFOLIO & INSPIRASI ARSITEKTUR',
    description: 'Eksplorasi ragam implementasi nok dan turbin ventilator KENCANA® pada berbagai kompleks perumahan modern, pergudangan, hingga gedung komersial di penjuru Indonesia.',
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
    aksesorisProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner
  }
}

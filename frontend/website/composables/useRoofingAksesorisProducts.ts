import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  const { locale } = useI18n()

  const filterCategories = computed<AksesorisCategoryFilter[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { id: 'all', label: isEn ? 'All Accessories' : 'Semua Aksesoris' },
      { id: 'nok', label: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping' },
      { id: 'ventilasi', label: isEn ? 'Ventilation & Circulation' : 'Ventilasi & Sirkulasi' }
    ]
  })

  const aksesorisProducts = computed<AksesorisProduct[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'nok-cropping',
        name: isEn ? 'Cropping Ridge Cap' : 'Nok Cropping',
        modelTag: 'Precision Interlock',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-cropping.png',
        href: '/detail-produk-roofing-wailing-aksesoris-nokcropping',
        description: isEn
          ? 'Ridge cap with precision rib contour gripping lightweight steel roofing profiles perfectly, preventing water backflow and pest entry.'
          : 'Nok penutup bubungan atap dengan profil lekukan sirip presisi yang mencengkeram gelombang atap baja ringan secara sempurna, mencegah tampias air dan masuknya hama.',
        specs: [
          isEn ? 'Profile Width: 385 mm' : 'Lebar Profil: 385 mm',
          isEn ? 'Profile Height: 105 mm' : 'Tinggi Profil: 105 mm',
          isEn ? 'Length: 6 m, custom available' : 'Panjang: 6 m, dan bisa custom',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm'
        ]
      },
      {
        id: 'nok-genteng',
        name: isEn ? 'Metal Tile Ridge Cap' : 'Nok Genteng',
        modelTag: 'Classic Ridge Cap',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
        href: '/detail-produk-struktural-atap-nok-genteng',
        description: isEn
          ? 'Dedicated ridge capping for metal tile roofs (Cakra, Klasik, Rocky, Tora-Tora). Features proportional coverage wings for clean aesthetic finish.'
          : 'Nok bubungan khusus atap genteng metal (Cakra, Klasik, Rocky, Tora-Tora). Memiliki sayap penutup proporsional untuk tampilan atap hunian yang rapi dan estetis.',
        specs: [
          isEn ? 'Profile Width: 230 mm' : 'Lebar Profil: 230 mm',
          isEn ? 'Length: 3 m' : 'Panjang: 3 m',
          isEn ? 'Thickness: 0.25 - 0.40 mm' : 'Ketebalan: 0.25 - 0.40 mm'
        ]
      },
      {
        id: 'nok-bulat',
        name: isEn ? 'Round Ridge Cap' : 'Nok Bulat',
        modelTag: 'Half-Round Curve',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
        href: '/detail-produk-roofing-wailing-aksesoris-nokbulat',
        description: isEn
          ? 'Half-round curved ridge capping with ribbed embossing for structural rigidity. Presents a soft, aerodynamic, and leak-proof roof apex silhouette.'
          : 'Nok wuwungan berprofil kurva setengah lingkaran dengan emboss ribbed pengaku struktural. Menghadirkan siluet atap yang lembut, aerodinamis, dan bebas rembes.',
        specs: [
          isEn ? 'Profile Width: 210 mm' : 'Lebar Profil: 210 mm',
          isEn ? 'Profile Height: 90 mm' : 'Tinggi Profil: 90 mm',
          isEn ? 'Length: 0.90 m' : 'Panjang: 0,90 m',
          isEn ? 'Thickness: 0.25 - 0.40 mm' : 'Ketebalan: 0.25 - 0.40 mm'
        ]
      },
      {
        id: 'nok-standar-segitiga',
        name: isEn ? 'Standard Triangular Ridge Cap' : 'Nok Standar (Segitiga)',
        modelTag: 'Universal V-Ridge',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
        href: '/detail-produk-struktural-atap-nok-atap-standart',
        description: isEn
          ? 'Universal V-angle ridge capping versatile for various gable, hip, and valley roof pitches. Easy installation with maximum weather protection.'
          : 'Nok bubungan bentuk sudut V universal yang fleksibel untuk berbagai kemiringan atap pelana, limasan, maupun jurai. Mudah dipasang dengan proteksi maksimal.',
        specs: [
          isEn ? 'Profile Width: 350 mm' : 'Lebar Profil: 350 mm',
          isEn ? 'Profile Height: 120 mm' : 'Tinggi Profil: 120 mm',
          isEn ? 'Length: 4 m' : 'Panjang: 4 m',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm'
        ]
      },
      {
        id: 'nok-lengkung',
        name: isEn ? 'Curved Roof Ridge Cap' : 'Nok Lengkung',
        modelTag: 'Crimped Curved',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
        href: '/detail-produk-roofing-wailing-aksesoris-atap-lengkung',
        description: isEn
          ? 'Curved crimp ridge capping factory-formed to seamlessly join apex junctions of curved architectural roof canopies without gaps.'
          : 'Nok bumbungan kurva dengan tekukan crimping presisi pabrikasi untuk menyambung puncak kanopi dan atap berprofil lengkung arsitektural tanpa celah.',
        specs: [
          isEn ? 'Profile Width: 520 mm' : 'Lebar Profil: 520 mm',
          isEn ? 'Length: 0.55 m' : 'Panjang: 0,55 m',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm'
        ]
      },
      {
        id: 'nok-spc',
        name: isEn ? 'SPC Ridge Cap' : 'Nok SPC',
        modelTag: 'Standing Seam Ridge',
        category: 'nok',
        categoryLabel: isEn ? 'Ridge Capping' : 'Nok / Ridge Capping',
        image: '/assets/roofing-walling/aksesoris/nok-spc.png',
        href: '/detail-produk-struktural-atap-nok-spc',
        description: isEn
          ? 'Modern profile ridge cap with standing seam lock flanges. Minimizes penetrating screws for extra durability against water penetration.'
          : 'Nok profil modern dengan flange pengunci khusus bergaya standing seam / clip lock. Meminimalisir sekrup tembus untuk ketahanan ekstra dari kebocoran.',
        specs: [
          isEn ? 'Profile Width: 385 mm' : 'Lebar Profil: 385 mm',
          isEn ? 'Profile Height: 105 mm' : 'Tinggi Profil: 105 mm',
          isEn ? 'Length: 3 m' : 'Panjang: 3 m',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm'
        ]
      },
      {
        id: 'turbin-ventilator',
        name: isEn ? 'Turbine Ventilator' : 'Turbin Ventilator',
        modelTag: 'Wind-Driven Eco Ventilator',
        category: 'ventilasi',
        categoryLabel: isEn ? 'Ventilation & Circulation' : 'Ventilasi & Sirkulasi',
        image: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
        href: '/detail-produk-struktural-atap-turbin-ventilator',
        description: isEn
          ? 'Zero-electricity wind-powered natural heat and moisture exhaust ventilator operating 24/7. Equipped with quiet, weatherproof precision bearings.'
          : 'Alat sirkulasi pembuang panas dan udara lembab alami bertenaga hembusan angin tanpa listrik 24 jam nonstop. Menggunakan bearing presisi yang hening dan tahan cuaca tropis.',
        specs: [
          isEn ? 'Total Height: 80 cm' : 'Tinggi Total: 80 cm',
          isEn ? 'Vane Diameter: 61.5 cm' : 'Diameter Kincir: 61.5 cm',
          isEn ? 'Vane Height: 42 cm' : 'Tinggi Kincir: 42 cm',
          isEn ? 'Base Diameter: 55 cm' : 'Pangkon Diameter: 55 cm'
        ]
      }
    ]
  })

  const expandingProjectCards = computed<AksesorisProjectCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'pantang-karat',
        categoryBadge: 'NOK',
        title: isEn
          ? 'Never Do This If You Want Your Light Steel to Resist Rust!'
          : 'Pantang Lakukan Ini Kalau Tidak Mau Baja Ringan Cepat Berkarat!',
        subtitle: isEn
          ? 'Technical guide for preventing early corrosion on ridge caps and light steel roof frames.'
          : 'Panduan teknis pencegahan korosi dini pada nok dan rangka atap baja ringan.',
        image: '/assets/roofing-walling/aksesoris/proyek/pantang-karat.jpg',
        link: '/berita/pantang-lakukan-ini-kalau-tidak-mau-baja-ringan-cepat-berkarat'
      },
      {
        id: 'turbin-berisik',
        categoryBadge: 'TURBIN',
        title: isEn ? 'Noisy Turbine Ventilator?' : 'Turbin Ventilator Berisik?',
        subtitle: isEn
          ? 'Solutions for noise issues and tips for choosing quality silent turbine ventilators.'
          : 'Solusi mengatasi suara bising dan tips memilih turbin ventilator berkualitas tanpa gangguan bunyi.',
        image: '/assets/roofing-walling/aksesoris/proyek/turbin-berisik.jpg',
        link: '/berita/turbin-ventilator-berisik'
      },
      {
        id: 'rangka-kayu-vs-baja',
        categoryBadge: 'NOK',
        title: isEn
          ? 'Light Steel vs Timber for Type 36 Roof Truss: Which is More Cost-Effective?'
          : 'Baja Ringan vs Kayu untuk Rangka Atap Rumah Type 36, Lebih Murah Mana?',
        subtitle: isEn
          ? 'Real cost analysis of roof, ridge cap, and light steel framing installation versus wood.'
          : 'Analisis perbandingan biaya riil pemasangan atap, nok, dan rangka baja ringan versus kayu.',
        image: '/assets/roofing-walling/aksesoris/proyek/rangka-kayu-vs-baja.webp',
        link: '/berita/perhitungan-biaya-baja-ringan-vs-kayu-rangka-atap-rumah-type-36'
      },
      {
        id: 'kesalahan-baja-berkarat',
        categoryBadge: 'NOK',
        title: isEn
          ? 'Beware: 4 Common Mistakes Causing Light Steel to Corrode!'
          : 'Awas, 4 Kesalahan Ini Membuat Baja Ringan Berkarat!',
        subtitle: isEn
          ? 'Understand critical storage, cutting, and ridge cap installation factors frequently overlooked in the field.'
          : 'Ketahui faktor kritis penyimpanan, pemotongan, dan pemasangan nok yang sering diabaikan di lapangan.',
        image: '/assets/roofing-walling/aksesoris/proyek/kesalahan-baja-berkarat.webp',
        link: '/berita/awas-4-kesalahan-ini-membuat-baja-ringan-berkarat'
      }
    ]
  })

  const projectBanner = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore various implementations of KENCANA ridge caps and turbine ventilators across modern residential, warehousing, and commercial buildings in Indonesia.'
        : 'Eksplorasi ragam implementasi nok dan turbin ventilator KENCANA pada berbagai kompleks perumahan modern, pergudangan, hingga gedung komersial di penjuru Indonesia.',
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
        ? 'Roofing Sub Products / Accessories - Kencana Light Steel Specialist'
        : 'Sub Produk Roofing & Walling / Aksesoris - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'Lightweight steel roofing and wall accessories collection from KENCANA. Range of ridge capping options (Cropping Ridge Cap, Metal Tile Ridge Cap, Round Ridge Cap, Standard Triangular Ridge Cap, Curved Roof Ridge Cap, SPC Ridge Cap) and eco-friendly Turbine Ventilators.'
        : 'Koleksi aksesoris atap dan dinding baja ringan KENCANA. Ragam pilihan nok penutup bubungan (Nok Cropping, Nok Genteng, Nok Bulat, Nok Standar Segitiga, Nok Lengkung, Nok SPC) serta Turbin Ventilator ramah lingkungan.',
      ogImage: '/assets/roofing-walling/aksesoris/nok-cropping.png'
    }
  })

  return {
    filterCategories,
    aksesorisProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner,
    seoData
  }
}

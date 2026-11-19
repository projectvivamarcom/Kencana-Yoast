import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface StrukturalCategoryCard {
  id: string
  title: string
  href: string
  image: string
  alt: string
  description: string
}

export interface StrukturalProjectBannerData {
  title: string
  tagline: string
  description: string
  href: string
  image: string
  alt: string
}

export interface StrukturalSolutionItem {
  id: string
  title: string
  tagline: string
  description: string
  href: string
  image: string
  badge: string
}

export const useStrukturalProducts = () => {
  const { locale } = useI18n()

  const categoryCards = computed<StrukturalCategoryCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'rangka-baja-ringan',
        title: isEn ? 'Lightweight Steel Truss' : 'Rangka Baja Ringan',
        href: '/produk-struktural-rangkaatap',
        image: '/assets/struktural/prod-rangka-atap.webp',
        alt: isEn ? 'Kencana Light Steel Truss' : 'Rangka Baja Ringan Kencana',
        description: isEn
          ? 'C-channel truss profiles and Zinium G550 battens complying with SNI 8399:2017 for sturdy, precise, rust-free, and termite-proof roof truss structures.'
          : 'Profil kanal C (Truss) dan reng baja ringan Zinium G550 berstandar SNI 8399:2017 untuk struktur rangka atap yang kokoh, presisi, anti karat, dan anti rayap.'
      },
      {
        id: 'rangka-baja-berat',
        title: isEn ? 'Heavy Structural Steel' : 'Rangka Baja Berat',
        href: '/produk-sub-struktural-rangka-baja-berat',
        image: '/assets/struktural/prod-rangka-berat.webp',
        alt: isEn ? 'Kencana Heavy Structural Steel' : 'Rangka Baja Berat Kencana',
        description: isEn
          ? 'High-grade heavy gauge structural steel for wide-span constructions, industrial canopies, warehouses, and multi-story structures.'
          : 'Baja struktural profil tebal bermutu tinggi untuk konstruksi bentang lebar, struktur kanopi industri, pergudangan, dan bangunan bertingkat.'
      },
      {
        id: 'rangka-partisi',
        title: isEn ? 'Partition Framing' : 'Rangka Partisi',
        href: '/produk-sub-struktural-rangka-partisi',
        image: '/assets/struktural/prod-rangka-partisi.webp',
        alt: isEn ? 'Kencana Partition Framing' : 'Rangka Partisi Kencana',
        description: isEn
          ? 'Precision metal stud and U-track system for sturdy, flat, and quick interior drywall and cement board wall framing.'
          : 'Sistem rangka metal stud dan U-track presisi untuk penyekat dinding interior papan gypsum dan semen yang kokoh, rata, dan cepat dipasang.'
      },
      {
        id: 'rangka-plafon',
        title: isEn ? 'Ceiling Framing' : 'Rangka Plafon',
        href: '/produk-sub-struktural-rangka-plafon',
        image: '/assets/struktural/prod-rangka-plafon.webp',
        alt: isEn ? 'Kencana Ceiling Framing' : 'Rangka Plafon Kencana',
        description: isEn
          ? 'Non-sagging Zinium ceiling hollow profiles and furring system for neat, precise suspended ceiling systems in residential and commercial buildings.'
          : 'Profil hollow plafon dan furing system Zinium bebas lendut untuk struktur penggantung plafon rumah dan gedung bertingkat yang rapi dan presisi.'
      },
      {
        id: 'struktural-decking',
        title: isEn ? 'Structural Floor Decking' : 'Struktural Decking',
        href: '/produk-sub-struktural-struktural-decking',
        image: '/assets/struktural/prod-struktural-decking.webp',
        alt: isEn ? 'Kencana Structural Decking' : 'Struktural Decking Kencana',
        description: isEn
          ? 'Composite steel floor deck (Bondek) replacing traditional timber formwork for efficient multi-story concrete slab casting.'
          : 'Plat lantai baja komposit (Floor Deck / Bondek) pengganti bekisting kayu tradisional untuk efisiensi pengecoran lantai beton bertingkat.'
      },
      {
        id: 'pipa-galvanis',
        title: isEn ? 'Galvanized Pipes' : 'Pipa Galvanis',
        href: '/detail-produk-struktural-pipa-galvanis',
        image: '/assets/struktural/prod-pipa-galvanis.webp',
        alt: isEn ? 'Kencana Galvanized Pipes' : 'Pipa Galvanis Kencana',
        description: isEn
          ? 'Corrosion-resistant galvanized square and round tubing in multiple thickness dimensions for fencing, canopies, and architectural structures.'
          : 'Pipa kotak dan hollow galvanis tahan karat dengan berbagai varian dimensi ketebalan untuk konstruksi pagar, kanopi, dan kerangka arsitektural.'
      }
    ]
  })

  const projectBanner = computed<StrukturalProjectBannerData>(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore various implementations of KENCANA structural steel systems across modern residential estates, commercial facilities, office buildings, and industrial warehouses in Indonesia.'
        : 'Eksplorasi ragam implementasi sistem baja struktural KENCANA pada berbagai kawasan perumahan modern, fasilitas komersial, gedung perkantoran, hingga pergudangan industri di seluruh Indonesia.',
      href: '/proyek-kencana',
      image: '/assets/struktural/banner-ref-proyek.png',
      alt: isEn ? 'Kencana Structural Project References' : 'Referensi Proyek Struktural Kencana'
    }
  })

  const solutionItems = computed<StrukturalSolutionItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'atap-genteng-tanah-liat',
        title: isEn
          ? 'Using Light Steel Trusses with Heavy Clay Tiles: Is It Safe and Strong?'
          : 'Genteng Tanah Liat Pakai Rangka Atap Baja Ringan, Apakah Aman dan Kuat?',
        tagline: isEn ? 'Load Calculation & Truss Engineering' : 'Kalkulasi Beban & Kuda-Kuda',
        description: isEn
          ? 'Technical analysis of load-bearing capacities and Zinium truss spans to support heavy clay roof tiles stably, precisely, and safely for years.'
          : 'Analisis teknis daya dukung beban dan bentang kuda-kuda truss Zinium untuk menopang genteng tanah liat berbobot berat secara stabil, presisi, dan aman bertahun-tahun.',
        href: '/berita/genteng-tanah-liat-pakai-rangka-atap-baja-ringan-apakah-aman-dan-kuat',
        image: '/assets/struktural/proyek-atap-smkn.jpg',
        badge: isEn ? 'Light Steel Roof Truss' : 'Rangka Atap Baja Ringan'
      },
      {
        id: 'hollow-sambungan-plafon',
        title: isEn
          ? 'Understand Light Steel Hollow Joint Types: Prevent Sagging Ceilings!'
          : 'Kenali Jenis Sambungan pada Hollow Baja Ringan, Plafon Gak Mudah Letoy!',
        tagline: isEn ? 'Cross Joint Connection Strength' : 'Kekuatan Sambungan Cross Joint',
        description: isEn
          ? 'Installation tips for cross-joints and wall angles on light steel ceiling hollow framing to keep ceiling surfaces flat, rigid, and ripple-free.'
          : 'Tips pemasangan sambungan cross joint dan wall angle pada hollow plafon baja ringan agar bidang plafon tetap rata, kokoh, dan tidak bergelombang.',
        href: '/berita/kenali-jenis-sambungan-pada-hollow-baja-ringan-plafon-gak-mudah-letoy',
        image: '/assets/struktural/proyek-hollow-plafon.jpg',
        badge: isEn ? 'Ceiling Framing' : 'Rangka Plafon'
      },
      {
        id: 'furing-system-modern',
        title: isEn
          ? 'KENCANA Furring System: Innovative Ceiling Framing for Modern Construction'
          : 'Furing System KENCANA: Inovasi Sistem Rangka Plafon untuk Dukung Pembangunan Modern',
        tagline: isEn ? 'Time Efficiency & Precise Structure' : 'Efisiensi Waktu & Struktur Presisi',
        description: isEn
          ? 'Maximum time efficiency and strength of KENCANA modular furring systems for residential interiors, offices, and commercial high-rises.'
          : 'Efisiensi waktu dan kekuatan maksimal sistem rangka furing modular KENCANA untuk interior residensial, perkantoran, dan gedung komersial modern.',
        href: '/berita/furing-system-kencana-inovasi-sistem-rangka-plafon-untuk-dukung-pembangunan-modern',
        image: '/assets/struktural/proyek-furing-system.jpg',
        badge: isEn ? 'Ceiling Framing' : 'Rangka Plafon'
      }
    ]
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Structural Products - Kencana Light Steel Specialist'
        : 'Produk Struktural - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'Collection of SNI-standard structural steel products from KENCANA. Light steel roof trusses, heavy structural steel, metal stud partition framing, ceiling hollow systems, floor decking, and galvanized pipes.'
        : 'Koleksi produk baja struktural berstandar SNI dari KENCANA. Rangka atap baja ringan truss, rangka baja berat, rangka partisi metal stud, rangka hollow plafon, struktural floor decking, dan pipa galvanis.',
      ogImage: '/assets/struktural/prod-rangka-atap.webp'
    }
  })

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}

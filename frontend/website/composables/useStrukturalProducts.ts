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
  const categoryCards: StrukturalCategoryCard[] = [
    {
      id: 'rangka-baja-ringan',
      title: 'Rangka Baja Ringan',
      href: '/products?cat=rangka-baja-ringan',
      image: '/assets/struktural/prod-rangka-atap.webp',
      alt: 'Rangka Baja Ringan Kencana',
      description:
        'Profil kanal C (Truss) dan reng baja ringan Zinium® G550 berstandar SNI 8399:2017 untuk struktur rangka atap yang kokoh, presisi, anti karat, dan anti rayap.'
    },
    {
      id: 'rangka-baja-berat',
      title: 'Rangka Baja Berat',
      href: '/products?cat=rangka-baja-berat',
      image: '/assets/struktural/prod-rangka-berat.webp',
      alt: 'Rangka Baja Berat Kencana',
      description:
        'Baja struktural profil tebal bermutu tinggi untuk konstruksi bentang lebar, struktur kanopi industri, pergudangan, dan bangunan bertingkat.'
    },
    {
      id: 'rangka-partisi',
      title: 'Rangka Partisi',
      href: '/products?cat=rangka-partisi',
      image: '/assets/struktural/prod-rangka-partisi.webp',
      alt: 'Rangka Partisi Kencana',
      description:
        'Sistem rangka metal stud dan U-track presisi untuk penyekat dinding interior papan gypsum dan semen yang kokoh, rata, dan cepat dipasang.'
    },
    {
      id: 'rangka-plafon',
      title: 'Rangka Plafon',
      href: '/products?cat=rangka-plafon',
      image: '/assets/struktural/prod-rangka-plafon.webp',
      alt: 'Rangka Plafon Kencana',
      description:
        'Profil hollow plafon dan furing system Zinium® bebas lendut untuk struktur penggantung plafon rumah dan gedung bertingkat yang rapi dan presisi.'
    },
    {
      id: 'struktural-decking',
      title: 'Struktural Decking',
      href: '/products?cat=struktural-decking',
      image: '/assets/struktural/prod-struktural-decking.webp',
      alt: 'Struktural Decking Kencana',
      description:
        'Plat lantai baja komposit (Floor Deck / Bondek) pengganti bekisting kayu tradisional untuk efisiensi pengecoran lantai beton bertingkat.'
    },
    {
      id: 'pipa-galvanis',
      title: 'Pipa Galvanis',
      href: '/products?cat=pipa-galvanis',
      image: '/assets/struktural/prod-pipa-galvanis.webp',
      alt: 'Pipa Galvanis Kencana',
      description:
        'Pipa kotak dan hollow galvanis tahan karat dengan berbagai varian dimensi ketebalan untuk konstruksi pagar, kanopi, dan kerangka arsitektural.'
    }
  ]

  const projectBanner: StrukturalProjectBannerData = {
    title: 'Referensi Proyek',
    tagline: 'Portofolio & Ketangguhan Struktur',
    description:
      'Eksplorasi ragam implementasi sistem baja struktural KENCANA® pada berbagai kawasan perumahan modern, fasilitas komersial, gedung perkantoran, hingga pergudangan industri di seluruh Indonesia.',
    href: '/proyek-kencana',
    image: '/assets/struktural/banner-ref-proyek.png',
    alt: 'Referensi Proyek Struktural Kencana'
  }

  const solutionItems: StrukturalSolutionItem[] = [
    {
      id: 'atap-genteng-tanah-liat',
      title: 'Genteng Tanah Liat Pakai Rangka Atap Baja Ringan, Apakah Aman dan Kuat?',
      tagline: 'Kalkulasi Beban & Kuda-Kuda',
      description:
        'Analisis teknis daya dukung beban dan bentang kuda-kuda truss Zinium® untuk menopang genteng tanah liat berbobot berat secara stabil, presisi, dan aman bertahun-tahun.',
      href: '/proyek-kencana',
      image: '/assets/struktural/proyek-atap-smkn.jpg',
      badge: 'Rangka Atap Baja Ringan'
    },
    {
      id: 'hollow-sambungan-plafon',
      title: 'Kenali Jenis Sambungan pada Hollow Baja Ringan, Plafon Gak Mudah Letoy!',
      tagline: 'Kekuatan Sambungan Cross Joint',
      description:
        'Tips pemasangan sambungan cross joint dan wall angle pada hollow plafon baja ringan agar bidang plafon tetap rata, kokoh, dan tidak bergelombang.',
      href: '/proyek-kencana',
      image: '/assets/struktural/proyek-hollow-plafon.jpg',
      badge: 'Rangka Plafon'
    },
    {
      id: 'furing-system-modern',
      title: 'Furing System KENCANA: Inovasi Sistem Rangka Plafon untuk Dukung Pembangunan Modern',
      tagline: 'Efisiensi Waktu & Struktur Presisi',
      description:
        'Efisiensi waktu dan kekuatan maksimal sistem rangka furing modular KENCANA untuk interior residensial, perkantoran, dan gedung komersial modern.',
      href: '/proyek-kencana',
      image: '/assets/struktural/proyek-furing-system.jpg',
      badge: 'Rangka Plafon'
    }
  ]

  const seoData = {
    title: 'Produk Struktural - Kencana Ahlinya Baja Ringan',
    description:
      'Koleksi produk baja struktural berstandar SNI dari KENCANA®. Rangka atap baja ringan truss, rangka baja berat, rangka partisi metal stud, rangka hollow plafon, struktural floor decking, dan pipa galvanis.',
    canonical: 'https://kencanaindonesia.co.id/produk-struktural-2/',
    ogImage: '/assets/struktural/prod-rangka-atap.webp'
  }

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}


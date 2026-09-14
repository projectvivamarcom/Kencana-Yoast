export interface DekoratifCategoryCard {
  id: string
  title: string
  href: string
  image: string
  alt: string
  description?: string
}

export interface DekoratifProjectBanner {
  title: string
  tagline?: string
  description?: string
  href: string
  image: string
  alt: string
}

export interface DekoratifProjectItem {
  id: string
  title: string
  description: string
  href: string
  image: string
  icon: 'map' | 'warehouse' | 'door' | 'bars'
}

export const useDekoratifProducts = () => {
  const categoryCards: DekoratifCategoryCard[] = [
    {
      id: 'ceiling',
      title: 'Ceiling',
      href: '/produk-sub-page-dekoratif-ceilling',
      image: '/images/produk-dekoratif/ceiling-3d.webp',
      alt: 'Produk Ceiling Dekoratif Kencana',
      description: 'Inovasi plafon gelombang 3D modern dengan durabilitas tinggi dan instalasi presisi.'
    },
    {
      id: 'louvre',
      title: 'Louvre',
      href: '/produk-sub-page-dekoratif-louvre',
      image: '/images/produk-dekoratif/louvre-card.png',
      alt: 'Produk Louvre Dekoratif Kencana',
      description: 'Sistem kisi ventilasi & fasad elegan untuk sirkulasi udara dan estetika hunian.'
    },
    {
      id: 'pintu',
      title: 'Pintu',
      href: '/produk-sub-dekoratif-pintu-classic',
      image: '/images/produk-dekoratif/pintu-card.png',
      alt: 'Produk Pintu Dekoratif Kencana',
      description: 'Pintu ruangan & kamar mandi baja ringan inovatif, anti rayap, dan tahan kelembapan.'
    },
    {
      id: 'para-para',
      title: 'Para - para',
      href: '/detail-produk-dekoratif-para-para',
      image: '/images/produk-dekoratif/produk-para-para.png',
      alt: 'Produk Para-Para Dekoratif Kencana',
      description: 'Profil kisi arsitektural untuk menciptakan efek garis hidup pada plafon & interior.'
    }
  ]

  const projectBanner: DekoratifProjectBanner = {
    title: 'Referensi Proyek',
    tagline: 'Portofolio & Inspirasi Arsitektur',
    description: 'Lihat ragam aplikasi nyata produk dekoratif KENCANA® di berbagai proyek hunian, komersial, dan residensial di seluruh Indonesia.',
    href: '/proyek',
    image: '/images/produk-dekoratif/mask-group-referensi.png',
    alt: 'Referensi Proyek Kencana'
  }

  const projectItems: DekoratifProjectItem[] = [
    {
      id: 'ceiling',
      title: 'Ceiling',
      description: 'Ciptakan Interior Rumah Minimalis dengan KENCANA Ceiling. Lihat selengkapnya tentang produk ini.',
      href: '/ciptakan-interior-rumah-minimalis-dengan-kencana-ceiling',
      image: '/images/produk-dekoratif/proyek-ceiling.jpg',
      icon: 'map'
    },
    {
      id: 'louvre',
      title: 'Louvre',
      description: 'Terinspirasi dari Alam, Warna-warna Ini Ciptakan Kesegaran pada Hunian. Lihat selengkapnya tentang proyek ini.',
      href: '/terinspirasi-dari-alam-warna-warna-ini-ciptakan-kesegaran-pada-hunian',
      image: '/images/produk-dekoratif/proyek-louvre.jpg',
      icon: 'warehouse'
    },
    {
      id: 'pintu-km',
      title: 'Pintu Kamar Mandi',
      description: 'Rahasia Pintu Kamar Mandi Lebih Awet dan Kokoh. Lihat selengkapnya tentang produk ini.',
      href: '/rahasia-pintu-kamar-mandi-lebih-awet-dan-kokoh',
      image: '/images/produk-dekoratif/proyek-pintu-km.webp',
      icon: 'door'
    },
    {
      id: 'pintu-ruangan',
      title: 'Pintu Ruangan',
      description: 'Pintu Ruangan KENCANA: Estetika dan Durabilitas Karya Anak Bangsa Lihat selengkapnya tentang proyek ini.',
      href: '/pintu-ruangan-kencana-baja-ringan',
      image: '/images/produk-dekoratif/proyek-pintu-ruangan.jpg',
      icon: 'door'
    },
    {
      id: 'para-para',
      title: 'Para - Para',
      description: 'Plafon Lebih Hidup dengan Para-Para KENCANA. Lihat selengkapnya tentang proyek ini.',
      href: '/plafon-lebih-hidup-dengan-para-para-kencana',
      image: '/images/produk-dekoratif/proyek-para-para.webp',
      icon: 'bars'
    }
  ]

  const seoData = {
    title: 'Produk Dekoratif - Kencana Ahlinya Baja Ringan',
    description: 'Produk / Dekoratif Referensi Proyek Ceiling Ciptakan Interior Rumah Minimalis dengan KENCANA Ceiling. Louvre, Pintu Kamar Mandi, Pintu Ruangan, dan Para-Para Kencana.',
    ogImage: '/images/produk-dekoratif/mask-group-referensi.png',
    canonical: 'https://kencanaindonesia.co.id/produk-dekoratif/'
  }

  return {
    categoryCards,
    projectBanner,
    projectItems,
    seoData
  }
}


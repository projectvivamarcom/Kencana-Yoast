export interface DekoratifCategoryCard {
  id: string
  title: string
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
      alt: 'Produk Ceiling Dekoratif Kencana'
    },
    {
      id: 'louvre',
      title: 'Louvre',
      href: '/produk-sub-page-dekoratif-louvre',
      image: '/images/produk-dekoratif/louvre-card.png',
      alt: 'Produk Louvre Dekoratif Kencana'
    },
    {
      id: 'pintu',
      title: 'Pintu',
      href: '/produk-sub-dekoratif-pintu',
      image: '/images/produk-dekoratif/pintu-card.png',
      alt: 'Produk Pintu Dekoratif Kencana'
    },
    {
      id: 'para-para',
      title: 'Para - para',
      href: '/detail-produk-dekoratif-para-para',
      image: '/images/produk-dekoratif/produk-para-para.png',
      alt: 'Produk Para-Para Dekoratif Kencana'
    }
  ]

  const projectBanner = {
    title: 'Referensi Proyek',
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


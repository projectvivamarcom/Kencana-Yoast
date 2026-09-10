export interface ProductCategory {
  id: string
  title: string
  subTitle: string
  href: string
  image: string
  alt: string
}

export interface ApplicationReference {
  id: string
  title: string
  image: string
  alt: string
}

export const useProductCatalog = () => {
  const heroData = {
    image: '/assets/img/produk/hero-banner.webp',
    alt: 'Layanan dan Produk Kencana Ahlinya Baja Ringan'
  }

  const categories: ProductCategory[] = [
    {
      id: 'dekoratif',
      title: 'Dekoratif/Arsitektural',
      subTitle: 'Produk',
      href: '/produk-sub-page-dekoratif-ceilling',
      image: '/assets/img/produk/cat-dekoratif.png',
      alt: 'Produk Dekoratif dan Arsitektural Kencana'
    },
    {
      id: 'roofing-walling',
      title: 'Roofing & Walling',
      subTitle: 'Produk',
      href: '/products?cat=roofing',
      image: '/assets/img/produk/cat-roofing.png',
      alt: 'Produk Roofing and Walling Kencana'
    },
    {
      id: 'struktural',
      title: 'Struktural',
      subTitle: 'Produk',
      href: '/products?cat=struktural',
      image: '/assets/img/produk/cat-struktural.png',
      alt: 'Produk Baja Struktural Kencana'
    },
    {
      id: 'greenhouse',
      title: 'Kerangka Green House',
      subTitle: 'Produk',
      href: '/products?cat=greenhouse',
      image: '/assets/img/produk/cat-greenhouse.png',
      alt: 'Produk Kerangka Green House Kencana'
    },
    {
      id: 'peb',
      title: 'PEB Kencana',
      subTitle: 'Produk',
      href: '/products?cat=peb',
      image: '/assets/img/produk/cat-peb.png',
      alt: 'Produk Pre-Engineered Building Kencana'
    },
    {
      id: 'pendukung',
      title: 'Pendukung',
      subTitle: 'Produk',
      href: '/products?cat=pendukung',
      image: '/assets/img/produk/cat-pendukung.png',
      alt: 'Produk Komponen Pendukung Kencana'
    }
  ]

  const applicationReferences: ApplicationReference[] = [
    {
      id: 'app-1',
      title: 'Pintu Interior Minimalis',
      image: '/assets/img/produk/app-pintu.png',
      alt: 'Referensi Aplikasi Pintu Kencana'
    },
    {
      id: 'app-2',
      title: 'Interior Kamar Mandi & Partisi',
      image: '/assets/img/produk/app-5-1.png',
      alt: 'Referensi Aplikasi Interior Kencana'
    },
    {
      id: 'app-3',
      title: 'Talang Air & Sistem Atap Baja Ringan',
      image: '/assets/img/produk/app-gutter.png',
      alt: 'Referensi Aplikasi Talang Air Kencana'
    },
    {
      id: 'app-4',
      title: 'Kanopi & Fasad Arsitektural',
      image: '/assets/img/produk/app-whatsapp.png',
      alt: 'Referensi Aplikasi Fasad Kencana'
    }
  ]

  return {
    heroData,
    categories,
    applicationReferences
  }
}


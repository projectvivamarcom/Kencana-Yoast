import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  const { t, locale } = useI18n()

  const heroData = computed(() => ({
    image: '/assets/img/produk/hero-banner.webp',
    alt: locale.value === 'en' ? 'Kencana Lightweight Steel Services & Products' : 'Layanan dan Produk Kencana Ahlinya Baja Ringan'
  }))

  const categories = computed<ProductCategory[]>(() => [
    {
      id: 'dekoratif',
      title: locale.value === 'en' ? 'Decorative/Architectural' : 'Dekoratif/Arsitektural',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/produk-dekoratif',
      image: '/assets/img/produk/cat-dekoratif.png',
      alt: 'Produk Dekoratif dan Arsitektural Kencana'
    },
    {
      id: 'roofing-walling',
      title: 'Roofing & Walling',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/produk-roofing-wailling-2',
      image: '/assets/img/produk/cat-roofing.png',
      alt: 'Produk Roofing and Walling Kencana'
    },
    {
      id: 'struktural',
      title: locale.value === 'en' ? 'Structural' : 'Struktural',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/produk-struktural-2',
      image: '/assets/img/produk/cat-struktural.png',
      alt: 'Produk Baja Struktural Kencana'
    },
    {
      id: 'greenhouse',
      title: locale.value === 'en' ? 'Greenhouse Frame' : 'Kerangka Green House',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/detail-produk-struktural-green-house-spring-clip',
      image: '/assets/img/produk/cat-greenhouse.png',
      alt: 'Produk Kerangka Green House Kencana'
    },
    {
      id: 'peb',
      title: 'PEB Kencana',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/products?cat=peb',
      image: '/assets/img/produk/cat-peb.png',
      alt: 'Produk Pre-Engineered Building Kencana'
    },
    {
      id: 'pendukung',
      title: locale.value === 'en' ? 'Supporting' : 'Pendukung',
      subTitle: locale.value === 'en' ? 'Products' : 'Produk',
      href: '/produk-pendukung',
      image: '/assets/img/produk/cat-pendukung.png',
      alt: 'Produk Komponen Pendukung Kencana'
    }
  ])

  const applicationReferences = computed<ApplicationReference[]>(() => [
    {
      id: 'app-1',
      title: locale.value === 'en' ? 'Minimalist Interior Door' : 'Pintu Interior Minimalis',
      image: '/assets/img/produk/app-pintu.png',
      alt: 'Referensi Aplikasi Pintu Kencana'
    },
    {
      id: 'app-2',
      title: locale.value === 'en' ? 'Bathroom Interior & Partition' : 'Interior Kamar Mandi & Partisi',
      image: '/assets/img/produk/app-5-1.png',
      alt: 'Referensi Aplikasi Interior Kencana'
    },
    {
      id: 'app-3',
      title: locale.value === 'en' ? 'Rain Gutter & Steel Roofing System' : 'Talang Air & Sistem Atap Baja Ringan',
      image: '/assets/img/produk/app-gutter.png',
      alt: 'Referensi Aplikasi Talang Air Kencana'
    },
    {
      id: 'app-4',
      title: locale.value === 'en' ? 'Architectural Canopy & Facade' : 'Kanopi & Fasad Arsitektural',
      image: '/assets/img/produk/app-whatsapp.png',
      alt: 'Referensi Aplikasi Fasad Kencana'
    }
  ])

  return {
    heroData,
    categories,
    applicationReferences
  }
}

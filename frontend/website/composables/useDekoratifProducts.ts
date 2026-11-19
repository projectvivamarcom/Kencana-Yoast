import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  const { locale } = useI18n()

  const categoryCards = computed<DekoratifCategoryCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'ceiling',
        title: isEn ? 'Ceiling 3D' : 'Ceiling 3D',
        href: '/produk-sub-page-dekoratif-ceilling',
        image: '/images/produk-dekoratif/card-ceiling-3d.png',
        alt: isEn ? 'Kencana Decorative Ceiling Products' : 'Produk Ceiling Dekoratif Kencana',
        description: isEn
          ? 'Modern 3D corrugated ceiling innovation with high durability and precise installation.'
          : 'Inovasi plafon gelombang 3D modern dengan durabilitas tinggi dan instalasi presisi.'
      },
      {
        id: 'louvre',
        title: isEn ? 'Louvre' : 'Louvre',
        href: '/produk-sub-page-dekoratif-louvre',
        image: '/images/produk-dekoratif/card-louvre.png',
        alt: isEn ? 'Kencana Decorative Louvre Products' : 'Produk Louvre Dekoratif Kencana',
        description: isEn
          ? 'Elegant ventilation grille & facade system for natural airflow and residential aesthetics.'
          : 'Sistem kisi ventilasi & fasad elegan untuk sirkulasi udara dan estetika hunian.'
      },
      {
        id: 'pintu',
        title: isEn ? 'Door' : 'Pintu',
        href: '/produk-sub-dekoratif-pintu-classic',
        image: '/images/produk-dekoratif/card-pintu.png',
        alt: isEn ? 'Kencana Decorative Door Products' : 'Produk Pintu Dekoratif Kencana',
        description: isEn
          ? 'Innovative lightweight steel interior & bathroom doors, termite-proof, and moisture-resistant.'
          : 'Pintu ruangan & kamar mandi baja ringan inovatif, anti rayap, dan tahan kelembapan.'
      },
      {
        id: 'para-para',
        title: isEn ? 'Para-Para' : 'Para-Para',
        href: '/detail-produk-dekoratif-para-para',
        image: '/images/produk-dekoratif/card-para-para.png',
        alt: isEn ? 'Kencana Decorative Para-Para Products' : 'Produk Para-Para Dekoratif Kencana',
        description: isEn
          ? 'Architectural grille profile creating dynamic linear accent effects on ceilings & interiors.'
          : 'Profil kisi arsitektural untuk menciptakan efek garis hidup pada plafon & interior.'
      }
    ]
  })

  const projectBanner = computed<DekoratifProjectBanner>(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore diverse real-world applications of KENCANA decorative products across residential and commercial projects throughout Indonesia.'
        : 'Lihat ragam aplikasi nyata produk dekoratif KENCANA di berbagai proyek hunian, komersial, dan residensial di seluruh Indonesia.',
      href: '/proyek-kencana',
      image: '/images/produk-dekoratif/mask-group-referensi.png',
      alt: isEn ? 'KENCANA Project References' : 'Referensi Proyek KENCANA'
    }
  })

  const projectItems = computed<DekoratifProjectItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'ceiling',
        title: isEn ? 'Ceiling' : 'Ceiling',
        description: isEn
          ? 'Create a minimalist home interior with KENCANA Ceiling. Learn more about this product.'
          : 'Ciptakan Interior Rumah Minimalis dengan KENCANA Ceiling. Lihat selengkapnya tentang produk ini.',
        href: '/berita/ciptakan-interior-rumah-minimalis-dengan-kencana-ceiling',
        image: '/images/produk-dekoratif/proyek-ceiling.jpg',
        icon: 'map'
      },
      {
        id: 'louvre',
        title: isEn ? 'Louvre' : 'Louvre',
        description: isEn
          ? 'Inspired by nature, these colors bring fresh vibrancy to modern dwellings. Learn more about this project.'
          : 'Terinspirasi dari Alam, Warna-warna Ini Ciptakan Kesegaran pada Hunian. Lihat selengkapnya tentang proyek ini.',
        href: '/berita/terinspirasi-dari-alam-warna-warna-ini-ciptakan-kesegaran-pada-hunian',
        image: '/images/produk-dekoratif/proyek-louvre.jpg',
        icon: 'warehouse'
      },
      {
        id: 'pintu-km',
        title: isEn ? 'Bathroom Door' : 'Pintu Kamar Mandi',
        description: isEn
          ? 'The secret to longer-lasting, sturdier bathroom doors. Learn more about this product.'
          : 'Rahasia Pintu Kamar Mandi Lebih Awet dan Kokoh. Lihat selengkapnya tentang produk ini.',
        href: '/berita/pintu-kamar-mandi-kencana-jadi-pelengkap-tampilan-rumah-minimalis',
        image: '/images/produk-dekoratif/proyek-pintu-km.webp',
        icon: 'door'
      },
      {
        id: 'pintu-ruangan',
        title: isEn ? 'Interior Door' : 'Pintu Ruangan',
        description: isEn
          ? 'KENCANA Interior Door: Indonesian aesthetics and durability. Learn more about this project.'
          : 'Pintu Ruangan KENCANA: Estetika dan Durabilitas Karya Anak Bangsa Lihat selengkapnya tentang proyek ini.',
        href: '/berita/pintu-ruangan-kencana-baja-ringan',
        image: '/images/produk-dekoratif/proyek-pintu-ruangan.jpg',
        icon: 'door'
      },
      {
        id: 'para-para',
        title: isEn ? 'Para-Para' : 'Para-Para',
        description: isEn
          ? 'Livelier ceilings with KENCANA Para-Para. Learn more about this project.'
          : 'Plafon Lebih Hidup dengan Para-Para KENCANA. Lihat selengkapnya tentang proyek ini.',
        href: '/berita/plafon-lebih-hidup-dengan-para-para-kencana',
        image: '/images/produk-dekoratif/proyek-para-para.webp',
        icon: 'bars'
      }
    ]
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Decorative Products - Kencana Lightweight Steel Expert'
        : 'Produk Dekoratif - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'Products / Decorative Project References: Ceiling Minimalist Interior, Louvre, Bathroom Doors, Interior Doors, and Kencana Para-Para.'
        : 'Produk / Dekoratif Referensi Proyek Ceiling Ciptakan Interior Rumah Minimalis dengan KENCANA Ceiling. Louvre, Pintu Kamar Mandi, Pintu Ruangan, dan Para-Para Kencana.',
      ogImage: '/images/produk-dekoratif/mask-group-referensi.png',
    }
  })

  return {
    categoryCards,
    projectBanner,
    projectItems,
    seoData
  }
}

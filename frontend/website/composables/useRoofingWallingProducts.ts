export interface RoofingCategoryCard {
  id: string
  title: string
  href: string
  image: string
  alt: string
  description: string
}

export interface RoofingProjectBannerData {
  title: string
  tagline: string
  description: string
  href: string
  image: string
  alt: string
}

export interface RoofingSolutionItem {
  id: string
  title: string
  tagline: string
  description: string
  href: string
  image: string
  badge: string
}

export const useRoofingWallingProducts = () => {
  const categoryCards: RoofingCategoryCard[] = [
    {
      id: 'atap',
      title: 'Atap',
      href: '/produk-roofing-wailling-atap/',
      image: '/assets/roofing-walling/Group-48096732.png',
      alt: 'Produk Atap Baja Ringan Kencana',
      description:
        'Solusi atap baja lapis Zinc-Aluminium berstandar SNI yang kokoh, anti bocor, tahan cuaca ekstrem, dan tahan karat untuk hunian maupun bangunan industri.'
    },
    {
      id: 'genteng',
      title: 'Genteng',
      href: '/sub-produk-roofing-wailling-genteng/',
      image: '/assets/roofing-walling/Group-48096733-1.png',
      alt: 'Produk Genteng Metal Kencana',
      description:
        'Genteng metal inovatif berbobot ringan, estetis, dan presisi tinggi dengan perlindungan termal serta ketahanan superior terhadap korosi.'
    },
    {
      id: 'aksesoris',
      title: 'Aksesoris',
      href: '/sub-produk-roofing-wailling-aksesoris/',
      image: '/assets/roofing-walling/Group-48096614-1.png',
      alt: 'Produk Aksesoris Roofing Kencana',
      description:
        'Komponen pelengkap sistem penutup atap dan dinding meliputi nok, flashing, talang air, insulasi, dan sekrup pengikat bermutu tinggi.'
    }
  ]

  const projectBanner: RoofingProjectBannerData = {
    title: 'Referensi Proyek',
    tagline: 'Portofolio & Inspirasi Arsitektur',
    description:
      'Eksplorasi ragam implementasi produk Roofing & Walling KENCANA® pada berbagai proyek residensial, fasilitas komersial, pergudangan, hingga kawasan industri terkemuka di seluruh Indonesia.',
    href: '/proyek-kencana',
    image: '/assets/roofing-walling/Mask-group-1.png',
    alt: 'Referensi Proyek Roofing & Walling Kencana'
  }

  const solutionItems: RoofingSolutionItem[] = [
    {
      id: 'limasan',
      title: 'Bentuk Atap Limasan & Perisai',
      tagline: 'Karakteristik & Desain Bangunan',
      description:
        'Memahami perbedaan sudut kemiringan, efisiensi aliran air hujan, dan estetika struktur atap limasan versus perisai untuk iklim tropis Indonesia.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/Bentuk-Atap-Limasan-dok.-Instagram.com-@dougsibb.jpg',
      badge: 'Desain Atap'
    },
    {
      id: 'genteng-metal',
      title: 'Perawatan Genteng Metal Pasir',
      tagline: 'Ketahanan & Peredam Suara',
      description:
        'Tips praktis menjaga lapisan butiran pasir genteng metal agar tetap bersih, bebas lumut, dan mempertahankan daya redam panas serta suara hujan lebih awet.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/kondisi-terkini-smkn-1-cileungsi-usai-atap-4-kelas-ambruk-31-siswa-jadi-korban-1757573866631_169.jpg',
      badge: 'Perawatan'
    },
    {
      id: 'rangka-baja',
      title: 'Rangka Baja & Beban Genteng',
      tagline: 'Keamanan Struktur Terjamin',
      description:
        'Perhitungan beban mati dan hidup saat mengintegrasikan penutup atap dengan rangka baja ringan BjLAS G550 agar konstruksi kokoh dan bebas risiko ambruk.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/PICT0374-768x577-1.jpg',
      badge: 'Keamanan Struktur'
    },
    {
      id: 'anti-karat',
      title: 'Perlindungan Anti Karat Zinium®',
      tagline: 'Durabilitas Jangka Panjang',
      description:
        'Teknologi paduan Zinc-Aluminium murni berstandar SNI yang mengunci baja inti dari bahaya korosi, asam hujan, dan paparan polusi lingkungan.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/WhatsApp-Image-2026-03-25-at-10.04.32-1.jpeg',
      badge: 'Mutu Zinium®'
    },
    {
      id: 'ventilasi',
      title: 'Sistem Ventilasi Atap',
      tagline: 'Efisiensi Energi & Suhu Sejuk',
      description:
        'Integrasi ventilator turbin dan celah udara atap untuk membuang udara panas berlebih, menjaga kelembaban stabil, dan menghemat konsumsi energi pendingin ruang.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/metallic-ventilation-system-768x577-1.jpg',
      badge: 'Ventilasi Udara'
    }
  ]

  const seoData = {
    title: 'Produk Roofing & Walling - Kencana Ahlinya Baja Ringan',
    description:
      'Solusi penutup atap, genteng metal, dan aksesoris dinding berkualitas tinggi dari KENCANA®. Kuat, tahan karat, anti bocor, dan dirancang untuk iklim tropis Indonesia.',
    canonical: 'https://kencanaindonesia.co.id/produk-roofing-wailling-2/',
    ogImage: '/assets/roofing-walling/Group-48096732.png'
  }

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}


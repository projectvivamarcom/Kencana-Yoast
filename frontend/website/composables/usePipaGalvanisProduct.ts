export interface PipaVariant {
  id: string
  dimension: string
  name: string
  thickness: string
  length: string
  image: string
  drawingImage: string
  alt: string
  description: string
  bestFor: string
  popular?: boolean
}

export interface PipaFeature {
  icon: string
  title: string
  subtitle?: string
  description: string
}

export interface PipaSpecification {
  label: string
  value: string
  note?: string
}

export interface PipaAccessory {
  name: string
  type: string
  description: string
}

export interface PipaApplication {
  title: string
  subtitle: string
  description: string
}

export const usePipaGalvanisProduct = () => {
  const productInfo = {
    category: 'Struktural',
    title: 'Pipa Hollow Galvanis',
    badge: 'KENCANA® ZINC COATED STEEL',
    tagline: 'Pipa Baja Kotak & Persegi Panjang Berlapis Zinc Anti Karat Mutu Tinggi',
    description:
      'Pipa Hollow Galvanis merupakan pipa berbentuk bulat dan kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc. Lapisan zinc tersebut ditujukan untuk melindungi baja dari korosi sehingga penggunaannya lebih awet. Selain itu, konstruksi baja yang kuat membuat pipa galvanis tahan banting dan tahan lama.',
    quoteHighlight:
      'Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc untuk ketahanan korosi maksimal.',
    heroImage: '/assets/struktural/10-pipa-galvanis.webp',
    showcaseLineup: '/assets/struktural/Group-48096841-1_page-0001-scaled.jpg',
    colorImage: '/assets/struktural/Mask-group-1-5-300x216.png',
    colorName: 'Netral (Silver Metallic Zinc)',
    youtubeId: 'FpJ1VMfHloM',
    youtubeUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM'
  }

  // 6 Authentic Product Sizes from Kencana Factory
  const variants: PipaVariant[] = [
    {
      id: 'pipa-40x60',
      dimension: '40 × 60 mm',
      name: 'Pipa Galvanis 40×60',
      thickness: '0.80 - 2.30 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-40x60.webp',
      drawingImage: '/assets/struktural/Group-48096809-2.png',
      alt: 'Pipa Hollow Galvanis 40x60 Kencana',
      description: 'Dimensi persegi panjang heavy-duty untuk tiang utama kanopi, balok bentang lebar, dan kerangka struktural pemikul beban.',
      bestFor: 'Tiang Kanopi & Balok Utama Konstruksi',
      popular: true
    },
    {
      id: 'pipa-40x40',
      dimension: '40 × 40 mm',
      name: 'Pipa Galvanis 40×40',
      thickness: '0.80 - 2.30 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-40x40.webp',
      drawingImage: '/assets/struktural/Group-48096814-40x40.png',
      alt: 'Pipa Hollow Galvanis 40x40 Kencana',
      description: 'Dimensi kotak simetris kokoh untuk tiang pagar dorong, rangka kanopi sekunder, dan struktur utama pintu gerbang perumahan.',
      bestFor: 'Bingkai Pagar & Rangka Kanopi',
      popular: true
    },
    {
      id: 'pipa-20x40',
      dimension: '20 × 40 mm',
      name: 'Pipa Galvanis 20×40',
      thickness: '0.70 - 1.80 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-20x40.webp',
      drawingImage: '/assets/struktural/Group-48096811.png',
      alt: 'Pipa Hollow Galvanis 20x40 Kencana',
      description: 'Dimensi pipih persegi paling populer untuk jari-jari pagar minimalis, kisi kanopi, teralis pelindung, dan pengisi railing tangga.',
      bestFor: 'Jari-Jari Pagar Minimalis & Teralis',
      popular: true
    },
    {
      id: 'pipa-35x35',
      dimension: '35 × 35 mm',
      name: 'Pipa Galvanis 35×35',
      thickness: '0.65 - 1.80 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-35x35.webp',
      drawingImage: '/assets/struktural/Group-48096813.png',
      alt: 'Pipa Hollow Galvanis 35x35 Kencana',
      description: 'Dimensi medium serbaguna untuk tiang railing tangga, kisi-kisi fasad arsitektur modern, dan kerangka partisi interior.',
      bestFor: 'Tiang Railing Tangga & Kisi Fasad'
    },
    {
      id: 'pipa-20x20',
      dimension: '20 × 20 mm',
      name: 'Pipa Galvanis 20×20',
      thickness: '0.60 - 1.60 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-20x20.webp',
      drawingImage: '/assets/struktural/Group-48096810.png',
      alt: 'Pipa Hollow Galvanis 20x20 Kencana',
      description: 'Dimensi kotak kompak untuk pengisi jeruji pagar, rak etalase toko, kandang ternak, dan kreasi kerajinan interior minimalis.',
      bestFor: 'Jeruji Pengisi & Kerajinan Interior'
    },
    {
      id: 'pipa-15x35',
      dimension: '15 × 35 mm',
      name: 'Pipa Galvanis 15×35',
      thickness: '0.60 - 1.40 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-cutout-15x35.webp',
      drawingImage: '/assets/struktural/Group-48096812.png',
      alt: 'Pipa Hollow Galvanis 15x35 Kencana',
      description: 'Profil ramping estetis untuk kisi-kisi ventilasi udara, list dekoratif fasad, penutup celah, dan aksen arsitektural minimalis.',
      bestFor: 'Kisi Ventilasi & List Fasad Minimalis'
    }
  ]

  // Authentic Technical Specifications from Live Page & SNI
  const specifications: PipaSpecification[] = [
    { label: 'Nama Produk', value: 'Pipa Hollow Galvanis KENCANA®' },
    { label: 'Bahan Material', value: 'Galvanis (Z12)' },
    { label: 'SNI Bahan', value: 'SNI 07-2053-2006' },
    { label: 'Bentuk Profil', value: 'Kotak (Persegi) & Persegi Panjang (Square & Rectangular Tube)' },
    { label: 'Pilihan Ukuran', value: '15×35 | 35×35 | 20×40 | 40×60 | 20×20 | 40×40 mm' },
    { label: 'Rentang Ketebalan', value: '(0.60 – 2.30) mm' },
    { label: 'Panjang Standar', value: '6.000 mm (6,00 Meter per Batang)' },
    { label: 'Radius Sudut (Corner)', value: 'Radius 1 mm (Presisi siku 90° sempurna)' },
    { label: 'Proteksi Sambungan Las', value: 'Ditutup lapisan zinc setara (Perlindungan sama di semua sisi)' },
    { label: 'Warna / Finishing', value: 'Netral (Silver Metallic Zinc Coating)' },
    { label: 'Kuat Tarik (Tensile)', value: '≥ 400 MPa (Baja struktural mutu tinggi)' },
    { label: 'Metode Pengerjaan', value: 'Pengelasan Listrik (MIG/TIG/SMAW), Pemotongan Gerinda, Baut SDS' }
  ]

  // 5 Authentic Features from Live Infographic (Group-48096814-scaled.png)
  const features: PipaFeature[] = [
    {
      icon: 'ShieldCheck',
      title: 'Tahan Korosi',
      subtitle: 'Lapisan Bahan Zinc Murni',
      description: 'Tahan korosi karena dilapisi dengan bahan zinc murni yang melindungi seluruh permukaan luar dan dalam dari kelembapan ekstrem cuaca tropis.'
    },
    {
      icon: 'Layers',
      title: 'Multi-Aplikasi',
      subtitle: 'Konstruksi & Dekoratif',
      description: 'Dapat diaplikasikan untuk berbagai kebutuhan konstruksi struktural (kanopi carport, tiang, gording) maupun kebutuhan dekoratif (pagar, railing, kisi-kisi).'
    },
    {
      icon: 'Ruler',
      title: 'Dimensi & Ketebalan Sesuai',
      subtitle: 'Tidak Tipu-Tipu (0.60 - 2.30 mm)',
      description: 'Dimensi ukuran dan ketebalan yang sesuai dengan spesifikasi tertera. Jaminan ketebalan riil presisi tanpa toleransi negatif tersembunyi.'
    },
    {
      icon: 'Square',
      title: 'Sudut Siku Pipa',
      subtitle: 'Radius Sudut 1 mm',
      description: 'Memiliki dimensi radius sudut 1mm sehingga pipa benar-benar siku 90° sempurna, menjamin sambungan las rapat dan perakitan rangka yang sangat rapi.'
    },
    {
      icon: 'Sparkles',
      title: 'Dilapisi Oleh Zinc Menyeluruh',
      subtitle: 'Proteksi Sambungan Las Setara',
      description: 'Hasil pengelasan sambungan ditutup dengan lapisan zinc yang setara sehingga memberikan perlindungan korosi yang sama merata di semua sisi.'
    }
  ]

  const accessories: PipaAccessory[] = [
    {
      name: 'Baut SDS (Self Drilling Screw) & Dynabolt Kencana',
      type: 'Fastener Pengikat',
      description: 'Baut baja keras berkepala hex dan dynabolt berkualitas untuk penjangkaran tiang hollow ke struktur cor beton atau sambungan bracket.'
    },
    {
      name: 'Penutup Dop Plastik / Karet (End Cap)',
      type: 'Aksesoris Proteksi Rongga',
      description: 'Tutup ujung hollow kedap air untuk mencegah masuknya air hujan, debu, dan sarang serangga ke rongga dalam pipa.'
    },
    {
      name: 'Cold Galvanize Spray / Zinc Rich Primer',
      type: 'Proteksi Pasca Fabrikasi',
      description: 'Cat semprot kaya zinc aktif untuk memulihkan lapisan pelindung anti karat pada bekas titik potong dan sambungan las listrik.'
    }
  ]

  const applications: PipaApplication[] = [
    {
      title: 'Rangka Kanopi Carport & Teras',
      subtitle: 'Struktur Rapi, Kuat & Tahan Cuaca',
      description: 'Kombinasi pipa 40×60 sebagai balok/tiang utama dan pipa 20×40 / 40×40 untuk rangka gording menghasilkan kanopi minimalis bernilai estetika tinggi dan kokoh.'
    },
    {
      title: 'Pagar Minimalis & Pintu Gerbang',
      subtitle: 'Bebas Keropos Bertahun-tahun',
      description: 'Tahan terpaan panas terik dan hujan lebat tanpa cepat keropos, sangat ideal untuk pagar dorong, pagar lipat, dan pintu gerbang perumahan modern.'
    },
    {
      title: 'Railing Tangga & Balkon Pengaman',
      subtitle: 'Presisi Sudut Siku untuk Keamanan',
      description: 'Sudut siku radius 1 mm menghasilkan pegangan tangga dan pembatas balkon yang presisi, lurus sempurna, halus, serta mudah difinishing cat dekoratif.'
    },
    {
      title: 'Partisi Interior & Kerangka Furnitur Industrial',
      subtitle: 'Tren Desain Arsitektur Modern',
      description: 'Banyak diaplikasikan untuk rak etalase toko, rangka meja industrial, kisi ventilasi fasad arsitektural, dan rangka booth pameran.'
    }
  ]

  // SEO metadata without old WordPress domain
  const seoData = {
    title: 'Detail Produk Struktural / Pipa Galvanis - Kencana Ahlinya Baja Ringan',
    description:
      'Pipa Hollow Galvanis KENCANA®. Pipa baja kotak dan persegi panjang berstandar SNI 07-2053-2006 berlapis Zinc Z12 tahan korosi untuk konstruksi kanopi, pagar minimalis, dan dekoratif.',
    canonical: 'http://localhost:3000/products?cat=pipa-galvanis',
    ogImage: '/assets/struktural/10-pipa-galvanis.webp'
  }

  return {
    productInfo,
    variants,
    specifications,
    features,
    accessories,
    applications,
    seoData
  }
}

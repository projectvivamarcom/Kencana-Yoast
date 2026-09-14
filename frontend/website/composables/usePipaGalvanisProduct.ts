export interface PipaVariant {
  id: string
  dimension: string
  name: string
  thickness: string
  length: string
  image: string
  alt: string
  description: string
  bestFor: string
}

export interface PipaFeature {
  icon: string
  title: string
  description: string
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
  const variants: PipaVariant[] = [
    {
      id: 'pipa-40x60',
      dimension: '40 × 60 mm',
      name: 'Pipa Galvanis 40×60',
      thickness: '0.8 - 1.6 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-40x60.png',
      alt: 'Pipa Hollow Galvanis 40x60 Kencana',
      description: 'Dimensi persegi panjang heavy-duty untuk tiang utama kanopi, rangka bentang lebar, dan kerangka struktural utama.',
      bestFor: 'Tiang Kanopi & Balok Utama'
    },
    {
      id: 'pipa-40x40',
      dimension: '40 × 40 mm',
      name: 'Pipa Galvanis 40×40',
      thickness: '0.8 - 1.8 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-40x40.png',
      alt: 'Pipa Hollow Galvanis 40x40 Kencana',
      description: 'Dimensi kotak persegi simetris kokoh untuk tiang pagar, rangka kanopi sekunder, dan struktur penguat pintu gerbang.',
      bestFor: 'Bingkai Pagar & Rangka Kanopi'
    },
    {
      id: 'pipa-35x35',
      dimension: '35 × 35 mm',
      name: 'Pipa Galvanis 35×35',
      thickness: '0.8 - 1.6 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-35x35.png',
      alt: 'Pipa Hollow Galvanis 35x35 Kencana',
      description: 'Dimensi medium serbaguna untuk tiang railing tangga, kisi-kisi fasad, dan kerangka partisi arsitektural.',
      bestFor: 'Railing & Kisi Fasad'
    },
    {
      id: 'pipa-20x40',
      dimension: '20 × 40 mm',
      name: 'Pipa Galvanis 20×40',
      thickness: '0.7 - 1.5 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-20x40.png',
      alt: 'Pipa Hollow Galvanis 20x40 Kencana',
      description: 'Dimensi pipih persegi paling populer untuk jari-jari pagar minimalis, kisi kanopi, dan kisi railing pengaman.',
      bestFor: 'Jari-Jari Pagar & Teralis'
    },
    {
      id: 'pipa-20x20',
      dimension: '20 × 20 mm',
      name: 'Pipa Galvanis 20×20',
      thickness: '0.6 - 1.4 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-20x20.png',
      alt: 'Pipa Hollow Galvanis 20x20 Kencana',
      description: 'Dimensi kotak kompak untuk pengisi jeruji pagar, rak etalase, kandang ternak, dan kreasi kerajinan interior.',
      bestFor: 'Jeruji Pengisi & Kerajinan'
    },
    {
      id: 'pipa-15x35',
      dimension: '15 × 35 mm',
      name: 'Pipa Galvanis 15×35',
      thickness: '0.6 - 1.2 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-galvanis-15x35.png',
      alt: 'Pipa Hollow Galvanis 15x35 Kencana',
      description: 'Profil ramping estetis untuk kisi-kisi ventilasi, list dekoratif, dan penutup celah arsitektural minimalis.',
      bestFor: 'Kisi Ventilasi & List Fasad'
    }
  ]

  const specifications = [
    { label: 'Nama Produk', value: 'Pipa Hollow Galvanis KENCANA®' },
    { label: 'Bahan Material', value: 'Baja Karbon Mutu Tinggi + Lapisan Pelindung Zinc (Galvanis)' },
    { label: 'Bentuk Profil', value: 'Hollow Kotak Persegi & Persegi Panjang (Square & Rectangular Tube)' },
    { label: 'Panjang Standar', value: '6.000 mm (6,0 Meter per Batang)' },
    { label: 'Standar Mutu', value: 'JIS G 3466 / SNI Terkait Presisi Dimensi' },
    { label: 'Kuat Tarik (Tensile)', value: '≥ 400 MPa (Daya Lentur & Tekan Tinggi)' },
    { label: 'Toleransi Sudut', value: 'Presisi Sudut Siku 90° Sempurna' },
    { label: 'Ketahanan Korosi', value: 'Zinc Barrier Coating Tahan Karat Cuaca Tropis' },
    { label: 'Metode Sambungan', value: 'Pengelasan Listrik (MIG / TIG / SMAW) & Baut SDS' }
  ]

  const features: PipaFeature[] = [
    {
      icon: 'ShieldCheck',
      title: 'Anti Karat & Bebas Korosi',
      description: 'Lapisan zinc murni yang merata melindungi permukaan luar dan dalam pipa dari kelembapan ekstrem dan polusi udara tropis.'
    },
    {
      icon: 'Maximize2',
      title: 'Presisi Sudut Siku 90°',
      description: 'Dibuat dengan mesin roll forming berakurasi milimeter, menghasilkan sudut siku presisi yang mempermudah perakitan tanpa melintir.'
    },
    {
      icon: 'Hammer',
      title: 'Kekuatan Struktural Tinggi',
      description: 'Baja padat berdaya dukung tinggi mampu menahan beban lentur, tekanan angin pada kanopi, serta benturan fisik pada pagar.'
    },
    {
      icon: 'Flame',
      title: 'Mudah Dilas & Difabrikasi',
      description: 'Komposisi material stabil memungkinkan proses pengelasan listrik yang rapi, cepat menempel, serta mudah dipotong sesuai desain.'
    }
  ]

  const accessories: PipaAccessory[] = [
    {
      name: 'Penutup Dop Plastik / Karet (End Cap)',
      type: 'Aksesoris Proteksi Tepi',
      description: 'Tutup ujung hollow kedap air untuk mencegah masuknya air hujan dan kotoran ke dalam rongga pipa serta menambah kerapian.'
    },
    {
      name: 'Baut Self Drilling Screw (SDS) & Dynabolt',
      type: 'Fastener Penjangkar',
      description: 'Sekrup baja keras berkepala hex dan dynabolt berkualitas untuk penjangkaran tiang hollow ke pondasi cor beton atau tembok bata.'
    },
    {
      name: 'Fitting Bracket & Plat Sambung Las',
      type: 'Konektor Rangka',
      description: 'Plat siku dan plat flange penumpu untuk memudahkan perakitan sudut kanopi dan engsel pagar dengan kekokohan teruji.'
    }
  ]

  const applications: PipaApplication[] = [
    {
      title: 'Rangka Kanopi Carport & Teras',
      subtitle: 'Modern, Kokoh & Tahan Panas Hujan',
      description: 'Kombinasi pipa 40x60 untuk tiang utama dan 40x40 / 20x40 untuk reng gording menghasilkan kanopi minimalis bernilai estetika tinggi.'
    },
    {
      title: 'Pagar Minimalis & Pintu Gerbang',
      subtitle: 'Ketahanan Karat Bertahun-tahun',
      description: 'Tahan terpaan cuaca luar ruangan tanpa cepat keropos, sangat ideal untuk pagar dorong, pagar lipat, dan pintu gerbang perumahan.'
    },
    {
      title: 'Railing Tangga & Balkon Pengaman',
      subtitle: 'Keamanan Struktur dengan Finishing Halus',
      description: 'Pegangan tangga dan pembatas balkon yang aman, presisi, dan mudah dipadukan dengan cat warna pilihan pemilik hunian.'
    },
    {
      title: 'Kerangka Furnitur & Partisi Industri',
      subtitle: 'Tren Desain Industrial Modern',
      description: 'Banyak diaplikasikan untuk rak etalase toko, rangka meja industrial, partisi pembatas ruangan kafe, dan rangka instalasi pameran.'
    }
  ]

  const seoData = {
    title: 'Detail Produk Struktural Pipa Galvanis - Kencana Ahlinya Baja Ringan',
    description:
      'Pipa Hollow Galvanis KENCANA®. Pipa baja kotak dan persegi panjang berlapis zinc tahan karat untuk konstruksi kanopi, pagar minimalis, dan kerangka arsitektural berstandar mutu tinggi.',
    canonical: 'https://kencanaindonesia.co.id/detail-produk-struktural-pipa-galvanis/',
    ogImage: '/assets/struktural/pipa-galvanis-hero.webp'
  }

  return {
    variants,
    specifications,
    features,
    accessories,
    applications,
    seoData
  }
}


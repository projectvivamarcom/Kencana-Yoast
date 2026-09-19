export interface SubStrukturalProduct {
  id: string
  name: string
  title: string
  subtitle: string
  description: string
  image: string
  alt: string
  badge: string
  specs: string[]
  href: string
}

export interface SubStrukturalExpandingItem {
  id: string
  tag: string
  title: string
  description: string
  image: string
  href: string
}

export interface SubStrukturalCategoryData {
  id: string
  slug: string
  title: string
  badge: string
  heading: string
  description: string
  canonicalUrl: string
  products: SubStrukturalProduct[]
  projectBanner: {
    title: string
    tagline: string
    description: string
    image: string
    href: string
  }
  solutionHeading: string
  solutionDescription: string
  solutionItems: SubStrukturalExpandingItem[]
}

export const subStrukturalCategories: Record<string, SubStrukturalCategoryData> = {
  'rangka-baja-ringan': {
    id: 'rangka-baja-ringan',
    slug: 'rangka-baja-ringan',
    title: 'Rangka Baja Ringan',
    badge: 'KENCANA® TRUSS & RENG SYSTEMS',
    heading: 'Koleksi Rangka Atap Baja Ringan',
    description:
      'Profil kanal C truss dan reng asimetris baja ringan Zinium® G550 berstandar SNI 8399:2017 untuk struktur kuda-kuda rangka atap yang kuat, presisi, anti rayap, dan tahan karat di segala iklim.',
    canonicalUrl: 'https://kencanaindonesia.co.id/produk-struktural-rangkaatap/',
    products: [
      {
        id: 'kanal-c',
        name: 'Kanal C',
        title: 'Kanal C (Truss)',
        subtitle: 'Profil Utama Kuda-Kuda & Batang Tarik/Tekan',
        description:
          'Profil baja ringan Zinium® berkekuatan tarik tinggi G550 dengan rusuk pengaku emboss KENCANA® untuk menopang beban genteng dan angin secara optimal.',
        image: '/assets/struktural/prod-sub-kanal-c.webp',
        alt: 'Kanal C Truss Kencana',
        badge: 'ZINIUM® G550',
        specs: [
          'Kuat Tarik: G550 (5500 kg/cm²)',
          'Standar: SNI 8399:2017 Resmi',
          'Lapisan: AZ 100 / AZ 150 Zinc-Aluminium',
          'Tipe Profil: C75 & C80 Presisi'
        ],
        href: '/detail-produk-struktural-rangka-atap-kanal-c'
      },
      {
        id: 'reng-asimetris',
        name: 'Reng Asimetris',
        title: 'Reng Asimetris',
        subtitle: 'Profil Dudukan Genteng & Penutup Atap',
        description:
          'Profil reng berdesain asimetris presisi untuk tumpuan genteng metal, keramik, maupun tanah liat dengan kuncian sekrup kuat tanpa mudah melintir.',
        image: '/assets/struktural/prod-sub-reng-asimetris.webp',
        alt: 'Reng Asimetris Kencana',
        badge: 'SNI 8399:2017',
        specs: [
          'Bahan: Zinium® High Tensile',
          'Varian: TH 25, TH 30, TH 45',
          'Anti Karat: Bebas Korosi Tropis',
          'Fitur: Sudut Asimetris Kunci Presisi'
        ],
        href: '/detail-produk-struktural-rangka-atap-reng'
      }
    ],
    projectBanner: {
      title: 'Referensi Proyek Rangka Atap',
      tagline: 'Kekuatan Kuda-Kuda di Ratusan Ribu Hunian',
      description:
        'Lihat implementasi struktur kuda-kuda baja ringan KENCANA® pada kawasan perumahan nasional, sekolah, rumah ibadah, dan fasilitas umum di seluruh Nusantara.',
      image: '/assets/struktural/banner-ref-proyek.png',
      href: '/proyek-kencana'
    },
    solutionHeading: 'Keandalan Kuda-Kuda Rangka Atap KENCANA®',
    solutionDescription:
      'Pelajari panduan perhitungan beban, teknik pemotongan presisi, serta pemilihan ketebalan reng dan kanal C yang aman untuk jangka panjang.',
    solutionItems: [
      {
        id: 'sol-atap-1',
        tag: 'Kanal C',
        title: 'Ide Kreasi dari Baja Ringan Kanal C yang Bisa Datangkan Cuan',
        description:
          'Eksplorasi ragam aplikasi kreatif kanal C baja ringan untuk rak bunga, kanopi teras minimalis, dan furnitur workshop fungsional berdaya jual tinggi.',
        image: '/assets/struktural/exp-kanal-c-rak.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-atap-2',
        tag: 'Kanal C',
        title: 'Cara Potong Kanal C Baja Ringan: Lebih Baik Gunting Baja Ringan atau Gerinda?',
        description:
          'Ulasan teknis mengapa memotong baja ringan dengan gunting khusus lebih aman menjaga lapisan pelindung anti karat Zinium® dibandingkan gerinda panas.',
        image: '/assets/struktural/exp-kanal-c-potong.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-atap-3',
        tag: 'Reng Asimetris',
        title: 'Mending Pilih Reng Baja Ringan TH 25, TH 30, atau TH 45?',
        description:
          'Panduan memilih ketebalan reng asimetris yang sesuai dengan bentang kuda-kuda dan berat beban jenis genteng penutup yang digunakan.',
        image: '/assets/struktural/exp-reng-asimetris-th.png',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-atap-4',
        tag: 'Reng Asimetris',
        title: 'Awas, Salah Pilih Material Atap Bisa Bikin "Rumah Kebanjiran"',
        description:
          'Pentingnya presisi elevasi kemiringan atap dan kestabilan reng untuk mencegah air hujan meluap ke bawah celah genteng saat hujan deras.',
        image: '/assets/struktural/exp-reng-asimetris-kebanjiran.jpg',
        href: '/proyek-kencana'
      }
    ]
  },

  'rangka-baja-berat': {
    id: 'rangka-baja-berat',
    slug: 'rangka-baja-berat',
    title: 'Rangka Baja Berat',
    badge: 'KENCANA® HEAVY STRUCTURAL STEEL',
    heading: 'Koleksi Rangka Baja Berat Struktural',
    description:
      'Material baja struktural profil tebal bermutu tinggi untuk konstruksi bentang lebar industri, pergudangan modern, pabrik, kanopi komersial, dan bangunan bertingkat.',
    canonicalUrl: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-baja-berat/',
    products: [
      {
        id: 'kanalum',
        name: 'Kanalum',
        title: 'Kanalum (Kanal C Berat)',
        subtitle: 'Baja Ringan Profil Tebal Tahan Karat Tanpa Cat',
        description:
          'Inovasi profil kanal berdimensi tebal berlapis pelindung Zinium® siap pakai tanpa perlu biaya dan waktu pengecatan anti karat tambahan di proyek.',
        image: '/assets/struktural/prod-sub-kanalum.webp',
        alt: 'Kanalum Kencana',
        badge: 'ZINIUM® COATING',
        specs: [
          'Finishing: Siap Pasang Tanpa Cat',
          'Ketahanan: Tahan Korosi Ekstrem',
          'Aplikasi: Rangka Gudang & Kanopi',
          'Efisiensi: Hemat Biaya & Waktu Pengerjaan'
        ],
        href: '/detail-produk-struktural-baja-berat-kanalum'
      },
      {
        id: 'cnp-baja',
        name: 'CNP Baja Hitam',
        title: 'CNP Baja Hitam',
        subtitle: 'Profil C Kanal Konstruksi Industri',
        description:
          'Profil baja kanal C hitam struktural berstandar SNI untuk gording atap, tiang rangka, dan balok sekunder konstruksi pergudangan bentang lebar.',
        image: '/assets/struktural/prod-sub-cnp-baja.webp',
        alt: 'CNP Baja Hitam Kencana',
        badge: 'SNI INDUSTRI',
        specs: [
          'Bahan: Mild Steel Struktural Kokoh',
          'Standar: Toleransi Presisi SNI',
          'Varian: Beragam Dimensi Standar',
          'Karakteristik: Kuat Menerima Beban Berat'
        ],
        href: '/detail-produk-struktural-baja-berat-cnp-baja-hitam'
      },
      {
        id: 'wide-flange',
        name: 'Wide Flange (WF)',
        title: 'Wide Flange (WF)',
        subtitle: 'Balok Struktural Utama Konstruksi Bertingkat',
        description:
          'Profil baja Wide Flange (WF / I-Beam) berdaya dukung lentur tinggi untuk kolom utama, balok transfer, dan struktur portal bentang lebar.',
        image: '/assets/struktural/prod-sub-wide-flange.webp',
        alt: 'Wide Flange Kencana',
        badge: 'HEAVY DUTY',
        specs: [
          'Profil: Wide Flange Beam Struktural',
          'Daya Tahan: Momen & Lentur Maksimal',
          'Aplikasi: Kolom & Balok Utama Gedung',
          'Kualitas: Sertifikasi Pabrik Tepercaya'
        ],
        href: '/detail-produk-struktural-baja-berat-wide-flange'
      }
    ],
    projectBanner: {
      title: 'Referensi Proyek Struktur Baja Berat',
      tagline: 'Kekuatan Konstruksi Industri & Komersial',
      description:
        'Portofolio pemasangan konstruksi baja berat KENCANA® pada gedung pergudangan logistik, pabrik manufaktur, dan sarana komersial di seluruh Indonesia.',
      image: '/assets/struktural/banner-ref-proyek.png',
      href: '/proyek-kencana'
    },
    solutionHeading: 'Keunggulan Baja Berat & Kanalum KENCANA®',
    solutionDescription:
      'Solusi efisiensi waktu konstruksi dan ketahanan korosi pada struktur bentang lebar tanpa repot proses pengecatan berulang.',
    solutionItems: [
      {
        id: 'sol-berat-1',
        tag: 'Kanalum',
        title: 'Lebih Praktis Tanpa Pengecatan, Kanalum KENCANA Bantu Lindungi Rangka dari Karat',
        description:
          'Analisis efisiensi biaya proyek hingga puluhan juta rupiah berkat lapisan anti korosi terpasang dari pabrik tanpa perlu cat meni primer.',
        image: '/assets/struktural/exp-kanalum-praktis.jpg',
        href: '/proyek-kencana'
      }
    ]
  },

  'rangka-partisi': {
    id: 'rangka-partisi',
    slug: 'rangka-partisi',
    title: 'Rangka Partisi',
    badge: 'KENCANA® DRYWALL & PARTITION SYSTEMS',
    heading: 'Koleksi Sistem Rangka Partisi Dinding',
    description:
      'Sistem rangka metal stud vertikal dan U-runner horizontal presisi tinggi untuk penyekat ruangan interior papan gypsum dan papan semen yang rata, kokoh, dan tahan api.',
    canonicalUrl: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-partisi/',
    products: [
      {
        id: 'metal-stud',
        name: 'Metal Stud',
        title: 'Metal Stud',
        subtitle: 'Rangka Tiang Vertikal Dinding Partisi',
        description:
          'Profil metal stud berbobot ringan dengan lubang utilitas kabel/pipa terintegrasi dan rusuk pengaku knurling untuk cengkeraman sekrup gypsum yang kuat.',
        image: '/assets/struktural/prod-sub-metal-stud.webp',
        alt: 'Metal Stud Kencana',
        badge: 'ZINIUM® SNI',
        specs: [
          'Lubang Utilitas: Jalur Kabel & Pipa Rapi',
          'Knurling: Sekrup Tidak Mudah Meleset',
          'Ketahanan: Anti Rayap & Tahan Api',
          'Akurasi: Siku 90° Tegak Lurus'
        ],
        href: '/detail-produk-struktural-rangka-partisi-metal-stud'
      },
      {
        id: 'u-runner',
        name: 'U Runner',
        title: 'U Runner',
        subtitle: 'Rangka Bantalan Horizontal Lantai & Plafon',
        description:
          'Profil penuntun berbentuk U presisi sebagai dudukan atas dan bawah tiang metal stud agar dinding sekat kokoh, rata, dan lurus sempurna.',
        image: '/assets/struktural/prod-sub-u-runner.webp',
        alt: 'U Runner Kencana',
        badge: 'PRESISI TINGGI',
        specs: [
          'Bentuk: Kanal U Presisi Milimeter',
          'Pemasangan: Cepat & Mudah Dirakit',
          'Pasangan: Kompatibel Metal Stud Kencana',
          'Bahan: Baja Lapis Seng-Aluminium Anti Karat'
        ],
        href: '/detail-produk-struktural-rangka-partisi-urunner'
      }
    ],
    projectBanner: {
      title: 'Referensi Proyek Partisi Ruangan',
      tagline: 'Solusi Dinding Interior Modern & Fleksibel',
      description:
        'Implementasi sistem rangka partisi KENCANA® pada gedung perkantoran multinasional, rumah sakit, perhotelan, dan apartemen bertingkat.',
      image: '/assets/struktural/banner-ref-proyek.png',
      href: '/proyek-kencana'
    },
    solutionHeading: 'Inovasi Dinding Partisi KENCANA®',
    solutionDescription:
      'Solusi penyekat interior cepat pasang yang kedap suara, tahan api, dan kokoh dengan pengaku struktural emboss berteknologi tinggi.',
    solutionItems: [
      {
        id: 'sol-partisi-1',
        tag: 'U Runner & Metal Stud',
        title: 'Cara Memilih Baja Ringan untuk Sekat Ruangan yang Bagus, Awet dan Ekonomis!',
        description:
          'Tips memilih ketebalan rangka partisi drywall dan susunan jarak stud vertikal untuk menghasilkan dinding partisi yang kokoh dan tidak bergetar.',
        image: '/assets/struktural/exp-partisi-sekat.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-partisi-2',
        tag: 'U Runner',
        title: 'Bukan Hanya untuk Branding, Rusuk Pengaku pada Produk KENCANA® Bisa Cegah Bangunan Ambruk?',
        description:
          'Pembuktian laboratorium mengenai fungsi rusuk pengaku embossing Kencana dalam mendongkrak momen inersia dan kekakuan struktural rangka.',
        image: '/assets/struktural/exp-partisi-rusuk.jpg',
        href: '/proyek-kencana'
      }
    ]
  },

  'rangka-plafon': {
    id: 'rangka-plafon',
    slug: 'rangka-plafon',
    title: 'Rangka Plafon',
    badge: 'KENCANA® CEILING FRAMING SYSTEMS',
    heading: 'Koleksi Sistem Rangka Hollow & Plafon',
    description:
      'Profil hollow plafon, wall angle, shadow line, dan furing system modular Zinium® bebas lendut untuk struktur gantungan plafon rumah dan gedung yang rapi, presisi, dan kokoh.',
    canonicalUrl: 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-plafon/',
    products: [
      {
        id: 'hollow-plafon',
        name: 'Hollow Plafon',
        title: 'Hollow Plafon',
        subtitle: 'Rangka Batang Utama Penggantung Plafon',
        description:
          'Hollow baja ringan tahan karat dengan motif emboss pengaku gelombang KENCANA® untuk bidang plafon yang rata dan bebas gelombang melendut.',
        image: '/assets/struktural/prod-sub-plafon-hollow.webp',
        alt: 'Hollow Plafon Kencana',
        badge: 'ZINIUM® SNI',
        specs: [
          'Ukuran: 20x40 & 40x40',
          'Emboss: Rusuk Pengaku Gelombang Paten',
          'Ketahanan: Anti Rayap & Korosi Tropis',
          'Kelebihan: Bobot Ringan Berdaya Dukung Kuat'
        ],
        href: '/detail-produk-struktural-rangka-plafon-hollow'
      },
      {
        id: 'wall-angle',
        name: 'Wall Angle',
        title: 'Wall Angle',
        subtitle: 'Siku Penumpu Tepi Dinding Plafon',
        description:
          'Profil siku L berdimensi presisi sebagai penumpu keliling hollow plafon pada tepi dinding bata/gypsum untuk kerapian sambungan perimeter.',
        image: '/assets/struktural/prod-sub-plafon-wall-angle.webp',
        alt: 'Wall Angle Kencana',
        badge: 'PERIMETER SIKU',
        specs: [
          'Bahan: Zinium® Tahan Karat',
          'Bentuk: Siku L Presisi 90°',
          'Fungsi: Dudukan Tepi Keliling Dinding',
          'Finishing: Rapi Tanpa Celah'
        ],
        href: '/detail-produk-struktural-rangka-plafon-wall-angle'
      },
      {
        id: 'shadow-line',
        name: 'Shadow Line',
        title: 'Shadow Line',
        subtitle: 'Profil Tali Air Plafon Minimalis Modern',
        description:
          'Profil Z khusus untuk menciptakan efek tali air (shadow gap) elegan dan modern pada batas pertemuan plafon dengan dinding tanpa retak rambut.',
        image: '/assets/struktural/prod-sub-plafon-shadow-line.webp',
        alt: 'Shadow Line Kencana',
        badge: 'ARSITEKTURAL',
        specs: [
          'Desain: Efek Bayangan Tali Air Modern',
          'Kerapian: Mencegah Retak Sudut Perimeter',
          'Aplikasi: Interior Mewah & Minimalis',
          'Instalasi: Cepat & Simetris'
        ],
        href: '/detail-produk-struktural-rangka-atap-shadow-line'
      },
      {
        id: 'furing-system',
        name: 'Furing System',
        title: 'Furing System',
        subtitle: 'Sistem Rangka Plafon Modular Cepat Pasang',
        description:
          'Sistem rangka gantung plafon modular menggunakan klip suspensi interlock untuk efisiensi kecepatan pasang maksimal pada proyek gedung bertingkat.',
        image: '/assets/struktural/prod-sub-plafon-furing.webp',
        alt: 'Furing System Kencana',
        badge: 'MODULAR SYSTEM',
        specs: [
          'Sistem: Klip Kuncian Interlock Otomatis',
          'Efisiensi: Hemat 40% Waktu Pasang',
          'Leveling: Presisi Bidang Datar Sempurna',
          'Beban: Distribusi Beban Merata'
        ],
        href: '/detail-produk-struktural-rangka-plafon-furing'
      }
    ],
    projectBanner: {
      title: 'Referensi Proyek Rangka Plafon',
      tagline: 'Kerapian Interior di Ribuan Proyek Indonesia',
      description:
        'Ragam aplikasi hollow plafon dan furing system KENCANA® pada ballroom hotel, pusat perbelanjaan, rumah sakit, dan perumahan modern.',
      image: '/assets/struktural/banner-ref-proyek.png',
      href: '/proyek-kencana'
    },
    solutionHeading: 'Solusi Plafon Rapi, Rata, & Anti Letoy',
    solutionDescription:
      'Teknik pemasangan sambungan cross joint hollow, trik tali air shadow line, dan perbandingan efisiensi furing system modular.',
    solutionItems: [
      {
        id: 'sol-plafon-1',
        tag: 'Shadow Line',
        title: 'KENCANA Luncurkan Produk-produk Inovatif di Usianya yang ke-34 Tahun',
        description:
          'Inovasi profil arsitektural shadow line Kencana yang memadukan estetika modern minimalis dengan kemudahan pemasangan kontraktor interior.',
        image: '/assets/struktural/exp-plafon-shadow.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-plafon-2',
        tag: 'Wall Angle',
        title: 'Ukuran Hollow Baja Ringan yang Pas Supaya Plafon Tidak Mudah Meleyot',
        description:
          'Panduan menghitung modul jarak gantungan hollow 60x60 cm vs 60x120 cm sesuai ketebalan papan gypsum 9mm atau 12mm.',
        image: '/assets/struktural/exp-plafon-wall-angle.png',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-plafon-3',
        tag: 'Hollow',
        title: 'Kenali Jenis Sambungan pada Hollow Baja Ringan, Plafon Gak Mudah Letoy!',
        description:
          'Pentingnya teknik sambungan cross joint dan sekrup SDS berkualitas agar sambungan tidak longgar saat terjadi pemuaian suhu.',
        image: '/assets/struktural/exp-plafon-sambungan.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-plafon-4',
        tag: 'Furing',
        title: 'Furing System KENCANA: Inovasi Sistem Rangka Plafon untuk Dukung Pembangunan Modern',
        description:
          'Bagaimana sistem suspensi batang kawat rod dan klip furing memangkas durasi pengerjaan interior hingga 40% pada gedung bertingkat.',
        image: '/assets/struktural/exp-plafon-furing-modern.jpg',
        href: '/proyek-kencana'
      }
    ]
  },

  'struktural-decking': {
    id: 'struktural-decking',
    slug: 'struktural-decking',
    title: 'Struktural Decking',
    badge: 'KENCANA® COMPOSITE FLOOR DECK SYSTEMS',
    heading: 'Koleksi Floor Decking & Pelat Lantai Komposit',
    description:
      'Plat lantai baja komposit (Floor Deck / Bondek) pengganti bekisting kayu tradisional untuk efisiensi waktu dan biaya pengecoran pelat beton bertingkat yang kokoh berstandar SNI.',
    canonicalUrl: 'https://kencanaindonesia.co.id/produk-sub-struktural-struktural-decking/',
    products: [
      {
        id: 'ecodeck',
        name: 'Ecodeck',
        title: 'Ecodeck (Floor Deck)',
        subtitle: 'Floordeck Profil Gelombang Efisien & Ekonomis',
        description:
          'Plat baja gelombang komposit berprofil khusus dengan embos kuncian beton untuk memperkuat daya lekat plat terhadap beton cor lantai bertingkat.',
        image: '/assets/struktural/prod-sub-decking-ecodeck.webp',
        alt: 'Ecodeck Floor Deck Kencana',
        badge: 'HEMAT BETON',
        specs: [
          'Bahan: Baja Zinium® Berkekuatan Tinggi',
          'Fungsi: Bekisting Tetap & Tulangan Bawah',
          'Efisiensi: Mengurangi Volume Cor Beton',
          'Keamanan: Tahan Getaran & Kuat Beban'
        ],
        href: '/detail-produk-struktural-struktural-decking-ecodeck'
      },
      {
        id: 'ecodeck-nt',
        name: 'Ecodeck NT',
        title: 'Ecodeck NT',
        subtitle: 'Floordeck Non-Tensile Konstruksi Fleksibel',
        description:
          'Varian floordeck ekonomis untuk kebutuhan lantai mezanin residensial, ruko, dan bangunan komersial berbeban menengah.',
        image: '/assets/struktural/prod-sub-decking-ecodeck-nt.webp',
        alt: 'Ecodeck NT Kencana',
        badge: 'RESIDENSIAL & RUKO',
        specs: [
          'Aplikasi: Lantai 2 Rumah & Ruko',
          'Pemasangan: Tanpa Perancah Kayu Rumit',
          'Bahan: Baja Lapis Seng Tahan Karat',
          'Kekuatan: Daya Lekat Optimal'
        ],
        href: '/detail-produk-struktural-struktural-decking-ecodeck-nt'
      },
      {
        id: 'kf-620',
        name: 'KF 620',
        title: 'KF 620',
        subtitle: 'Floordeck Bentang Lebar Beban Berat',
        description:
          'Profil floor deck berdaya dukung tinggi dengan profil kuncian rusuk kokoh untuk bentang balok yang lebih lebar pada proyek gedung bertingkat tinggi.',
        image: '/assets/struktural/prod-sub-decking-kf620.webp',
        alt: 'KF 620 Floordeck Kencana',
        badge: 'HEAVY DUTY FLOOR',
        specs: [
          'Lebar Efektif: 620 mm',
          'Profil: Kuncian Rusuk Dalam',
          'Aplikasi: High Rise Building & Pabrik',
          'Standar: Lulus Pengujian Beban Struktur'
        ],
        href: '/detail-produk-struktural-struktural-decking-kf-620'
      },
      {
        id: 'end-stop',
        name: 'End Stop',
        title: 'End Stop',
        subtitle: 'Pelat Penutup Ujung Cor Floordeck',
        description:
          'Pelat penutup tepi floordeck untuk menahan cairan semen beton agar tidak tumpah ke celah balok saat proses pengecoran lantai.',
        image: '/assets/struktural/prod-sub-decking-endstop.webp',
        alt: 'End Stop Floordeck Kencana',
        badge: 'AKSESORIS COR',
        specs: [
          'Fungsi: Penahan Spesi Cor Beton Basah',
          'Material: Baja Galvanis Presisi',
          'Instalasi: Cepat Terpasang di Ujung Gelombang',
          'Kebersihan: Hasil Tepi Cor Rapi'
        ],
        href: '/detail-produk-struktural-struktural-decking-endstop'
      },
      {
        id: 'wire-mesh',
        name: 'Wire Mesh',
        title: 'Wire Mesh',
        subtitle: 'Jaring Baja Las Tulangan Pelat Beton',
        description:
          'Jaring kawat baja ulir bermutu tinggi yang dilas secara elektrik untuk tulangan atas susut pelat lantai beton cor.',
        image: '/assets/struktural/prod-sub-decking-wiremesh.webp',
        alt: 'Wire Mesh Kencana',
        badge: 'SNI 07-0663',
        specs: [
          'Bahan: Kawat Baja Mutu Tinggi U-50',
          'Proses: Electrical Spot Welding Presisi',
          'Kekuatan: Homogen & Spasi Akurat',
          'Standar: Standar Nasional Indonesia'
        ],
        href: '/detail-produk-struktural-struktural-decking-wiremesh'
      }
    ],
    projectBanner: {
      title: 'Referensi Proyek Struktural Decking',
      tagline: 'Efisiensi Cor Lantai Bertingkat Tanpa Bekisting',
      description:
        'Penerapan floor decking KENCANA® pada proyek apartemen, rumah sakit, pusat perbelanjaan, dan ribuan rumah tinggal 2 lantai di Nusantara.',
      image: '/assets/struktural/banner-ref-proyek.png',
      href: '/proyek-kencana'
    },
    solutionHeading: 'Inovasi Pengecoran Lantai Cepat & Hemat',
    solutionDescription:
      'Solusi pembangunan lantai bertingkat tanpa bekisting kayu konvensional, hemat volume cor semen, dan selesai lebih cepat.',
    solutionItems: [
      {
        id: 'sol-deck-1',
        tag: 'Ecodeck',
        title: 'Bangun Rumah Tumbuh 2 Lantai dengan Ecodeck KENCANA®, Solusi Cerdas untuk Hemat Dana',
        description:
          'Strategi menghemat biaya struktur hingga 30% pada rumah bertumbuh dengan mengombinasikan balok baja dan floordeck Ecodeck.',
        image: '/assets/struktural/exp-decking-rumah-tumbuh.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-deck-2',
        tag: 'Ecodeck',
        title: 'Bangun Lantai 2 Tanpa Bekisting, Emang Bisa?',
        description:
          'Kelebihan floordeck yang berfungsi ganda sebagai bekisting tetap sekaligus tulangan bawah pelat lantai beton bertingkat.',
        image: '/assets/struktural/exp-decking-lantai-dua.jpg',
        href: '/proyek-kencana'
      },
      {
        id: 'sol-deck-3',
        tag: 'Ecodeck',
        title: 'Kenalan dengan Floordeck Baja Ringan: Solusi Cerdas untuk Tambah Kekuatan pada Struktur Dek Lantai',
        description:
          'Bagaimana rusuk gelombang dan embos kuncian mekanik meningkatkan kapasitas dukung beban hidup dan beban mati lantai beton.',
        image: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
        href: '/proyek-kencana'
      }
    ]
  }
}

export const useSubStrukturalProducts = (categoryId?: string) => {
  const normalizedId = (categoryId || 'rangka-baja-ringan').toLowerCase()
  const currentCategory = subStrukturalCategories[normalizedId] || subStrukturalCategories['rangka-baja-ringan']

  return {
    category: currentCategory,
    allCategories: subStrukturalCategories,
    getCategoryById: (id: string) => subStrukturalCategories[id] || null
  }
}


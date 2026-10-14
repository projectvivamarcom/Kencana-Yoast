import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  canonicalUrl?: string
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

export const useSubStrukturalProducts = (categoryId?: string) => {
  const { locale } = useI18n()

  const categories = computed<Record<string, SubStrukturalCategoryData>>(() => {
    const isEn = locale.value === 'en'

    return {
      'rangka-baja-ringan': {
        id: 'rangka-baja-ringan',
        slug: 'rangka-baja-ringan',
        title: isEn ? 'Lightweight Steel Truss' : 'Rangka Baja Ringan',
        badge: 'KENCANA TRUSS & RENG SYSTEMS',
        heading: isEn ? 'Lightweight Steel Roof Truss Collection' : 'Koleksi Rangka Atap Baja Ringan',
        description: isEn
          ? 'C-channel truss profiles and Zinium G550 asymmetrical battens adhering to SNI 8399:2017 for roof truss structures that are sturdy, precise, termite-proof, and corrosion-resistant in all climates.'
          : 'Profil kanal C truss dan reng asimetris baja ringan Zinium G550 berstandar SNI 8399:2017 untuk struktur kuda-kuda rangka atap yang kuat, presisi, anti rayap, dan tahan karat di segala iklim.',
        products: [
          {
            id: 'kanal-c',
            name: 'Kanal C',
            title: 'Kanal C (Truss)',
            subtitle: isEn ? 'Primary Truss Profile & Chord Members' : 'Profil Utama Kuda-Kuda & Batang Tarik/Tekan',
            description: isEn
              ? 'Zinium high tensile strength G550 steel profile with KENCANA stiffening emboss to withstand roof tile loads and wind forces optimally.'
              : 'Profil baja ringan Zinium berkekuatan tarik tinggi G550 dengan rusuk pengaku emboss KENCANA untuk menopang beban genteng dan angin secara optimal.',
            image: '/assets/struktural/card-clean-kanal-c.png',
            alt: isEn ? 'Kencana C-Channel Truss' : 'Kanal C Truss Kencana',
            badge: 'ZINIUM G550',
            specs: isEn
              ? ['Length: 6 m', 'Thickness: 0.45 - 1.00 mm', 'Profiles: C80, C75, C75 Classic', 'Material: G 550 (SNI)']
              : ['Panjang: 6 m', 'Ketebalan: 0.45 - 1.00 mm', 'Profil: C80, C75, C75 Klasik', 'Material: G 550 (SNI)'],
            href: '/detail-produk-struktural-rangka-atap-kanal-c'
          },
          {
            id: 'reng-asimetris',
            name: 'Reng Asimetris',
            title: isEn ? 'Asymmetrical Batten' : 'Reng Asimetris',
            subtitle: isEn ? 'Roof Tile & Covering Support Profile' : 'Profil Dudukan Genteng & Penutup Atap',
            description: isEn
              ? 'Precision asymmetrical batten profile for metal, ceramic, and clay tile seating with strong screw grip without twisting.'
              : 'Profil reng berdesain asimetris presisi untuk tumpuan genteng metal, keramik, maupun tanah liat dengan kuncian sekrup kuat tanpa mudah melintir.',
            image: '/assets/struktural/card-clean-reng-asimetris.png',
            alt: isEn ? 'Kencana Asymmetrical Batten' : 'Reng Asimetris Kencana',
            badge: 'SNI 8399:2017',
            specs: isEn
              ? ['Length: 6 m', 'Thickness: 0.35 - 0.50 mm', 'Variants: TH 25, TH 30, TH 45', 'Material: G 550 (SNI)']
              : ['Panjang: 6 m', 'Ketebalan: 0.35 - 0.50 mm', 'Varian: TH 25, TH 30, TH 45', 'Material: G 550 (SNI)'],
            href: '/detail-produk-struktural-rangka-atap-reng'
          }
        ],
        projectBanner: {
          title: isEn ? 'Roof Truss Project References' : 'Referensi Proyek Rangka Atap',
          tagline: isEn ? 'Truss Strength Across Hundreds of Thousands of Homes' : 'Kekuatan Kuda-Kuda di Ratusan Ribu Hunian',
          description: isEn
            ? 'See implementations of KENCANA light steel roof trusses across national residential estates, schools, places of worship, and public facilities.'
            : 'Lihat implementasi struktur kuda-kuda baja ringan KENCANA pada kawasan perumahan nasional, sekolah, rumah ibadah, dan fasilitas umum di seluruh Nusantara.',
          image: '/assets/struktural/banner-ref-proyek.png',
          href: '/proyek-kencana'
        },
        solutionHeading: isEn ? 'Reliability of KENCANA Roof Trusses' : 'Keandalan Kuda-Kuda Rangka Atap KENCANA',
        solutionDescription: isEn
          ? 'Learn load calculation guides, precision cutting techniques, and safe batten and C-channel thickness selection.'
          : 'Pelajari panduan perhitungan beban, teknik pemotongan presisi, serta pemilihan ketebalan reng dan kanal C yang aman untuk jangka panjang.',
        solutionItems: [
          {
            id: 'sol-atap-1',
            tag: 'Kanal C',
            title: isEn ? 'Creative Light Steel C-Channel Ideas for Functional Projects' : 'Ide Kreasi dari Baja Ringan Kanal C yang Bisa Datangkan Cuan',
            description: isEn
              ? 'Explore creative light steel C-channel applications for flower racks, minimalist porch canopies, and workshop furniture.'
              : 'Eksplorasi ragam aplikasi kreatif kanal C baja ringan untuk rak bunga, kanopi teras minimalis, dan furnitur workshop fungsional berdaya jual tinggi.',
            image: '/assets/struktural/exp-kanal-c-rak.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-atap-2',
            tag: 'Kanal C',
            title: isEn ? 'How to Cut Light Steel C-Channels: Snips or Grinder?' : 'Cara Potong Kanal C Baja Ringan: Lebih Baik Gunting Baja Ringan atau Gerinda?',
            description: isEn
              ? 'Technical review of why cutting with specialized steel snips preserves the Zinium anti-corrosion coating compared to abrasive heat grinders.'
              : 'Ulasan teknis mengapa memotong baja ringan dengan gunting khusus lebih aman menjaga lapisan pelindung anti karat Zinium dibandingkan gerinda panas.',
            image: '/assets/struktural/exp-kanal-c-potong.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-atap-3',
            tag: 'Reng Asimetris',
            title: isEn ? 'Choosing Light Steel Batten TH 25, TH 30, or TH 45?' : 'Mending Pilih Reng Baja Ringan TH 25, TH 30, atau TH 45?',
            description: isEn
              ? 'Guide for selecting the right asymmetrical batten thickness based on truss spacing and roof tile weight.'
              : 'Panduan memilih ketebalan reng asimetris yang sesuai dengan bentang kuda-kuda dan berat beban jenis genteng penutup yang digunakan.',
            image: '/assets/struktural/exp-reng-asimetris-th.png',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-atap-4',
            tag: 'Reng Asimetris',
            title: isEn ? 'Beware: Wrong Roof Material Selection Can Cause Leakage' : 'Awas, Salah Pilih Material Atap Bisa Bikin "Rumah Kebanjiran"',
            description: isEn
              ? 'The importance of precise roof pitch elevation and batten stability to prevent heavy rain from seeping under tile overlaps.'
              : 'Pentingnya presisi elevasi kemiringan atap dan kestabilan reng untuk mencegah air hujan meluap ke bawah celah genteng saat hujan deras.',
            image: '/assets/struktural/exp-reng-asimetris-kebanjiran.jpg',
            href: '/proyek-kencana'
          }
        ]
      },

      'rangka-baja-berat': {
        id: 'rangka-baja-berat',
        slug: 'rangka-baja-berat',
        title: isEn ? 'Heavy Structural Steel' : 'Rangka Baja Berat',
        badge: 'KENCANA HEAVY STRUCTURAL STEEL',
        heading: isEn ? 'Heavy Structural Steel Collection' : 'Koleksi Rangka Baja Berat Struktural',
        description: isEn
          ? 'Heavy-gauge high-grade structural steel for industrial wide spans, modern warehouses, factories, commercial canopies, and multi-story buildings.'
          : 'Material baja struktural profil tebal bermutu tinggi untuk konstruksi bentang lebar industri, pergudangan modern, pabrik, kanopi komersial, dan bangunan bertingkat.',
        products: [
          {
            id: 'kanalum',
            name: 'Kanalum',
            title: 'Kanalum (Kanal C Berat)',
            subtitle: isEn ? 'Thick Gauge Rust-Resistant Steel Without Paint' : 'Baja Ringan Profil Tebal Tahan Karat Tanpa Cat',
            description: isEn
              ? 'Thick-gauge channel innovation with factory Zinium protective coating ready to use without extra anti-corrosion painting costs and time.'
              : 'Inovasi profil kanal berdimensi tebal berlapis pelindung Zinium siap pakai tanpa perlu biaya dan waktu pengecatan anti karat tambahan di proyek.',
            image: '/assets/struktural/card-clean-kanalum.png',
            alt: isEn ? 'Kencana Kanalum' : 'Kanalum Kencana',
            badge: 'ZINIUM COATING',
            specs: isEn
              ? ['Length: 6 m', 'Thickness: 1.00 - 2.25 mm', 'Coating: Hot-Dip 100 g/m²', 'Dimensions: C 100 to C 150']
              : ['Panjang: 6 m', 'Ketebalan: 1.00 - 2.25 mm', 'Lapisan: Hot-Dip 100 g/m²', 'Dimensi: C 100 s/d C 150'],
            href: '/detail-produk-struktural-baja-berat-kanalum'
          },
          {
            id: 'cnp-baja',
            name: 'CNP Baja Hitam',
            title: 'CNP Baja Hitam',
            subtitle: isEn ? 'Industrial Construction C-Channel' : 'Profil C Kanal Konstruksi Industri',
            description: isEn
              ? 'SNI-certified black steel C-channel for roof purlins, framing columns, and secondary beams in wide-span warehouse construction.'
              : 'Profil baja kanal C hitam struktural berstandar SNI untuk gording atap, tiang rangka, dan balok sekunder konstruksi pergudangan bentang lebar.',
            image: '/assets/struktural/card-clean-cnp-baja.png',
            alt: isEn ? 'Kencana Black Steel CNP' : 'CNP Baja Hitam Kencana',
            badge: 'SNI INDUSTRI',
            specs: isEn
              ? ['Dimensions: C 100x50 | C 125x50 | C 150x50 mm', 'Thickness: 1.75 - 2.50 mm']
              : ['Dimensi: C 100x50 | C 125x50 | C 150x50 mm', 'Ketebalan: 1.75 - 2.50 mm'],
            href: '/detail-produk-struktural-baja-berat-cnp-baja-hitam'
          },
          {
            id: 'wide-flange',
            name: 'Wide Flange (WF)',
            title: 'Wide Flange (WF)',
            subtitle: isEn ? 'Primary Structural Beam for Multi-Story Construction' : 'Balok Struktural Utama Konstruksi Bertingkat',
            description: isEn
              ? 'Wide Flange (WF / I-Beam) steel profile with high flexural strength for main columns, transfer girders, and wide-span portal frames.'
              : 'Profil baja Wide Flange (WF / I-Beam) berdaya dukung lentur tinggi untuk kolom utama, balok transfer, dan struktur portal bentang lebar.',
            image: '/assets/struktural/card-clean-wide-flange.png',
            alt: isEn ? 'Kencana Wide Flange' : 'Wide Flange Kencana',
            badge: 'HEAVY DUTY',
            specs: isEn
              ? ['Dimensions: 150x75 to 600x300 mm', 'Thickness: t1: 4.5-12 mm | t2: 7-20 mm', 'Weight: 14.00 - 151.00 kg/m']
              : ['Dimensi: 150x75 s/d 600x300 mm', 'Tebal: t1: 4.5-12 mm | t2: 7-20 mm', 'Berat: 14.00 - 151.00 kg/m'],
            href: '/detail-produk-struktural-baja-berat-wide-flange'
          }
        ],
        projectBanner: {
          title: isEn ? 'Heavy Steel Structure Project References' : 'Referensi Proyek Struktur Baja Berat',
          tagline: isEn ? 'Industrial & Commercial Construction Strength' : 'Kekuatan Konstruksi Industri & Komersial',
          description: isEn
            ? 'Portfolio of KENCANA heavy steel structures across logistics warehouses, manufacturing plants, and commercial facilities in Indonesia.'
            : 'Portofolio pemasangan konstruksi baja berat KENCANA pada gedung pergudangan logistik, pabrik manufaktur, dan sarana komersial di seluruh Indonesia.',
          image: '/assets/struktural/banner-ref-proyek.png',
          href: '/proyek-kencana'
        },
        solutionHeading: isEn ? 'Advantages of KENCANA Heavy Steel & Kanalum' : 'Keunggulan Baja Berat & Kanalum KENCANA',
        solutionDescription: isEn
          ? 'Time-efficient construction and corrosion resistance for wide-span structures without tedious repainting.'
          : 'Solusi efisiensi waktu konstruksi dan ketahanan korosi pada struktur bentang lebar tanpa repot proses pengecatan berulang.',
        solutionItems: [
          {
            id: 'sol-berat-1',
            tag: 'Kanalum',
            title: isEn ? 'More Practical Without Painting: KENCANA Kanalum Protects Framing from Rust' : 'Lebih Praktis Tanpa Pengecatan, Kanalum KENCANA Bantu Lindungi Rangka dari Karat',
            description: isEn
              ? 'Project cost savings analysis thanks to factory-applied anti-corrosion coating eliminating primer paint.'
              : 'Analisis efisiensi biaya proyek hingga puluhan juta rupiah berkat lapisan anti korosi terpasang dari pabrik tanpa perlu cat meni primer.',
            image: '/assets/struktural/exp-kanalum-praktis.jpg',
            href: '/proyek-kencana'
          }
        ]
      },

      'rangka-partisi': {
        id: 'rangka-partisi',
        slug: 'rangka-partisi',
        title: isEn ? 'Partition Framing' : 'Rangka Partisi',
        badge: 'KENCANA DRYWALL & PARTITION SYSTEMS',
        heading: isEn ? 'Wall Partition Framing Collection' : 'Koleksi Sistem Rangka Partisi Dinding',
        description: isEn
          ? 'High-precision vertical metal stud and horizontal U-runner framing for interior drywall and cement board partitions that are flat, sturdy, and fire-resistant.'
          : 'Sistem rangka metal stud vertikal dan U-runner horizontal presisi tinggi untuk penyekat ruangan interior papan gypsum dan papan semen yang rata, kokoh, dan tahan api.',
        products: [
          {
            id: 'metal-stud',
            name: 'Metal Stud',
            title: 'Metal Stud',
            subtitle: isEn ? 'Vertical Stud Framing for Partition Walls' : 'Rangka Tiang Vertikal Dinding Partisi',
            description: isEn
              ? 'Lightweight metal stud with integrated electrical/plumbing knockout holes and knurled stiffener ribs for firm drywall screw grip.'
              : 'Profil metal stud berbobot ringan dengan lubang utilitas kabel/pipa terintegrasi dan rusuk pengaku knurling untuk cengkeraman sekrup gypsum yang kuat.',
            image: '/assets/struktural/card-clean-metal-stud.png',
            alt: isEn ? 'Kencana Metal Stud' : 'Metal Stud Kencana',
            badge: 'ZINIUM SNI',
            specs: isEn
              ? ['Profile Height: 73 mm', 'Width: 26 mm', 'Length: 3 m', 'Thickness: 0.35 - 0.50 mm']
              : ['Tinggi Profil: 73 mm', 'Lebar: 26 mm', 'Panjang: 3 m', 'Ketebalan: 0.35 - 0.50 mm'],
            href: '/detail-produk-struktural-rangka-partisi-metal-stud'
          },
          {
            id: 'u-runner',
            name: 'U Runner',
            title: 'U Runner',
            subtitle: isEn ? 'Horizontal Track for Floor & Ceiling' : 'Rangka Bantalan Horizontal Lantai & Plafon',
            description: isEn
              ? 'Precision U-track guide profile for top and bottom seating of vertical studs to ensure straight, rigid, and plumb drywall walls.'
              : 'Profil penuntun berbentuk U presisi sebagai dudukan atas dan bawah tiang metal stud agar dinding sekat kokoh, rata, dan lurus sempurna.',
            image: '/assets/struktural/card-clean-u-runner.png',
            alt: isEn ? 'Kencana U Runner' : 'U Runner Kencana',
            badge: 'PRESISI TINGGI',
            specs: isEn
              ? ['Profile Height: 75 mm', 'Width: 31 mm', 'Length: 3 m', 'Thickness: 0.35 - 0.50 mm']
              : ['Tinggi Profil: 75 mm', 'Lebar: 31 mm', 'Panjang: 3 m', 'Ketebalan: 0.35 - 0.50 mm'],
            href: '/detail-produk-struktural-rangka-partisi-urunner'
          }
        ],
        projectBanner: {
          title: isEn ? 'Room Partition Project References' : 'Referensi Proyek Partisi Ruangan',
          tagline: isEn ? 'Modern & Flexible Interior Wall Solutions' : 'Solusi Dinding Interior Modern & Fleksibel',
          description: isEn
            ? 'Implementation of KENCANA partition framing in multinational office buildings, hospitals, hotels, and apartments.'
            : 'Implementasi sistem rangka partisi KENCANA pada gedung perkantoran multinasional, rumah sakit, perhotelan, dan apartemen bertingkat.',
          image: '/assets/struktural/banner-ref-proyek.png',
          href: '/proyek-kencana'
        },
        solutionHeading: isEn ? 'KENCANA Partition Wall Innovations' : 'Inovasi Dinding Partisi KENCANA',
        solutionDescription: isEn
          ? 'Fast-track interior partition solutions that are sound insulating, fire resistant, and rigid with advanced embossing technology.'
          : 'Solusi penyekat interior cepat pasang yang kedap suara, tahan api, dan kokoh dengan pengaku struktural emboss berteknologi tinggi.',
        solutionItems: [
          {
            id: 'sol-partisi-1',
            tag: 'U Runner & Metal Stud',
            title: isEn ? 'How to Choose Light Steel for Room Partitions: Durable and Economical!' : 'Cara Memilih Baja Ringan untuk Sekat Ruangan yang Bagus, Awet dan Ekonomis!',
            description: isEn
              ? 'Tips for selecting drywall framing thickness and vertical stud spacing for vibration-free partitions.'
              : 'Tips memilih ketebalan rangka partisi drywall dan susunan jarak stud vertikal untuk menghasilkan dinding partisi yang kokoh dan tidak bergetar.',
            image: '/assets/struktural/exp-partisi-sekat.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-partisi-2',
            tag: 'U Runner',
            title: isEn ? 'Beyond Branding: Stiffener Ribs on KENCANA Products Enhance Strength' : 'Bukan Hanya untuk Branding, Rusuk Pengaku pada Produk KENCANA Bisa Cegah Bangunan Ambruk?',
            description: isEn
              ? 'Lab verification of Kencana embossing ribs boosting moment of inertia and structural framing stiffness.'
              : 'Pembuktian laboratorium mengenai fungsi rusuk pengaku embossing Kencana dalam mendongkrak momen inersia dan kekakuan struktural rangka.',
            image: '/assets/struktural/exp-partisi-rusuk.jpg',
            href: '/proyek-kencana'
          }
        ]
      },

      'rangka-plafon': {
        id: 'rangka-plafon',
        slug: 'rangka-plafon',
        title: isEn ? 'Ceiling Framing' : 'Rangka Plafon',
        badge: 'KENCANA CEILING FRAMING SYSTEMS',
        heading: isEn ? 'Ceiling Hollow & Framing Systems Collection' : 'Koleksi Sistem Rangka Hollow & Plafon',
        description: isEn
          ? 'Non-sagging Zinium ceiling hollow profiles, wall angles, shadow lines, and modular furring systems for neat, precise, and rigid ceiling suspensions in homes and buildings.'
          : 'Profil hollow plafon, wall angle, shadow line, dan furing system modular Zinium bebas lendut untuk struktur gantungan plafon rumah dan gedung yang rapi, presisi, dan kokoh.',
        products: [
          {
            id: 'hollow-plafon',
            name: 'Hollow Plafon',
            title: 'Hollow',
            subtitle: isEn ? 'Main Suspension Furring for Ceiling' : 'Rangka Batang Utama Penggantung Plafon',
            description: isEn
              ? 'Rust-resistant light steel hollow with KENCANA wave stiffener emboss for a flat, ripple-free ceiling grid.'
              : 'Hollow baja ringan tahan karat dengan motif emboss pengaku gelombang KENCANA untuk bidang plafon yang rata dan bebas gelombang melendut.',
            image: '/assets/struktural/card-plafon-hollow.png',
            alt: isEn ? 'Kencana Ceiling Hollow' : 'Hollow Plafon Kencana',
            badge: 'ZINIUM SNI',
            specs: isEn
              ? ['Length: 4 m', 'Thickness: 0.25 - 0.60 mm', 'Sizes: 13x33 to 40x40 mm']
              : ['Panjang: 4 m', 'Ketebalan: 0.25 - 0.60 mm', 'Ukuran: 13x33 s/d 40x40 mm'],
            href: '/detail-produk-struktural-rangka-plafon-hollow'
          },
          {
            id: 'furing-system',
            name: 'Furing System',
            title: 'Furing',
            subtitle: isEn ? 'Modular Fast-Track Ceiling Framing System' : 'Sistem Rangka Plafon Modular Cepat Pasang',
            description: isEn
              ? 'Modular suspended ceiling system utilizing interlocking suspension clips for maximum assembly speed in commercial high-rises.'
              : 'Sistem rangka gantung plafon modular menggunakan klip suspensi interlock untuk efisiensi kecepatan pasang maksimal pada proyek gedung bertingkat.',
            image: '/assets/struktural/card-plafon-furing.png',
            alt: isEn ? 'Kencana Furring System' : 'Furing System Kencana',
            badge: 'MODULAR SYSTEM',
            specs: isEn
              ? ['Profile Height: 33 | 35 mm', 'Flange Height: 15 mm', 'Thickness: 0.35 - 0.60 mm', 'Length: Custom']
              : ['Tinggi Profil: 33 | 35 mm', 'Tinggi Sayap: 15 mm', 'Ketebalan: 0.35 - 0.60 mm', 'Panjang: Custom'],
            href: '/detail-produk-struktural-rangka-plafon-furing'
          },
          {
            id: 'wall-angle',
            name: 'Wall Angle',
            title: 'Wall Angle',
            subtitle: isEn ? 'Perimeter Edge Support for Ceilings' : 'Siku Penumpu Tepi Dinding Plafon',
            description: isEn
              ? 'Precision L-shaped angle profile serving as perimeter seating for ceiling hollow along masonry/drywall boundaries.'
              : 'Profil siku L berdimensi presisi sebagai penumpu keliling hollow plafon pada tepi dinding bata/gypsum untuk kerapian sambungan perimeter.',
            image: '/assets/struktural/card-plafon-wall-angle.png',
            alt: isEn ? 'Kencana Wall Angle' : 'Wall Angle Kencana',
            badge: 'PERIMETER SIKU',
            specs: isEn
              ? ['Width: 20 mm', 'Height: 20 mm', 'Length: 3 m', 'Thickness: 0.30 - 0.55 mm']
              : ['Lebar: 20 mm', 'Tinggi: 20 mm', 'Panjang: 3 m', 'Ketebalan: 0.30 - 0.55 mm'],
            href: '/detail-produk-struktural-rangka-plafon-wall-angle'
          },
          {
            id: 'shadow-line',
            name: 'Shadow Line',
            title: 'Shadow Line',
            subtitle: isEn ? 'Modern Minimalist Ceiling Shadow Gap Profile' : 'Profil Tali Air Plafon Minimalis Modern',
            description: isEn
              ? 'Special Z-profile creating an elegant architectural shadow gap where ceiling meets walls without hairline cracks.'
              : 'Profil Z khusus untuk menciptakan efek tali air (shadow gap) elegan dan modern pada batas pertemuan plafon dengan dinding tanpa retak rambut.',
            image: '/assets/struktural/card-plafon-shadow-line.png',
            alt: isEn ? 'Kencana Shadow Line' : 'Shadow Line Kencana',
            badge: 'ARSITEKTURAL',
            specs: isEn
              ? ['Width: 25 mm + 10 mm', 'Gap Depth: 10 mm', 'Length: 3 m', 'Thickness: 0.35 - 0.50 mm']
              : ['Lebar: 25 mm + 10 mm', 'Tinggi Lekukan: 10 mm', 'Panjang: 3 m', 'Ketebalan: 0.35 - 0.50 mm'],
            href: '/detail-produk-struktural-rangka-atap-shadow-line'
          }
        ],
        projectBanner: {
          title: isEn ? 'Ceiling Framing Project References' : 'Referensi Proyek Rangka Plafon',
          tagline: isEn ? 'Interior Precision Across Thousands of Indonesian Projects' : 'Kerapian Interior di Ribuan Proyek Indonesia',
          description: isEn
            ? 'Applications of KENCANA ceiling hollow and furring systems in hotel ballrooms, shopping centers, hospitals, and modern residences.'
            : 'Ragam aplikasi hollow plafon dan furing system KENCANA pada ballroom hotel, pusat perbelanjaan, rumah sakit, dan perumahan modern.',
          image: '/assets/struktural/banner-ref-proyek.png',
          href: '/proyek-kencana'
        },
        solutionHeading: isEn ? 'Neat, Level, and Anti-Sagging Ceiling Solutions' : 'Solusi Plafon Rapi, Rata, & Anti Letoy',
        solutionDescription: isEn
          ? 'Cross-joint assembly techniques, shadow line gap methods, and modular furring system efficiency comparisons.'
          : 'Teknik pemasangan sambungan cross joint hollow, trik tali air shadow line, dan perbandingan efisiensi furing system modular.',
        solutionItems: [
          {
            id: 'sol-plafon-1',
            tag: 'Shadow Line',
            title: isEn ? 'KENCANA Launches Innovative Products Celebrating 34 Years' : 'KENCANA Luncurkan Produk-produk Inovatif di Usianya yang ke-34 Tahun',
            description: isEn
              ? 'Kencana architectural shadow line innovations blending minimalist aesthetics with easy contractor installation.'
              : 'Inovasi profil arsitektural shadow line Kencana yang memadukan estetika modern minimalis dengan kemudahan pemasangan kontraktor interior.',
            image: '/assets/struktural/exp-plafon-shadow.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-plafon-2',
            tag: 'Wall Angle',
            title: isEn ? 'Right Hollow Dimensions to Prevent Sagging Ceilings' : 'Ukuran Hollow Baja Ringan yang Pas Supaya Plafon Tidak Mudah Meleyot',
            description: isEn
              ? 'Guide to calculating 60x60 cm vs 60x120 cm hanger grid spacing corresponding to 9mm or 12mm gypsum board weight.'
              : 'Panduan menghitung modul jarak gantungan hollow 60x60 cm vs 60x120 cm sesuai ketebalan papan gypsum 9mm atau 12mm.',
            image: '/assets/struktural/exp-plafon-wall-angle.png',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-plafon-3',
            tag: 'Hollow',
            title: isEn ? 'Understand Light Steel Hollow Joint Types: Prevent Sagging Ceilings!' : 'Kenali Jenis Sambungan pada Hollow Baja Ringan, Plafon Gak Mudah Letoy!',
            description: isEn
              ? 'Importance of cross-joint techniques and quality SDS screws to prevent loose joints during temperature changes.'
              : 'Pentingnya teknik sambungan cross joint dan sekrup SDS berkualitas agar sambungan tidak longgar saat terjadi pemuaian suhu.',
            image: '/assets/struktural/exp-plafon-sambungan.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-plafon-4',
            tag: 'Furing',
            title: isEn ? 'KENCANA Furring System: Innovative Ceiling Framing for Modern Construction' : 'Furing System KENCANA: Inovasi Sistem Rangka Plafon untuk Dukung Pembangunan Modern',
            description: isEn
              ? 'How wire hanger suspension and furring clips cut interior execution time by up to 40% in multi-story towers.'
              : 'Bagaimana sistem suspensi batang kawat rod dan klip furing memangkas durasi pengerjaan interior hingga 40% pada gedung bertingkat.',
            image: '/assets/struktural/exp-plafon-furing-modern.jpg',
            href: '/proyek-kencana'
          }
        ]
      },

      'struktural-decking': {
        id: 'struktural-decking',
        slug: 'struktural-decking',
        title: isEn ? 'Structural Decking' : 'Struktural Decking',
        badge: 'KENCANA COMPOSITE FLOOR DECK SYSTEMS',
        heading: isEn ? 'Composite Floor Decking Collection' : 'Koleksi Floor Decking & Pelat Lantai Komposit',
        description: isEn
          ? 'Composite steel floor deck (Bondek) replacing traditional wooden formwork for time- and cost-efficient concrete slab casting complying with SNI.'
          : 'Plat lantai baja komposit (Floor Deck / Bondek) pengganti bekisting kayu tradisional untuk efisiensi waktu dan biaya pengecoran pelat beton bertingkat yang kokoh berstandar SNI.',
        products: [
          {
            id: 'ecodeck',
            name: 'Ecodeck',
            title: 'Ecodeck (Floor Deck)',
            subtitle: isEn ? 'Efficient & Economical Corrugated Floor Deck' : 'Floordeck Profil Gelombang Efisien & Ekonomis',
            description: isEn
              ? 'Corrugated composite steel deck with mechanical concrete shear embossments for superior bonding to cast concrete slabs.'
              : 'Plat baja gelombang komposit berprofil khusus dengan embos kuncian beton untuk memperkuat daya lekat plat terhadap beton cor lantai bertingkat.',
            image: '/assets/struktural/card-clean-ecodeck.png',
            alt: isEn ? 'Kencana Ecodeck Floor Deck' : 'Ecodeck Floor Deck Kencana',
            badge: 'HEMAT BETON',
            specs: isEn
              ? ['Effective Width: 1000 mm', 'Height: 45 mm', 'Length: Custom', 'Thickness: 0.60 - 1.00 mm']
              : ['Lebar Efektif: 1000 mm', 'Tinggi: 45 mm', 'Panjang: Custom', 'Ketebalan: 0.60 - 1.00 mm'],
            href: '/detail-produk-struktural-struktural-decking-ecodeck'
          },
          {
            id: 'ecodeck-nt',
            name: 'Ecodeck NT',
            title: 'Ecodeck NT',
            subtitle: isEn ? 'Non-Tensile Floor Deck for Flexible Construction' : 'Floordeck Non-Tensile Konstruksi Fleksibel',
            description: isEn
              ? 'Cost-effective floor deck variant for residential mezzanines, shop houses, and medium-load commercial floors.'
              : 'Varian floordeck ekonomis untuk kebutuhan lantai mezanin residensial, ruko, dan bangunan komersial berbeban menengah.',
            image: '/assets/struktural/card-clean-ecodeck-nt.png',
            alt: isEn ? 'Kencana Ecodeck NT' : 'Ecodeck NT Kencana',
            badge: 'RESIDENSIAL & RUKO',
            specs: isEn
              ? ['Effective Width: 1000 mm', 'Height: 45 mm', 'Length: Custom', 'Thickness: 0.75 - 1.00 mm']
              : ['Lebar Efektif: 1000 mm', 'Tinggi: 45 mm', 'Panjang: Custom', 'Ketebalan: 0.75 - 1.00 mm'],
            href: '/detail-produk-struktural-struktural-decking-ecodeck-nt'
          },
          {
            id: 'kf-620',
            name: 'KF 620',
            title: 'KF 620',
            subtitle: isEn ? 'Wide-Span Heavy Load Floor Deck' : 'Floordeck Bentang Lebar Beban Berat',
            description: isEn
              ? 'High-strength floor deck profile with rigid rib locking for wider beam spans in high-rise building projects.'
              : 'Profil floor deck berdaya dukung tinggi dengan profil kuncian rusuk kokoh untuk bentang balok yang lebih lebar pada proyek gedung bertingkat tinggi.',
            image: '/assets/struktural/card-clean-kf620.png',
            alt: isEn ? 'Kencana KF 620 Floor Deck' : 'KF 620 Floordeck Kencana',
            badge: 'HEAVY DUTY FLOOR',
            specs: isEn
              ? ['Effective Width: 620 mm', 'Height: 55 mm', 'Length: Custom', 'Thickness: 0.75 mm']
              : ['Lebar Efektif: 620 mm', 'Tinggi: 55 mm', 'Panjang: Custom', 'Ketebalan: 0.75 mm'],
            href: '/detail-produk-struktural-struktural-decking-kf-620'
          },
          {
            id: 'end-stop',
            name: 'End Stop',
            title: 'End Stop',
            subtitle: isEn ? 'Floor Deck Edge Enclosure Cap' : 'Pelat Penutup Ujung Cor Floordeck',
            description: isEn
              ? 'Edge closure cap for floor decking to contain wet concrete during multi-story slab pours.'
              : 'Pelat penutup tepi floordeck untuk menahan cairan semen beton agar tidak tumpah ke celah balok saat proses pengecoran lantai.',
            image: '/assets/struktural/card-clean-endstop.png',
            alt: isEn ? 'Kencana End Stop' : 'End Stop Floordeck Kencana',
            badge: 'AKSESORIS COR',
            specs: isEn
              ? ['Thickness: 0.40 - 0.60 mm', 'Length: 4 m', 'Concrete Savings: +/- 0.0235 m³ / 1 m²']
              : ['Ketebalan: 0.40 - 0.60 mm', 'Panjang: 4 m', 'Penghematan Beton: +/- 0.0235 m³ / 1 m²'],
            href: '/detail-produk-struktural-struktural-decking-endstop'
          },
          {
            id: 'wire-mesh',
            name: 'Wire Mesh',
            title: 'Wire Mesh',
            subtitle: isEn ? 'Welded Steel Mesh for Concrete Reinforcement' : 'Jaring Baja Las Tulangan Pelat Beton',
            description: isEn
              ? 'High-grade deformed steel wire mesh electrically welded for upper shrinkage reinforcement in concrete floor slabs.'
              : 'Jaring kawat baja ulir bermutu tinggi yang dilas secara elektrik untuk tulangan atas susut pelat lantai beton cor.',
            image: '/assets/struktural/card-clean-wiremesh.png',
            alt: isEn ? 'Kencana Wire Mesh' : 'Wire Mesh Kencana',
            badge: 'SNI 07-0663',
            specs: isEn
              ? ['Diameter: 4 | 5 | 6 | 7 | 9 | 11 mm', 'Quality: U-50 (SNI)', 'Tolerance: 0.1 mm']
              : ['Diameter: 4 | 5 | 6 | 7 | 9 | 11 mm', 'Kualitas: U-50 (SNI)', 'Toleransi: 0,1 mm'],
            href: '/detail-produk-struktural-struktural-decking-wiremesh'
          }
        ],
        projectBanner: {
          title: isEn ? 'Structural Decking Project References' : 'Referensi Proyek Struktural Decking',
          tagline: isEn ? 'Slab Casting Efficiency Without Timber Formwork' : 'Efisiensi Cor Lantai Bertingkat Tanpa Bekisting',
          description: isEn
            ? 'Implementation of KENCANA floor decking on apartments, hospitals, shopping centers, and thousands of 2-story residences.'
            : 'Penerapan floor decking KENCANA pada proyek apartemen, rumah sakit, pusat perbelanjaan, dan ribuan rumah tinggal 2 lantai di Nusantara.',
          image: '/assets/struktural/banner-ref-proyek.png',
          href: '/proyek-kencana'
        },
        solutionHeading: isEn ? 'Fast & Economical Floor Slab Casting Innovations' : 'Inovasi Pengecoran Lantai Cepat & Hemat',
        solutionDescription: isEn
          ? 'Multi-story slab construction solutions without timber formwork, reducing wet concrete volume and finishing faster.'
          : 'Solusi pembangunan lantai bertingkat tanpa bekisting kayu konvensional, hemat volume cor semen, dan selesai lebih cepat.',
        solutionItems: [
          {
            id: 'sol-deck-1',
            tag: 'Ecodeck',
            title: isEn ? 'Build 2-Story Growing Homes with KENCANA Ecodeck: Smart Budget Saving' : 'Bangun Rumah Tumbuh 2 Lantai dengan Ecodeck KENCANA, Solusi Cerdas untuk Hemat Dana',
            description: isEn
              ? 'Save structural costs by up to 30% by combining steel beams with Ecodeck floor decking.'
              : 'Strategi menghemat biaya struktur hingga 30% pada rumah bertumbuh dengan mengombinasikan balok baja dan floordeck Ecodeck.',
            image: '/assets/struktural/exp-decking-rumah-tumbuh.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-deck-2',
            tag: 'Ecodeck',
            title: isEn ? 'Building 2nd Floors Without Formwork: Is It Possible?' : 'Bangun Lantai 2 Tanpa Bekisting, Emang Bisa?',
            description: isEn
              ? 'Advantages of floor decking acting as permanent formwork and bottom reinforcement for concrete slabs.'
              : 'Kelebihan floordeck yang berfungsi ganda sebagai bekisting tetap sekaligus tulangan bawah pelat lantai beton bertingkat.',
            image: '/assets/struktural/exp-decking-lantai-dua.jpg',
            href: '/proyek-kencana'
          },
          {
            id: 'sol-deck-3',
            tag: 'Ecodeck',
            title: isEn ? 'Get to Know Light Steel Floor Deck: Smart Solution for Extra Slab Rigidity' : 'Kenalan dengan Floordeck Baja Ringan: Solusi Cerdas untuk Tambah Kekuatan pada Struktur Dek Lantai',
            description: isEn
              ? 'How corrugated ribs and mechanical locking embossments increase live and dead load carrying capacities.'
              : 'Bagaimana rusuk gelombang dan embos kuncian mekanik meningkatkan kapasitas dukung beban hidup dan beban mati lantai beton.',
            image: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
            href: '/proyek-kencana'
          }
        ]
      }
    }
  })

  const normalizedId = (categoryId || 'rangka-baja-ringan').toLowerCase()
  const currentCategory = computed(() => categories.value[normalizedId] || categories.value['rangka-baja-ringan'])

  return {
    category: currentCategory,
    allCategories: categories,
    getCategoryById: (id: string) => categories.value[id] || null
  }
}

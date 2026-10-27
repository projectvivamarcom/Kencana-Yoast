import type { TemplateType, ProductForm } from '../types/product.types'

export interface TemplatePresetContent {
  name: string
  slug: string
  tagline: string
  description: string
  hero_image: string
  thumbnail: string
  brochure_pdf: string
  spec_sheet_pdf: string
  whatsapp_number: string
  whatsapp_message: string
  seo_title?: string
  meta_description?: string
  fields: {
    template_type: TemplateType
    intro_badge: string
    intro_heading: string
    technical_banner_text: string
    technical_image: string
    model3d_url?: string
    video_url: string
    video_caption?: string
    showcase_heading?: string
    hidden_sections?: string[]
    installation_warning: string
    prefooter_tagline: string
    prefooter_heading: string
    metrics: Array<{ label: string; value: string; unit?: string }>
    specs: Array<{ label: string; value: string; highlight?: boolean }>
    colors: Array<{ id?: string; name: string; hex: string; code: string; bgPattern?: string; maskImage?: string; description?: string }>
    showcase_items: Array<{ id: string; badge: string; title: string; description: string; image: string }>
    features: Array<{ id: string; icon: string; title: string; description: string }>
    variants: Array<{ name: string; code: string; lebar_efektif: string; tinggi_gelombang: string; aplikasi: string; image?: string }>
    accessories: Array<{
      name: string
      subtitle: string
      image: string
      badge: string
      description: string
      specs: Array<{ label: string; value: string }>
    }>
    installation_steps: string[]
  }
}

export const TEMPLATE_PRESETS: Record<TemplateType, TemplatePresetContent> = {
  'roofing-visual': {
    name: 'Atap Ecoclip (690 & 1000)',
    slug: 'ecoclip-690-1000',
    tagline: 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar',
    description: 'Ecoclip hadir sebagai solusi atap baja ringan dan cladding modern dengan tampilan rapi dan estetik tanpa sekrup terbuka (boltless). Sistem pengikatan tersembunyi (concealed fixing) serta penjepitan (fixing strap) memperkuat pemasangan dan meningkatkan ketahanan terhadap kebocoran serta beban angin tinggi.',
    hero_image: '/assets/img/produk/hero-banner.webp',
    thumbnail: '/assets/roofing-walling/atap/ecoclip.png',
    brochure_pdf: '/assets/pdf/katalog-ecoclip.pdf',
    spec_sheet_pdf: '/assets/pdf/spesifikasi-ecoclip.pdf',
    whatsapp_number: '6281131158222',
    whatsapp_message: 'Halo KENCANA, saya ingin konsultasi mengenai produk Atap Ecoclip.',
    fields: {
      template_type: 'roofing-visual',
      intro_badge: 'KENCANA Boltless Roofing Series',
      intro_heading: 'Solusi Atap & Cladding Boltless Modern Bebas Sekrup Luar',
      technical_banner_text: 'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless).',
      technical_image: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png',
      model3d_url: '/assets/roofing-walling/atap/ecoclip-690.glb',
      video_url: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
      installation_warning: 'Pastikan penggunaan sekrup dan fixing strap asli KENCANA untuk menjamin ketahanan terhadap kebocoran dan garansi produk.',
      prefooter_tagline: 'Membangun Negeri Bersama KENCANA',
      prefooter_heading: 'Solusi Atap Baja Ringan Terbaik Untuk Proyek Anda',
      metrics: [
        { label: 'Lebar Efektif', value: '690 mm & 1000 mm' },
        { label: 'Tinggi Gelombang', value: '37 mm' },
        { label: 'Ketebalan', value: '0.30 - 0.50 mm' },
        { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' }
      ],
      specs: [
        { label: 'Nama Produk', value: 'Ecoclip (1000 & 690)', highlight: true },
        { label: 'Lebar Efektif Ecoclip 1000', value: '1000 mm' },
        { label: 'Lebar Efektif Ecoclip 690', value: '690 mm' },
        { label: 'Tinggi Gelombang', value: '37 mm' },
        { label: 'Ketebalan Material', value: '0.30 - 0.50 mm TCT' },
        { label: 'Tipe Sambungan', value: 'Boltless (Concealed Fixing)' },
        { label: 'Panjang', value: 'Custom (Dapat diproduksi Roll On Site)' }
      ],
      colors: [
        {
          id: 'biru-bromo',
          name: 'Biru Bromo',
          hex: '#1A365D',
          code: 'BB-01',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-bromo.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png'
        },
        {
          id: 'merah-carita',
          name: 'Merah Carita',
          hex: '#9B2C2C',
          code: 'MC-02',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-carita.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png'
        },
        {
          id: 'hijau-borneo',
          name: 'Hijau Borneo',
          hex: '#22543D',
          code: 'HB-03',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-hijau-borneo.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png'
        },
        {
          id: 'coklat-bengkalis',
          name: 'Coklat Toraja',
          hex: '#744210',
          code: 'CT-04',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-coklat-bengkalis.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png'
        },
        {
          id: 'hitam-rumbai',
          name: 'Abu-abu Kelabu',
          hex: '#4A5568',
          code: 'AK-05',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png'
        },
        {
          id: 'netral-zinium',
          name: 'Natural Zinium',
          hex: '#CBD5E0',
          code: 'NZ-06',
          bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
          maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png'
        }
      ],
      showcase_items: [
        {
          id: 'boltless-overlapping',
          badge: 'Sistem Overlapping Presisi',
          title: 'Tidak Mengalami Pelubangan Sekrup Luar (Boltless)',
          description: 'Lembaran atap dipasang tanpa pelubangan sekrup terbuka, mengeliminasi risiko kebocoran dan memberikan tampilan permukaan atap yang bersih, mulus, dan mewah.',
          image: '/assets/roofing-walling/atap/ecoclip.png'
        },
        {
          id: 'fixing-strap-wind',
          badge: 'Tahan Beban Angin Kuat',
          title: 'Sistem Penjepitan Fixing Strap Baja High Tensile',
          description: 'Klip pengunci concealed fixing menahan lembaran atap secara menyeluruh dan seragam, teruji kokoh menghadapi gaya hisap angin kencang.',
          image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png'
        },
        {
          id: 'low-slope-efficiency',
          badge: 'Drainase Optimal',
          title: 'Kapasitas Aliran Air Hujan Tinggi',
          description: 'Ketinggian rusuk 37 mm mengalirkan debit air hujan deras secara cepat dan lancar tanpa resiko luapan, ideal untuk bangunan berbentang panjang.',
          image: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png'
        }
      ],
      features: [
        { id: 'f1', icon: 'ShieldCheck', title: 'Tidak Mengalami Pelubangan (Boltless)', description: 'Lembaran atap tidak mengalami pelubangan baut luar sehingga 100% bebas bocor.' },
        { id: 'f2', icon: 'Layers', title: 'Profil Pengunci Interlocking', description: 'Terdapat profil pengunci pada bibir overlapping yang mengait rapat secara presisi.' },
        { id: 'f3', icon: 'EyeOff', title: 'Pengikat Tersembunyi', description: 'Sistem pengikat yang tersembunyi di bawah profil aman dari paparan cuaca.' },
        { id: 'f4', icon: 'Droplets', title: 'Tahan Bocor & Air Menggenang', description: 'Ketahanan tinggi terhadap hujan deras dan tempias angin badai tropis.' },
        { id: 'f5', icon: 'Truck', title: 'Fasilitas Roll On Site (ROS)', description: 'Panjang >14 M dapat diproduksi langsung di area proyek tanpa sambungan memanjang.' },
        { id: 'f6', icon: 'Wind', title: 'Menahan Beban Angin Kuat', description: 'Sistem fixing strap menahan lembaran secara menyeluruh, teruji aman terhadap angin badai.' },
        { id: 'f7', icon: 'Coins', title: 'Mengurangi Biaya Perawatan', description: 'Bebas dari risiko sekrup luar yang berkarat, hemat biaya perbaikan jangka panjang.' }
      ],
      variants: [
        {
          name: 'Ecoclip 690',
          code: 'ECOCLIP-690',
          lebar_efektif: '690 mm',
          tinggi_gelombang: '37 mm',
          aplikasi: 'Atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial dengan kemiringan sangat landai.',
          image: '/assets/roofing-walling/atap/ecoclip.png'
        },
        {
          name: 'Ecoclip 1000',
          code: 'ECOCLIP-1000',
          lebar_efektif: '1000 mm (1 Meter)',
          tinggi_gelombang: '37 mm',
          aplikasi: 'Gudang logistik dan pabrik manufaktur skala besar dengan kecepatan pemasangan dan produktivitas tinggi.',
          image: '/assets/roofing-walling/atap/ecoclip.png'
        }
      ],
      accessories: [
        {
          name: 'Fixing Strap',
          subtitle: 'Sistem Penjepitan Baja High Tensile',
          image: '/assets/roofing-walling/atap/ecoclip-fixing-strap-clean.png',
          badge: 'Baja High Tensile',
          description: 'Sistem penjepitan dari bahan baja High Tensile memberikan ketahanan tinggi terhadap kebocoran dan beban angin yang kuat.',
          specs: [
            { label: 'Bahan', value: 'Baja High Tensile Zinium' },
            { label: 'Tipe', value: 'Concealed Fixing Bracket' },
            { label: 'Fungsi', value: 'Klip pengunci tanpa melubangi atap' }
          ]
        },
        {
          name: 'Drilling Screw SDS',
          subtitle: 'Self Drilling Screw / Sekrup TEK',
          image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
          badge: 'Self Drilling Screw',
          description: 'Sekrup ulir presisi dengan ujung mata bor khusus untuk pengikatan cepat dan kuat pada gording baja.',
          specs: [
            { label: 'Ukuran', value: '12x20 | 12x45 | 12x50' },
            { label: 'Lapisan', value: 'Anti Karat Ruspert Coating' }
          ]
        },
        {
          name: 'Baut Waferhead',
          subtitle: 'Baut Kepala Datar Flange Lebar',
          image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
          badge: 'Kepala Datar Lebar',
          description: 'Baut berkepala datar lebar untuk mengunci klip fixing strap secara stabil tanpa tonjolan berlebih.',
          specs: [
            { label: 'Ukuran', value: '#10 x 19 mm' },
            { label: 'Finishing', value: 'Zinc Plated' }
          ]
        }
      ],
      installation_steps: [
        'Pemasangan dimulai dari sisi tepi atap berlawanan arah datangnya angin utama proyek.',
        'Kaitkan klip fixing strap pertama pada gording rangka menggunakan baut waferhead atau SDS ber-ring.',
        'Tekan profil overlapping atap hingga terdengar bunyi klik sistem pengait interlocking terkunci rapat.',
        'Lakukan pengecekan kelurusan bentangan modul dan pasang aksesoris flashing penutup bubungan nok.'
      ]
    }
  },

  'structural-spec': {
    name: 'Kanal C (Truss) KENCANA',
    slug: 'kanal-c-truss-kencana',
    tagline: 'Rangka Kuda-Kuda Baja Ringan Struktural Berstandar SNI 8399:2017',
    description: 'Kanal C (Truss) KENCANA diproduksi menggunakan bahan baku baja lapis Zinium berkekuatan tarik tinggi (High Tensile G550). Dilengkapi rusuk pengaku ganda (rib stiffener) untuk memberikan momen inersia optimal, akurasi dimensi tinggi, dan ketahanan terhadap puntir serta tekuk struktural.',
    hero_image: '/assets/img/produk/hero-banner.webp',
    thumbnail: '/assets/struktural/prod-sub-kanal-c.webp',
    brochure_pdf: '/assets/pdf/katalog-truss.pdf',
    spec_sheet_pdf: '/assets/pdf/spesifikasi-truss.pdf',
    whatsapp_number: '6281131158222',
    whatsapp_message: 'Halo KENCANA, saya ingin konsultasi mengenai produk Rangka Baja Ringan Kanal C.',
    fields: {
      template_type: 'structural-spec',
      intro_badge: 'KENCANA Structural Truss Series',
      intro_heading: 'Kekuatan Struktural Maksimal Baja High Tensile G550 Berstandar SNI',
      showcase_heading: 'Keunggulan Struktur & Profil Kanal C KENCANA',
      technical_banner_text: 'Profil struktural dengan rusuk pengaku ganda dan bahan baja lapis Zinium anti korosi, teruji kuat untuk konstruksi kuda-kuda modern.',
      technical_image: '/assets/struktural/spek-kanal-c.png',
      model3d_url: '/assets/struktural/Reng-TH25.glb',
      video_url: 'https://www.youtube-nocookie.com/embed/bX_9_R5k2_c',
      video_caption: 'Video Tutorial: Petunjuk Perakitan Rangka Kuda-Kuda Kanal C KENCANA',
      installation_warning: 'Pastikan desain bentang dan perakitan rangka menggunakan software analisis struktur KENCANA serta baut SDS bersertifikat.',
      prefooter_tagline: 'Kekuatan Struktur Terpercaya',
      prefooter_heading: 'Bangun Rangka Atap Aman & Kokoh Bersama KENCANA',
      metrics: [
        { label: 'Standar Mutu', value: 'SNI 8399:2017' },
        { label: 'Kekuatan Tarik', value: 'Min. G550 MPa' },
        { label: 'Bahan Baku', value: 'Zinium BjLAS (AZ 100)' },
        { label: 'Panjang Batang', value: '6.00 Meter Standar' }
      ],
      specs: [
        { label: 'Profil Utama', value: 'Kanal C (C75)', highlight: true },
        { label: 'Tinggi Web', value: '75 mm' },
        { label: 'Lebar Flange', value: '35 mm' },
        { label: 'Lebar Lip (Bibir)', value: '6 - 7 mm' },
        { label: 'Pilihan Ketebalan', value: '0.65 mm | 0.75 mm | 1.00 mm' },
        { label: 'Lapisan Pelindung', value: 'Zinium (55% Al, 43.5% Zn, 1.5% Si)' },
        { label: 'Garansi Mutu', value: 'Resmi KENCANA Indonesia' }
      ],
      colors: [
        { name: 'Natural Zinium Silver', hex: '#CBD5E0', code: 'NZ-01' },
        { name: 'Zinium Prime Blue', hex: '#1A365D', code: 'ZB-02' }
      ],
      showcase_items: [
        {
          id: 'g550-strength',
          badge: 'High Tensile Strength',
          title: 'Kekuatan Leleh Minimum 550 MPa (G550)',
          description: 'Material baja struktural mutu tinggi memberikan rasio kekuatan terhadap bobot yang optimal, menghemat beban fondasi bangunan.',
          image: '/assets/struktural/prod-sub-kanal-c.webp'
        },
        {
          id: 'rib-stiffener',
          badge: 'Double Rib Stiffener',
          title: 'Rusuk Pengaku Tambahan Tahan Puntir',
          description: 'Profil lekukan di sepanjang badan web kanal C meningkatkan ketahanan momen inersia terhadap tekuk lokal.',
          image: '/assets/struktural/spek-kanal-c.png'
        },
        {
          id: 'sni-certified',
          badge: 'SNI Resmi & Bergaransi',
          title: 'Cap Timbul Logo & SNI di Setiap Batang',
          description: 'Jaminan keaslian dan kepastian spesifikasi material dengan sertifikasi SNI 8399:2017 terpasang di ribuan proyek.',
          image: '/assets/struktural/proyek-atap-smkn.jpg'
        }
      ],
      features: [
        { id: 'f1', icon: 'ShieldCheck', title: 'Baja High Tensile G550', description: 'Kekuatan tarik tinggi memastikan daya dukung bentang yang andal.' },
        { id: 'f2', icon: 'Award', title: 'Sertifikasi SNI 8399:2017', description: 'Standar resmi keselamatan konstruksi rangka atap nasional.' },
        { id: 'f3', icon: 'Layers', title: 'Profil Presisi & Rapi', description: 'Diproduksi dengan mesin roll forming mutakhir toleransi presisi tinggi.' },
        { id: 'f4', icon: 'Flame', title: 'Non-Combustible (Tahan Api)', description: 'Tidak merambatkan api dan aman dari risiko kebakaran.' },
        { id: 'f5', icon: 'Hammer', title: 'Anti Rayap & Karat', description: 'Perlindungan Zinium membuat baja tahan karat bertahun-tahun.' },
        { id: 'f6', icon: 'Coins', title: 'Efisien & Ringan', description: 'Mengurangi beban total bangunan sehingga menghemat biaya konstruksi.' }
      ],
      variants: [
        {
          name: 'Kanal C75.75 (Tebal 0.75 mm)',
          code: 'C75-75',
          lebar_efektif: '75 mm x 35 mm',
          tinggi_gelombang: 'Panjang 6 m',
          aplikasi: 'Rangka utama kuda-kuda atap rumah tinggal, ruko, gedung kantor, dan sekolah.',
          image: '/assets/struktural/prod-sub-kanal-c.webp'
        },
        {
          name: 'Kanal C75.100 (Tebal 1.00 mm)',
          code: 'C75-100',
          lebar_efektif: '75 mm x 35 mm',
          tinggi_gelombang: 'Panjang 6 m',
          aplikasi: 'Kuda-kuda bentang lebar >12 meter, struktur pergudangan, dan kanopi bentang luas.',
          image: '/assets/struktural/prod-kanal-c-raw.png'
        }
      ],
      accessories: [
        {
          name: 'Baut SDS Hex Head Truss',
          subtitle: 'Self Drilling Screw #10 x 19 & #12 x 20',
          image: '/assets/greenhouse/acc-drilling-screw.webp',
          badge: 'Original SNI',
          description: 'Sekrup baut khusus perakitan rangka baja ringan dengan ulir tajam dan lapisan anti karat.',
          specs: [
            { label: 'Ukuran', value: '10x19 mm | 12x20 mm' },
            { label: 'Mata Sok', value: 'Hex 8 mm' }
          ]
        },
        {
          name: 'Dynabolt M8 x 65 mm',
          subtitle: 'Angkur Pengikat Ring Balok Beton',
          image: '/assets/greenhouse/acc-baut-waferhead.webp',
          badge: 'Heavy Duty',
          description: 'Angkur pengunci dudukan kuda-kuda ke balok beton tumpuan bangunan.',
          specs: [
            { label: 'Diameter', value: 'M8 (8 mm)' },
            { label: 'Panjang', value: '65 mm' }
          ]
        }
      ],
      installation_steps: [
        'Lakukan pengukuran bentang balok dan pastikan elevasi tumpuan sudah sejajar / waterpass.',
        'Rakit kuda-kuda sesuai perhitungan gambar kerja struktur menggunakan baut SDS minimum 3 titik per sambungan.',
        'Dirikan kuda-kuda secara tegak lurus, pasang tali pengaku sementara, dan kunci angkur dynabolt pada tumpuan balok ring.',
        'Pasang ikatan angin (bracing lateral & diagonal) serta reng baja ringan di atas kuda-kuda.'
      ]
    }
  },

  'decorative-door': {
    name: 'Pintu & Panel Dekoratif KENCANA',
    slug: 'pintu-panel-dekoratif-kencana',
    tagline: 'Sentuhan Kemewahan Modern Tahan Air, Anti Rayap & Bebas Karat',
    description: 'Pintu dan produk dekoratif KENCANA menghadirkan estetika premium untuk interior dan eksterior hunian modern. Dibuat dengan presisi tinggi berbahan tahan air, anti rayap, dan minim perawatan.',
    hero_image: '/assets/img/produk/hero-banner.webp',
    thumbnail: '/assets/pintu/ruangan-classic/intro-door-tall.webp',
    brochure_pdf: '/assets/pdf/katalog-pintu.pdf',
    spec_sheet_pdf: '/assets/pdf/spesifikasi-pintu.pdf',
    whatsapp_number: '6281131158222',
    whatsapp_message: 'Halo KENCANA, saya tertarik konsultasi produk Pintu & Dekoratif.',
    fields: {
      template_type: 'decorative-door',
      intro_badge: 'KENCANA Architectural Living Series',
      intro_heading: 'Kemewahan Estetika Modern dengan Ketahanan Bebas Lapuk Seumur Hidup',
      showcase_heading: 'Keunggulan Desain & Durabilitas Pintu KENCANA',
      technical_banner_text: 'Panel dekoratif berpresisi tinggi dengan finishing tahan gores dan perlindungan terhadap kelembapan ekstrem.',
      technical_image: '/assets/pintu/ruangan-classic/spek-pintu-ruangan.png',
      model3d_url: '/assets/struktural/Shadow-Line.glb',
      video_url: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
      video_caption: 'Video Tutorial: Petunjuk Pemasangan Pintu KENCANA',
      installation_warning: 'Pastikan pemasangan kusen menggunakan sekrup dan perekat yang tepat untuk menjaga kerapatan suara dan presisi swing.',
      prefooter_tagline: 'Estetika & Kenyamanan Rumah',
      prefooter_heading: 'Wujudkan Interior Impian Anda Bersama KENCANA',
      metrics: [
        { label: 'Ketahanan Air', value: '100% Water Resistant' },
        { label: 'Anti Rayap', value: 'Bebas Serangga & Lapuk' },
        { label: 'Finishing', value: 'UV Coated & Wood Texture' },
        { label: 'Perawatan', value: 'Mudah Dibersihkan' }
      ],
      specs: [
        { label: 'Dimensi Standar', value: '70 x 200 cm | 80 x 210 cm', highlight: true },
        { label: 'Tebal Daun Pintu', value: '38 mm' },
        { label: 'Bahan Panel', value: 'Polymer Composite / Baja Ringan SNI' },
        { label: 'Kusen', value: 'Presisi Anti Muai-Susut' },
        { label: 'Arah Bukaan', value: 'Kiri / Kanan (Reversible)' }
      ],
      colors: [
        { name: 'Serat Jati Natural', hex: '#8B5A2B', code: 'DK-01' },
        { name: 'Walnut Dark Brown', hex: '#4A2E18', code: 'DK-02' },
        { name: 'Putih Mutiara Solid', hex: '#F7FAFC', code: 'DK-03' },
        { name: 'Abu-abu Modern', hex: '#718096', code: 'DK-04' }
      ],
      showcase_items: [
        {
          id: 'waterproof-feature',
          badge: '100% Waterproof',
          title: 'Tahan Air & Kelembapan Kamar Mandi',
          description: 'Tidak memuai, melengkung, atau rusak meski terkena cipratan air setiap hari secara konstan.',
          image: '/assets/pintu/ruangan-classic/intro-door-tall.webp'
        },
        {
          id: 'termite-free',
          badge: 'Anti Rayap Seumur Hidup',
          title: 'Bebas Risiko Serangan Hama Kayu',
          description: 'Material sintetis berteknologi tinggi memastikan investasi pintu Anda terlindungi selamanya.',
          image: '/assets/pintu/ruangan-classic/intro-door-handle.webp'
        },
        {
          id: 'premium-wood-look',
          badge: 'Tekstur Kayu Elegan',
          title: 'Sentuhan Alami Mirip Kayu Solid',
          description: 'Finishing emboss serat kayu bertekstur memberikan nuansa hangat dan mewah di setiap ruangan.',
          image: '/assets/pintu/ruangan-classic/mican_001.webp'
        }
      ],
      features: [
        { id: 'f1', icon: 'Droplets', title: '100% Tahan Air', description: 'Ideal untuk kamar mandi basah maupun pintu ruangan ber-AC.' },
        { id: 'f2', icon: 'ShieldCheck', title: 'Anti Rayap & Jamur', description: 'Tidak memerlukan obat anti rayap berkala.' },
        { id: 'f3', icon: 'Home', title: 'Presisi Dimensi Stabil', description: 'Tidak mengalami perubahan dimensi akibat perubahan cuaca panas-dingin.' },
        { id: 'f4', icon: 'Award', title: 'Finishing Mewah', description: 'Tampilan elegan yang meningkatkan nilai estetika interior.' }
      ],
      variants: [
        {
          name: 'Pintu Tipe Modern Woodgrain',
          code: 'PT-MW01',
          lebar_efektif: '80 x 210 cm',
          tinggi_gelombang: 'Tebal 38 mm',
          aplikasi: 'Pintu kamar tidur, pintu ruang kerja, dan ruang utama keluarga.',
          image: '/assets/pintu/ruangan-classic/R-Calisto.webp'
        },
        {
          name: 'Pintu Tipe Bathroom Solid',
          code: 'PT-BS02',
          lebar_efektif: '70 x 200 cm',
          tinggi_gelombang: 'Tebal 38 mm',
          aplikasi: 'Pintu kamar mandi, toilet hotel, dan area servis basah.',
          image: '/assets/pintu/ruangan-classic/R-Celeste.webp'
        }
      ],
      accessories: [
        {
          name: 'Handle & Lockset Stainless SUS 304',
          subtitle: 'Kunci Pintu Komputer Anti Karat',
          image: '/assets/pintu/ruangan-classic/intro-door-handle.webp',
          badge: 'SUS 304',
          description: 'Handle pintu ergonomis dengan mekanisme silinder kuningan awet dan presisi.',
          specs: [
            { label: 'Bahan', value: 'Stainless Steel SUS 304' },
            { label: 'Silinder', value: 'Kuningan Komputer Key' }
          ]
        },
        {
          name: 'Engsel Pintu Heavy Duty 4 Inci',
          subtitle: 'Beban Hingga 60 Kg per Daun',
          image: '/assets/pintu/ruangan-classic/intro-door-top.webp',
          badge: 'Bantalan Bearing',
          description: 'Engsel dengan bantalan bearing stainless untuk putaran pintu yang halus dan senyap.',
          specs: [
            { label: 'Ukuran', value: '4 x 3 x 2.5 mm' },
            { label: 'Bahan', value: 'Stainless Steel' }
          ]
        }
      ],
      installation_steps: [
        'Pasang kusen pada bukaan dinding dan pastikan posisi tegak lurus dengan waterpass.',
        'Kencangkan kusen menggunakan sekrup dan fiser beton pada titik angkur yang tersedia.',
        'Pasang engsel pada daun pintu lalu pasang ke kusen.',
        'Pasang lockset handle dan periksa kelancaran swing bukaan pintu.'
      ]
    }
  },

  'insulation-tech': {
    name: 'Insulasi Bubble Foil Termal KENCANA',
    slug: 'insulasi-bubble-foil-kencana',
    tagline: 'Perlindungan Panas & Reduksi Radiasi Suhu Hingga 97%',
    description: 'Insulasi KENCANA dirancang dengan lapisan pure aluminium foil ganda dan inti gelembung udara isolator. Efektif memantulkan sinar ultraviolet dan radiasi panas matahari dari atap, menciptakan hunian sejuk serta hemat energi listrik pendingin.',
    hero_image: '/assets/img/produk/hero-banner.webp',
    thumbnail: '/assets/pendukung/insulasi_roll_horizontal_hd.png',
    brochure_pdf: '/assets/pdf/katalog-insulasi.pdf',
    spec_sheet_pdf: '/assets/pdf/spesifikasi-insulasi.pdf',
    whatsapp_number: '6281131158222',
    whatsapp_message: 'Halo KENCANA, saya ingin informasi mengenai Insulasi Termal Atap.',
    fields: {
      template_type: 'insulation-tech',
      intro_badge: 'KENCANA Thermal Insulation Series',
      intro_heading: 'Ruangan Lebih Sejuk Alami dengan Reflektivitas Panas Hingga 97%',
      showcase_heading: 'Keunggulan Proteksi Termal Insulasi KENCANA',
      technical_banner_text: 'Inti gelembung udara isolatif memutus rambatan konduksi dan pure aluminium foil memantulkan radiasi panas matahari.',
      technical_image: '/assets/pendukung/spesifikasi-2-scaled.png',
      model3d_url: '/assets/pendukung/talang.glb',
      video_url: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
      video_caption: 'Video Tutorial: Petunjuk Pemasangan Insulasi Termal KENCANA',
      installation_warning: 'Gunakan aluminium tape khusus KENCANA pada setiap sambungan agar tidak ada celah hawa panas yang bocor ke plafon.',
      prefooter_tagline: 'Kesejukan & Efisiensi Energi',
      prefooter_heading: 'Hemat Biaya Listrik AC dengan Insulasi KENCANA',
      metrics: [
        { label: 'Reflektivitas', value: 'Up to 97%' },
        { label: 'Emisivitas', value: 'Hanya 0.03' },
        { label: 'Tahan Panas', value: 'S/d 120°C' },
        { label: 'Bebas Serat', value: '100% Non-Fiber & Aman' }
      ],
      specs: [
        { label: 'Tipe Insulasi', value: 'Double Side Pure Foil + Bubble Core', highlight: true },
        { label: 'Ketebalan', value: '4 mm / 8 mm' },
        { label: 'Lebar Roll', value: '1.20 Meter' },
        { label: 'Panjang Roll', value: '25.00 Meter' },
        { label: 'Uji Rambat Api', value: 'Flame Retardant Class 1' }
      ],
      colors: [
        { name: 'Silver Aluminium', hex: '#CBD5E0', code: 'IN-01' }
      ],
      showcase_items: [
        {
          id: 'reflection-tech',
          badge: 'Pure Aluminium Shield',
          title: 'Memantulkan 97% Radiasi Termal',
          description: 'Lapisan foil murni menahan panas matahari langsung dari atap tanpa menyerapnya ke bawah.',
          image: '/assets/pendukung/insulasi_showcase_hd_clean.png'
        },
        {
          id: 'bubble-barrier',
          badge: 'Air Bubble Core',
          title: 'Memutus Rambatan Panas Konduksi',
          description: 'Kantong udara tertutup memerangkap energi panas sehingga suhu di bawah atap tetap stabil dingin.',
          image: '/assets/pendukung/insulasi_roll_upright_hd.png'
        },
        {
          id: 'safe-clean',
          badge: 'Sehat & Non-Alergi',
          title: 'Bebas Debu Serat Kaca (Fiberglass-Free)',
          description: 'Aman dihirup, tidak menyebabkan gatal pada kulit, dan ramah lingkungan.',
          image: '/assets/pendukung/insulasi_hub_card_hd.png'
        }
      ],
      features: [
        { id: 'f1', icon: 'Flame', title: 'Peredam Panas Maksimal', description: 'Menurunkan suhu ruang di bawah atap hingga 5-10 derajat celcius.' },
        { id: 'f2', icon: 'ShieldCheck', title: 'Tidak Mengandung Serat', description: 'Higienis untuk bangunan rumah tinggal, gudang makanan, dan farmasi.' },
        { id: 'f3', icon: 'Coins', title: 'Hemat Energi AC', description: 'Beban pendingin ruangan berkurang drastis sehingga tagihan listrik lebih hemat.' },
        { id: 'f4', icon: 'Droplets', title: 'Tahan Air & Kelembapan', description: 'Sekaligus berfungsi sebagai penahan rembesan air dan uap lembap.' }
      ],
      variants: [
        {
          name: 'Bubble Foil Double Side 4 mm',
          code: 'BF-4MM',
          lebar_efektif: '1.2 m x 25 m',
          tinggi_gelombang: 'Tebal 4 mm',
          aplikasi: 'Rumah tinggal, ruko, dan kanopi carport.',
          image: '/assets/pendukung/insulasi_roll_horizontal_hd.png'
        },
        {
          name: 'Bubble Foil Double Side 8 mm',
          code: 'BF-8MM',
          lebar_efektif: '1.2 m x 25 m',
          tinggi_gelombang: 'Tebal 8 mm',
          aplikasi: 'Pabrik manufaktur, gudang logistik, dan gelanggang olahraga.',
          image: '/assets/pendukung/insulasi_roll_upright_hd.png'
        }
      ],
      accessories: [
        {
          name: 'Aluminium Foil Tape 2 Inci',
          subtitle: 'Lakban Perekat Sambungan Tahan Panas',
          image: '/assets/greenhouse/acc-baut-waferhead.webp',
          badge: 'High Adhesion',
          description: 'Lakban aluminium murni dengan perekat akrilik tahan panas untuk menutup celah antar sambungan.',
          specs: [
            { label: 'Lebar', value: '48 mm (2 Inci)' },
            { label: 'Panjang', value: '30 Meter' }
          ]
        },
        {
          name: 'Support Bracket Talang Air & Penahan',
          subtitle: 'Klem Penyangga Baja Zinium',
          image: '/assets/pendukung/talang_support_downpipe_hd.png',
          badge: 'Anti Karat',
          description: 'Braket penyangga kokoh penahan debit air hujan lebat.',
          specs: [
            { label: 'Bahan', value: 'Baja Lapis Zinium SNI' },
            { label: 'Ketebalan', value: '1.2 mm Heavy Duty' }
          ]
        }
      ],
      installation_steps: [
        'Bentangkan kawat jaring penopang (roofmesh) di atas rangka gording atap.',
        'Hamparkan lembaran insulasi bubble foil secara membujur dengan sisi mengkilap menghadap ke luar atap.',
        'Rekatkan sambungan antar lembaran menggunakan aluminium foil tape tanpa celah.',
        'Pasang lembaran penutup atap di atas insulasi dan kencangkan dengan sekrup SDS.'
      ]
    }
  },

  'general-page': {
    name: 'Produk Unggulan KENCANA',
    slug: 'produk-unggulan-kencana',
    tagline: 'Kualitas Baja Ringan & Bahan Bangunan Terpercaya Berstandar SNI',
    description: 'Koleksi produk berkualitas dari KENCANA dirancang untuk memberikan kepuasan, keamanan, dan efisiensi terbaik bagi pembangunan gedung, rumah, dan infrastruktur modern di seluruh Indonesia.',
    hero_image: '/assets/img/produk/hero-banner.webp',
    thumbnail: '/assets/pendukung/Kencana-Store-1-1.png',
    brochure_pdf: '/assets/pdf/katalog-kencana.pdf',
    spec_sheet_pdf: '/assets/pdf/spesifikasi-kencana.pdf',
    whatsapp_number: '6281131158222',
    whatsapp_message: 'Halo KENCANA, saya ingin informasi mengenai produk ini.',
    fields: {
      template_type: 'general-page',
      intro_badge: 'KENCANA Indonesia Quality Series',
      intro_heading: 'Solusi Konstruksi Modern Terpercaya dengan Standar Mutu SNI',
      showcase_heading: 'Keunggulan Mutu & Kualitas KENCANA',
      technical_banner_text: 'Komitmen KENCANA dalam menghadirkan bahan bangunan bermutu tinggi untuk ketahanan proyek Anda.',
      technical_image: '/assets/img/spekceiling.png',
      model3d_url: '',
      video_url: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok',
      video_caption: 'Video Tutorial: Petunjuk Pemasangan Produk KENCANA',
      installation_warning: 'Pastikan pemasangan produk dilakukan sesuai instruksi teknis KENCANA untuk menjamin ketahanan dan garansi resmi.',
      prefooter_tagline: 'Membangun Bersama KENCANA',
      prefooter_heading: 'Percayakan Solusi Bangunan Anda pada Ahlinya',
      metrics: [
        { label: 'Standar Mutu', value: 'SNI Resmi' },
        { label: 'Material', value: 'Zinium High Grade' },
        { label: 'Garansi', value: 'Terjamin KENCANA' },
        { label: 'Distribusi', value: '50+ Cabang Nasional' }
      ],
      specs: [
        { label: 'Nama Produk', value: 'Produk Unggulan KENCANA', highlight: true },
        { label: 'Bahan Baku', value: 'Baja Lapis Zinium SNI' },
        { label: 'Ketahanan Karat', value: 'Tinggi (AZ 100)' },
        { label: 'Aplikasi', value: 'Konstruksi & Arsitektur' },
        { label: 'Jangkauan Pasokan', value: 'Seluruh Indonesia' }
      ],
      colors: [
        { name: 'Natural Zinium Silver', hex: '#CBD5E0', code: 'NZ-01' },
        { name: 'Biru Bromo', hex: '#1A365D', code: 'BB-02' }
      ],
      showcase_items: [
        {
          id: 'quality-first',
          badge: 'Standar SNI',
          title: 'Kualitas Mutu Teruji Laboratorium',
          description: 'Setiap produk melewati uji mutu ketat demi menjamin keamanan struktur bangunan Anda.',
          image: '/assets/pendukung/Kencana-Store-1-1.png'
        },
        {
          id: 'national-network',
          badge: '50+ Cabang',
          title: 'Distribusi Cepat ke Seluruh Indonesia',
          description: 'Didukung puluhan pabrik dan cabang resmi untuk memastikan suplai material lancar tepat waktu.',
          image: '/assets/struktural/proyek-atap-smkn.jpg'
        },
        {
          id: 'durable-value',
          badge: 'Tahan Lama',
          title: 'Investasi Jangka Panjang yang Menguntungkan',
          description: 'Ketahanan tinggi terhadap cuaca tropis meminimalkan biaya perbaikan dan perawatan gedung.',
          image: '/assets/img/spekceiling.png'
        }
      ],
      features: [
        { id: 'f1', icon: 'ShieldCheck', title: 'Mutu Berstandar SNI', description: 'Jaminan resmi untuk keamanan dan keandalan bangunan.' },
        { id: 'f2', icon: 'Award', title: 'Garansi Produk Resmi', description: 'Dukungan purna jual dan garansi langsung dari pabrikan.' },
        { id: 'f3', icon: 'Truck', title: 'Ketersediaan Terjamin', description: 'Jaringan distribusi luas di seluruh penjuru nusantara.' }
      ],
      variants: [
        {
          name: 'Varian Standar KENCANA',
          code: 'VAR-STD',
          lebar_efektif: 'Sesuai Standar',
          tinggi_gelombang: 'Presisi',
          aplikasi: 'Bangunan komersial, residensial, dan industri.',
          image: '/assets/pendukung/Kencana-Store-1-1.png'
        }
      ],
      accessories: [
        {
          name: 'Aksesoris Penunjang Original',
          subtitle: 'Komponen Kompatibel KENCANA',
          image: '/assets/greenhouse/acc-drilling-screw.webp',
          badge: 'Original',
          description: 'Perlengkapan pengikat dan baut standar SNI untuk hasil pemasangan maksimal.',
          specs: [
            { label: 'Bahan', value: 'Baja Galvanis Anti Karat' }
          ]
        }
      ],
      installation_steps: [
        'Siapkan area kerja dan periksa kesesuaian dimensi produk dengan gambar rancangan.',
        'Lakukan perakitan atau pemasangan menggunakan perkakas dan perlengkapan pengikat yang disarankan.',
        'Periksa kerapatan serta kekuatan pengikatan untuk memastikan keamanan instalasi.'
      ]
    }
  }
}

/**
 * Get a complete, fully populated ProductForm preset for a given template type.
 */
export function getTemplatePreset(templateType: TemplateType = 'roofing-visual', categoryId: number | null = null, categoryName?: string): ProductForm {
  const preset = TEMPLATE_PRESETS[templateType] || TEMPLATE_PRESETS['roofing-visual']
  
  // Clone cleanly to avoid mutations
  const clone = JSON.parse(JSON.stringify(preset)) as TemplatePresetContent
  
  // Customize badge/name if categoryName is provided
  if (categoryName) {
    clone.fields.intro_badge = `KENCANA ${categoryName.toUpperCase()} SERIES`
  }

  return {
    product_category_id: categoryId,
    name: clone.name,
    slug: clone.slug,
    tagline: clone.tagline,
    description: clone.description,
    hero_image: clone.hero_image,
    thumbnail: clone.thumbnail,
    fields: clone.fields,
    brochure_pdf: clone.brochure_pdf,
    spec_sheet_pdf: clone.spec_sheet_pdf,
    seo_title: `${clone.name} | KENCANA Ahlinya Baja Ringan SNI`,
    meta_description: clone.description.slice(0, 160),
    og_image: clone.hero_image,
    whatsapp_number: clone.whatsapp_number,
    whatsapp_message: clone.whatsapp_message,
    status: 'active',
    sort_order: 0
  }
}

export interface RoofingAtapFeature {
  icon: string
  title: string
  subtitle?: string
  description: string
}

export interface RoofingAtapSpecItem {
  label: string
  value: string
}

export interface RoofingAtapColorItem {
  id: string
  name: string
  code: string
  image: string
}

export interface RoofingAtapTypeItem {
  name: string
  code: string
  lebarEfektif: string
  tinggiGelombang: string
  aplikasi: string
}

export interface RoofingAtapAccessoryItem {
  name: string
  image: string
  desc: string
  badge: string
}

export interface RoofingAtapDetail {
  id: string
  slug: string
  canonicalUrl: string
  title: string
  codeName: string
  categoryBadge: string
  tagline: string
  description: string
  quoteHighlight: string
  heroImage: string
  diagramImage: string
  infographicImage?: string
  technicalDrawingImage?: string
  spekGraphicImage?: string
  glbModel?: string
  youtubeId?: string
  lebarEfektif: string
  tebalStandar: string
  kemiringanMin: string
  bahanMaterial: string
  panjangStandar: string
  spesifikasi: RoofingAtapSpecItem[]
  features: RoofingAtapFeature[]
  colors: RoofingAtapColorItem[]
  typesList?: RoofingAtapTypeItem[]
  specificAccessories?: RoofingAtapAccessoryItem[]
  installationTips: string[]
}

export const useRoofingAtapDetailProducts = () => {
  const commonColors: RoofingAtapColorItem[] = [
    {
      id: 'biru-bromo',
      name: 'Biru Bromo',
      code: 'Color Coated Blue',
      image: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png'
    },
    {
      id: 'hijau-borneo',
      name: 'Hijau Borneo',
      code: 'Color Coated Green',
      image: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png'
    },
    {
      id: 'merah-merapi',
      name: 'Merah Merapi',
      code: 'Color Coated Deep Red',
      image: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png'
    },
    {
      id: 'merah-carita',
      name: 'Merah Carita',
      code: 'Color Coated Bright Red',
      image: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png'
    },
    {
      id: 'coklat-toraja',
      name: 'Coklat Toraja',
      code: 'Color Coated Brown',
      image: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png'
    },
    {
      id: 'abu-abu',
      name: 'Abu-Abu Metalik',
      code: 'Color Coated Gray',
      image: '/assets/roofing-walling/atap/Mask-group-7-300x216.png'
    },
    {
      id: 'netral-zinium',
      name: 'Netral Zinium®',
      code: 'Galvalume Silver Spangle',
      image: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png'
    }
  ]

  const products: Record<string, RoofingAtapDetail> = {
    ecoclip: {
      id: 'ecoclip',
      slug: 'detail-produk-roofingwailing-atap-ecolip',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-ecolip',
      title: 'Ecoclip (690 & 1000)',
      codeName: 'ECOCLIP-690 / 1000',
      categoryBadge: 'BOLTLESS SYSTEM / CONCEALED FIXING',
      tagline: 'Sistem Atap Klip Tersembunyi Tanpa Sekrup Luar Bebas Kebocoran',
      description:
        'Ecoclip hadir sebagai solusi atap baja ringan dan cladding modern dengan tampilan rapi dan estetik tanpa sekrup terbuka (boltless). Sistem pengikatan tersembunyi (concealed fixing) serta penjepitan (fixing strap) memperkuat pemasangan dan meningkatkan ketahanan terhadap kebocoran serta beban angin tinggi.',
      quoteHighlight:
        'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless).',
      heroImage: '/assets/roofing-walling/atap/ecoclip.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-ecoclip-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096594-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Ecoclip-1.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap1-.png',
      glbModel: '/assets/roofing-walling/atap/ecoclip-690.glb',
      youtubeId: 'N5GcDnf1gok',
      lebarEfektif: '690 mm & 1000 mm',
      tebalStandar: '0.40 – 0.75 mm BMT/TCT',
      kemiringanMin: '1° – 2° (Sangat Landai)',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Ecoclip (690 & 1000) KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Tipe Sambungan', value: 'Boltless (Klip Pengunci Tersembunyi / Concealed Fixing)' },
        { label: 'Lebar Efektif', value: '690 mm (Ecoclip 690) & 1.000 mm (Ecoclip 1000)' },
        { label: 'Ketebalan Lembaran', value: '0.40 mm – 0.75 mm (BMT / TCT)' },
        { label: 'Panjang Lembaran', value: 'Custom Sesuai Kebutuhan Lapangan (Tanpa Sambungan)' },
        { label: 'Kemiringan Minimum', value: '1° (Sudut Kemiringan Sangat Landai)' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, Baja Mutu Tinggi)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'ShieldCheck',
          title: 'Bebas Kebocoran 100%',
          subtitle: 'Tanpa Pelubangan Sekrup',
          description: 'Lembaran atap dipasang menggunakan klip jepit tersembunyi tanpa ditembus sekrup, mengeliminasi risiko rembesan air hujan.'
        },
        {
          icon: 'SlidersHorizontal',
          title: 'Sudut Sangat Landai',
          subtitle: 'Hingga Kemiringan 1°',
          description: 'Dapat diaplikasikan pada atap berbentang panjang dengan sudut kemiringan hingga 1 derajat berkat alur rusuk tinggi penampung air.'
        },
        {
          icon: 'Wind',
          title: 'Daya Tahan Angin Tinggi',
          subtitle: 'Sistem Fixing Strap Kokoh',
          description: 'Klip dan fixing strap baja menahan lembaran atap secara seragam, teruji aman terhadap daya hisap angin kencang.'
        },
        {
          icon: 'Layers',
          title: 'Estetika Bersih & Modern',
          subtitle: 'Tampilan Atap Rapi',
          description: 'Permukaan atap mulus tanpa deretan kepala sekrup menonjol, memberikan sentuhan arsitektural kontemporer yang elegan.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Ecoclip 690',
          code: 'ECOCLIP-690',
          lebarEfektif: '690 mm',
          tinggiGelombang: '37 mm',
          aplikasi: 'Atap bentang lebar, kanopi pabrik, dan bangunan industri sudut kemiringan minimum 1°'
        },
        {
          name: 'Ecoclip 1000',
          code: 'ECOCLIP-1000',
          lebarEfektif: '1000 mm (1 Meter)',
          tinggiGelombang: '37 mm',
          aplikasi: 'Gudang logistik dan pabrik skala besar dengan kecepatan pemasangan dan produktivitas tinggi'
        }
      ],
      specificAccessories: [
        {
          name: 'Fixing Strap / Klip Pengunci Ecoclip',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Concealed Fixing Clip',
          desc: 'Klip pengunci baja galvanis mutu tinggi penahan lembaran atap secara kokoh tanpa melubangi permukaan luar.'
        },
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup bubungan atap presisi berdaya tahan korosi tinggi yang menjamin kekedapan air di puncak atap.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tampias air hujan angin kencang.'
        }
      ],
      installationTips: [
        'Pasang klip pengikat pertama pada gording dengan perataan jarak presisi sesuai lebar modul 690 mm atau 1000 mm.',
        'Kaitkan rusuk pertama atap Ecoclip pada klip hingga terdengar bunyi klik rapat dan kencang.',
        'Gunakan alat penekan (crimping tool / fixing strap) pada sambungan klip untuk memastikan penguncian sempurna di sepanjang bentang.'
      ]
    },

    ecosnap: {
      id: 'ecosnap',
      slug: 'detail-produk-roofing-wailing-atap-ecosnap',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap',
      title: 'Ecosnap-445',
      codeName: 'ECOSNAP-445 (FIXINGSNAP)',
      categoryBadge: 'SNAP-LOCK INTERLOCKING ROOF',
      tagline: 'Profil Atap Standing Seam Snap-On Arsitektural Modern Bebas Sekrup Luar',
      description:
        'Ecosnap memiliki dua gelombang sayap yang berfungsi sebagai pengait klip yang dikaitkan ke fixing snap dan atap selanjutnya. Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang. Selain itu, kehadiran fixing snap membuat tampilan atap lebih elegan karena baut tak terlihat. Kebocoran pun dapat dicegah mengingat minimnya lubang baut pada atap.',
      quoteHighlight:
        'Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.',
      heroImage: '/assets/roofing-walling/atap/ecosnap.png',
      diagramImage: '/assets/roofing-walling/atap/spek-ecosnap1.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096590.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecosnap1.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap1-.png',
      glbModel: '/assets/roofing-walling/atap/Ecosnap.glb',
      lebarEfektif: '445 mm',
      tebalStandar: '0.30 – 0.50 mm BMT/TCT',
      kemiringanMin: '2° (Landai)',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Ecosnap-445 (Fixingsnap) KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Tipe Sambungan', value: 'Snap-Lock Interlocking (Fixing Snap Tersembunyi)' },
        { label: 'Lebar Efektif', value: '445 mm (Tepat Di Bawah Setengah Meter)' },
        { label: 'Ketebalan Lembaran', value: '0.30 mm – 0.50 mm (BMT / TCT)' },
        { label: 'Panjang Lembaran', value: 'Custom Sesuai Panjang Bidang Atap' },
        { label: 'Kemiringan Minimum', value: '2°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Zap',
          title: 'Mudah & Cepat Dipasang',
          subtitle: 'Lebar Kompak 445 mm',
          description: 'Dimensi modular yang ringan dan praktis memudahkan aplikator bermanuver di atas rangka atap tanpa risiko tertekuk.'
        },
        {
          icon: 'EyeOff',
          title: 'Baut Tak Terlihat',
          subtitle: 'Sistem Fixing Snap',
          description: 'Sekrup tertanam di balik fixing snap, menciptakan garis vertikal standing seam yang mewah bebas karat kepala baut.'
        },
        {
          icon: 'Droplets',
          title: 'Anti Bocor Maksimal',
          subtitle: 'Minim Lubang Sambungan',
          description: 'Kedua sayap gelombang saling mengunci dengan alur pelindung air hujan berkecepatan tinggi.'
        },
        {
          icon: 'Sparkles',
          title: 'Estetika Bangunan Mewah',
          subtitle: 'Gaya Arsitektur Kontemporer',
          description: 'Sangat cocok diaplikasikan pada vila, perumahan modern minimalis, paviliun kafe, dan fasad komersial.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Ecosnap 445',
          code: 'ECOSNAP-445',
          lebarEfektif: '445 mm',
          tinggiGelombang: '32 mm',
          aplikasi: 'Hunian modern berkelas, vila kontemporer, resor, kafe pavilion, dan fasad dinding vertikal.'
        }
      ],
      specificAccessories: [
        {
          name: 'Fixing Snap Ecosnap Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Snap-Lock Hidden Clip',
          desc: 'Klip snap tersembunyi berteknologi interlock yang mengunci sayap atap secara kuat tanpa sekrup tembus.'
        },
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup nok puncak atap presisi tinggi pelindung perbatasan bidang atap dari angin dan curah hujan lebat.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung perbatasan tepi, jurai luar, dan dinding sopi-sopi pencegah rembesan samping berpenampilan rapi.'
        }
      ],
      installationTips: [
        'Kaitkan modul fixing snap pada reng gording atap menggunakan baut SDS berderat halus.',
        'Tekan gelombang pengait Ecosnap ke dalam alur fixing snap hingga terkunci rapat (snap-lock).',
        'Lanjutkan modul berikutnya dengan menekan sayap interlock secara konsisten dari pangkal hingga bubungan.'
      ]
    },

    ecospan: {
      id: 'ecospan',
      slug: 'detail-produk-roofingwailing-atap-ecospan-7501000',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-ecospan-7501000',
      title: 'Ecospan (750 & 1000)',
      codeName: 'ECOSPAN-750 / 1000',
      categoryBadge: 'WIDE SPAN RIB / MULTI-PURPOSE',
      tagline: 'Profil Atap Trapesium Bentang Lebar dengan Alur Pengaman Kapiler Anti-Bocor',
      description:
        'Ecospan hadir sebagai solusi atap baja ringan untuk bangunan dengan bidang luas dan kemiringan landai. Profilnya dilengkapi alur pengaman untuk meningkatkan ketahanan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.',
      quoteHighlight:
        'Alur pengaman anti bocor serta sistem pengunci overlapping.',
      heroImage: '/assets/roofing-walling/atap/ecospan.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096686-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-ecospan-scaled.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap1-.png',
      glbModel: '/assets/roofing-walling/atap/Ecospan.glb',
      lebarEfektif: '750 mm & 1000 mm',
      tebalStandar: '0.25 – 0.50 mm BMT/TCT',
      kemiringanMin: '3°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Ecospan (750 & 1000) KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Bentuk Profil', value: 'Trapesium Bentang Lebar dengan Alur Kapiler Overlap' },
        { label: 'Lebar Efektif', value: '750 mm (Ecospan 750) & 1.000 mm (Ecospan 1000)' },
        { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '3°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Aplikasi Khusus', value: 'Dapat Dibentuk Lengkung (Crimp Curved Roof)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Maximize2',
          title: 'Efisiensi Bentang Lebar',
          subtitle: 'Pilihan Lebar 750 & 1000 mm',
          description: 'Cakupan bidang lebar mengurangi jumlah sambungan per meter persegi, menghemat waktu dan biaya pemasangan.'
        },
        {
          icon: 'Droplets',
          title: 'Alur Kapiler Anti-Bocor',
          subtitle: 'Sistem Overlapping Presisi',
          description: 'Celah kapiler ganda pada overlap sisi rusuk memecah tegangan air hujan dan mencegah rembesan angin samping.'
        },
        {
          icon: 'Layers',
          title: 'Bisa Dibentuk Melengkung',
          subtitle: 'Crimping Curve Fleksibel',
          description: 'Dapat diproses crimping untuk struktur atap melengkung kanopi stadion, hanggar, dan kubah modern.'
        },
        {
          icon: 'Coins',
          title: 'Hemat Biaya Rangka',
          subtitle: 'Jarak Gording Lebih Lebar',
          description: 'Rusuk trapesium yang kaku mampu menahan beban bentang antar gording yang lebih renggang.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Ecospan 750',
          code: 'ECOSPAN-750',
          lebarEfektif: '750 mm',
          tinggiGelombang: '25 mm',
          aplikasi: 'Atap gedung serbaguna, pabrik, gudang industri menengah, dan kanopi komersial.'
        },
        {
          name: 'Ecospan 1000',
          code: 'ECOSPAN-1000',
          lebarEfektif: '1000 mm (1 Meter)',
          tinggiGelombang: '25 mm',
          aplikasi: 'Proyek bentang ekstra lebar, hangar logistik, dan struktur atap lengkung (crimping curve).'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Bubungan atap bersudut presisi pelindung pertemuan bidang puncak atap trapesium.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung lisplang dan dinding penutup samping peredam hembusan angin kencang.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Baut pengikat anti karat lapis Ruspert dilengkapi ring karet EPDM elastis anti bocor.'
        }
      ],
      installationTips: [
        'Pastikan arah overlap berlawanan dengan arah datangnya angin dominan untuk mencegah tampias.',
        'Gunakan baut SDS Kencana berdiameter 12-14 x 50 mm dilengkapi washer EPDM kedap air.',
        'Kencangkan baut pada puncak rusuk dengan torsi terukur agar ring karet tidak pecah.'
      ]
    },

    ecotrim: {
      id: 'ecotrim',
      slug: 'detail-produk-roofingwailing-atap-ecotrim-1060',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-ecotrim-1060',
      title: 'Ecotrim-1060',
      codeName: 'ECOTRIM-1060',
      categoryBadge: '5-RIBS INDUSTRIAL / WALL CLADDING',
      tagline: 'Inovasi Atap 5 Gelombang Ekstra Lebar 1060 mm dengan Rusuk Kaku Anti Penyok',
      description:
        'Atap dengan 5 gelombang ini tidak hanya dilengkapi dengan overlapping yang saling mengunci dan alur pengaman, sehingga aman dari kebocoran. Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok. Dilengkapi pula dengan berbagai pilihan warna, menjadikan Ecotrim siap untuk mempercantik tampilan bangunan.',
      quoteHighlight:
        'Inovasi profil pada Ecotrim pun membuat produk ini tidak mudah penyok.',
      heroImage: '/assets/roofing-walling/atap/ecotrim.png',
      diagramImage: '/assets/roofing-walling/atap/spek-ecotrim.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096647-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecotrim.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap2.png',
      glbModel: '/assets/roofing-walling/atap/Ecotrim.glb',
      lebarEfektif: '1060 mm (Lebar Ekstra)',
      tebalStandar: '0.25 – 0.50 mm BMT/TCT',
      kemiringanMin: '5°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Ecotrim-1060 KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Bentuk Profil', value: '5 Gelombang Trapesium dengan Rusuk Kaku Anti-Penyok' },
        { label: 'Lebar Efektif', value: '1.060 mm (Lebar Ekstra Ekonomis)' },
        { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '5°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Fungsi Aplikasi', value: 'Atap Bangunan & Dinding Cladding Eksterior' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Shield',
          title: 'Tidak Mudah Penyok',
          subtitle: 'Inovasi Rusuk Kaku',
          description: 'Geometri rusuk lekukan khusus memberikan kekakuan lembaran ekstra tinggi saat diinjak saat proses perawatan atap.'
        },
        {
          icon: 'Maximize2',
          title: 'Lebar Ekstra 1060 mm',
          subtitle: 'Paling Hemat Material',
          description: 'Lebar efektif lebih dari 1 meter menghasilkan jumlah lembaran yang lebih sedikit dan memangkas waktu pengerjaan proyek.'
        },
        {
          icon: 'CheckCircle2',
          title: 'Overlapping Saling Mengunci',
          subtitle: 'Alur Pengaman Teruji',
          description: 'Sambungan samping mengunci rapat dan mencegah rembesan air hujan akibat angin kencang.'
        },
        {
          icon: 'Palette',
          title: 'Pilihan Warna Menawan',
          subtitle: 'Finishing Tahan Pudar',
          description: 'Pilihan warna cat berkualitas prima siap mempercantik fasad bangunan pergudangan, pabrik, dan komersial.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Ecotrim 1060',
          code: 'ECOTRIM-1060',
          lebarEfektif: '1060 mm (1.06 Meter)',
          tinggiGelombang: '28 mm',
          aplikasi: 'Atap bentang luas pabrik, gedung konvensi, serta dinding pembungkus luar (wall cladding) industri.'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup bubungan atap trapesium presisi dengan alur pengunci pelindung bocor.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung sudut dinding dan lisplang penahan rembesan air hujan bertekanan tinggi.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Sekrup baja keras berlapisan anti karat dengan ring washer neoprene kedap rembesan.'
        }
      ],
      installationTips: [
        'Pasang lembaran secara berurutan mulai dari bagian atap yang paling bawah menuju bubungan.',
        'Pastikan gelombang tepi menutupi rusuk lawan dengan posisi interlocking sejajar 100%.',
        'Gunakan dynabolt dan baut SDS berkepala hexagonal berstandar Ruspert anti karat.'
      ]
    },

    econine: {
      id: 'econine',
      slug: 'detail-produk-roofingwailing-atap-econine',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-econine',
      title: 'Econine',
      codeName: 'ECONINE (9-RIBS)',
      categoryBadge: '9-RIBS RESIDENTIAL & COMMERCIAL',
      tagline: 'Atap 9 Gelombang Rapat Dinamis Berdaya Tahan Tinggi untuk Perlindungan Maksimal',
      description:
        'Atap Econine merupakan produk atap baja ringan KENCANA dengan profil 9 gelombang. Dibuat dari material baja berkualitas tinggi dengan lapisan pelindung anti karat, Econine KENCANA memastikan rumah atau bangunan Anda tetap aman dan tahan lama dalam berbagai kondisi cuaca ekstrem.',
      quoteHighlight:
        'Dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.',
      heroImage: '/assets/roofing-walling/atap/econine.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-5-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096731-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-5-scaled.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap1-.png',
      glbModel: '/assets/roofing-walling/atap/Econine.glb',
      lebarEfektif: '680 mm / 750 mm',
      tebalStandar: '0.25 – 0.45 mm BMT/TCT',
      kemiringanMin: '5°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Econine KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Bentuk Profil', value: '9 Gelombang Rapat (High-Density Ribs)' },
        { label: 'Lebar Efektif', value: '680 mm' },
        { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.45 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '5°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Layers',
          title: '9 Gelombang Rapat',
          subtitle: 'Kekakuan Lembaran Maksimal',
          description: 'Kerapatan 9 gelombang menyebarkan beban vertikal secara merata dan mencegah lendutan di antara tumpuan reng.'
        },
        {
          icon: 'ShieldCheck',
          title: 'Tahan Cuaca Ekstrem',
          subtitle: 'Proteksi Zinium® SNI',
          description: 'Lapisan paduan seng-aluminium melindungi dari karat asam air hujan dan korosi atmosfer tropis Indonesia.'
        },
        {
          icon: 'Sparkles',
          title: 'Tampilan Menawan & Rapi',
          subtitle: 'Estetika Simetris',
          description: 'Profil bergaris ritmis modern sangat ideal untuk kanopi carport, teras, atap rumah tinggal, dan fasilitas publik.'
        },
        {
          icon: 'Flame',
          title: 'Tahan Panas & Api',
          subtitle: 'Material Logam Incombustible',
          description: 'Material baja tidak menyebarkan nyala api dan mampu memantulkan panas sinar matahari secara efektif.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Econine 680',
          code: 'ECONINE-680',
          lebarEfektif: '680 mm',
          tinggiGelombang: '12 mm',
          aplikasi: 'Kanopi carport, teras rumah, shelter parkir, atap hunian minimalis modern, dan selasar pertokoan.'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup nok puncak atap Zinium tahan cuaca ekstrem dan anti karat.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Flashing tepi kanopi dan pertemuan dinding pelindung cipratan air hujan.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording.'
        }
      ],
      installationTips: [
        'Gunakan sekrup SDS setiap dua lembah gelombang pada tumpuan gording luar dan ujung bubungan.',
        'Potong lembaran hanya menggunakan gunting baja ringan manual atau nibbler (hindari mesin gerinda potong panas agar lapisan Zinium tidak rusak).',
        'Pastikan overlap minimal 200 mm pada sambungan memanjang jika menggunakan dua lembar bertingkat.'
      ]
    },

    'gelombang-bulat': {
      id: 'gelombang-bulat',
      slug: 'detail-produk-roofingwailing-atap-gelombang-bulat',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-gelombang-bulat',
      title: 'Gelombang Bulat',
      codeName: 'GELOMBANG BULAT (SINUSOIDAL)',
      categoryBadge: 'SINUSOIDAL CLASSIC / SMOOTH CURVE',
      tagline: 'Desain Gelombang Bulat Timeless dengan Kekuatan Ekstra & Pembuangan Air Efisien',
      description:
        'Gelombang atap dengan bentuk bulat memiliki design yang terkesan tidak kaku seperti profil trapesium atap gelombang yang lain, cocok digunakan untuk desain bangunan yang mengutamakan estetika. Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
      quoteHighlight:
        'Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
      heroImage: '/assets/roofing-walling/atap/gelombang-bulat.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-4-2-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096719-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-2-scaled.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap1-.png',
      glbModel: '/assets/roofing-walling/atap/Gelombang-Bulat.glb',
      lebarEfektif: '800 mm',
      tebalStandar: '0.25 – 0.40 mm BMT/TCT',
      kemiringanMin: '5°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'Gelombang Bulat KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Bentuk Profil', value: 'Sinusoidal (Gelombang Bulat Melengkung Mulus)' },
        { label: 'Lebar Efektif', value: '800 mm' },
        { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.40 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '5°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Waves',
          title: 'Bentuk Bulat Tidak Kaku',
          subtitle: 'Estetika Timeless',
          description: 'Garis lengkung halus memberikan kesan visual arsitektural yang dinamis, tidak monoton, dan ramah visual.'
        },
        {
          icon: 'Droplets',
          title: 'Pembuangan Air Efisien',
          subtitle: 'Aliran Air Alami Tanpa Hambatan',
          description: 'Radius dasar gelombang bulat mempercepat laju air hujan tercurah ke talang tanpa ada sudut tajam pengumpul endapan kotoran.'
        },
        {
          icon: 'Shield',
          title: 'Distribusi Beban Seimbang',
          subtitle: 'Ketahanan Benturan Tinggi',
          description: 'Geometri kurva melingkar menyerap tegangan mekanis dan beban lentur secara merata di seluruh penampang.'
        },
        {
          icon: 'Sparkles',
          title: 'Mudah Dibersihkan Alami',
          subtitle: 'Self-Cleaning Saat Hujan',
          description: 'Lekukan mulus memungkinkan debu dan dedaunan tersapu bersih secara otomatis oleh curahan air hujan.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'Gelombang Bulat 800',
          code: 'GELOMBANG-BULAT-800',
          lebarEfektif: '800 mm',
          tinggiGelombang: '18 mm',
          aplikasi: 'Atap bangunan peternakan modern, pertanian, hunian tropis klasik, kanopi, dan pagar proyek.'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Bulat Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Sinusoidal Ridge Cap',
          desc: 'Penutup nok bubungan berprofil lengkung bulat serasi dengan lembaran atap sinusoidal.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung pertemuan jurai luar dan tepi samping atap berprofil rapi.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording.'
        }
      ],
      installationTips: [
        'Terapkan overlap minimal 1,5 hingga 2 gelombang samping untuk kemiringan di bawah 10 derajat.',
        'Gunakan sekrup SDS pada puncak gelombang dengan pelindung ring EPDM washer untuk mencegah rembesan air.',
        'Hindari menginjak langsung puncak gelombang bulat; gunakan papan tumpuan tumpu saat proses pemasangan.'
      ]
    },

    kr3: {
      id: 'kr3',
      slug: 'detail-produk-roofingwailing-atap-kr3-760',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760',
      title: 'KR-3 (760)',
      codeName: 'KR-3 (760)',
      categoryBadge: '3 HEAVY RIBS / DEEP TROUGH',
      tagline: 'Tinggi Gelombang 30 mm dengan Kapasitas Debit Air Sangat Besar & Rusuk Penguat Tengah',
      description:
        'Memiliki tinggi gelombang 30mm dengan jumlah gelombang sebanyak 3 membuat atap ini memiliki daya tampung air yang lebih banyak, memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat. Dilengkapi juga dengan alur pengaman pada bagian overlapping yang berfungsi untuk mencegah kebocoran pada pemakaian atap.',
      quoteHighlight:
        'Memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat.',
      heroImage: '/assets/roofing-walling/atap/kr3.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-2-2-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096691-1-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-2-2-scaled.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap2.png',
      glbModel: '/assets/roofing-walling/atap/KR5.glb',
      lebarEfektif: '760 mm',
      tebalStandar: '0.30 – 0.50 mm BMT/TCT',
      kemiringanMin: '3°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'KR-3 (760) KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Tinggi Rusuk Gelombang', value: '30 mm (Ekstra Tinggi / Deep Rib)' },
        { label: 'Lebar Efektif', value: '760 mm' },
        { label: 'Jumlah Rusuk', value: '3 Gelombang Trapesium dengan Garis Rusuk Tengah' },
        { label: 'Ketebalan Lembaran', value: '0.30 mm – 0.50 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '3°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Waves',
          title: 'Tinggi Gelombang 30 mm',
          subtitle: 'Daya Tampung Air Maksimal',
          description: 'Ketinggian rusuk 30 mm mampu mengalirkan volume curah hujan lebat tropis tanpa risiko air meluap melompati gelombang samping.'
        },
        {
          icon: 'Ruler',
          title: 'Profil Garis Penguat Tengah',
          subtitle: 'Kekuatan Struktural Ekstra',
          description: 'Garis timbul pada bidang bawah gelombang meningkatkan momen inersia penampang lembaran sehingga lebih kokoh dan tidak lendut.'
        },
        {
          icon: 'CheckCircle2',
          title: 'Alur Pengaman Overlapping',
          subtitle: 'Anti Bocor Samping',
          description: 'Dilengkapi sistem alur pengaman di sayap overlap untuk menghalangi rembesan air kapiler yang terdorong angin kencang.'
        },
        {
          icon: 'Building2',
          title: 'Optimal Bangunan Industri',
          subtitle: 'Bentang Gording Panjang',
          description: 'Sangat direkomendasikan untuk pabrik, gudang logistik, dan fasilitas manufaktur dengan bentang atap panjang.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'KR-3 (760)',
          code: 'KR-3-760',
          lebarEfektif: '760 mm',
          tinggiGelombang: '30 mm (Deep Rib)',
          aplikasi: 'Bangunan industri bentang lebar, gudang distribusi, pabrik dengan debit curah hujan ekstrem, dan atap landai.'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup nok puncak atap berkekuatan tinggi dengan alur pengunci kedap air.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung jurai luar dan tepi samping atap penahan tampias badai hujan lebat.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording.'
        }
      ],
      installationTips: [
        'Pastikan jarak gording diperhitungkan secara akurat sesuai ketebalan BMT lembaran KR-3.',
        'Pasang sekrup SDS berulir tajam dengan ring karet EPDM tebal pada puncak rusuk.',
        'Cek alur kapiler sambungan overlap agar tidak terjepit atau melintir saat sekrup dikencangkan.'
      ]
    },

    kr5: {
      id: 'kr5',
      slug: 'detail-produk-roofingwailing-atap-kr5-750',
      canonicalUrl: 'http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750',
      title: 'KR-5 (750)',
      codeName: 'KR-5 (750)',
      categoryBadge: '5 RIBS FLAGSHIP / PROYEK FAVORIT',
      tagline: 'Solusi Atap 5 Gelombang Terpopuler dengan Alur Pengaman Anti Bocor Teruji',
      description:
        'Atap KR-5 (750) hadir sebagai solusi atap baja ringan tahan karat dengan profil lima gelombang dan bidang antargelombang yang lebih lebar untuk menyalurkan air hujan secara terarah. Sistem overlapping dirancang untuk mencegah kebocoran.',
      quoteHighlight:
        'KR5 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran.',
      heroImage: '/assets/roofing-walling/atap/kr5.png',
      diagramImage: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
      infographicImage: '/assets/roofing-walling/atap/Group-48096691-1-scaled.png',
      technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
      spekGraphicImage: '/assets/roofing-walling/atap/Spek-atap2.png',
      glbModel: '/assets/roofing-walling/atap/KR5.glb',
      lebarEfektif: '750 mm',
      tebalStandar: '0.25 – 0.50 mm BMT/TCT',
      kemiringanMin: '5°',
      bahanMaterial: 'Zinium® (55% Al, 43.5% Zn, 1.5% Si)',
      panjangStandar: 'Sesuai Pesanan (Cut-to-Length)',
      spesifikasi: [
        { label: 'Nama Produk', value: 'KR-5 (750) KENCANA®' },
        { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium® SNI 4096:2007' },
        { label: 'Bentuk Profil', value: '5 Gelombang Trapesium Simetris dengan Alur Pengaman' },
        { label: 'Lebar Efektif', value: '750 mm' },
        { label: 'Jumlah Rusuk', value: '5 Gelombang Trapesium Berjarak Presisi' },
        { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.50 mm (BMT / TCT)' },
        { label: 'Kemiringan Minimum', value: '5°' },
        { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa)' },
        { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
      ],
      features: [
        {
          icon: 'Award',
          title: 'Produk Terfavorit Arsitek',
          subtitle: 'Standar Proyek Nasional',
          description: 'Profil atap 5 gelombang paling banyak diaplikasikan di ribuan proyek perumahan, komersial, dan pergudangan di seluruh Indonesia.'
        },
        {
          icon: 'Droplets',
          title: 'Alur Pengaman Anti-Bocor',
          subtitle: 'Talang Kapiler Terintegrasi',
          description: 'Alur pengaman ganda pada sayap sambungan menahan rembesan air hujan saat terjadi hujan angin intensitas tinggi.'
        },
        {
          icon: 'Maximize2',
          title: 'Bidang Aliran Air Lebih Lebar',
          subtitle: 'Penyaluran Air Terarah',
          description: 'Bidang antargelombang yang lapang mempercepat laju air hujan mengalir tanpa hambatan ke talang pembuangan.'
        },
        {
          icon: 'ShieldCheck',
          title: 'Presisi Roll-Forming SNI',
          subtitle: 'Bahan Zinium® Anti Karat',
          description: 'Diproduksi dengan mesin roll-forming presisi berkecepatan tinggi yang menjamin kelurusan dan kerapatan sambungan antar lembar.'
        }
      ],
      colors: commonColors,
      typesList: [
        {
          name: 'KR-5 (750)',
          code: 'KR-5-750',
          lebarEfektif: '750 mm',
          tinggiGelombang: '25 mm',
          aplikasi: 'Perumahan residensial, pergudangan, ruko, gedung perkantoran, dan proyek infrastruktur pemerintah.'
        }
      ],
      specificAccessories: [
        {
          name: 'Nok Standar C-Ridge Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096589.png',
          badge: 'Zinium® Steel Ridge',
          desc: 'Penutup nok puncak atap presisi berdaya tahan korosi tinggi menjamin kerapatan puncak.'
        },
        {
          name: 'Flashing Penutup Zinium®',
          image: '/assets/roofing-walling/atap/Group-48096567-4.png',
          badge: 'Weatherproof Flashing',
          desc: 'Pelindung sudut tepi dan dinding sopi-sopi untuk estetika rapi dan proteksi tempias air hujan.'
        },
        {
          name: 'Self Drilling Screw (SDS) Kencana',
          image: '/assets/roofing-walling/atap/Group-48096630.png',
          badge: 'Baut Pengikat Ber-EPDM',
          desc: 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording.'
        }
      ],
      installationTips: [
        'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
        'Kunci sambungan overlap samping dengan sekrup SDS Kencana setiap tumpuan gording reng.',
        'Gunakan penutup bubungan (Nok Standar / Nok Bulat Zinium) yang kompatibel untuk hasil akhir yang kedap air.'
      ]
    }
  }

  const getProductById = (id: string): RoofingAtapDetail | null => {
    return products[id] || null
  }

  const getProductBySlug = (slug: string): RoofingAtapDetail | null => {
    const cleanSlug = slug.replace(/^\/+|\/+$/g, '')
    return Object.values(products).find(p => p.slug === cleanSlug) || null
  }

  const allProductList = Object.values(products)

  return {
    products,
    allProductList,
    getProductById,
    getProductBySlug
  }
}


import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { Product } from '~/types'

export const useProducts = () => {
  const { locale } = useI18n()

  const products = computed<Product[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 1,
        slug: 'kencana-truss',
        name: isEn ? 'Kencana Truss (Lightweight Steel Framing)' : 'Kencana Truss (Rangka Baja Ringan)',
        category: 'Baja Ringan',
        tagline: isEn ? 'Gold Standard for Modern Housing & Building Roof Framing SNI 8399:2017' : 'Standar Emas Rangka Atap Rumah & Gedung Modern SNI 8399:2017',
        description: isEn
          ? 'Kencana Truss is produced from zinc-aluminium coated high-tensile steel G550 (5500 kg/cm2). Termite-proof, corrosion-resistant, and featuring precision profiles with double stiffener ribs to ensure structural roof stability for homes and multistory buildings.'
          : 'Kencana Truss diproduksi dari baja lapis seng dan aluminium (Galvalume) berkekuatan tarik tinggi G550 (5500 kg/cm2). Anti rayap, tahan korosi, dan memiliki profil presisi dengan rusuk pengaku ganda yang menjamin kestabilan struktur atap rumah dan gedung bertingkat.',
        image: '/assets/img/detil-produk-kanal-c.webp',
        specifications: {
          'Bahan Dasar': isEn ? 'High Tensile Steel G550' : 'Baja High Tensile G550',
          'Lapisan Pelindung': 'Zinc-Aluminium (Galvalume/Zincalume)',
          'Standar Uji': 'SNI 8399:2017 & SNI 4096:2007/2019',
          'Profil': 'Kanal C (C75.75, C75.100) & Reng U (U32.45)',
          'Ketebalan': isEn ? '0.75 mm to 1.00 mm (TCT)' : '0.75 mm s/d 1.00 mm (TCT)'
        },
        features: [
          isEn ? 'Lifetime Termite & Corrosion Proof' : 'Anti Rayap & Anti Karat Seumur Hidup',
          isEn ? 'Earthquake & Heavy Wind Resistant' : 'Tahan Gempa dan Beban Angin Kencang',
          isEn ? 'High Precision via Computerized Rollforming Machinery' : 'Presisi Tinggi Menggunakan Mesin Rollforming Terkomputerisasi',
          isEn ? 'Fast Installation, Saves Labor Costs Up to 35%' : 'Pemasangan Cepat, Menghemat Biaya Tenaga Kerja Hingga 35%'
        ]
      },
      {
        id: 2,
        slug: 'genteng-metal-kencana',
        name: isEn ? 'Kencana Klasik & Cakra Metal Tiles' : 'Genteng Metal Kencana Klasik & Cakra',
        category: 'Genteng Metal',
        tagline: isEn ? 'Maximum Aesthetic Protection, Leak-Proof & Noise Dampening' : 'Perlindungan Estetis Maksimal Anti Bocor dan Peredam Bising',
        description: isEn
          ? 'Kencana metal tile combines the strength of Galvalume steel with natural volcanic stone coating to dampen rain noise and tropical solar heat optimally.'
          : 'Genteng metal Kencana menggabungkan kekuatan baja Galvalume dengan lapisan batuan alam vulkanik (stone coated) untuk meredam suara hujan dan panas matahari tropis secara optimal.',
        image: '/assets/img/detil-produk-genteng-klasik.webp',
        specifications: {
          'Tipe Pola': isEn ? 'Classic 2x4 (8 sheets) & Modern Cakra' : 'Klasik 2x4 (8 daun) & Cakra Modern',
          'Lapisan Atas': 'Natural Stone Granules + Acrylic Resin',
          'Bobot': isEn ? 'Only 1/6 weight of concrete or ceramic tiles' : 'Hanya 1/6 dari genteng beton atau keramik',
          'Pilihan Warna': isEn ? 'Merapi Red, Coral Black, Toraja Brown, Moss Green' : 'Merah Merapi, Hitam Karang, Cokelat Toraja, Hijau Lumut'
        },
        features: [
          isEn ? 'Interlocking system prevents tiles from blowing away in storms' : 'Tidak Mudah Lepas Diterpa Badai Berkat Sistem Interlocking',
          isEn ? 'Stone granule layer dampens rain noise & heat' : 'Lapisan Pasir Menahan Suara Hujan & Meredam Panas',
          isEn ? 'UV-resistant colors do not fade under extreme sunlight' : 'Warna Tahan Pudar terhadap Sinar UV Ekstrem',
          isEn ? 'Substantially reduces foundation structural load' : 'Beban Struktur Fondasi Jauh Lebih Ringan'
        ]
      },
      {
        id: 3,
        slug: 'hollow-kencana',
        name: isEn ? 'Kencana Hollow Ceiling & Gypsum Partition' : 'Hollow Kencana Plafon & Partisi Gypsum',
        category: 'Hollow Plafon',
        tagline: isEn ? 'Straight, Precise Ceiling Framing Without Waves or Deflection' : 'Rangka Plafon Lurus Presisi Tanpa Gelombang dan Lendutan',
        description: isEn
          ? 'Kencana Hollow is specially designed as suspension framing for gypsum, PVC ceiling, and wall partitions. Crafted with signature Kencana embossing to ensure firm screw gripping.'
          : 'Hollow Kencana dirancang khusus sebagai rangka penggantung plafon gypsum, PVC, dan partisi dinding. Dibuat dengan motif embos khas Kencana yang menjamin cengkeraman sekrup lebih kokoh.',
        image: '/assets/img/detil-produk-hollow.webp',
        specifications: {
          'Dimensi Profil': '20x40 mm & 40x40 mm',
          'Panjang Standar': isEn ? '4.00 meters' : '4.00 meter',
          'Embossing': isEn ? 'Full Emboss Original Kencana Logo' : 'Full Emboss Logo Kencana Original',
          'Aplikasi': isEn ? 'Gypsum Ceiling, Acoustic Tile, Wall Partition' : 'Plafon Gypsum, Akustik Tile, Partisi Dinding'
        },
        features: [
          isEn ? 'No warping, bending, or sagging' : 'Tidak Melengkung atau Berkerut',
          isEn ? 'Fire resistant and highly moisture resistant' : 'Tahan Api dan Tahan Kelembapan Tinggi',
          isEn ? 'Screw threads lock tightly without slipping' : 'Drat Sekrup Mengunci Kuat Tanpa Selip',
          isEn ? 'Neat finishing and perfectly even surfaces' : 'Finishing Rapi dan Rata Sempurna'
        ]
      },
      {
        id: 4,
        slug: 'atap-spandek-kencana',
        name: isEn ? 'Kencana Corrugated Spandek Roof KR3 / KR5' : 'Atap Spandek Gelombang Kencana KR3 / KR5',
        category: 'Atap & Spandek',
        tagline: isEn ? 'Practical Seamless Modern Canopy & Warehousing Roofing' : 'Atap Kanopi & Pergudangan Modern Praktis Bebas Sambungan',
        description: isEn
          ? 'Kencana spandek roof features a trapezoidal corrugated profile engineered to discharge heavy rainwater volume without overflow or seepage risks.'
          : 'Atap spandek Kencana memiliki profil gelombang trapesium yang dirancang untuk mengalirkan air hujan dengan debit tinggi tanpa risiko meluap atau rembes.',
        image: '/assets/img/detil-produk-kr3.webp',
        specifications: {
          'Lebar Efektif': '760 mm - 1000 mm',
          'Tinggi Gelombang': '25 mm - 35 mm',
          'Panjang': isEn ? 'Custom length on request to match project requirements (Roll On Site)' : 'Bisa dipesan custom sesuai panjang atap proyek (Roll On Site)',
          'Ketebalan': isEn ? '0.30 mm to 0.50 mm' : '0.30 mm s/d 0.50 mm'
        },
        features: [
          isEn ? 'Custom length without seams (reduces risk of leaks)' : 'Bisa Custom Panjang Tanpa Sambungan (Mengurangi Kebocoran)',
          isEn ? 'Glossy Zincalume or Colorbond finishes available' : 'Pilihan Zincalume Mengkilap atau Warna Colorbond',
          isEn ? 'Ideal for factories, warehouses, shophouses, and residential canopies' : 'Cocok untuk Pabrik, Gudang, Ruko, dan Kanopi Rumah'
        ]
      },
      {
        id: 5,
        slug: 'floor-deck-bondek',
        name: isEn ? 'Kencana Floor Deck Bondek KF-620' : 'Floor Deck Bondek Kencana KF-620',
        category: 'Floor Deck',
        tagline: isEn ? 'Fast Concrete Deck Formwork, Saves Scaffolding & Bottom Rebar' : 'Bekisting Dak Beton Cepat Hemat Perancah & Tulangan Bawah',
        description: isEn
          ? 'Kencana Bondek replaces wooden formwork and bottom rebar reinforcement in composite floor slab casting, accelerating concrete casting by up to 50%.'
          : 'Bondek Kencana menggantikan peran bekisting kayu dan besi tulangan bawah pada pengecoran pelat lantai komposit. Mempercepat proses pengecoran hingga 50%.',
        image: '/assets/img/8-KF-620.webp',
        specifications: {
          'Lebar Efektif': '620 mm - 1000 mm',
          'Tinggi Gelombang': isEn ? '50 mm with Concrete Gripping Emboss' : '50 mm dengan Embos Penjepit Beton',
          'Ketebalan': '0.75 mm & 1.00 mm',
          'Baja': isEn ? 'High Tensile Galvanized Steel Z220 / Z275' : 'Galvanis High Tensile Z220 / Z275'
        },
        features: [
          isEn ? 'Saves concrete casting volume up to 15%' : 'Menghemat Volume Beton Cor Hingga 15%',
          isEn ? 'Reduces the need for scaffolding support props' : 'Mengurangi Kebutuhan Tiang Penyangga / Scaffolding',
          isEn ? 'Enables simultaneous multi-floor construction' : 'Pengerjaan Multi-Lantai Bisa Dilakukan Bersamaan'
        ]
      },
      {
        id: 6,
        slug: 'pintu-ruangan-kencana',
        name: isEn ? 'Kencana Lightweight Steel Room Door' : 'Pintu Ruangan Baja Ringan Kencana',
        category: 'Dekoratif',
        tagline: isEn ? 'Modern Steel Door: Weather Resistant, Termite Proof & Sound Insulated' : 'Pintu Baja Modern Tahan Cuaca, Anti Rayap, dan Kedap Suara',
        description: isEn
          ? 'Kencana room doors are crafted with modern minimalist aesthetics, sturdy rust-resistant steel, and high-precision lock systems for maximum living comfort.'
          : 'Pintu ruangan Kencana dirancang dengan estetika minimalis modern, material baja kuat anti karat, dan sistem kunci presisi tinggi untuk kenyamanan hunian.',
        image: '/assets/img/Detail-Produk-Pintu-Ruangan.webp',
        specifications: {
          'Bahan': isEn ? 'Zincalume Coated Steel' : 'Baja Lapis Zincalume',
          'Finishing': 'Powder Coating Premium',
          'Dimensi': isEn ? 'Standard 80x200 cm & 90x210 cm' : 'Standar 80x200 cm & 90x210 cm',
          'Fitur': isEn ? 'Stainless Steel Handle & Acoustic Damping Rubber' : 'Handle Stainless Steel & Karet Peredam'
        },
        features: [
          isEn ? 'Termite-proof, does not shrink or warp' : 'Anti Rayap dan Tidak Menyusut/Memuai',
          isEn ? 'Impact resistant and sound insulating' : 'Tahan Benturan dan Kedap Suara',
          isEn ? 'Easy to install and low maintenance' : 'Pemasangan Praktis dan Mudah Dirawat'
        ]
      },
      {
        id: 7,
        slug: 'ceiling-3d-kencana',
        name: isEn ? 'Kencana 3D Ceiling & Decorative Plafond' : 'Ceiling 3D & Plafon Dekoratif Kencana',
        category: 'Dekoratif',
        tagline: isEn ? 'Aesthetic Wood-Grain Decorative Ceiling Panels, Fire Resistant' : 'Panel Plafon Dekoratif Motif Kayu Estetis Tahan Api',
        description: isEn
          ? 'Kencana 3D ceiling panels provide a luxurious natural wood appearance without rot or termite degradation. The ideal choice for houses, hotels, and office interiors.'
          : 'Panel ceiling 3D Kencana menghadirkan nuansa mewah alami motif kayu tanpa khawatir lapuk atau dimakan rayap. Pilihan ideal untuk interior rumah, hotel, dan kantor.',
        image: '/assets/img/Detail-Produk-Ceiling-3D.webp',
        specifications: {
          'Material': isEn ? 'High Quality Galvalume Steel' : 'Baja Galvalume Berkualitas Tinggi',
          'Tekstur': isEn ? 'Natural 3D Wood Emboss' : 'Embos Kayu Alami 3D',
          'Dimensi Lebar': '150 mm & 200 mm',
          'Aplikasi': isEn ? 'Ceiling Interior & Accent Walls' : 'Interior Plafon & Dinding Akses'
        },
        features: [
          isEn ? 'Non-combustible fire resistant' : 'Tidak Merambatkan Api (Non-Combustible)',
          isEn ? 'Water and high humidity resistant' : 'Tahan Air dan Kelembapan Tinggi',
          isEn ? 'Colors last for decades without fading' : 'Warna Tahan Puluhan Tahun'
        ]
      },
      {
        id: 8,
        slug: 'baut-sds-pendukung',
        name: isEn ? 'Kencana SDS Screws & Fastener Accessories' : 'Baut SDS & Aksesoris Pendukung Kencana',
        category: 'Pendukung',
        tagline: isEn ? 'International Standard Anti-Corrosion Self-Drilling Roofing Screws' : 'Sekrup Roofing Self-Drilling Anti Karat Standar Internasional',
        description: isEn
          ? 'Kencana SDS (Self Drilling Screw) fasteners feature a ruspert anti-corrosion coating and watertight EPDM rubber washers to guarantee leak-free roofing installation.'
          : 'Baut SDS (Self Drilling Screw) Kencana dilengkapi lapisan anti-karat ruspert dan cincin karet EPDM kedap air untuk memastikan pemasangan atap bebas bocor.',
        image: '/assets/img/baut-sds.jpg',
        specifications: {
          'Lapisan': isEn ? 'Ruspert Coating Rust-Proof 1000 Hours SST' : 'Ruspert Coating Tahan Karat 1000 Jam SST',
          'Tipe': 'Hex Head with EPDM Washer',
          'Ukuran': '10x19, 12x25, 12x50, 12x65 mm',
          'Aplikasi': isEn ? 'Installation of Spandek Roofing & Metal Tiles' : 'Pemasangan Atap Spandek & Genteng Metal'
        },
        features: [
          isEn ? 'Sharp drill tip penetrates steel rapidly' : 'Ujung Bor Tajam Menembus Baja dengan Cepat',
          isEn ? 'EPDM rubber ring does not deteriorate in sunlight' : 'Ring EPDM Tidak Getas Kena Sinar Matahari',
          isEn ? 'Extra strong clamping force' : 'Daya Cengkeram Ekstra Kuat'
        ]
      }
    ]
  })

  const getProductBySlug = (slug: string) => {
    return products.value.find(p => p.slug === slug)
  }

  return {
    products,
    getProductBySlug
  }
}

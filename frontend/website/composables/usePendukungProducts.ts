export interface PendukungCategoryCard {
  id: string
  title: string
  href: string
  image: string
  alt: string
  description: string
  badge: string
}

export interface PendukungProjectBannerData {
  title: string
  tagline: string
  description: string
  href: string
  image: string
  alt: string
}

export interface PendukungSolutionItem {
  id: string
  title: string
  category: string
  tagline: string
  description: string
  href: string
  image: string
  badge: string
}

export const usePendukungProducts = () => {
  const categoryCards: PendukungCategoryCard[] = [
    {
      id: 'talang',
      title: 'Talang System',
      href: '/products?cat=talang',
      image: '/assets/pendukung/talang_hub_card.webp',
      alt: 'Talang System Kencana',
      badge: 'ZINIUM® DRAINAGE',
      description:
        'Sistem pembuangan dan saluran drainase air hujan atap bangunan berbahan Zinium anti karat, lengkap dengan palung saluran, pipa tegak downpipe, elbow belokan, support klem, dan bracket hanger.'
    },
    {
      id: 'baut',
      title: 'Baut & Fasteners',
      href: '/products?cat=baut',
      image: '/assets/pendukung/baut_hub_card.webp',
      alt: 'Baut dan Fasteners Kencana',
      badge: 'HIGH TENSILE FASTENERS',
      description:
        'Baut Self Drilling Screw (SDS) dan Waferhead berkekuatan tarik tinggi dengan ulir presisi dan lapisan tahan karat untuk mengikat material baja ringan, reng, partisi gypsum, dan atap tanpa merusak permukaan.'
    },
    {
      id: 'insulasi',
      title: 'Bubble Insulation',
      href: '/products?cat=insulasi',
      image: '/assets/pendukung/insulasi_hub_card.webp',
      alt: 'Bubble Insulation Kencana',
      badge: 'THERMAL & ACOUSTIC',
      description:
        'Peredam panas aluminium foil ganda berdaya pantul termal 97% dengan ribuan bantalan udara (air bubble) untuk mereduksi suhu panas atap hingga 5°C-15°C sekaligus meredam kebisingan suara hujan deras.'
    }
  ]

  const projectBanner: PendukungProjectBannerData = {
    title: 'Referensi Proyek KENCANA®',
    tagline: 'Aplikasi Aksesori & Produk Pendukung',
    description:
      'Lihat bagaimana sistem talang presisi, insulasi peredam panas, dan baut SDS KENCANA® diaplikasikan pada ribuan hunian modern, ruko, gedung perkantoran, dan fasilitas industri di seluruh Indonesia.',
    href: '/proyek-kencana',
    image: '/assets/pendukung/Mask-group-1.png',
    alt: 'Referensi Proyek Pendukung Kencana'
  }

  const solutionItems: PendukungSolutionItem[] = [
    {
      id: 'biaya-pasang-atap-type-36',
      title: 'Biaya Pasang Baja Ringan untuk Atap Rumah Type 36',
      category: 'Talang',
      tagline: 'Efisiensi Sistem Drainase',
      description:
        'Berapa sih perkiraan biaya pasang baja ringan dan talang saluran air untuk atap rumah type 36? Pelajari estimasi dimensi dan sistem talang yang optimal agar bebas luapan air.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/2-2.jpeg',
      badge: 'Studi Kasus Talang'
    },
    {
      id: 'atap-bebas-bocor-mudik',
      title: 'Atap Rumah Aman dari Bocor, Tenang Saat Mudik',
      category: 'Talang',
      tagline: 'Perlindungan Saat Ditinggal',
      description:
        'Kiat memastikan saluran talang dan pipa pembuangan air hujan tetap bersih dan lancar saat rumah ditinggal mudik panjang, mencegah risiko luapan dan kebocoran plafon.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/close-up-view-leaf.jpg',
      badge: 'Proteksi Drainase'
    },
    {
      id: 'atap-baja-ringan-tanpa-baut',
      title: 'Atap Baja Ringan Dipasang Tanpa Baut, Memang Bisa?',
      category: 'Baut',
      tagline: 'Pentingnya Sambungan Struktural',
      description:
        'Mengapa baut SDS Self Drilling Screw dengan ulir presisi dan kepala bertorsi tinggi sangat krusial untuk kestabilan kuda-kuda atap dan keselamatan struktur bangunan.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/DJI_0204-768x576-2.jpg',
      badge: 'Edukasi Fastener'
    },
    {
      id: 'perbedaan-sekrup-dan-baut',
      title: 'Jangan Keliru! Ini Perbedaan Sekrup dan Baut Baja Ringan',
      category: 'Baut',
      tagline: 'Pemilihan Tipe Pengikat',
      description:
        'Kenali perbedaan teknis antara baut SDS hex head untuk truss dan waferhead untuk partisi agar hasil instalasi kuat, tidak mudah slek / dol, dan tahan korosi puluhan tahun.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/3.png',
      badge: 'Panduan Teknis'
    },
    {
      id: 'beda-dengan-seng-kencana-optimal',
      title: 'Beda dengan Seng Biasa, Baja Ringan KENCANA Lebih Nyaman',
      category: 'Insulasi',
      tagline: 'Kombinasi Atap & Bubble Insulation',
      description:
        'Kombinasi atap metal Zinium® bersama lapisan Bubble Insulation KENCANA menghadirkan hunian yang sejuk, hening, dan tahan cuaca ekstrem tanpa karat.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/kr-5-zoom-out.jpg',
      badge: 'Solusi Termal'
    },
    {
      id: 'atap-berisik-saat-hujan',
      title: 'Atap Berisik Saat Hujan? 3 Cara Efektif Mengatasinya',
      category: 'Insulasi',
      tagline: 'Reduksi Akustik Atap Metal',
      description:
        'Solusi praktis meredam suara tetesan hujan lebat pada atap baja ringan dengan pemasangan reflective double bubble foil yang efektif menurunkan intensitas desibel suara.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/ss-e1747279300537.jpg',
      badge: 'Peredam Suara'
    }
  ]

  const seoData = {
    title: 'Produk Pendukung - Kencana Ahlinya Baja Ringan',
    description:
      'Solusi produk pendukung konstruksi berstandar mutu tinggi KENCANA®: Talang System Zinium anti karat, Baut SDS & Fasteners berkekuatan tarik tinggi, serta Bubble Insulation peredam panas dan suara atap.',
    canonical: 'http://localhost:3000/produk-pendukung',
    ogImage: '/assets/pendukung/talang_hub_card.webp'
  }

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}


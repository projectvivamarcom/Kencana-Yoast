import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
  const { locale } = useI18n()

  const categoryCards = computed<PendukungCategoryCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'talang',
        title: isEn ? 'Gutter System' : 'Talang System',
        href: '/detail-produk-pendukung-talang',
        image: '/assets/pendukung/talang_hub_card.webp',
        alt: isEn ? 'Kencana Gutter System' : 'Talang System Kencana',
        badge: 'ZINIUM DRAINAGE',
        description: isEn
          ? 'Anti-rust Zinium building roof rainwater drainage system, complete with trough channels, downpipe vertical pipes, elbows, support clamps, and bracket hangers.'
          : 'Sistem pembuangan dan saluran drainase air hujan atap bangunan berbahan Zinium anti karat, lengkap dengan palung saluran, pipa tegak downpipe, elbow belokan, support klem, dan bracket hanger.'
      },
      {
        id: 'baut',
        title: isEn ? 'Screws & Fasteners' : 'Baut & Fasteners',
        href: '/detail-produk-pendukung-baut',
        image: '/assets/pendukung/baut_hub_card.webp',
        alt: isEn ? 'Kencana Screws and Fasteners' : 'Baut dan Fasteners Kencana',
        badge: 'HIGH TENSILE FASTENERS',
        description: isEn
          ? 'High-tensile Self Drilling Screws (SDS) and Waferhead fasteners with precision threads and rust-resistant coating to secure lightweight steel, battens, gypsum partitions, and roofing without surface damage.'
          : 'Baut Self Drilling Screw (SDS) dan Waferhead berkekuatan tarik tinggi dengan ulir presisi dan lapisan tahan karat untuk mengikat material baja ringan, reng, partisi gypsum, dan atap tanpa merusak permukaan.'
      },
      {
        id: 'insulasi',
        title: isEn ? 'Bubble Insulation' : 'Bubble Insulation',
        href: '/detail-produk-pendukung-bubble-insulation',
        image: '/assets/pendukung/insulasi_hub_card.webp',
        alt: isEn ? 'Kencana Bubble Insulation' : 'Bubble Insulation Kencana',
        badge: 'THERMAL & ACOUSTIC',
        description: isEn
          ? 'Dual aluminium foil thermal insulation with 97% reflectivity and thousands of air bubble cushioning to reduce roof temperatures by 5°C-15°C while dampening heavy rain noise.'
          : 'Peredam panas aluminium foil ganda berdaya pantul termal 97% dengan ribuan bantalan udara (air bubble) untuk mereduksi suhu panas atap hingga 5°C-15°C sekaligus meredam kebisingan suara hujan deras.'
      }
    ]
  })

  const projectBanner = computed<PendukungProjectBannerData>(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'KENCANA Project References' : 'Referensi Proyek KENCANA',
      tagline: isEn ? 'Accessories & Supporting Product Applications' : 'Aplikasi Aksesori & Produk Pendukung',
      description: isEn
        ? 'Discover how KENCANA precision gutter systems, thermal bubble insulation, and SDS fasteners are applied across thousands of modern residences, commercial shophouses, office buildings, and industrial facilities throughout Indonesia.'
        : 'Lihat bagaimana sistem talang presisi, insulasi peredam panas, dan baut SDS KENCANA diaplikasikan pada ribuan hunian modern, ruko, gedung perkantoran, dan fasilitas industri di seluruh Indonesia.',
      href: '/proyek-kencana',
      image: '/assets/pendukung/Mask-group-1.png',
      alt: isEn ? 'Kencana Supporting Project References' : 'Referensi Proyek Pendukung Kencana'
    }
  })

  const solutionItems = computed<PendukungSolutionItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'biaya-pasang-atap-type-36',
        title: isEn ? 'Lightweight Steel Installation Cost for Type 36 Houses' : 'Biaya Pasang Baja Ringan untuk Atap Rumah Type 36',
        category: isEn ? 'Gutter' : 'Talang',
        tagline: isEn ? 'Drainage System Efficiency' : 'Efisiensi Sistem Drainase',
        description: isEn
          ? 'What is the estimated cost of installing lightweight steel and gutters for a type 36 home roof? Learn dimension estimates and optimal drainage systems to prevent water overflow.'
          : 'Berapa sih perkiraan biaya pasang baja ringan dan talang saluran air untuk atap rumah type 36? Pelajari estimasi dimensi dan sistem talang yang optimal agar bebas luapan air.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/2-2.jpeg',
        badge: isEn ? 'Gutter Case Study' : 'Studi Kasus Talang'
      },
      {
        id: 'atap-bebas-bocor-mudik',
        title: isEn ? 'Roof Safe from Leaks, Peace of Mind During Holidays' : 'Atap Rumah Aman dari Bocor, Tenang Saat Mudik',
        category: isEn ? 'Gutter' : 'Talang',
        tagline: isEn ? 'Protection When Away' : 'Perlindungan Saat Ditinggal',
        description: isEn
          ? 'Tips to ensure gutter channels and downpipe discharge stay clean and smooth while the house is left unattended, preventing water overflow and ceiling leak risks.'
          : 'Kiat memastikan saluran talang dan pipa pembuangan air hujan tetap bersih dan lancar saat rumah ditinggal mudik panjang, mencegah risiko luapan dan kebocoran plafon.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/close-up-view-leaf.jpg',
        badge: isEn ? 'Drainage Protection' : 'Proteksi Drainase'
      },
      {
        id: 'atap-baja-ringan-tanpa-baut',
        title: isEn ? 'Lightweight Steel Roof Without Screws, Is It Possible?' : 'Atap Baja Ringan Dipasang Tanpa Baut, Memang Bisa?',
        category: isEn ? 'Fastener' : 'Baut',
        tagline: isEn ? 'Importance of Structural Connections' : 'Pentingnya Sambungan Struktural',
        description: isEn
          ? 'Why SDS Self Drilling Screws with precision threads and high torque heads are critical for roof truss stability and building structural safety.'
          : 'Mengapa baut SDS Self Drilling Screw dengan ulir presisi dan kepala bertorsi tinggi sangat krusial untuk kestabilan kuda-kuda atap dan keselamatan struktur bangunan.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/DJI_0204-768x576-2.jpg',
        badge: isEn ? 'Fastener Education' : 'Edukasi Fastener'
      },
      {
        id: 'perbedaan-sekrup-dan-baut',
        title: isEn ? 'Do Not Confuse! The Difference Between Screws and Bolts in Lightweight Steel' : 'Jangan Keliru! Ini Perbedaan Sekrup dan Baut Baja Ringan',
        category: isEn ? 'Fastener' : 'Baut',
        tagline: isEn ? 'Choosing Fastener Types' : 'Pemilihan Tipe Pengikat',
        description: isEn
          ? 'Understand technical differences between hex head SDS screws for trusses and waferheads for partitions to ensure strong, non-stripping installations that resist corrosion for decades.'
          : 'Kenali perbedaan teknis antara baut SDS hex head untuk truss dan waferhead untuk partisi agar hasil instalasi kuat, tidak mudah slek / dol, dan tahan korosi puluhan tahun.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/3.png',
        badge: isEn ? 'Technical Guide' : 'Panduan Teknis'
      },
      {
        id: 'beda-dengan-seng-kencana-optimal',
        title: isEn ? 'Unlike Ordinary Zinc, KENCANA Lightweight Steel is More Comfortable' : 'Beda dengan Seng Biasa, Baja Ringan KENCANA Lebih Nyaman',
        category: isEn ? 'Insulation' : 'Insulasi',
        tagline: isEn ? 'Roof & Bubble Insulation Combination' : 'Kombinasi Atap & Bubble Insulation',
        description: isEn
          ? 'The combination of Zinium metal roofing and KENCANA Bubble Insulation creates cool, quiet dwellings that withstand extreme weather without rusting.'
          : 'Kombinasi atap metal Zinium bersama lapisan Bubble Insulation KENCANA menghadirkan hunian yang sejuk, hening, dan tahan cuaca ekstrem tanpa karat.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/kr-5-zoom-out.jpg',
        badge: isEn ? 'Thermal Solution' : 'Solusi Termal'
      },
      {
        id: 'atap-berisik-saat-hujan',
        title: isEn ? 'Noisy Roof in the Rain? 3 Effective Ways to Address It' : 'Atap Berisik Saat Hujan? 3 Cara Efektif Mengatasinya',
        category: isEn ? 'Insulation' : 'Insulasi',
        tagline: isEn ? 'Metal Roof Acoustic Reduction' : 'Reduksi Akustik Atap Metal',
        description: isEn
          ? 'Practical solutions to dampen the sound of heavy raindrops on lightweight steel roofs using reflective double bubble foil that effectively reduces noise decibel levels.'
          : 'Solusi praktis meredam suara tetesan hujan lebat pada atap baja ringan dengan pemasangan reflective double bubble foil yang efektif menurunkan intensitas desibel suara.',
        href: '/proyek-kencana',
        image: '/assets/pendukung/ss-e1747279300537.jpg',
        badge: isEn ? 'Sound Dampener' : 'Peredam Suara'
      }
    ]
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Supporting Products - Kencana Lightweight Steel Expert'
        : 'Produk Pendukung - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'High-quality KENCANA construction supporting solutions: Anti-rust Zinium Gutter System, High-tensile SDS Fasteners, and Thermal & Acoustic Bubble Insulation.'
        : 'Solusi produk pendukung konstruksi berstandar mutu tinggi KENCANA: Talang System Zinium anti karat, Baut SDS & Fasteners berkekuatan tarik tinggi, serta Bubble Insulation peredam panas dan suara atap.',
      ogImage: '/assets/pendukung/talang_hub_card.webp'
    }
  })

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}

import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export type AtapCategory = 'all' | 'boltless' | 'bolt' | 'curved' | 'specialty'

export interface AtapProduct {
  id: string
  name: string
  category: AtapCategory
  categoryLabel: string
  image: string
  href: string
  description: string
  specs: string[]
}

export interface AtapCategoryFilter {
  id: AtapCategory
  label: string
}

export interface AtapProjectCard {
  id: string
  title: string
  subtitle: string
  image: string
  link: string
}

export const useRoofingAtapProducts = () => {
  const { locale } = useI18n()

  const filterCategories = computed<AtapCategoryFilter[]>(() => {
    const isEn = locale.value === 'en'
    return [
      { id: 'all', label: isEn ? 'All Profiles' : 'Semua Profil' },
      { id: 'boltless', label: isEn ? 'Boltless / Clip' : 'Boltless / Klip' },
      { id: 'bolt', label: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard' },
      { id: 'curved', label: isEn ? 'Curved Roof' : 'Atap Lengkung' },
      { id: 'specialty', label: isEn ? 'Transparent & Specialty' : 'Transparan & Inovasi' }
    ]
  })

  const atapProducts = computed<AtapProduct[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'ecoclip',
        name: 'Ecoclip (690 & 1000)',
        category: 'boltless',
        categoryLabel: isEn ? 'Boltless / Clip' : 'Boltless / Klip',
        image: '/assets/roofing-walling/atap/ecoclip.png',
        href: '/detail-produk-roofingwailing-atap-ecolip',
        description: isEn
          ? 'Concealed clip-lock roofing system without piercing roof sheets, ensuring 100% leak-proof protection for long spans and low slopes.'
          : 'Sistem atap klip pengunci tersembunyi tanpa melubangi lembaran atap, menjamin perlindungan 100% bebas kebocoran untuk bentang panjang dan sudut landai.',
        specs: [
          isEn ? 'Effective Width: 690 & 1000 mm' : 'Lebar Efektif: 690 & 1000 mm',
          isEn ? 'Rib Height: 37 mm' : 'Tinggi Gelombang: 37 mm',
          isEn ? 'Thickness: 0.30 - 0.50 mm' : 'Ketebalan: 0.30 - 0.50 mm'
        ]
      },
      {
        id: 'ecosnap',
        name: 'Ecosnap 450',
        category: 'boltless',
        categoryLabel: isEn ? 'Boltless / Clip' : 'Boltless / Klip',
        image: '/assets/roofing-walling/atap/ecosnap.png',
        href: '/detail-produk-roofing-wailing-atap-ecosnap',
        description: isEn
          ? 'Modern standing seam snap-lock roofing with elegant minimalist lines, delivering contemporary architectural aesthetics without external fasteners.'
          : 'Atap berdiri (standing seam snap-lock) modern dengan alur minimalis elegan, menghadirkan estetika arsitektural kontemporer bebas paku sekrup luar.',
        specs: [
          isEn ? 'Effective Width: 450 mm' : 'Lebar Efektif: 450 mm',
          isEn ? 'Rib Height: 40 mm' : 'Tinggi Gelombang: 40 mm',
          isEn ? 'Thickness: 0.35 - 0.50 mm' : 'Ketebalan: 0.35 - 0.50 mm'
        ]
      },
      {
        id: 'ecospan',
        name: 'Ecospan (750 & 1000)',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/ecospan.png',
        href: '/detail-produk-roofingwailing-atap-ecospan-7501000',
        description: isEn
          ? 'Wide trapezoidal profile with high water discharge capacity, highly cost-effective and efficient for warehouses and commercial factories.'
          : 'Profil atap gelombang trapesium lebar berdaya tampung air hujan tinggi, sangat efisien dan hemat biaya untuk bangunan gudang dan pabrik komersial.',
        specs: [
          isEn ? 'Effective Width: 750 & 1000 mm' : 'Lebar Efektif: 750 & 1000 mm',
          isEn ? 'Rib Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'ecotrim',
        name: 'Ecotrim (1060)',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/ecotrim.png',
        href: '/detail-produk-roofingwailing-atap-ecotrim-1060',
        description: isEn
          ? 'Economical roofing and wall cladding profile with rigid ribs providing exceptional structural strength and easy installation.'
          : 'Profil atap dan dinding cladding ekonomis dengan gelombang rusuk kaku yang memberikan kekuatan struktural tinggi serta kemudahan instalasi.',
        specs: [
          isEn ? 'Effective Width: 1060 mm' : 'Lebar Efektif: 1060 mm',
          isEn ? 'Rib Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'econine',
        name: 'Econine',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/econine.png',
        href: '/detail-produk-roofingwailing-atap-econine',
        description: isEn
          ? 'Dense 9-rib dynamic profile suitable for canopies, modern minimalist residential roofs, public facilities, and commercial walkways.'
          : 'Atap 9 gelombang rapat berprofil dinamis yang cocok untuk kanopi, hunian minimalis modern, bangunan fasilitas umum, dan kanopi komersial.',
        specs: [
          isEn ? 'Effective Width: 765 mm' : 'Lebar Efektif: 765 mm',
          isEn ? 'Rib Height: 15 mm' : 'Tinggi Gelombang: 15 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'gelombang-bulat',
        name: isEn ? 'Corrugated Round Wave' : 'Gelombang Bulat',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/gelombang-bulat.png',
        href: '/detail-produk-roofingwailing-atap-gelombang-bulat',
        description: isEn
          ? 'Classic round corrugated profile with timeless character, highly flexible, impact resistant, and proven over decades in tropical environments.'
          : 'Profil atap gelombang bulat klasik berkarakter timeless yang fleksibel, tahan benturan, dan telah teruji andal puluhan tahun di iklim tropis.',
        specs: [
          isEn ? 'Effective Width: 800 mm' : 'Lebar Efektif: 800 mm',
          isEn ? 'Rib Height: 18 mm' : 'Tinggi Gelombang: 18 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'kr3-760',
        name: 'KR3 760',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/kr3.png',
        href: '/detail-produk-roofingwailing-atap-kr3-760',
        description: isEn
          ? 'Sturdy 3 high-rib profile with massive water flow capacity, engineered for industrial projects with long purlin spans.'
          : 'Profil 3 gelombang tinggi yang kokoh dengan kapasitas debit air sangat besar, dirancang untuk proyek industri dengan bentang gording panjang.',
        specs: [
          isEn ? 'Effective Width: 760 mm' : 'Lebar Efektif: 760 mm',
          isEn ? 'Rib Height: 30 mm' : 'Tinggi Gelombang: 30 mm',
          isEn ? 'Thickness: 0.30 - 0.50 mm' : 'Ketebalan: 0.30 - 0.50 mm'
        ]
      },
      {
        id: 'kr5-750',
        name: 'KR5 750',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/kr5.png',
        href: '/detail-produk-roofingwailing-atap-kr5-750',
        description: isEn
          ? "KENCANA's most popular flagship profile. Features 5 symmetrical trapezoidal ribs with anti-capillary overlapping safety gutters."
          : 'Produk unggulan terpopuler KENCANA. Memiliki 5 gelombang trapesium simetris dengan talang pengaman tumpang-tindih (overlap) anti-bocor.',
        specs: [
          isEn ? 'Effective Width: 750 mm' : 'Lebar Efektif: 750 mm',
          isEn ? 'Rib Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'trimlock',
        name: 'Trimlock',
        category: 'boltless',
        categoryLabel: isEn ? 'Boltless / Clip' : 'Boltless / Klip',
        image: '/assets/roofing-walling/atap/trimlock.png',
        href: '/detail-produk-roofing-wailing-atap-trimlock',
        description: isEn
          ? 'Concealed fastener interlock roof with high-precision mechanical seaming, ideal for flat roofs or very low slopes down to 2 degrees.'
          : 'Atap interlock tanpa sekrup luar dengan sambungan mekanis presisi tinggi, ideal untuk bangunan beratap datar atau sudut kemiringan rendah hingga 2 derajat.',
        specs: [
          isEn ? 'Effective Width: 760 mm' : 'Lebar Efektif: 760 mm',
          isEn ? 'Rib Height: 30 mm' : 'Tinggi Gelombang: 30 mm',
          isEn ? 'Thickness: 0.25 - 0.50 mm' : 'Ketebalan: 0.25 - 0.50 mm'
        ]
      },
      {
        id: 'kr9-680',
        name: 'KR9 680',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/kr9.png',
        href: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
        description: isEn
          ? 'Dense ribbed roof with high lateral stiffness, perfectly suited for complex hip and pyramid roof architectures requiring cutting precision.'
          : 'Atap gelombang rapat dengan kekakuan lateral tinggi, cocok diaplikasikan pada atap perisai dan limasan kompleks yang membutuhkan presisi pemotongan.',
        specs: [
          isEn ? 'Effective Width: 680 mm' : 'Lebar Efektif: 680 mm',
          isEn ? 'Rib Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'kr10-760',
        name: 'KR10 760',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/kr10.png',
        href: '/detail-produk-roofing-wailing-atap-kr10-760',
        description: isEn
          ? 'Versatile 10-rib profile for residential buildings, exterior partition wall claddings, and impact-resistant facades.'
          : 'Profil 10 gelombang serbaguna untuk bangunan residensial, dinding pembatas partisi luar, dan pelindung fasad tahan benturan.',
        specs: [
          isEn ? 'Effective Width: 760 mm' : 'Lebar Efektif: 760 mm',
          isEn ? 'Rib Height: 20 mm' : 'Tinggi Gelombang: 20 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'kr12-930',
        name: 'KR12 930',
        category: 'bolt',
        categoryLabel: isEn ? 'Screw-Fix / Standard Rib' : 'Baut / Rib Standard',
        image: '/assets/roofing-walling/atap/kr12.png',
        href: '/detail-produk-roofing-wailing-atap-kr12-930',
        description: isEn
          ? 'Extra-wide coverage 12-rib profile (930 mm) to maximize installation speed and minimize overlapping sheet joints.'
          : 'Profil 12 gelombang berbidang tutup ekstra lebar 930 mm untuk mempercepat efisiensi pemasangan dan meminimalkan jumlah sambungan lembaran.',
        specs: [
          isEn ? 'Effective Width: 930 mm' : 'Lebar Efektif: 930 mm',
          isEn ? 'Rib Height: 25 mm' : 'Tinggi Gelombang: 25 mm',
          isEn ? 'Thickness: 0.25 - 0.70 mm' : 'Ketebalan: 0.25 - 0.70 mm'
        ]
      },
      {
        id: 'atap-lengkung',
        name: isEn ? 'Curved Roof' : 'Atap Lengkung',
        category: 'curved',
        categoryLabel: isEn ? 'Curved Roof' : 'Atap Lengkung',
        image: '/assets/roofing-walling/atap/atap-lengkung.png',
        href: '/detail-produk-roofing-wailing-atap-atap-lengkung',
        description: isEn
          ? 'Seamless crimped curved steel roof for domes, curved canopies, aircraft hangars, sports centers, and pedestrian walkways.'
          : 'Atap baja crimping lengkung tanpa sambungan untuk arsitektur kubah (dome), kanopi kurva, hangar pesawat, fasilitas olahraga, dan jembatan penyeberangan.',
        specs: [
          isEn ? 'Width: 750 mm' : 'Lebar: 750 mm',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm',
          isEn ? 'Length: 1 m (Custom)' : 'Panjang: 1 m'
        ]
      },
      {
        id: 'lengkung-flora',
        name: isEn ? 'Flora Curved Roof' : 'Atap Lengkung Flora',
        category: 'curved',
        categoryLabel: isEn ? 'Curved Roof' : 'Atap Lengkung',
        image: '/assets/roofing-walling/atap/lengkung-flora.png',
        href: '/detail-produk-roofing-wailing-atap-lengkung-flora',
        description: isEn
          ? 'Innovative decorative curved roof with floral motifs to enhance premium residential porches, gazebos, and corporate drop-off lobbies.'
          : 'Inovasi atap lengkung dekoratif bertema ornamen flora untuk mempercantik teras hunian premium, gazebo, dan area drop-off gedung perkantoran.',
        specs: [
          isEn ? 'Width: 750 mm' : 'Lebar: 750 mm',
          isEn ? 'Thickness: 0.25 - 0.35 mm' : 'Ketebalan: 0.25 - 0.35 mm',
          isEn ? 'Length: 1 m (Custom)' : 'Panjang: 1 m'
        ]
      },
      {
        id: 'upvc',
        name: 'uPVC KENCANA',
        category: 'specialty',
        categoryLabel: isEn ? 'Transparent & Specialty' : 'Transparan & Inovasi',
        image: '/assets/roofing-walling/atap/upvc.png',
        href: '/detail-produk-roofingwailing-atap-upvc',
        description: isEn
          ? 'Twin-wall uPVC polymer roofing with sound and thermal insulating air cavities, highly resistant to aggressive chemicals and coastal marine corrosion.'
          : 'Atap polimer uPVC berlapis ganda (twin wall) dengan ruang udara insulasi suara dan peredam panas maksimal, sangat tahan zat asam kimia dan korosi laut.',
        specs: [
          isEn ? 'Single Layer: Thickness 1.20 | 1.50 mm' : 'Single Layer: Tebal 1.20 | 1.50 mm',
          isEn ? 'Double Layer: Thickness 10 | 11 mm' : 'Double Layer: Tebal 10 | 11 mm',
          isEn ? 'Max Length: 12 m' : 'Panjang Maksimum: 12 m'
        ]
      },
      {
        id: 'airclad',
        name: 'Airclad',
        category: 'specialty',
        categoryLabel: isEn ? 'Transparent & Specialty' : 'Transparan & Inovasi',
        image: '/assets/roofing-walling/atap/airclad.png',
        href: '/detail-produk-roofing-wailing-atap-airclad',
        description: isEn
          ? 'Perforated steel wall louver system enabling natural airflow and energy-efficient lighting for industrial plants, factories, and power generator enclosures.'
          : 'Sistem kisi dinding ventilasi baja perforasi untuk sirkulasi udara alami dan pencahayaan efisien pada bangunan industri, pabrik, dan genset room.',
        specs: [
          isEn ? 'Effective Width: 905 mm' : 'Lebar Efektif: 905 mm',
          isEn ? 'Rib Height: 40 mm' : 'Tinggi Gelombang: 40 mm',
          isEn ? 'Thickness: 0.30 - 0.60 mm' : 'Ketebalan: 0.30 - 0.60 mm'
        ]
      }
    ]
  })

  const expandingProjectCards = computed<AtapProjectCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'kr5',
        title: 'KR5',
        subtitle: isEn
          ? 'Unlike zinc sheets, KENCANA light steel roofing delivers optimal durability and cool comfort. View full project details.'
          : 'Beda dengan Seng, Atap Baja Ringan KENCANA Tawarkan Ketahanan dan Kenyamanan Lebih Optimal. Lihat selengkapnya tentang proyek ini.',
        image: '/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg',
        link: '/berita/beda-dengan-seng-atap-baja-ringan-kencana-tawarkan-ketahanan-dan-kenyamanan-lebih-optimal'
      },
      {
        id: 'kr9-680',
        title: 'KR9-680',
        subtitle: isEn
          ? 'Pyramid vs Hip Roof: Which one should you choose? View full project details.'
          : 'Atap Perisai dan Limas Itu Berbeda, Mending Pilih Mana? Lihat selengkapnya tentang proyek ini.',
        image: '/assets/roofing-walling/atap/proyek/kr9-limasan.jpg',
        link: '/berita/atap-perisai-dan-limas-itu-berbeda-mending-pilih-mana'
      },
      {
        id: 'kr5-rocky',
        title: 'KR5 Rocky',
        subtitle: isEn
          ? 'Robust anti-leak roof for safe residential living while elevating home exterior aesthetics. View full project details.'
          : 'Atap Tangguh Anti Jebol, Solusi Hunian Aman Sekaligus Percantik Fasad Rumah. Lihat selengkapnya tentang proyek ini.',
        image: '/assets/roofing-walling/atap/proyek/kr5-rocky.jpg',
        link: '/berita/atap-tangguh-anti-jebol-solusi-hunian-aman-sekaligus-percantik-fasad-rumah'
      },
      {
        id: 'gelombang-bulat',
        title: 'Gelombang Bulat',
        subtitle: isEn
          ? 'Asbestos roofing hazard? Here is the safe alternative to avoid health risks. View full project details.'
          : 'Atap Asbes Bahaya? Ini Penggantinya Supaya Terhindar dari Asbestosis. Lihat selengkapnya tentang proyek ini.',
        image: '/assets/roofing-walling/atap/proyek/gelombang-bulat.jpg',
        link: '/berita/atap-asbes-bahaya-ini-penggantinya-supaya-terhindar-dari-asbestosis'
      },
      {
        id: 'ecosnap-ecoclip',
        title: 'Ecosnap & Ecoclip',
        subtitle: isEn
          ? 'Both are boltless steel roofs, what are the key differences between Ecosnap and Ecoclip? View full project details.'
          : 'Sama-sama Atap Baja Ringan Boltless, Apa Bedanya Ecosnap dan Ecoclip? Lihat selengkapnya tentang proyek ini.',
        image: '/assets/roofing-walling/atap/proyek/ecosnap-ecoclip.jpg',
        link: '/berita/sama-sama-atap-baja-ringan-boltless-apa-bedanya-ecosnap-dan-ecoclip'
      }
    ]
  })

  const projectBanner = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore various implementations of KENCANA lightweight steel roof profiles across residential areas, warehousing complexes, and national industrial projects.'
        : 'Eksplorasi ragam implementasi profil penutup atap baja ringan KENCANA pada berbagai kawasan residensial, kompleks pergudangan, hingga infrastruktur industri berskala nasional.',
      image: '/assets/roofing-walling/atap/Mask-group-1.png',
      href: '/proyek-kencana'
    }
  })

  const preFooterBanner = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA',
      image: '/assets/img/prefoot.png',
      alt: isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'
    }
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Roofing Sub Products / Roof Profiles - Kencana Light Steel Specialist'
        : 'Sub Produk Roofing & Walling / Atap - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'SNI-certified Zinium lightweight steel roofing profiles from KENCANA. Boltless clip options (Ecoclip, Ecosnap, Trimlock), corrugated profiles (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Round Corrugated), curved roofs, and uPVC & Airclad innovations.'
        : 'Koleksi profil atap baja ringan berstandar SNI (Zinium) dari KENCANA. Pilihan sistem klip tanpa baut (Ecoclip, Ecosnap, Trimlock), profil gelombang (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Gelombang Bulat), atap lengkung, serta inovasi uPVC & Airclad.',
      ogImage: '/assets/roofing-walling/atap/ecoclip.png'
    }
  })

  return {
    filterCategories,
    atapProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner,
    seoData
  }
}

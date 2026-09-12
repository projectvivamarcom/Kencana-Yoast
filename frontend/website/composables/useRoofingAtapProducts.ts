export type AtapCategory = 'all' | 'boltless' | 'bolt' | 'curved' | 'specialty'

export interface AtapProduct {
  id: string
  name: string
  modelTag: string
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
  const filterCategories: AtapCategoryFilter[] = [
    { id: 'all', label: 'Semua Profil' },
    { id: 'boltless', label: 'Boltless / Klip' },
    { id: 'bolt', label: 'Baut / Rib Standard' },
    { id: 'curved', label: 'Atap Lengkung' },
    { id: 'specialty', label: 'Transparan & Inovasi' }
  ]

  const atapProducts: AtapProduct[] = [
    {
      id: 'ecoclip',
      name: 'Ecoclip (690 & 1000)',
      modelTag: 'Boltless System',
      category: 'boltless',
      categoryLabel: 'Boltless / Klip',
      image: '/assets/roofing-walling/atap/ecoclip.png',
      href: '/detail-produk-roofingwailing-atap-ecolip',
      description: 'Sistem atap klip pengunci tersembunyi tanpa melubangi lembaran atap, menjamin perlindungan 100% bebas kebocoran untuk bentang panjang dan sudut landai.',
      specs: ['Lebar Efektif: 690 & 1000 mm', 'Sistem Penguncian Tersembunyi (Klip)', 'Baja Lapis Zinium® SNI']
    },
    {
      id: 'ecosnap',
      name: 'Ecosnap',
      modelTag: 'Snap-Lock Seam',
      category: 'boltless',
      categoryLabel: 'Boltless / Klip',
      image: '/assets/roofing-walling/atap/ecosnap.png',
      href: '/detail-produk-roofing-wailing-atap-ecosnap',
      description: 'Atap berdiri (standing seam snap-lock) modern dengan alur minimalis elegan, menghadirkan estetika arsitektural kontemporer bebas paku sekrup luar.',
      specs: ['Sistem Snap-On Interlocking', 'Tampilan Arsitektural Modern', 'Bebas Risiko Korosi Sekrup']
    },
    {
      id: 'ecospan',
      name: 'Ecospan (750 & 1000)',
      modelTag: 'Wide Span Rib',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/ecospan.png',
      href: '/detail-produk-roofingwailing-atap-ecospan-7501000',
      description: 'Profil atap gelombang trapesium lebar berdaya tampung air hujan tinggi, sangat efisien dan hemat biaya untuk bangunan gudang dan pabrik komersial.',
      specs: ['Lebar Efektif: 750 & 1000 mm', 'Alur Kapiler Anti-Tampias', 'Optimal untuk Bentang Lebar']
    },
    {
      id: 'ecotrim',
      name: 'Ecotrim (1060)',
      modelTag: 'Industrial Rib',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/ecotrim.png',
      href: '/detail-produk-roofingwailing-atap-ecotrim-1060',
      description: 'Profil atap dan dinding cladding ekonomis dengan gelombang rusuk kaku yang memberikan kekuatan struktural tinggi serta kemudahan instalasi.',
      specs: ['Lebar Efektif: 1060 mm', 'Fungsi Ganda (Atap & Dinding Cladding)', 'Pemasangan Cepat & Presisi']
    },
    {
      id: 'econine',
      name: 'Econine',
      modelTag: '9-Rib Modern',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/econine.png',
      href: '/detail-produk-roofingwailing-atap-econine',
      description: 'Atap 9 gelombang rapat berprofil dinamis yang cocok untuk kanopi, hunian minimalis modern, bangunan fasilitas umum, dan kanopi komersial.',
      specs: ['Profil 9 Gelombang Rapat', 'Kekakuan Lembaran Maksimal', 'Estetika Rapi dan Simetris']
    },
    {
      id: 'gelombang-bulat',
      name: 'Gelombang Bulat',
      modelTag: 'Sinusoidal Classic',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/gelombang-bulat.png',
      href: '/detail-produk-roofingwailing-atap-gelombang-bulat',
      description: 'Profil atap gelombang bulat klasik berkarakter timeless yang fleksibel, tahan benturan, dan telah teruji andal puluhan tahun di iklim tropis.',
      specs: ['Bentuk Gelombang Sinusoidal', 'Kekuatan Distribusi Beban Merata', 'Tahan Terhadap Angin Kencang']
    },
    {
      id: 'kr3-760',
      name: 'KR.3.760',
      modelTag: '3 Heavy Ribs',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/kr3.png',
      href: '/detail-produk-roofingwailing-atap-kr3-760',
      description: 'Profil 3 gelombang tinggi yang kokoh dengan kapasitas debit air sangat besar, dirancang untuk proyek industri dengan bentang gording panjang.',
      specs: ['Lebar Efektif: 760 mm', 'Tinggi Rusuk Ekstra Maksimal', 'Kapasitas Aliran Air Tinggi']
    },
    {
      id: 'kr5-750',
      name: 'KR.5.750',
      modelTag: '5 Ribs Flagship',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/kr5.png',
      href: '/detail-produk-roofingwailing-atap-kr5-750',
      description: 'Produk unggulan terpopuler KENCANA®. Memiliki 5 gelombang trapesium simetris dengan talang pengaman tumpang-tindih (overlap) anti-bocor.',
      specs: ['Lebar Efektif: 750 mm', 'Profil Terfavorit Arsitek', 'Sistem Rusuk Kaku Anti-Lendut']
    },
    {
      id: 'trimlock',
      name: 'Trimlock',
      modelTag: 'Interlock Seam',
      category: 'boltless',
      categoryLabel: 'Boltless / Klip',
      image: '/assets/roofing-walling/atap/trimlock.png',
      href: '/detail-produk-roofing-wailing-atap-trimlock',
      description: 'Atap interlock tanpa sekrup luar dengan sambungan mekanis presisi tinggi, ideal untuk bangunan beratap datar atau sudut kemiringan rendah hingga 2 derajat.',
      specs: ['Sudut Kemiringan Rendah (hingga 2°)', 'Sistem Penguncian Mekanis Klip', '100% Kedap Air']
    },
    {
      id: 'kr9-680',
      name: 'KR.9.680',
      modelTag: '9 Heavy Ribs',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/kr9.png',
      href: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
      description: 'Atap gelombang rapat dengan kekakuan lateral tinggi, cocok diaplikasikan pada atap perisai dan limasan kompleks yang membutuhkan presisi pemotongan.',
      specs: ['Lebar Efektif: 680 mm', 'Profil Rusuk Berkerapatan Tinggi', 'Mudah Diterapkan pada Atap Limasan']
    },
    {
      id: 'kr10-760',
      name: 'KR.10.760',
      modelTag: '10 Standard Ribs',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/kr10.png',
      href: '/detail-produk-roofing-wailing-atap-kr10-760',
      description: 'Profil 10 gelombang serbaguna untuk bangunan residensial, dinding pembatas partisi luar, dan pelindung fasad tahan benturan.',
      specs: ['Lebar Efektif: 760 mm', 'Kombinasi Estetika & Kekakuan', 'Anti Rayap & Tahan Karat']
    },
    {
      id: 'kr12-930',
      name: 'KR.12.930',
      modelTag: '12 Wide Ribs',
      category: 'bolt',
      categoryLabel: 'Baut / Rib Standard',
      image: '/assets/roofing-walling/atap/kr12.png',
      href: '/detail-produk-roofing-wailing-atap-kr12-930',
      description: 'Profil 12 gelombang berbidang tutup ekstra lebar 930 mm untuk mempercepat efisiensi pemasangan dan meminimalkan jumlah sambungan lembaran.',
      specs: ['Lebar Efektif: 930 mm', 'Efisiensi Waktu Pasang 30% Lebih Cepat', 'Ideal untuk Dinding & Plafon Luar']
    },
    {
      id: 'atap-lengkung',
      name: 'Atap Lengkung',
      modelTag: 'Crimp Curved Arch',
      category: 'curved',
      categoryLabel: 'Atap Lengkung',
      image: '/assets/roofing-walling/atap/atap-lengkung.png',
      href: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      description: 'Atap baja crimping lengkung tanpa sambungan untuk arsitektur kubah (dome), kanopi kurva, hangar pesawat, fasilitas olahraga, dan jembatan penyeberangan.',
      specs: ['Kustom Radius Sesuai Desain Arsitek', 'Tanpa Sambungan Baut Tengah', 'Bahan Zinium® Fleksibel Berkekuatan G550']
    },
    {
      id: 'lengkung-flora',
      name: 'Lengkung Flora',
      modelTag: 'Decorative Curved',
      category: 'curved',
      categoryLabel: 'Atap Lengkung',
      image: '/assets/roofing-walling/atap/lengkung-flora.png',
      href: '/detail-produk-roofing-wailing-atap-lengkung-flora',
      description: 'Inovasi atap lengkung dekoratif bertema ornamen flora untuk mempercantik teras hunian premium, gazebo, dan area drop-off gedung perkantoran.',
      specs: ['Aksen Dekoratif Bernilai Artistik', 'Presisi Mesin Crimp Otomatis', 'Tahan Panas dan Hujan Deras']
    },
    {
      id: 'upvc',
      name: 'uPVC KENCANA®',
      modelTag: 'Thermal & Acoustic Shield',
      category: 'specialty',
      categoryLabel: 'Transparan & Inovasi',
      image: '/assets/roofing-walling/atap/upvc.png',
      href: '/detail-produk-roofingwailing-atap-upvc',
      description: 'Atap polimer uPVC berlapis ganda (twin wall) dengan ruang udara insulasi suara dan peredam panas maksimal, sangat tahan zat asam kimia dan korosi laut.',
      specs: ['Peredam Panas & Suara Hujan Unggul', 'Anti Karat 100% (Tahan Uap Asam & Garam Laut)', 'Struktur Berongga Kuat']
    },
    {
      id: 'airclad',
      name: 'Airclad',
      modelTag: 'Ventilated Cladding',
      category: 'specialty',
      categoryLabel: 'Transparan & Inovasi',
      image: '/assets/roofing-walling/atap/airclad.png',
      href: '/detail-produk-roofing-wailing-atap-airclad',
      description: 'Sistem kisi dinding ventilasi baja perforasi untuk sirkulasi udara alami dan pencahayaan efisien pada bangunan industri, pabrik, dan genset room.',
      specs: ['Sirkulasi Alami Aliran Udara', 'Perforasi Presisi Berteknologi Tinggi', 'Mengurangi Beban Panas Ruangan']
    }
  ]

  const expandingProjectCards: AtapProjectCard[] = [
    {
      id: 'kr5',
      title: 'KR5',
      subtitle: 'Beda dengan Seng, Atap Baja Ringan KENCANA Tawarkan Ketahanan dan Kenyamanan Lebih Optimal. Lihat selengkapnya tentang proyek ini.',
      image: '/assets/roofing-walling/atap/proyek/kr5-zoom-out.jpg',
      link: '/proyek'
    },
    {
      id: 'kr9-680',
      title: 'KR9-680',
      subtitle: 'Atap Perisai dan Limas Itu Berbeda, Mending Pilih Mana? Lihat selengkapnya tentang proyek ini.',
      image: '/assets/roofing-walling/atap/proyek/kr9-limasan.jpg',
      link: '/proyek'
    },
    {
      id: 'kr5-rocky',
      title: 'KR5 Rocky',
      subtitle: 'Atap Tangguh Anti Jebol, Solusi Hunian Aman Sekaligus Percantik Fasad Rumah. Lihat selengkapnya tentang proyek ini.',
      image: '/assets/roofing-walling/atap/proyek/kr5-rocky.jpg',
      link: '/proyek'
    },
    {
      id: 'gelombang-bulat',
      title: 'Gelombang Bulat',
      subtitle: 'Atap Asbes Bahaya? Ini Penggantinya Supaya Terhindar dari Asbestosis. Lihat selengkapnya tentang proyek ini.',
      image: '/assets/roofing-walling/atap/proyek/gelombang-bulat.jpg',
      link: '/proyek'
    },
    {
      id: 'ecosnap-ecoclip',
      title: 'Ecosnap & Ecoclip',
      subtitle: 'Sama-sama Atap Baja Ringan Boltless, Apa Bedanya Ecosnap dan Ecoclip? Lihat selengkapnya tentang proyek ini.',
      image: '/assets/roofing-walling/atap/proyek/ecosnap-ecoclip.jpg',
      link: '/proyek'
    }
  ]

  const projectBanner = {
    title: 'Referensi Proyek Atap KENCANA®',
    tagline: 'PORTOFOLIO & INSPIRASI ARSITEKTUR',
    description: 'Eksplorasi ragam implementasi profil penutup atap baja ringan KENCANA® pada berbagai kawasan residensial, kompleks pergudangan, hingga infrastruktur industri berskala nasional.',
    image: '/assets/roofing-walling/atap/Mask-group-1.png',
    href: '/proyek'
  }

  const preFooterBanner = {
    title: 'Membangun Negeri Bersama KENCANA®',
    image: '/assets/roofing-walling/atap/Group-48096489.png',
    alt: 'Membangun Negeri Bersama KENCANA'
  }

  return {
    filterCategories,
    atapProducts,
    expandingProjectCards,
    projectBanner,
    preFooterBanner
  }
}



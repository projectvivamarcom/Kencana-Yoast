"use strict";
export const useTalangProduct = () => {
  const productInfo = {
    title: "Talang System",
    tagline: "Sistem Pembuangan Air Hujan Efisien & Tahan Karat",
    category: "Produk Pendukung",
    categoryHref: "/produk-pendukung",
    description: "Talang merupakan bagian vital dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran presisi yang membentang di sekeliling atap, berfungsi mengumpulkan limpasan air hujan dari bidang atap lalu menyalurkannya secara lancar melalui pipa bawah (downpipe) ke sistem drainase tanah, mencegah rembesan air ke dinding dan pondasi bangunan.",
    heroImage: "/assets/pendukung/talang_hub_card.webp",
    diagramImage: "/assets/pendukung/section-talang-scaled.png",
    elbowImage: "/assets/pendukung/talang-3.png",
    spesifikasiGraphic: "/assets/pendukung/Group-48096485-3.png",
    colorImage: "/assets/pendukung/Mask-group-1-5-300x216.png",
    featureBanner: "/assets/pendukung/Group-48096616-scaled.png",
    quoteHighlight: "Memiliki berat yang ringan, talang air bahan aluminium memudahkan pemasangan"
  };
  const components = [
    {
      id: "talang",
      name: "Talang (Saluran Utama)",
      description: "Palung atau saluran yang membentang di sekeliling atap, dan mengumpulkan limpasan air hujan dari atap.",
      image: "/assets/pendukung/Group-48097049.png",
      functionText: "Mengumpulkan seluruh curahan air hujan dari kemiringan atap dengan kapasitas tampung optimal."
    },
    {
      id: "downpipe",
      name: "Downpipe (Pipa Tegak)",
      description: "Menciptakan jalur bagi air untuk mengalir dari selokan ke tanah.",
      image: "/assets/pendukung/Group-48097050.png",
      functionText: "Mengalirkan debit air hujan dari palung talang menuju saluran drainase dasar tanpa percikan."
    },
    {
      id: "support-downpipe",
      name: "Support Downpipe",
      description: "Penghubung antara talang dan downpipe.",
      image: "/assets/pendukung/Group-48097051.png",
      functionText: "Corong transisi dan klem penguat yang mengunci pertemuan saluran horizontal dan pipa tegak."
    },
    {
      id: "elbow",
      name: "Elbow (Belokan L 90\xB0)",
      description: "Menggunakan elbow berbentuk L akan membuat fluida mengalir dengan lancar dan sesuai keinginan.",
      image: "/assets/pendukung/Group-48097052.png",
      functionText: "Membelokkan arah aliran pipa pembuangan mengikuti kontur dinding, lisplang, dan sudut fasad."
    },
    {
      id: "hanger",
      name: "Hanger (Gantungan Pengunci)",
      description: "Komponen untuk memasang / mengunci talang pada purlin.",
      image: "/assets/pendukung/Group-48097053.png",
      functionText: "Bracket gantungan baja kokoh yang menjaga leveling sudut kemiringan talang air."
    },
    {
      id: "endcap",
      name: "Endcap (Tutup Ujung)",
      description: "Penutup talang dibagian ujung kanan dan ujung kiri.",
      image: "/assets/pendukung/Group-48097054.png",
      functionText: "Plat penutup sisi samping yang mencegah air meluap keluar dari batas bentangan talang."
    }
  ];
  const navSections = [
    { id: "gambar-teknis", label: "Gambar Teknis" },
    { id: "spesifikasi", label: "Spesifikasi" },
    { id: "warna", label: "Warna" },
    { id: "fitur", label: "Fitur & Keunggulan" },
    { id: "komponen", label: "Komponen" },
    { id: "aksesoris", label: "Aksesori & Penunjang" },
    { id: "instalasi", label: "Instalasi" }
  ];
  const accessories = [
    {
      name: "Sealant Polyurethane / Silicone Netral",
      desc: "Penyegel sambungan talang kedap air tahan paparan sinar UV dan cuaca tropis ekstrem.",
      image: "/assets/pendukung/Group-48097049.png"
    },
    {
      name: "Blind Rivet / Paku Keling Aluminium",
      desc: "Pengunci permanen sambungan plat talang dan endcap tahan karat.",
      image: "/assets/pendukung/Group-48097053.png"
    },
    {
      name: "Klem Pipa Downpipe Dinding",
      desc: "Pengikat pipa tegak ke dinding bata / plesteran agar posisi saluran kokoh.",
      image: "/assets/pendukung/Group-48097051.png"
    }
  ];
  const specifications = [
    { label: "Lebar Efektif", value: "90 mm", highlight: true },
    { label: "Tinggi Profil", value: "87 mm", highlight: true },
    { label: "Panjang Standar", value: "4.00 Meter", highlight: true },
    { label: "Pilihan Ketebalan", value: "0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm", highlight: true },
    { label: "Bahan Baku (Material)", value: "Zinium\xAE G300" },
    { label: "Standar SNI Bahan", value: "SNI 4096:2007" },
    { label: "Lapisan Pelindung", value: "Zinc - Aluminium 55%" },
    { label: "Pilihan Warna", value: "Black Glossy, Zinium Metallic" }
  ];
  const features = [
    {
      title: "Tahan Karat & Cuaca",
      description: "Material galvalum Zinium\xAE memiliki daya tahan luar biasa terhadap kelembapan tinggi, air asam, dan korosi cuaca tropis.",
      icon: "ShieldCheck"
    },
    {
      title: "Pemasangan Praktis & Cepat",
      description: "Bobot yang ringan dan sistem sambungan snap-fit memudahkan aplikator dalam memasang di ketinggian secara efisien.",
      icon: "Zap"
    },
    {
      title: "Harga Sangat Terjangkau",
      description: "Investasi ekonomis dengan usia pakai sangat panjang, meminimalkan biaya perbaikan dan perawatan berkala.",
      icon: "BadgePercent"
    },
    {
      title: "Ukuran Sesuai Kebutuhan",
      description: "Tersedia panjang standar 4 meter serta opsi kustomisasi panjang untuk meminimalkan sambungan pada bentang atap panjang.",
      icon: "Ruler"
    },
    {
      title: "Bahan Ringan & Kuat",
      description: "Tidak membebani struktur lisplang dan kuda-kuda atap namun memiliki kekakuan profil yang mampu menahan debit air deras.",
      icon: "Feather"
    },
    {
      title: "Aliran Air Lancar & Anti Bocor",
      description: "Geometri penampang yang presisi mencegah genangan air dan endapan kotoran, menghindarkan kebocoran ke dinding.",
      icon: "Droplets"
    }
  ];
  const installationTips = [
    {
      step: "01",
      title: "Penentuan Kemiringan (Slope)",
      description: "Pastikan kemiringan talang minimal 1-2 cm per 3 meter panjang talang ke arah pipa pembuangan (downpipe) agar air mengalir deras tanpa menggenang."
    },
    {
      step: "02",
      title: "Pemasangan Bracket Hanger",
      description: "Pasang bracket hanger pengunci pada purlin atau lisplang dengan jarak maksimum 60\u201380 cm antar titik gantungan untuk kekuatan optimal."
    },
    {
      step: "03",
      title: "Sambungan & Sealant Kedap Air",
      description: "Oleskan sealant polyurethane atau silicone netral pada setiap sambungan overlaping talang dan kencangkan dengan paku keling / rivet sebelum endcap dipasang."
    },
    {
      step: "04",
      title: "Instalasi Downpipe & Elbow",
      description: "Hubungkan support downpipe ke corong talang, pasang elbow 90\xB0 jika diperlukan mengikuti garis dinding, lalu klem pipa downpipe ke dinding dengan klem pipa."
    }
  ];
  const seoData = {
    title: "Detail Produk Pendukung / Talang - Kencana Ahlinya Baja Ringan",
    description: "Talang System KENCANA\xAE berbahan Zinium\xAE G300 anti karat: saluran pembuangan air hujan atap lengkap dengan pipa downpipe, elbow, support, dan hanger berstandar SNI.",
    ogImage: "/assets/pendukung/talang_hub_card.webp"
  };
  return {
    productInfo,
    components,
    navSections,
    accessories,
    specifications,
    features,
    installationTips,
    seoData
  };
};

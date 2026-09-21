"use strict";
export const useInsulasiProduct = () => {
  const productInfo = {
    title: "Bubble Insulation",
    tagline: "Insulasi Termal & Akustik Berefisiensi Tinggi",
    category: "Produk Pendukung",
    categoryHref: "/produk-pendukung",
    description: "Bubble Insulation KENCANA dirancang dengan teknologi canggih, terdiri dari ribuan kantong udara yang terperangkap di antara dua lapisan reflective foil berkualitas tinggi, sehingga efektif menghalangi perpindahan panas.. Dengan R-Value hingga 15.4 dan kemampuan mengurangi suhu hingga 20\xB0C-30\xB0C, insulasi ini menjadi pilihan ideal untuk meningkatkan efisiensi pendinginan dan kenyamanan ruangan.",
    heroImage: "/assets/pendukung/insulasi_hub_card.webp",
    horizontalProductImage: "/assets/pendukung/Group-48096827-scaled.png",
    diagramImage: "/assets/pendukung/Group-48097000.png",
    featureGraphic: "/assets/pendukung/Group-48096827-scaled.png",
    heroBgImage: "/assets/pendukung/Group-48096616-scaled.png",
    projectImage: "/assets/pendukung/Group-48096834-1.png",
    quoteHighlight: "Tingkatkan efisiensi termal bangunan Anda dengan Bubble Insulation KENCANA \u2013 Pilihan cerdas untuk kenyamanan maksimal!"
  };
  const variants = [
    {
      id: "efisiensi-termal-maksimal",
      name: "Efisiensi Termal Maksimal",
      subType: "Foil Laminated Air Bubble (FLAB) Metalizing Double Side",
      spec: "MPET + Air Bubble + MPET",
      size: "1.20 m x 25.00 m",
      area: "\xB1 30 m\xB2 / roll",
      diameter: "\xB1 34 cm",
      thicknessWeight: "4 mm | \xB1 5 kg per roll",
      application: "Sangat cocok untuk rumah tinggal, kanopi teras, ruko, dan bangunan bertingkat.",
      badge: "BEST SELLER"
    },
    {
      id: "ki-01-bac",
      name: "KI-01 BAC (Glossy / Doff)",
      subType: "Foil Laminated Air Bubble Heavy Duty Double Side",
      spec: "Alu Co. + Air Bubble + Alu Co.",
      size: "1.20 m x 25.00 m",
      area: "\xB1 30 m\xB2 / roll",
      diameter: "\xB1 34 cm",
      thicknessWeight: "4 mm | \xB1 9 kg per roll",
      application: "Ideal untuk gedung olahraga, aula serbaguna, restoran, dan workshop komersial.",
      badge: "HEAVY DUTY"
    },
    {
      id: "kia-1000-lite",
      name: "KIA-1000 (Lite FR)",
      subType: "Bubble Aluminium Insulation FR (Fire Retardant)",
      spec: "Pure AL Foil (7 mic) + Thick Bubble + Pure AL Foil (7 mic)",
      size: "1.20 m x 30.00 m",
      area: "\xB1 36 m\xB2 / roll",
      diameter: "\xB1 35 cm",
      thicknessWeight: "10 mm | \xB1 350 gsm",
      application: "Direkomendasikan untuk kawasan industri, pergudangan bentang lebar, dan manufaktur berskala besar.",
      badge: "FIRE RETARDANT"
    }
  ];
  const specifications = [
    { label: "Daya Pantul Panas (Reflectivity)", value: "97% Radiant Heat Reflected", highlight: true },
    { label: "Emisivitas Permukaan", value: "0.03 \u2013 0.05 (Hampir Nol Emisi Panas)", highlight: true },
    { label: "Reduksi Suhu Ruang", value: "Turun 5\xB0C \u2013 15\xB0C di bawah atap", highlight: true },
    { label: "Reduksi Tingkat Suara", value: "Meredam kebisingan rintik & hujan deras hingga 6\u201310 dB", highlight: true },
    { label: "Komposisi Struktur", value: "Reflective Foil + Polyethylene Air Bubble Core + Reflective Foil" },
    { label: "Kandungan Serat Kaca", value: "0% (Fiberglass-Free, 100% Aman & Tidak Gatal)" },
    { label: "Ketahanan Api (Fire Rating)", value: "Tersedia Opsi FR (Fire Retardant Class 1)" },
    { label: "Ketahanan Lembap & Jamur", value: "Tahan Air, Anti Jamur & Anti Bakteri (Non-Toxic)" }
  ];
  const features = [
    {
      title: "Pantul Panas Hingga 97%",
      description: "Lapisan aluminium foil kemurnian tinggi memblokir dan memantulkan kembali radiasi termal sinar matahari sebelum masuk ke dalam plafon.",
      icon: "Sun"
    },
    {
      title: "Redam Suara Hujan Metal",
      description: "Kantong udara (air bubbles) berfungsi sebagai peredam akustik efektif dari dentuman rintik air hujan pada atap seng gelombang atau spandek.",
      icon: "VolumeX"
    },
    {
      title: "Aman untuk Kesehatan (Fiberglass Free)",
      description: "Bebas serat kaca yang menyebabkan gatal atau alergi pernapasan pada tukang dan penghuni, sangat bersih dan higienis.",
      icon: "ShieldCheck"
    },
    {
      title: "Hemat Tagihan Listrik AC",
      description: "Menjaga temperatur ruangan tetap stabil sehingga kerja mesin pendingin udara (AC) lebih ringan dan konsumsi listrik lebih hemat.",
      icon: "Zap"
    },
    {
      title: "Kuat, Ulet & Tahan Sobek",
      description: "Material laminasi berteknologi tinggi tidak mudah robek saat ditarik di atas gording serta tahan terhadap kelembapan tinggi.",
      icon: "CheckCircle2"
    },
    {
      title: "Pemasangan Cepat & Fleksibel",
      description: "Format gulungan (roll) fleksibel mempermudah bentangan dan pemotongan sesuai modul jarak kuda-kuda dan gording atap.",
      icon: "Ruler"
    }
  ];
  const installationTips = [
    {
      step: "01",
      title: "Pemasangan Kawat Penopang (Mesh)",
      description: "Pada konstruksi gudang atau industri, bentangkan kawat loket / wire mesh galvanis di atas gording sebagai penopang dasar insulasi agar tidak melendut."
    },
    {
      step: "02",
      title: "Penarikan Roll Insulasi",
      description: "Gelar lembaran Bubble Insulation tegak lurus terhadap arah gording atau searah kemiringan atap dengan tarikan yang kencang dan rapi."
    },
    {
      step: "03",
      title: "Overlapping & Aluminium Tape",
      description: "Berikan jarak tumpukan (overlapping) minimal 5\u201310 cm pada setiap sambungan lembaran, lalu rekatkan secara rapat menggunakan Aluminium Foil Tape KENCANA."
    },
    {
      step: "04",
      title: "Pemasangan Reng / Penutup Atap",
      description: "Pasang profil reng atau lembaran atap metal di atas insulasi dan kencangkan menggunakan baut SDS roofing screw yang dilengkapi karet EPDM."
    }
  ];
  const navSections = [
    { id: "gambar-teknis", label: "Gambar Teknis" },
    { id: "spesifikasi", label: "Spesifikasi" },
    { id: "fitur", label: "Fitur & Keunggulan" },
    { id: "tipe", label: "Pilihan Tipe" },
    { id: "aksesoris", label: "Aksesori & Penunjang" },
    { id: "instalasi", label: "Instalasi" }
  ];
  const accessories = [
    {
      name: "Aluminium Foil Tape KENCANA\xAE",
      desc: "Pita perekat aluminium murni dengan daya rekat tinggi untuk menyambung celah sambungan (overlapping) lembaran insulasi agar kedap udara.",
      image: "/assets/pendukung/insulasi_hub_card.webp"
    },
    {
      name: "Kawat Loket / Wiremesh Galvanis Penopang",
      desc: "Jaring kawat galvanis penopang bentangan lembaran insulasi di bawah gording agar tidak kendur dan melendut.",
      image: "/assets/pendukung/Group-48097000.png"
    },
    {
      name: "Baut Roofing + Ring EPDM KENCANA\xAE",
      desc: "Sekrup pengunci reng dan insulasi ke gording dengan seal karet kedap air anti bocor.",
      image: "/assets/pendukung/Group-48096834.jpg"
    }
  ];
  const seoData = {
    title: "Detail Produk Pendukung / Bubble Insulation - Kencana Ahlinya Baja Ringan",
    description: "Bubble Insulation KENCANA\xAE: peredam panas dan suara atap berefisiensi tinggi dengan daya pantul 97%, bebas serat kaca fiberglass, menurunkan suhu ruang 5-15\xB0C.",
    ogImage: "/assets/pendukung/insulasi_hub_card.webp"
  };
  return {
    productInfo,
    variants,
    navSections,
    accessories,
    specifications,
    features,
    installationTips,
    seoData
  };
};

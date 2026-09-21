"use strict";
export const useBautProduct = () => {
  const productInfo = {
    title: "Baut",
    tagline: "Self Drilling Screw & Waferhead Berdaya Cengkeram Tinggi",
    category: "Produk Pendukung",
    categoryHref: "/produk-pendukung",
    description: "KENCANA juga menyediakan baut SDS dan Waferhead dengan daya cengkeram kuat untuk mengikat material tipis tanpa merusak permukaan.",
    heroImage: "/assets/pendukung/baut_hub_card.webp",
    showcaseImage: "/assets/pendukung/Group-48096834.jpg",
    horizontalProductImage: "/assets/pendukung/Group-48096521-scaled.png",
    diagramImage: "/assets/pendukung/spesifikasi-2-scaled.png",
    featureGraphic: "/assets/pendukung/Group-48096299-1-2.png",
    colorImage: "/assets/pendukung/Mask-group-1-5-300x216.png",
    heroBgImage: "/assets/pendukung/Group-48096616-scaled.png",
    quoteHighlight: "Dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang"
  };
  const variants = [
    {
      id: "sds-truss-hex",
      name: "Baut SDS Truss (Hex Head)",
      type: "Self Drilling Screw Hex Flange",
      application: "Kuda-kuda baja ringan (Truss), web, dan ikatan bracing struktural.",
      headType: "Hexagon Flange 8mm",
      sizes: ["#10 x 16 mm", "#10 x 19 mm", "#12 x 20 mm"],
      image: "/assets/pendukung/baut_hub_card.webp",
      description: "Baut berkepala heksagonal dengan flens terintegrasi untuk memberikan torsi pengencangan maksimal menggunakan mesin bor dan magnetic socket adapter."
    },
    {
      id: "waferhead",
      name: "Baut Waferhead (Drywall & Partisi)",
      type: "Wafer Head Self Drilling Screw",
      application: "Rangka partisi gypsum, kalsiboard, plafon hollow, dan lembaran tipis.",
      headType: "Wafer / Truss Flat Head (Philips PH2)",
      sizes: ["#8 x 13 mm", "#8 x 16 mm", "#8 x 19 mm"],
      image: "/assets/pendukung/baut_hub_card.webp",
      description: "Memiliki kepala bulat ceper (low-profile) yang rata dengan permukaan bidang partisi gypsum atau kalsiboard sehingga memudahkan proses plamir dan finishing cat."
    },
    {
      id: "sds-roofing-epdm",
      name: "Baut Roofing / Spandek + Karet EPDM",
      type: "Roofing Screw with Neoprene Washer",
      application: "Pemasangan genteng metal, seng gelombang, atap spandek, dan dinding cladding.",
      headType: "Hex Head 8mm + EPDM Weather Seal",
      sizes: ["#12 x 25 mm", "#12 x 45 mm", "#12 x 50 mm", "#12 x 75 mm"],
      image: "/assets/pendukung/Group-48096834.jpg",
      description: "Dilengkapi ring karet EPDM sintetis tahan panas dan ultraviolet untuk menyegel lubang sekrup secara sempurna, mencegah kebocoran air hujan pada atap gelombang."
    },
    {
      id: "dynabolt-anchor",
      name: "Dynabolt / Expansion Anchor",
      type: "Heavy Duty Concrete Anchor",
      application: "Penjangkaran dudukan bracket tiang baja ringan ke balok beton atau ring balk pondasi.",
      headType: "Hex Nut with Expansion Sleeve",
      sizes: ["M8 x 65 mm", "M10 x 75 mm", "M12 x 100 mm"],
      image: "/assets/pendukung/baut_hub_card.webp",
      description: "Baut jangkar ekspansi beton berkekuatan geser dan tarik ekstrem untuk mengunci kolom struktur dan base plate baja ringan ke fondasi beton bangunan."
    }
  ];
  const specifications = [
    { label: "Bahan Baku (Material)", value: "Baja High Tensile Zinium\xAE G550", highlight: true },
    { label: "Standar Mutu SNI", value: "SNI 4096:2007 / AS 3566", highlight: true },
    { label: "Lapisan Pelindung (Coating)", value: "Ruspert Coating / Class 3 Zinc Electroplate", highlight: true },
    { label: "Uji Ketahanan Korosi", value: "> 1.000 Jam Salt Spray Test (ASTM B117)", highlight: true },
    { label: "Tingkat Kekerasan (Hardness)", value: "Case Hardened Core & Drill Point (HRC 55+)" },
    { label: "Tipe Ulir (Thread)", value: "Full Thread Presisi Berdaya Cengkeram Tinggi" },
    { label: "Drive Type", value: "Hex Socket 8mm / Philips #2" },
    { label: "Kemasan Standar", value: "Box isi 500 pcs / 1.000 pcs" }
  ];
  const features = [
    {
      title: "Mata Bor Cepat & Tajam",
      description: "Ujung drill point tajam mampu menembus pelat baja ringan dalam hitungan detik tanpa perlu pembuatan lubang awal (pre-drilling).",
      icon: "Zap"
    },
    {
      title: "Ulir Cengkeram Maksimal",
      description: "Geometri ulir presisi mengunci erat pelat profil baja ringan tanpa membuat material menjadi longgar, dol, ataupun sobek.",
      icon: "Layers"
    },
    {
      title: "Perlindungan Anti Karat Ekstra",
      description: "Lapisan pelindung Ruspert / Zinc bermutu tinggi mencegah korosi bimetalik antara baut pengikat dan rangka Zinium\xAE.",
      icon: "ShieldCheck"
    },
    {
      title: "Kepala Baut Presisi & Anti Selip",
      description: "Dimensi kepala hex dan socket presisi tinggi meminimalkan risiko selip saat dikencangkan menggunakan cordless drill berkecepatan tinggi.",
      icon: "Crosshair"
    },
    {
      title: "Kekuatan Geser & Tarik Tinggi",
      description: "Diproduksi melalui proses heat treatment khusus sehingga memiliki elastisitas dan ketahanan beban gempa maupun angin kencang.",
      icon: "Activity"
    },
    {
      title: "Aksesori Driver Kompatibel",
      description: "Tersedia mata obeng magnetik Hex Nut Setter 8mm yang pas untuk meningkatkan produktivitas pemasangan di lokasi proyek.",
      icon: "Wrench"
    }
  ];
  const navSections = [
    { id: "gambar-teknis", label: "Gambar Teknis" },
    { id: "spesifikasi", label: "Spesifikasi" },
    { id: "warna", label: "Warna" },
    { id: "fitur", label: "Fitur & Keunggulan" },
    { id: "tipe", label: "Pilihan Tipe" },
    { id: "aksesoris", label: "Aksesori & Penunjang" },
    { id: "instalasi", label: "Instalasi" }
  ];
  const accessories = [
    {
      name: "Hex Magnetic Nut Setter 8mm",
      desc: "Mata sok magnetik presisi tinggi untuk mesin bor cordless, mencegah baut oleng atau terlepas saat pemasangan di ketinggian.",
      image: "/assets/pendukung/baut_hub_card.webp"
    },
    {
      name: "Mata Obeng Philips PH2 High Torque",
      desc: "Mata obeng plus berstandar industri dengan pengerasan ekstra untuk pemasangan baut waferhead pada rangka partisi.",
      image: "/assets/pendukung/baut_hub_card.webp"
    },
    {
      name: "Ring Karet EPDM Weather Seal (Spare)",
      desc: "Cincin karet sintetis tahan panas dan ozon untuk penggantian seal pada sekrup atap spandek agar kedap air 100%.",
      image: "/assets/pendukung/Group-48096834.jpg"
    }
  ];
  const installationTips = [
    {
      step: "01",
      title: "Pemilihan Tipe Baut yang Sesuai",
      description: "Gunakan baut SDS Hex untuk rangka utama truss, Waferhead untuk partisi/plafon, dan Baut Roofing EPDM untuk penutup atap seng/spandek."
    },
    {
      step: "02",
      title: "Pengaturan Torsi & Kecepatan Mesin Bor",
      description: "Gunakan bor obeng (cordless drill) dengan setelan torsi terkalibrasi. Hindari kecepatan putar berlebihan agar mata bor tidak terbakar sebelum melubangi pelat."
    },
    {
      step: "03",
      title: "Sudut Pemasangan Tegak Lurus (90\xB0)",
      description: "Posisikan mata bor tegak lurus 90 derajat terhadap bidang material untuk mencegah ujung sekrup meleset dan merusak permukaan lapisan pelindung baja."
    },
    {
      step: "04",
      title: "Pengecekan Kerapatan Ring EPDM",
      description: "Pada pemasangan atap, pastikan ring karet EPDM tertekan pas dan sedikit melebar rata tanpa pecah untuk menyegel celah air secara optimal."
    }
  ];
  const seoData = {
    title: "Detail Produk Pendukung / Baut - Kencana Ahlinya Baja Ringan",
    description: "Baut SDS (Self Drilling Screw) dan Waferhead KENCANA\xAE: baut pengikat baja ringan, partisi, dan atap bermutu tinggi dengan lapisan anti karat Ruspert berstandar SNI.",
    ogImage: "/assets/pendukung/baut_hub_card.webp"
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

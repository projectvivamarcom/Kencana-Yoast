const fs = require('fs');

const updates = {
  'useGelombangBulatProduct.ts': [
    {
      id: 'showcase-1',
      badge: 'Estetika Lengkung',
      title: 'Estetika Lengkung Timeless & Dinamis',
      description: 'Desain profil gelombang bulat klasik yang elegan, fleksibel untuk berbagai gaya arsitektur hunian maupun komersial.',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-tampungan-clean.png',
      imageAlt: 'Atap Gelombang Bulat Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Rapat',
      title: 'Sambungan Overlap Fleksibel & Kedap Air',
      description: 'Sistem tumpangan presisi yang saling mengunci rapat, memberikan perlindungan kedap air dari tempias hujan deras.',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-sambungan-clean.png',
      imageAlt: 'Sistem Tumpangan Gelombang Bulat Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Pembuangan Air',
      title: 'Pembuangan Air Cepat Tanpa Endapan',
      description: 'Lekukan gelombang melengkung mulus mempercepat aliran debit air hujan dan mencegah penumpukan kotoran serta lumut.',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-dayaalir-clean.png',
      imageAlt: 'Pembuangan Air Gelombang Bulat Kencana'
    }
  ],
  'useKr3Product.ts': [
    {
      id: 'showcase-1',
      badge: 'Debit Ekstra',
      title: 'Kapasitas Debit Limpasan Air Ekstra Besar',
      description: 'Profil 3 gelombang tinggi kokoh dengan lembah tampungan luas, ideal untuk mengalirkan curah hujan deras pada bentangan atap luas.',
      image: '/assets/roofing-walling/atap/kr3-card-tampungan-clean.png',
      imageAlt: 'Atap KR-3 760 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Rapat',
      title: 'Sambungan Overlap Rapat & Anti-Bocor',
      description: 'Sistem sambungan presisi dengan alur interlocking rapat mencegah tempias angin kencang dan rembesan air hujan.',
      image: '/assets/roofing-walling/atap/kr3-card-sambungan-clean.png',
      imageAlt: 'Sistem Overlap KR-3 760 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Kekakuan Tinggi',
      title: 'Kekakuan Struktur & Momen Inersia Tinggi',
      description: 'Ketahanan lentur superior yang memungkinkan jarak gording lebih lebar tanpa risiko melendut.',
      image: '/assets/roofing-walling/atap/kr3-card-dayaalir-clean.png',
      imageAlt: 'Kekakuan Struktur KR-3 760 Kencana'
    }
  ],
  'useKr5Product.ts': [
    {
      id: 'showcase-1',
      badge: 'Tampungan Luas',
      title: 'Tampungan Area Atap Lebih Luas & Kokoh',
      description: 'Profil 5 gelombang trapesium efisien yang memberikan keseimbangan optimal antara kapasitas tampung air dan kekuatan struktural.',
      image: '/assets/roofing-walling/atap/kr5-card-tampungan-clean.png',
      imageAlt: 'Atap KR-5 750 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Sambungan Rapat',
      title: 'Sambungan Rapat Anti-Bocor',
      description: 'Pertautan overlap presisi tinggi menjamin perlindungan menyeluruh dari risiko kebocoran di segala kondisi cuaca.',
      image: '/assets/roofing-walling/atap/kr5-card-sambungan-clean.png',
      imageAlt: 'Sambungan Rapat KR-5 750 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Tanpa Genangan',
      description: 'Desain profil lembah mengalirkan debit curah hujan deras secara cepat dan lancar menuju talang.',
      image: '/assets/roofing-walling/atap/kr5-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Optimal KR-5 750 Kencana'
    }
  ],
  'useKr9Product.ts': [
    {
      id: 'showcase-1',
      badge: 'Bentang Lebar',
      title: 'Ideal untuk Bangunan Bentang Lebar & Landai',
      description: 'Konfigurasi 9 gelombang rapat presisi mendistribusikan beban merata untuk efisiensi rangka konstruksi.',
      image: '/assets/roofing-walling/atap/kr9-card-tampungan-clean.png',
      imageAlt: 'Atap KR-9 680 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Proteksi Bocor',
      title: 'Proteksi Anti Bocor Sambungan Samping',
      description: 'Overlap presisi mencegah rembesan kapiler air hujan dan tempias angin badai tropis.',
      image: '/assets/roofing-walling/atap/kr9-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlapping KR-9 680 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Serbaguna',
      title: 'Solusi Serbaguna Atap & Dinding Cladding',
      description: 'Tampilan profil rapi simetris menjadikannya pilihan populer baik sebagai atap maupun dinding penutup industri.',
      image: '/assets/roofing-walling/atap/kr9-card-dayaalir-clean.png',
      imageAlt: 'Aplikasi KR-9 680 Kencana'
    }
  ],
  'useKr10Product.ts': [
    {
      id: 'showcase-1',
      badge: 'Bentang Lebar',
      title: 'Ideal untuk Bangunan Bentang Lebar & Landai',
      description: 'Cakupan modul lebar 760 mm dengan profil kaku kokoh untuk bangunan pergudangan dan komersial.',
      image: '/assets/roofing-walling/atap/kr10-card-tampungan-clean.png',
      imageAlt: 'Atap 10 Gelombang KR-10 760 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Proteksi Bocor',
      title: 'Proteksi Anti Bocor Sambungan Samping',
      description: 'Overlap presisi tinggi mengunci rapat untuk perlindungan maksimal dari kebocoran.',
      image: '/assets/roofing-walling/atap/kr10-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlapping KR-10 760 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Serbaguna',
      title: 'Solusi Serbaguna Atap & Dinding Cladding',
      description: 'Desain profil simetris modern yang multifungsi untuk aplikasi atap kanopi maupun dinding cladding.',
      image: '/assets/roofing-walling/atap/kr10-card-dayaalir-clean.png',
      imageAlt: 'Aplikasi Dinding & Atap KR-10 760 Kencana'
    }
  ],
  'useKr12Product.ts': [
    {
      id: 'showcase-1',
      badge: 'Lebar Maksimal',
      title: 'Cakupan Efektif Ekstra Lebar 930 mm',
      description: 'Modul bentang ekstra luas menghemat jumlah lembaran dan mempercepat pemasangan pada bangunan besar.',
      image: '/assets/roofing-walling/atap/kr12-card-tampungan-clean.png',
      imageAlt: 'Atap KR-12 930 Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Sambungan Rapat',
      title: 'Sambungan Overlap Rapat & Kedap Air',
      description: 'Profil pertemuan saling mengunci rapat menjamin tidak ada rembesan air di sepanjang sambungan lembaran.',
      image: '/assets/roofing-walling/atap/kr12-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap KR-12 930 Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Bebas Genangan',
      description: 'Lembah gelombang trapesium memperlancar laju aliran air hujan lebat secara langsung tanpa hambatan.',
      image: '/assets/roofing-walling/atap/kr12-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir KR-12 930 Kencana'
    }
  ],
  'useTrimlockProduct.ts': [
    {
      id: 'showcase-1',
      badge: 'Boltless System',
      title: 'Profil Kunci Tanpa Baut Luar',
      description: 'Sistem pengikat tersembunyi tanpa sekrup yang melubangi atap, eliminasi risiko kebocoran hingga 100%.',
      image: '/assets/roofing-walling/atap/trimlock-card-tampungan-clean.png',
      imageAlt: 'Atap Trimlock Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Interlocking',
      title: 'Sambungan Interlocking Rapat Maksimal',
      description: 'Profil rusuk saling mengunci kuat menahan terpaan angin badai dan mencegah pergeseran atap.',
      image: '/assets/roofing-walling/atap/trimlock-card-sambungan-clean.png',
      imageAlt: 'Sambungan Interlocking Trimlock Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Bebas Genangan',
      description: 'Lembah gelombang lebar dan dalam mempercepat pembuangan air hujan pada kemiringan atap landai.',
      image: '/assets/roofing-walling/atap/trimlock-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Trimlock Kencana'
    }
  ],
  'useUpvcProduct.ts': [
    {
      id: 'showcase-1',
      badge: 'Insulasi Suhu',
      title: 'Peredam Panas & Suara Alami',
      description: 'Material uPVC berkualitas tinggi menjaga suhu ruangan tetap sejuk dan meredam suara hujan deras secara signifikan.',
      image: '/assets/roofing-walling/atap/upvc-card-tampungan-clean.png',
      imageAlt: 'Atap uPVC Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Anti Karat',
      title: 'Sambungan Anti-Bocor & Anti-Karat',
      description: 'Tahan asam, basa, uap kimia, dan korosi udara laut, cocok untuk industri maupun pabrik kimia.',
      image: '/assets/roofing-walling/atap/upvc-card-sambungan-clean.png',
      imageAlt: 'Sambungan Kedap uPVC Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Efisien & Tahan Kimia',
      description: 'Permukaan licin anti-lumut mempercepat aliran air hujan dan memudahkan pembersihan alami.',
      image: '/assets/roofing-walling/atap/upvc-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir uPVC Kencana'
    }
  ],
  'useLengkungFloraProduct.ts': [
    {
      id: 'showcase-1',
      badge: 'Lengkung Elegan',
      title: 'Arsitektur Lengkung Elegan & Presisi',
      description: 'Desain profil lengkung dinamis memberikan nilai estetika tinggi pada kanopi, carport, dan fasad kubah modern.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-tampungan-clean.png',
      imageAlt: 'Atap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Presisi',
      title: 'Sambungan Overlap Rapat & Kedap Air',
      description: 'Pertautan gelombang tetap rapat sempurna dan kedap air meskipun atap berada pada kontur lengkung.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Bebas Genangan',
      description: 'Gravitasi kontur kurva mempercepat pembuangan air hujan langsung ke talang tanpa hambatan.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Lengkung Flora Kencana'
    }
  ]
};

for (const [file, items] of Object.entries(updates)) {
  const filePath = 'composables/' + file;
  let content = fs.readFileSync(filePath, 'utf8');

  // Format array
  const formattedItems = items.map(it => {
    return `    {\n      id: '${it.id}',\n      badge: '${it.badge}',\n      title: '${it.title}',\n      description:\n        '${it.description}',\n      image: '${it.image}',\n      imageAlt: '${it.imageAlt}'\n    }`;
  }).join(',\n');

  const newBlock = `const showcaseItems: RoofingShowcaseItem[] = [\n${formattedItems}\n  ]`;

  const regex = /const showcaseItems: RoofingShowcaseItem\[\] = \[[^\]]*\]/s;
  if (regex.test(content)) {
    content = content.replace(regex, newBlock);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Successfully updated ' + file);
  } else {
    console.error('Regex match failed for ' + file);
  }
}


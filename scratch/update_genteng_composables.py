# Script to update showcaseItems in useGentengCakraProduct.ts, useGentengKlasikProduct.ts, useGentengRockyProduct.ts, and useGentengToraToraProduct.ts

def update_cakra():
    p = 'frontend/website/composables/useGentengCakraProduct.ts'
    with open(p, 'r', encoding='utf-8') as f:
        text = f.read()

    new_items = """  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Multi-Wave Capacity',
      title: 'Profil gelombang ekstra kuat',
      description:
        'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Sambungan rapat antibocor',
      description:
        'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card2.webp',
      imageAlt: 'Sambungan Overlap Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Steel Core',
      title: 'Daya alir optimal',
      description:
        'Dibuat dengan bahan dasar baja lapis Zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Cakra Kencana',
      fit: 'cover'
    }
  ]"""
    
    import re
    text_updated = re.sub(
        r'  // Showcase Cards\s+const showcaseItems: RoofingShowcaseItem\[\] = \[.*?  \]',
        new_items,
        text,
        flags=re.DOTALL
    )
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text_updated)
    print('Updated Cakra')

def update_klasik():
    p = 'frontend/website/composables/useGentengKlasikProduct.ts'
    with open(p, 'r', encoding='utf-8') as f:
        text = f.read()

    new_items = """  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Earthquake & Peat Soil Ready',
      title: 'Meredam suara dan panas',
      description:
        'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Anti-Bocor',
      title: 'Tampungan air lebih luas',
      description:
        'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card2.webp',
      imageAlt: 'Sambungan Interlocking Genteng Klasik Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Durability & Aesthetics',
      title: 'Kokoh menahan beban air',
      description:
        'Hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.',
      image: '/assets/roofing-walling/genteng/genteng-klasik-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Klasik Kencana',
      fit: 'cover'
    }
  ]"""
    
    import re
    text_updated = re.sub(
        r'  // Showcase Cards\s+const showcaseItems: RoofingShowcaseItem\[\] = \[.*?  \]',
        new_items,
        text,
        flags=re.DOTALL
    )
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text_updated)
    print('Updated Klasik')

def update_rocky():
    p = 'frontend/website/composables/useGentengRockyProduct.ts'
    with open(p, 'r', encoding='utf-8') as f:
        text = f.read()

    new_items = """  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Natural Stone Granule',
      title: 'Meredam suara dan panas',
      description:
        'Lapisan butiran batu alam alami yang terikat kuat pada permukaan baja Zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card1.webp',
      imageAlt: 'Genteng Metal Pasir Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Tampungan air lebih luas',
      description:
        'Kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card2.webp',
      imageAlt: 'Sambungan Kedap Air Genteng Rocky Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Solid Wave Profile',
      title: 'Kokoh menahan beban air',
      description:
        'Struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi Zinium berkualitas tinggi yang anti karat.',
      image: '/assets/roofing-walling/genteng/genteng-rocky-showcase-card3.webp',
      imageAlt: 'Daya Alir dan Bentuk Gelombang Genteng Rocky Kencana',
      fit: 'cover'
    }
  ]"""
    
    import re
    text_updated = re.sub(
        r'  // Showcase Cards\s+const showcaseItems: RoofingShowcaseItem\[\] = \[.*?  \]',
        new_items,
        text,
        flags=re.DOTALL
    )
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text_updated)
    print('Updated Rocky')

def update_toratora():
    p = 'frontend/website/composables/useGentengToraToraProduct.ts'
    with open(p, 'r', encoding='utf-8') as f:
        text = f.read()

    new_items = """  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Deep Wave 25 mm',
      title: 'Tampungan area atap lebih luas',
      description:
        'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Interlock',
      title: 'Memiliki profil yang ringan',
      description:
        'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card2.webp',
      imageAlt: 'Sambungan Overlap Genteng Tora-Tora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Extra Rigid Profile',
      title: 'Daya alir optimal',
      description:
        'Kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan Zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.',
      image: '/assets/roofing-walling/genteng/genteng-toratora-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Tora-Tora Kencana',
      fit: 'cover'
    }
  ]"""
    
    import re
    text_updated = re.sub(
        r'  // Showcase Cards\s+const showcaseItems: RoofingShowcaseItem\[\] = \[.*?  \]',
        new_items,
        text,
        flags=re.DOTALL
    )
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text_updated)
    print('Updated ToraTora')

update_cakra()
update_klasik()
update_rocky()
update_toratora()

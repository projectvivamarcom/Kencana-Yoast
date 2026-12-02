export interface CatalogPageEntry {
  page: number
  titleId: string
  titleEn: string
  categoryId: string
  categoryEn: string
  isTocItem?: boolean
  keywords: string[]
  content: string
}

export const CATALOG_PAGES: CatalogPageEntry[] = [
  {
    page: 1,
    titleId: 'Cover Katalog Kencana 2026',
    titleEn: 'Kencana Catalog Cover 2026',
    categoryId: 'Sampul & Profil',
    categoryEn: 'Cover & Profile',
    isTocItem: true,
    keywords: ['cover', 'sampul', 'katalog', 'catalog', 'kencana', 'baja ringan', 'lightweight steel', '2026'],
    content: 'KENCANA Ahlinya Baja Ringan. Katalog Resmi Produk Konstruksi Baja Ringan PT Kencana Maju Bersama.'
  },
  {
    page: 2,
    titleId: 'KENCANA Ahlinya Baja Ringan',
    titleEn: 'KENCANA Lightweight Steel Expert',
    categoryId: 'Sampul & Profil',
    categoryEn: 'Cover & Profile',
    keywords: ['kencana', 'ahlinya baja ringan', 'lightweight steel expert', 'logo'],
    content: 'KENCANA Ahlinya Baja Ringan.'
  },
  {
    page: 3,
    titleId: 'Gedung KENCANA Pusat Surabaya',
    titleEn: 'KENCANA Head Office Building Surabaya',
    categoryId: 'Sampul & Profil',
    categoryEn: 'Cover & Profile',
    keywords: ['gedung kencana', 'kantor pusat', 'head office', 'surabaya', 'bubutan'],
    content: 'Gedung KENCANA Kantor Pusat Surabaya, Jawa Timur.'
  },
  {
    page: 4,
    titleId: 'Sekilas Tentang PT Kencana Maju Bersama',
    titleEn: 'About PT Kencana Maju Bersama',
    categoryId: 'Profil Perusahaan',
    categoryEn: 'Company Profile',
    isTocItem: true,
    keywords: ['tentang', 'about', 'profil', 'perusahaan', 'company', 'kencana maju bersama', 'kepuh kencana arum', 'tidaktiputipu', '2019', 'distributor'],
    content: 'Hadirkan produk #TidakTipuTipu untuk membangun Indonesia. PT Kencana Maju Bersama merupakan perusahaan distributor produk-produk bahan bangunan, terutama baja ringan beserta komponen pendukungnya. Didirikan pada tahun 2019, perseroan ini mendistribusikan produk dengan merek KENCANA yang diproduksi oleh PT Kepuh Kencana Arum, ke kota-kota di seluruh Indonesia melalui kantor cabang. Pasokan yang kontinu ini menciptakan distribusi yang merata di pasar, sehingga memudahkan masyarakat untuk memperoleh produk KENCANA.'
  },
  {
    page: 5,
    titleId: 'Penghargaan & Komitmen Kualitas KENCANA',
    titleEn: 'Awards & Quality Commitment',
    categoryId: 'Profil Perusahaan',
    categoryEn: 'Company Profile',
    keywords: ['penghargaan', 'award', 'awards', 'kualitas', 'quality', 'sni', 'ekonomi hijau', 'best choice', 'inovasi'],
    content: 'PT Kencana Maju Bersama sebagai perusahaan distributor, mengemban mandat untuk terus memperluas area distribusi produk-produk ber-SNI dan aman bagi masyarakat di seluruh pelosok tanah air. Deretan penghargaan yang kami peroleh menjadi saksi konsistensi kami dalam menjaga kualitas produk KENCANA. Perusahaan Peduli Pembangunan Berkelanjutan, Outstanding Contribution in Economic Growth, Best Choice Building Material, Anugerah Ekonomi Hijau, Inovasi Produk Baja Ringan Ramah Lingkungan, Best Choice Brand Light Steel Construction System.'
  },
  {
    page: 6,
    titleId: 'Beralih ke Ketebalan & Lapisan Baja Ringan',
    titleEn: 'Understanding Thickness & Steel Coating',
    categoryId: 'Standar & Kualitas',
    categoryEn: 'Standards & Quality',
    isTocItem: true,
    keywords: ['ketebalan', 'thickness', 'lapisan', 'coating', 'az100', 'az 100', 'aluminium zinc', 'anti karat', 'korosi', 'corrosion'],
    content: 'Beralih ke Ketebalan Baja Ringan. KENCANA hadir dengan ketebalan material yang konsisten dan sesuai standar, menjadikannya lebih kuat dan tahan lama dalam menopang struktur bangunan. Ketebalan yang presisi ini memastikan pemasangan lebih stabil, mengurangi risiko deformasi, serta memberikan keamanan ekstra dalam jangka panjang. Lapisan Baja Ringan KENCANA menggunakan material dengan lapisan minimal AZ 100 (Aluminium-Zinc 100 g/m2). Lapisan ini memberikan ketahanan luar biasa terhadap karat dan korosi.'
  },
  {
    page: 7,
    titleId: 'Standar Nasional Indonesia (SNI) & Garansi',
    titleEn: 'Indonesian National Standard (SNI) & Warranty',
    categoryId: 'Standar & Kualitas',
    categoryEn: 'Standards & Quality',
    isTocItem: true,
    keywords: ['sni', 'standar nasional', 'garansi', 'warranty', 'mutu', 'sertifikasi', 'certified'],
    content: 'SNI Baja Ringan KENCANA telah memenuhi Standar Nasional Indonesia (SNI), yang merupakan jaminan mutu dan keamanan dalam konstruksi. Sertifikasi SNI ini menandakan bahwa setiap produk telah melalui pengujian ketat dan sesuai dengan standar teknis nasional. Garansi KENCANA memberikan garansi resmi untuk produk baja ringannya, sebagai bentuk komitmen terhadap kualitas dan kepuasan pelanggan.'
  },
  {
    page: 8,
    titleId: 'Jaringan Distribusi Kantor Cabang KENCANA',
    titleEn: 'Distribution Network & Branch Offices',
    categoryId: 'Distribusi & Cabang',
    categoryEn: 'Distribution & Branches',
    isTocItem: true,
    keywords: ['distribusi', 'distribution', 'cabang', 'branch', 'branches', 'kantor cabang', 'lokasi', 'alamat', 'indonesia'],
    content: 'Distribusi KENCANA akan terus berupaya untuk menghadirkan kebutuhan baja ringan di seluruh Indonesia dengan membuka banyak cabang. Scan QR untuk dapatkan alamat lengkap cabang KENCANA.'
  },
  {
    page: 9,
    titleId: 'Kategori Penutup Atap',
    titleEn: 'Roof Covering Category',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['penutup atap', 'atap', 'roof', 'roofing', 'kategori', 'roll on site', 'genteng', 'aksesoris'],
    content: 'Penutup Atap Kategori Produk. KENCANA menghadirkan beragam inovasi bentuk atap yang tidak hanya kuat, namun juga tahan terhadap kebocoran. Didukung dengan variasi warna menarik, menjadikan tampilan bangunan estetik. Atap, Roll on Site, Genteng, Aksesoris.'
  },
  {
    page: 10,
    titleId: 'Atap Ecotrim 1060 & Econine 765',
    titleEn: 'Ecotrim 1060 & Econine 765 Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['ecotrim', 'ecotrim 1060', 'ekotrim', 'econine', 'econine 765', 'ekonine', 'spandek', 'atap', 'roof', '1060', '765', 'ros', 'biru bromo', 'merah merapi', 'merah carita', 'hijau borneo', 'coklat bengkalis', 'hitam rumbai', 'netral'],
    content: 'Atap Ecotrim 1060: Lebar Efektif 1060 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap Econine 765: Lebar Efektif 765 mm, Tinggi Gelombang 15 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 11,
    titleId: 'Atap Ecospan 750 & Ecospan 1000',
    titleEn: 'Ecospan 750 & Ecospan 1000 Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['ecospan', 'ecospan 750', 'ecospan 1000', 'ekospan', 'spandek', 'atap', 'roof', '750', '1000', 'ros'],
    content: 'Atap Ecospan 750: Lebar Efektif 750 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap Ecospan 1000: Lebar Efektif 1000 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 12,
    titleId: 'Atap KR5 750 & KR9 680',
    titleEn: 'KR5 750 & KR9 680 Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['kr5', 'kr-5', 'kr 5', 'kr5 750', 'kr9', 'kr-9', 'kr 9', 'kr9 680', 'spandek', 'atap', 'roof', '750', '680', 'ros'],
    content: 'Atap KR-9 (680): Lebar Efektif 680 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap KR-5 (750): Lebar Efektif 750 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 13,
    titleId: 'Atap Gelombang Bulat 800 & KR12 930',
    titleEn: 'Round Corrugated 800 & KR12 930 Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['gelombang bulat', 'gelombang bulat 800', 'seng gelombang', 'corrugated', 'round wave', 'kr12', 'kr-12', 'kr 12', 'kr12 930', '800', '930', 'atap', 'dinding', 'walling'],
    content: 'Atap Gelombang Bulat 800: Lebar Efektif 800 mm, Tinggi Gelombang 18 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap KR-12 (930): Lebar Efektif 930 mm, Tinggi Gelombang 25 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 14,
    titleId: 'Atap Trimlock 760 & Ecosnap 450 (Boltless)',
    titleEn: 'Trimlock 760 & Ecosnap 450 (Boltless) Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['trimlock', 'trimlock 760', 'ecosnap', 'ecosnap 450', 'ekosnap', 'boltless', 'atap klip', 'clip', 'tanpa baut', 'tanpa sekrup', '445', '760', 'ros'],
    content: 'Atap Boltless Ecosnap 450: Lebar Efektif 445 mm, Tinggi Gelombang 40 mm, Ketebalan 0.35 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap Trimlock 760: Lebar Efektif 760 mm, Tinggi Gelombang 30 mm, Ketebalan 0.25 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 15,
    titleId: 'Atap Ecoclip 690 & Ecoclip 1000 (Boltless)',
    titleEn: 'Ecoclip 690 & Ecoclip 1000 (Boltless) Roofing',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['ecoclip', 'ekoklip', 'ecoclip 690', 'ecoclip 1000', 'boltless', 'atap klip', 'clip', 'tanpa baut', 'tanpa sekrup', '690', '1000', 'ros'],
    content: 'Atap Boltless Ecoclip 1000: Lebar Efektif 1000 mm, Tinggi Gelombang 37 mm, Ketebalan 0.30 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Atap Boltless Ecoclip 690: Lebar Efektif 690 mm, Tinggi Gelombang 37 mm, Ketebalan 0.30 - 0.50 mm, Panjang sesuai pesanan di atas 14 m bisa ROS. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 16,
    titleId: 'Atap Lengkung (Lengkung Flora)',
    titleEn: 'Curved Roofing (Flora Curve)',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['atap lengkung', 'lengkung flora', 'curved roof', 'crimp', 'kanopi lengkung', 'kubah', '750', '500', '300', '200'],
    content: 'Atap Lengkung Lengkung Flora (15 crimp): Model atap yang bisa dilengkung, menyesuaikan dengan bentuk atap / kanopi yang melengkung, tetap memiliki alur pengaman sehingga meminimalisir kebocoran saat dipasang walaupun produk sudah dilengkung. Lebar 750 mm, Ketebalan 0.25 - 0.35 mm, Panjang 1 m, Dimensi standar sisi horizontal 500 mm, sisi lengkung 300 mm, sisi vertikal 200 mm.'
  },
  {
    page: 17,
    titleId: 'Atap Rocky (Finishing Pasir Batu Alam)',
    titleEn: 'Rocky Roofing (Natural Stone Sandy Finish)',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['atap rocky', 'rocky', 'berpasir', 'pasir batu alam', 'peredam suara', 'peredam panas', 'stone coated', 'sandy'],
    content: 'Atap Rocky: Atap Rocky adalah atap dengan finishing taburan pasir dari batu alam. Lapisan ini berfungsi meredam suara bising saat hujan serta menahan suhu panas dari matahari. Hampir semua Atap KENCANA dapat dibuat menjadi Rocky, hubungi cabang terdekat atau Halo KENCANA untuk informasi lebih detailnya.'
  },
  {
    page: 18,
    titleId: 'Atap uPVC (Single & Double Layer)',
    titleEn: 'uPVC Roofing (Single & Double Layer)',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['upvc', 'atap upvc', 'single layer', 'double layer', 'interlocking', 'uv protection', 'peredam panas', 'peredam suara', 'anti korosi', 'atap dingin'],
    content: 'Atap uPVC Interlocking System: Single Layer Lebar Efektif 765 mm, Tinggi Profil 28 mm, Tebal 1.20 | 1.50 mm, Panjang Maksimum 12 m. Double Layer Lebar Efektif 860 | 750 mm, Tinggi Profil 45 | 40 mm, Ketebalan 10 | 11 mm, Panjang Maksimum 12 m. Atap premium yang terbuat dari bahan material unplasticized polyvinyl chloride (uPVC). Dilengkapi dengan UV protection and stabilizer, menjadikan produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman.'
  },
  {
    page: 19,
    titleId: 'Atap Fiber (Fiber Lux Skylight Serat Kaca)',
    titleEn: 'Fiber Roofing (Fiber Lux Skylight)',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['fiber', 'fiber lux', 'fiber glass', 'fiberglass', 'atap fiber', 'skylight', 'transparan', 'tembus cahaya', 'translucent', 'clear', 'cool', 'penerangan'],
    content: 'Atap Fiber Fiber Lux (Fiber Glass): Atap penerangan (skylight) berkualitas tinggi yang terbuat dari material serat kaca khusus tembus cahaya (translucent). Dirancang untuk atap dan dinding bangunan, meneruskan cahaya sekaligus memantulkan panas matahari. Pemakaian double layer UV Protection (lapisan plastik UV dan gelcoat anti UV). Varian: Clear (hijau muda 50%-70% cahaya), Cool (putih muda 40%-50% cahaya), Transparan (bening 70%-80% cahaya).'
  },
  {
    page: 20,
    titleId: 'Roll on Site (ROS) & ROS Elevator',
    titleEn: 'Roll on Site (ROS) & ROS Elevator',
    categoryId: 'Penutup Atap',
    categoryEn: 'Roof Covering',
    isTocItem: true,
    keywords: ['roll on site', 'ros', 'ros elevator', 'tanpa sambungan', 'produksi di lokasi', 'mesin atap'],
    content: 'Roll on Site (ROS) & Roll on Site Elevator: Roll on Site System adalah metode pemasangan atap di mana atap baja ringan diproduksi secara langsung di lokasi proyek dan mempercepat pemasangan atap karena tidak menggunakan sambungan. Roll on Site Elevator merupakan metode pemasangan atap di mana gulungan baja ringan dinaikkan menggunakan elevator dan diproduksi langsung di atas rangka atap bangunan.'
  },
  {
    page: 21,
    titleId: 'Genteng Metal (Klasik, Tora-Tora, Cakra)',
    titleEn: 'Metal Tile (Classic, Tora-Tora, Cakra)',
    categoryId: 'Genteng Metal',
    categoryEn: 'Metal Roof Tiles',
    isTocItem: true,
    keywords: ['genteng', 'genteng metal', 'metal tile', 'klasik', 'classic', 'tora-tora', 'tora tora', 'cakra', '2x4', 'susun', 'tahan gempa', '800'],
    content: 'Genteng Metal: Klasik (Tinggi Gelombang 15 mm, 1 susun 385 x 800 mm, 2 susun 770 x 800 mm, Lebar Efektif 800 mm, Ketebalan 0.25 - 0.40 mm), Tora-Tora (Tinggi Gelombang 20 mm, 1 susun 385 x 800 mm, 2 susun 770 x 800 mm, Lebar Efektif 800 mm, Ketebalan 0.25 - 0.40 mm), Cakra (Tinggi Gelombang 25 mm, 1 susun 385 x 800 mm, 2 susun 770 x 800 mm, Lebar Efektif 800 mm, Ketebalan 0.25 - 0.40 mm). Profil cekungan besar, berat ringan 1/10 genteng beton, cocok daerah rawan gempa dan tanah gambut. Pilihan warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 22,
    titleId: 'Genteng Rocky (Klasik, Tora-Tora, Cakra)',
    titleEn: 'Rocky Metal Tile (Classic, Tora-Tora, Cakra)',
    categoryId: 'Genteng Metal',
    categoryEn: 'Metal Roof Tiles',
    isTocItem: true,
    keywords: ['genteng rocky', 'genteng pasir', 'genteng berpasir', 'rocky', 'klasik', 'tora-tora', 'cakra', 'stone coated', 'alur kapiler'],
    content: 'Genteng Rocky: Genteng Klasik, Tora-Tora, dan Cakra KENCANA yang diberi finishing rocky, taburan pasir dari batu alam yang melapisi permukaan genteng. Alur kapiler untuk mencegah bocor, daya tampung air lebih besar. Ukuran 1 susun 385 x 800 mm, 2 susun 770 x 800 mm, Lebar Efektif 800 mm, Ketebalan 0.25 - 0.40 mm, Tinggi Gelombang 15 / 20 / 25 mm.'
  },
  {
    page: 23,
    titleId: 'Nok Lengkung, Nok SPC 450, Nok Cropping',
    titleEn: 'Curved Ridge, SPC 450 Ridge, Cropping Ridge',
    categoryId: 'Aksesori Atap',
    categoryEn: 'Roof Accessories',
    isTocItem: true,
    keywords: ['nok', 'ridge', 'nok lengkung', 'nok spc 450', 'spc 450', 'nok cropping', 'wuwungan', 'bubungan', 'aksesoris atap'],
    content: 'Nok: Aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. Nok Lengkung (Lebar Profil 520 mm, Panjang 0,55 m, Ketebalan 0.25 - 0.35 mm), Nok SPC 450 (Lebar Profil 385 mm, Tinggi Profil 105 mm, Panjang 3 m, Ketebalan 0.25 - 0.35 mm), Nok Cropping (Lebar Profil 385 mm, Tinggi Profil 105 mm, Panjang 6 m dan bisa custom, Ketebalan 0.25 - 0.35 mm).'
  },
  {
    page: 24,
    titleId: 'Nok Standar Segitiga, Nok Bulat, Nok Genteng',
    titleEn: 'Triangle Ridge, Round Ridge, Tile Ridge',
    categoryId: 'Aksesori Atap',
    categoryEn: 'Roof Accessories',
    isTocItem: true,
    keywords: ['nok', 'ridge', 'nok standar', 'nok segitiga', 'nok bulat', 'nok genteng', 'wuwungan', 'bubungan'],
    content: 'Nok KENCANA: Nok Standar (Segitiga) Lebar Profil 350 mm, Tinggi Profil 120 mm, Panjang 4 m, Ketebalan 0.25 - 0.35 mm. Nok Bulat Lebar Profil 230 mm, Panjang 3 m, Ketebalan 0.25 - 0.40 mm. Nok Genteng Lebar Profil 210 mm, Tinggi Profil 90 mm, Panjang 0,90 m, Ketebalan 0.25 - 0.40 mm.'
  },
  {
    page: 25,
    titleId: 'Bubble Insulation (KI-01 BM, KI-01 BAC, KIA-1000 Lite)',
    titleEn: 'Bubble Insulation (KI-01 BM, KI-01 BAC, KIA-1000 Lite)',
    categoryId: 'Aksesori Atap & Insulasi',
    categoryEn: 'Roof Accessories & Insulation',
    isTocItem: true,
    keywords: ['bubble insulation', 'insulasi', 'insulation', 'foil', 'flab', 'ki-01', 'ki01', 'kia-1000', 'peredam panas', 'aluminium foil', 'mpet'],
    content: 'Bubble Insulation: Berfungsi mencegah perpindahan panas dari area bersuhu tinggi ke area bersuhu lebih rendah, menjaga suhu ruangan tetap stabil dan nyaman sepanjang hari. Solusi Green-Earth pengganti Glass Wool. Varian: Foil Laminated Air Bubble (FLAB) Bubble Metalizing Double Side KI-01 BM (MPET + Bubble + MPET, 25 m x 1,2 m, 4 mm, +/- 5 kg), Bubble Aluminium Coating Double Side KI-01 BAC Glossy/Doff (Alu Co + Bubble + Alu Co, 25 m x 1,2 m, 4 mm, +/- 9 kg), Bubble Aluminium Insulation FR KIA-1000 Lite (AL Foil 7 mic - Bubble - AL Foil 7 mic, 30 m x 1,2 m, 10 mm, +/- 350 gsm). R-Value hingga 15.4, mengurangi suhu hingga 20°C-30°C.'
  },
  {
    page: 26,
    titleId: 'Baut Pendukung (Baut SDS & Baut Waferhead)',
    titleEn: 'Support Screws (SDS & Waferhead Screws)',
    categoryId: 'Aksesori & Pengencang',
    categoryEn: 'Accessories & Fasteners',
    isTocItem: true,
    keywords: ['baut', 'screw', 'screws', 'sds', 'baut sds', 'waferhead', 'baut waferhead', 'sekrup', 'drilling', '10x16', '12x20'],
    content: 'Baut Pendukung: Baut SDS (8 x 13, 10 x 16, 10 x 19, 12 x 20, 12 x 45, 12 x 50, 12 x 75) dan Baut Waferhead (10 x 16, 10 x 22, 10 x 25). Keduanya berdaya cengkram luas, sempurna untuk mengamankan material tipis tanpa merusak permukaan.'
  },
  {
    page: 27,
    titleId: 'Kategori Struktural Dek',
    titleEn: 'Structural Deck Category',
    categoryId: 'Struktural Dek',
    categoryEn: 'Structural Deck',
    isTocItem: true,
    keywords: ['struktural dek', 'dek', 'deck', 'floordeck', 'bondek', 'ecodeck', 'ecodeck nt', 'kf-620', 'kf620', 'end stop', 'wire mesh', 'wiremesh', 'cor beton'],
    content: 'Struktural Dek Kategori Produk: Dek KENCANA memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. Produk ini dapat mencegah adanya getaran atau pergeseran beton. Ecodeck, Ecodeck NT, KF-620, End Stop, Wire Mesh.'
  },
  {
    page: 28,
    titleId: 'Floordeck (Ecodeck 1000, Ecodeck NT 1000, KF 620)',
    titleEn: 'Floordeck (Ecodeck 1000, Ecodeck NT 1000, KF 620)',
    categoryId: 'Struktural Dek',
    categoryEn: 'Structural Deck',
    isTocItem: true,
    keywords: ['floordeck', 'floor deck', 'bondek', 'ecodeck', 'ecodeck 1000', 'ecodeck nt', 'ecodeck nt 1000', 'kf 620', 'kf-620', 'kf620', 'bekisting', 'dek lantai'],
    content: 'Floordeck: Ecodeck NT 1000 (Lebar Efektif 1000 mm, Tinggi 45 mm, Panjang Custom, Ketebalan 0.75 - 1.00 mm), Ecodeck 1000 (Lebar Efektif 1000 mm, Tinggi 45 mm, Panjang Custom, Ketebalan 0.60 - 1.00 mm), KF 620 (Lebar Efektif 620 mm, Tinggi 55 mm, Panjang Custom, Ketebalan 0.75 mm). Sistem floordeck pengganti bekisting tradisional secara permanen dengan motif sirip pengaku connector.'
  },
  {
    page: 29,
    titleId: 'Aksesori Dek (End Stop)',
    titleEn: 'Deck Accessories (End Stop)',
    categoryId: 'Struktural Dek',
    categoryEn: 'Structural Deck',
    isTocItem: true,
    keywords: ['end stop', 'endstop', 'aksesoris dek', 'deck accessory', 'penahan cor', 'ecodeck'],
    content: 'End Stop (Aksesori Dek): End Stop dipasang pada tepi Ecodeck berfungsi sebagai penghalang fisik yang menghalangi semen/campuran beton tumpah keluar area Ecodeck, memastikan beton memiliki ketebalan dan kepadatan konsisten. Ketebalan 0.40 - 0.60 mm, Panjang 4 m, Penghematan beton +/- 0.0235 m3 (1 m2). Menahan luberan air beton cor dan menghasilkan beton yang lebih rapi.'
  },
  {
    page: 30,
    titleId: 'Wire Mesh (Tulangan Beton Cor U-50)',
    titleEn: 'Wire Mesh (Cast Concrete Reinforcement U-50)',
    categoryId: 'Struktural Dek',
    categoryEn: 'Structural Deck',
    isTocItem: true,
    keywords: ['wire mesh', 'wiremesh', 'besi wiremesh', 'tulangan beton', 'cor', 'concrete', 'u-50', 'u50', 'sni'],
    content: 'Wire Mesh: Sebagai tulangan untuk beton atau cor (concrete). Wire Mesh mempunyai tegangan batas 5.000 kg/cm2 dapat digolongkan ke dalam U-50. Tegangan geser setiap kampuh las adalah minimal 2.500 kg/cm2. Produksi disesuaikan dengan standar sertifikasi SNI, ukuran khusus lembar maupun roll. Keunikan: Toleransi 0,1mm, kualitas U-50, SNI. Diameter 4 | 5 | 6 | 7 | 9 | 11 mm.'
  },
  {
    page: 31,
    titleId: 'Kategori Rangka',
    titleEn: 'Truss & Framing Category',
    categoryId: 'Rangka & Struktur',
    categoryEn: 'Truss & Framing',
    isTocItem: true,
    keywords: ['rangka', 'frame', 'truss', 'rangka atap', 'rangka plafon', 'rangka partisi', 'greenhouse', 'kanalum', 'cnp', 'pipa hollow', 'besi wf', 'peb'],
    content: 'Rangka Kategori Produk: Beralih ke rangka berkualitas dan kuat dari KENCANA, dengan ketebalan yang pasti #TidakTipuTipu. Rangka Atap, Rangka Plafon, Rangka Partisi, Rangka Greenhouse, Kanalum & CNP, Pipa Hollow Galvanis, Besi WF, P.E.B. Light, P.E.B. Heavy.'
  },
  {
    page: 32,
    titleId: 'Kanal C (C80, C75, C75 Klasik) & Reng Asimetris',
    titleEn: 'C-Channel (C80, C75, C75 Classic) & Asymmetric Batten',
    categoryId: 'Rangka Atap',
    categoryEn: 'Roof Truss',
    isTocItem: true,
    keywords: ['kanal c', 'c-channel', 'c75', 'c80', 'c75 klasik', 'reng', 'reng asimetris', 'batten', 'rangka atap', 'truss', 'kuda-kuda', 'haki', 'g550', 'sni 8399', 'bjlas'],
    content: 'Kanal C (Rangka Atap): Kanal C80, Kanal C75, Kanal C75 Klasik. Rekomendasi HAKI (Himpunan Ahli Konstruksi Indonesia), material G550 SNI BjLAS 4096:2007/2019, SNI 8399:2017. Panjang 6 m, Ketebalan 0.45 - 1.00 mm. Reng Asimetris (TH 25, TH 30, TH 45): Membuat genteng terpasang rapi dan tidak mudah merosot, Panjang 6 m, Ketebalan 0.35 - 0.50 mm.'
  },
  {
    page: 33,
    titleId: 'Informasi Lengkap Rangka Atap KENCANA',
    titleEn: 'Complete KENCANA Roof Truss Information',
    categoryId: 'Rangka Atap',
    categoryEn: 'Roof Truss',
    keywords: ['rangka atap', 'roof truss', 'qr', 'kencana'],
    content: 'Scan QR untuk dapatkan informasi lengkap Rangka Atap KENCANA.'
  },
  {
    page: 34,
    titleId: 'Rangka Plafon (Hollow Plafon)',
    titleEn: 'Ceiling Framing (Ceiling Hollow)',
    categoryId: 'Rangka Plafon',
    categoryEn: 'Ceiling Framing',
    isTocItem: true,
    keywords: ['hollow', 'hollow plafon', 'rangka plafon', 'ceiling hollow', '20x40', '40x40', '30x30', '33x33', '36x36', '15x30', '14x36', '13x33', 'bjlas'],
    content: 'Rangka Plafon Hollow: Hollow mampu membuat konstruksi rangka plafon dan langit-langit bangunan lebih ekonomis dan tahan lama. Menggunakan BjLAS berkualitas tahan karat dengan inovasi rusuk pengaku. Panjang 4 m, Ketebalan 0.25 - 0.60 mm (khusus 20x40 & 40x40: 0.25 - 0.60 mm). Ukuran 30x30 | 33x33 | 36x36 | 40x40 dan 13x33 | 14x36 | 15x30 | 20x40.'
  },
  {
    page: 35,
    titleId: 'Rangka Plafon Furing System & Aksesoris',
    titleEn: 'Ceiling Furring System & Accessories',
    categoryId: 'Rangka Plafon',
    categoryEn: 'Ceiling Framing',
    isTocItem: true,
    keywords: ['furing', 'furring', 'furing system', 'tie rod', 'bracket', 'hanger', 'rangka plafon', 'ceiling framing'],
    content: 'Rangka Plafon Furing System: Furing, Tie Rod M4 + Mur, Bracket, Hanger. Furing System adalah rangka logam sebagai alternatif untuk menciptakan sistem plafon dalam konstruksi komersial dan residensial. Tinggi Profil Furing 33 | 35 mm, Lebar Bibir 8.5 | 9.6 mm, Tinggi Sayap 15 mm. Hanger Tinggi Profil 35 mm, Lebar Bibir 31 mm. Ketebalan 0.35 - 0.60 mm, Panjang Custom.'
  },
  {
    page: 36,
    titleId: 'Aksesori Plafon (Shadow Line & Wall Angle)',
    titleEn: 'Ceiling Accessories (Shadow Line & Wall Angle)',
    categoryId: 'Rangka Plafon',
    categoryEn: 'Ceiling Framing',
    isTocItem: true,
    keywords: ['shadow line', 'wall angle', 'aksesoris plafon', 'ceiling accessories', 'list plafon', 'sudutan plafon'],
    content: 'Aksesori Plafon Shadow Line & Wall Angle: Shadow Line menciptakan celah 1 cm antara plafon dan dinding memberikan tampilan modern dan rapi serta menyamarkan dinding tidak rata (Lebar 25 mm + 10 mm, Tinggi Lekukan 10 mm, Panjang 3 m, Ketebalan 0.35 - 0.50 mm). Wall Angle (Lipat / Tanpa Lipat) berfungsi sebagai sudutan yang menopang dan menyelaraskan pemasangan plafon (Lebar 20 mm, Tinggi 20 mm, Panjang 3 m, Ketebalan 0.30 - 0.55 mm).'
  },
  {
    page: 37,
    titleId: 'Rangka Partisi (Metal Stud & U Runner)',
    titleEn: 'Partition Framing (Metal Stud & U Runner)',
    categoryId: 'Rangka Partisi',
    categoryEn: 'Partition Framing',
    isTocItem: true,
    keywords: ['rangka partisi', 'partition', 'metal stud', 'u runner', 'u-runner', 'urunner', 'dinding partisi', 'gipsum', 'gypsum', 'jalur kabel'],
    content: 'Rangka Partisi: U Runner (Tinggi Profil 75 mm, Panjang 3 m, Lebar 31 mm, Ketebalan 0.35 - 0.50 mm) dan Metal Stud (Tinggi Profil 73 mm, Panjang 3 m, Lebar 26 mm, Ketebalan 0.35 - 0.50 mm, dilengkapi lubang jalur kabel). Sistem rangka dinding cladding yang dapat dipadukan dengan papan gipsum, papan semen, dan triplek, tahan api, kaku dan rigid.'
  },
  {
    page: 38,
    titleId: 'Kanal Purlin (Kanalum AZ100 & CNP Hitam)',
    titleEn: 'Purlin Channel (Kanalum AZ100 & Black CNP)',
    categoryId: 'Baja Berat & Purlin',
    categoryEn: 'Heavy Steel & Purlin',
    isTocItem: true,
    keywords: ['kanalum', 'cnp', 'cnp hitam', 'kanal purlin', 'purlin', 'gording', 'baja berat', 'az100', 'c100', 'c125', 'c150'],
    content: 'Kanal Purlin Kanalum & CNP Baja (CNP Hitam): Dimensi Kanalum C 100x30x15 mm, C 100x50x20 mm, C 125x50x20 mm, C 150x50x20 mm, Panjang 6 m, Ketebalan 1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm. Kanalum pengganti CNP baja konvensional berlapis Aluminium-Seng (Hot-Dip) 100 gram/m2 sehingga tahan karat tanpa pengecatan. CNP Hitam untuk gording atap, dinding cladding, kanopi pagar rumah, hingga tiang (Ketebalan CNP 1.75 - 2.50 mm).'
  },
  {
    page: 39,
    titleId: 'Pipa Hollow Galvanis',
    titleEn: 'Galvanized Hollow Pipe',
    categoryId: 'Baja Berat & Pipa',
    categoryEn: 'Heavy Steel & Pipe',
    isTocItem: true,
    keywords: ['pipa hollow', 'hollow galvanis', 'galvanized hollow pipe', 'pipa kotak', 'zinc', 'pagar', 'kanopi', '15x35', '20x40', '40x60', '35x35', '20x20', '40x40'],
    content: 'Pipa Hollow Galvanis: Pipa berbentuk kotak (persegi) terbuat dari baja dilapisi bahan Zinc untuk melindungi dari korosi. Ketebalan 0.60 - 2.30 mm, Panjang 6 m. Ukuran 15x35 | 20x40 | 40x60 mm dan 35x35 | 20x20 | 40x40 mm.'
  },
  {
    page: 40,
    titleId: 'Besi Wide Flange (WF)',
    titleEn: 'Wide Flange (WF) Steel',
    categoryId: 'Baja Berat',
    categoryEn: 'Heavy Steel',
    isTocItem: true,
    keywords: ['wf', 'wide flange', 'besi wf', 'h-beam', 'balok', 'kolom', 'struktur baja berat', 'gudang', 'jembatan', '150', '200', '250', '300', '350', '400', '450', '500', '600'],
    content: 'Besi Wide Flange (WF): Balok penopang horizontal atau kolom vertikal efektif menopang beban berat pada bentang panjang untuk industri, gudang, gedung bertingkat, jembatan, dan infrastruktur. Dimensi H x B: 150x75, 200x100, 250x125, 300x150, 350x175, 400x200, 450x200, 500x200, 600x200, 600x300 mm.'
  },
  {
    page: 41,
    titleId: 'P.E.B. System Light',
    titleEn: 'P.E.B. System Light',
    categoryId: 'P.E.B. System',
    categoryEn: 'P.E.B. System',
    isTocItem: true,
    keywords: ['peb', 'p.e.b', 'p.e.b.', 'pre-engineered building', 'peb light', 'light peb', 'z220', 'hot dip galvanized', 'gudang', 'pabrik'],
    content: 'Light Pre-Engineered Building (P.E.B. System KENCANA): Teknologi struktur baja dirancang secara presisi dan diproduksi di pabrik kemudian dirakit efisien di lokasi proyek. Lapisan tahan karat Hot Dip Galvanized Z220 (220 gr/m2) SNI, Modulus Elastisitas 200.000 N/mm2, Minimum Tensile Stress 450 MPa, Minimum Yield Strength 450 MPa, Wind Codes ASCE 7-10, Earthquake IBC/SKSNI 1726:2012, Design Codes AISI, PPURG, SNI 1727:2013.'
  },
  {
    page: 42,
    titleId: 'P.E.B. System Heavy',
    titleEn: 'P.E.B. System Heavy',
    categoryId: 'P.E.B. System',
    categoryEn: 'P.E.B. System',
    isTocItem: true,
    keywords: ['peb', 'p.e.b', 'p.e.b.', 'pre-engineered building', 'peb heavy', 'heavy peb', 'hanggar', 'pabrik', 'gudang', 'astm a572', 'ss400'],
    content: 'Heavy Pre-Engineered Building (P.E.B. System KENCANA): Bangunan atau struktur baja berat yang difabrikasi di pabrik untuk pembangunan pabrik, gudang, hanggar pesawat terbang, galangan kapal, hingga depo kereta api. Struktur Baja Built Up ASTM A572 Gr50 Hot Rolled SS400, Blasting Standart SA 2,5, Epoxy Paint 100 micron 2 layer, Purlin Girt Galvanized steel G450, Bolt connections grade 4.6 & 8.8, Anchor Bolt grade 4.6.'
  },
  {
    page: 43,
    titleId: 'Kategori Penutup Plafon & Dinding',
    titleEn: 'Ceiling & Wall Cladding Category',
    categoryId: 'Dekoratif Plafon & Dinding',
    categoryEn: 'Decorative Ceiling & Wall',
    isTocItem: true,
    keywords: ['penutup plafon', 'penutup dinding', 'plafon', 'ceiling', 'para-para', 'parapara', 'dekoratif', 'decorative'],
    content: 'Penutup Plafon & Dinding Kategori Produk: Ciptakan nuansa modern dan estetik dengan beragam pilihan penutup plafon dan dinding dari KENCANA. Ceiling, Para-Para.'
  },
  {
    page: 44,
    titleId: 'Ceiling 3D & Ceiling 3D PU',
    titleEn: 'Ceiling 3D & Ceiling 3D PU',
    categoryId: 'Dekoratif Plafon & Dinding',
    categoryEn: 'Decorative Ceiling & Wall',
    isTocItem: true,
    keywords: ['ceiling', 'ceiling 3d', 'ceiling 3d pu', 'plafon 3d', 'dekoratif', 'motif kayu', 'cherry wood', 'gold', 'acacia', 't-connector', 'wall angle'],
    content: 'Ceiling 3D & Ceiling 3D PU KENCANA: Desain inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D. Ketebalan 0.30 - 0.55 mm, Lebar Efektif 210 mm, Panjang Maksimal 3 m, Tinggi Gelombang 10 mm. Varian warna/motif: Black Grey, Cherry Wood, Hair Line Gold, Acacia Wood, Cherry White, Cherry Wood Bubble, Zinc Metal Grey. Aksesori: T-Connector, Wall Angle.'
  },
  {
    page: 45,
    titleId: 'Para-Para & Para-Para Rocky',
    titleEn: 'Para-Para & Para-Para Rocky',
    categoryId: 'Dekoratif Plafon & Dinding',
    categoryEn: 'Decorative Ceiling & Wall',
    isTocItem: true,
    keywords: ['para-para', 'parapara', 'para para', 'para-para rocky', 'plafon kisi', 'baffle ceiling', 'plafon logam', 'klip-lock', 'tie rod', 'hanger'],
    content: 'Para-Para & Para-Para Rocky: Sistem plafon logam berpanel interior dalam berbagai konfigurasi bentuk, menghasilkan tampilan linier terbuka minimalis dan elegan dengan sistem klip-lock tanpa baut atau sekrup. Tinggi Sayap 54 mm | 79 mm, Ketebalan 0.35 - 0.55 mm, Lebar Bibir 7 mm, Tinggi Profil 30 mm, Panjang Custom. Para-Para Rocky dilapisi finishing taburan pasir dari batu alam. Komponen: Bracket, Tie Rod M4 + Mur, Hanger.'
  },
  {
    page: 46,
    titleId: 'Informasi Ceiling & Para-Para KENCANA',
    titleEn: 'Ceiling & Para-Para KENCANA Info',
    categoryId: 'Dekoratif Plafon & Dinding',
    categoryEn: 'Decorative Ceiling & Wall',
    keywords: ['ceiling', 'para-para', 'parapara', 'plafon', 'qr'],
    content: 'Scan QR untuk dapatkan informasi Ceiling KENCANA dan Para-Para KENCANA.'
  },
  {
    page: 47,
    titleId: 'Kategori Support Greenhouse',
    titleEn: 'Greenhouse Support Category',
    categoryId: 'Support Greenhouse',
    categoryEn: 'Greenhouse Support',
    isTocItem: true,
    keywords: ['greenhouse', 'green house', 'support greenhouse', 'spring clip', 'pertanian'],
    content: 'Support Greenhouse Kategori Produk: KENCANA menghadirkan solusi pemasangan lapisan penutup greenhouse dengan Spring Clip.'
  },
  {
    page: 48,
    titleId: 'Support Greenhouse (Spring Clip)',
    titleEn: 'Greenhouse Support (Spring Clip)',
    categoryId: 'Support Greenhouse',
    categoryEn: 'Greenhouse Support',
    isTocItem: true,
    keywords: ['spring clip', 'springclip', 'greenhouse', 'green house', 'plastik uv', 'paranet', 'klip greenhouse'],
    content: 'Spring Clip (Support Greenhouse): Alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya). Lebar 30 mm, Tinggi 11 mm, Panjang Custom, Ketebalan 0.35 - 0.50 mm.'
  },
  {
    page: 49,
    titleId: 'Kategori Pintu',
    titleEn: 'Doors Category',
    categoryId: 'Pintu Baja Ringan',
    categoryEn: 'Lightweight Steel Doors',
    isTocItem: true,
    keywords: ['pintu', 'door', 'doors', 'pintu ruangan', 'pintu kamar mandi', 'pintu baja'],
    content: 'Pintu Kategori Produk: KENCANA menghadirkan pintu untuk penuhi kebutuhan bangunan Anda, dengan beragam pilihan motif dan warna menarik. Pintu Ruangan, Pintu Kamar Mandi.'
  },
  {
    page: 50,
    titleId: 'Pintu Ruangan (Celeste, Fuerte, Calisto, Sentinel, Esencia, Cova)',
    titleEn: 'Interior Doors (Celeste, Fuerte, Calisto, Sentinel, Esencia, Cova)',
    categoryId: 'Pintu Baja Ringan',
    categoryEn: 'Lightweight Steel Doors',
    isTocItem: true,
    keywords: ['pintu ruangan', 'pintu kamar', 'interior door', 'pintu baja', 'celeste', 'fuerte', 'calisto', 'sentinel', 'esencia', 'cova', '210', '90'],
    content: 'Pintu Ruangan KENCANA: Dirancang untuk memberikan perlindungan maksimal pada hunian, konstruksi kokoh tahan karat, tidak mudah penyok, tampak baru lebih lama. Dimensi: Tinggi 210 cm, Lebar 90 cm (Dimensi Custom), Ketebalan 0.55 mm. Model: Celeste, Fuerte, Calisto, Sentinel, Esencia, Cova.'
  },
  {
    page: 51,
    titleId: 'Pintu Kamar Mandi (Brisa, Frosta, Serra, Velva, Serra S, Velva S)',
    titleEn: 'Bathroom Doors (Brisa, Frosta, Serra, Velva, Serra S, Velva S)',
    categoryId: 'Pintu Baja Ringan',
    categoryEn: 'Lightweight Steel Doors',
    isTocItem: true,
    keywords: ['pintu kamar mandi', 'pintu toilet', 'bathroom door', 'brisa', 'frosta', 'serra', 'velva', 'anti rayap', 'tahan lembab', 'g550', '200', '70'],
    content: 'Pintu Kamar Mandi (Pintu Baja Ringan KENCANA): Terbuat dari baja ringan mutu tinggi (Bj.LAS G550), daya tahan luar biasa terhadap kelembaban, karat, bebas rayap dan pelapukan. Tinggi 200 cm, Lebar 70 cm (Dimensi Custom), Ketebalan 0.35 mm. Model: Brisa, Frosta, Serra, Velva.'
  },
  {
    page: 52,
    titleId: 'Kategori Cladding',
    titleEn: 'Cladding Category',
    categoryId: 'Cladding',
    categoryEn: 'Cladding',
    isTocItem: true,
    keywords: ['cladding', 'dinding', 'eksterior', 'air clad', 'airclad'],
    content: 'Cladding Kategori Produk: Dengan melindungi dinding dari kerusakan, cladding dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan. Air Clad.'
  },
  {
    page: 53,
    titleId: 'AirClad (Dinding Metal Ventilasi)',
    titleEn: 'AirClad (Ventilated Metal Wall)',
    categoryId: 'Cladding',
    categoryEn: 'Cladding',
    isTocItem: true,
    keywords: ['airclad', 'air clad', 'cladding', 'dinding metal ventilasi', 'ventilasi dinding', 'fasad', '905'],
    content: 'AirClad (Dinding Metal Ventilasi): Dinding dengan sistem ventilasi memungkinkan sirkulasi udara alami, menjadikan bangunan lebih nyaman tanpa perlu kisi-kisi ventilasi. Lebar Efektif 905 mm, Tinggi Gelombang 40 mm, Panjang Sesuai pesanan, Ketebalan 0.30 - 0.60 mm. Pilihan Warna: Biru Bromo, Merah Merapi, Merah Carita, Netral, Hijau Borneo, Coklat Bengkalis, Hitam Rumbai.'
  },
  {
    page: 54,
    titleId: 'Kategori Ventilasi',
    titleEn: 'Ventilation Category',
    categoryId: 'Ventilasi',
    categoryEn: 'Ventilation',
    isTocItem: true,
    keywords: ['ventilasi', 'ventilation', 'turbin ventilator', 'turbine ventilator', 'sirkulasi udara'],
    content: 'Turbin Ventilator Kategori Produk: Solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan.'
  },
  {
    page: 55,
    titleId: 'Turbin Ventilator',
    titleEn: 'Turbine Ventilator',
    categoryId: 'Ventilasi',
    categoryEn: 'Ventilation',
    isTocItem: true,
    keywords: ['turbin ventilator', 'turbine ventilator', 'turbin', 'ventilator atap', 'exhaust', 'kincir', 'pangkon', 'tanpa listrik', 'pabrik', 'gudang'],
    content: 'Turbin Ventilator KENCANA: Solusi ventilasi efisien dan ekonomis untuk meningkatkan sirkulasi udara pada pabrik, gudang, dan ruang produksi. Mengeluarkan udara panas dan pengap tanpa energi listrik, bebas perawatan. Tinggi Total 80 cm; Kincir (Tinggi 42 cm, Diameter 61.5 cm, Ketebalan 0.25 - 0.30 mm); Pangkon (Diameter sisi atas 55 cm, sisi bawah 74 x 64 cm, Tinggi 43 cm, Ketebalan 0.40 - 0.45 mm).'
  },
  {
    page: 56,
    titleId: 'Kategori Talang System',
    titleEn: 'Gutter System Category',
    categoryId: 'Talang System',
    categoryEn: 'Gutter System',
    isTocItem: true,
    keywords: ['talang', 'talang system', 'gutter', 'drainase', 'air hujan'],
    content: 'Talang System Kategori Produk: Talang merupakan bagian dari sistem pembuangan air suatu bangunan. Produk ini berupa palung atau saluran yang membentang di sekeliling atap.'
  },
  {
    page: 57,
    titleId: 'Talang System (Talang, End Cap, Elbow, Support, Hanger, Downpipe)',
    titleEn: 'Gutter System (Gutter, End Cap, Elbow, Support, Hanger, Downpipe)',
    categoryId: 'Talang System',
    categoryEn: 'Gutter System',
    isTocItem: true,
    keywords: ['talang', 'talang air', 'talang system', 'gutter', 'end cap', 'elbow', 'support downpipe', 'hanger', 'downpipe', 'pipa pembuangan', '90'],
    content: 'Talang System: Mengumpulkan limpasan air hujan dari atap dan mengalirkannya ke sistem drainase. Komponen: Talang, End Cap (penutup ujung kanan & kiri), Elbow (berbentuk L), Support Downpipe (penghubung talang & downpipe), Hanger (pengunci talang pada purlin), Downpipe (pipa turun ke tanah). Tinggi Profil 83 mm, Panjang 4 m, Lebar Efektif 90 mm, Ketebalan 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm.'
  },
  {
    page: 58,
    titleId: 'Kategori Louvre',
    titleEn: 'Louvre Category',
    categoryId: 'Louvre',
    categoryEn: 'Louvre',
    isTocItem: true,
    keywords: ['louvre', 'louver', 'kisi-kisi', 'sirkulasi udara', 'cahaya alami'],
    content: 'Louvre Kategori Produk: KENCANA menghadirkan Louvre sebagai solusi untuk meningkatkan sirkulasi udara dan cahaya alami di dalam bangunan.'
  },
  {
    page: 59,
    titleId: 'Louvre (Sirkulasi Udara & Cahaya Alami)',
    titleEn: 'Louvre (Natural Air Circulation & Daylight)',
    categoryId: 'Louvre',
    categoryEn: 'Louvre',
    isTocItem: true,
    keywords: ['louvre', 'louver', 'kisi-kisi', 'ventilasi', 'pencahayaan alami', 'sirkulasi udara', '250', '150'],
    content: 'Louvre KENCANA: Mengatur pencahayaan alami, suhu, serta aliran udara di dalam bangunan dan mencegah masuknya air hujan. Tinggi 250 cm, Lebar 150 cm (Dimensi Custom), Ketebalan 0.35 - 0.50 mm.'
  },
  {
    page: 60,
    titleId: 'Halo KENCANA & Konsultasi',
    titleEn: 'Halo KENCANA & Consultation',
    categoryId: 'Kontak & Layanan',
    categoryEn: 'Contact & Services',
    isTocItem: true,
    keywords: ['halo kencana', 'konsultasi', 'consultation', 'kontak', 'contact', 'telepon', 'whatsapp', '0811 3115 8000', 'customer service'],
    content: 'Halo KENCANA 0811 3115 8000. Konsultasikan kebutuhan baja ringan Anda dengan menghubungi Halo KENCANA.'
  },
  {
    page: 61,
    titleId: 'Alamat Kantor Pusat, Cabang & Media Sosial',
    titleEn: 'Head Office, Branch Offices & Social Media',
    categoryId: 'Kontak & Layanan',
    categoryEn: 'Contact & Services',
    isTocItem: true,
    keywords: ['alamat', 'address', 'kantor pusat', 'head office', 'surabaya', 'bubutan', 'website', 'instagram', 'tiktok', 'halo kencana', '0811 3115 8000'],
    content: 'Gedung KENCANA: Jl. Bubutan No.127-135, Kec. Bubutan, Surabaya, Jawa Timur, 60174. Halo KENCANA: 0811 3115 8000. Website: www.kencanaindonesia.co.id. Instagram / Tiktok: kencana.bajaringan.'
  }
]

import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { KENCANA_BRANCHES } from '~/data/branchesData'
import wpArticles from '../server/data/wordpress_articles.json'

export type SearchCategory = 'all' | 'product' | 'article' | 'branch' | 'project' | 'career' | 'page'

export interface SearchItem {
  id: string
  title: string
  titleEn?: string
  category: SearchCategory
  categoryLabel: string
  categoryLabelEn?: string
  description: string
  descriptionEn?: string
  link: string
  image?: string
  badge?: string
  keywords: string[]
}

export const useGlobalSearch = () => {
  const { locale, t } = useI18n()
  const searchQuery = ref('')
  const selectedCategory = ref<SearchCategory>('all')

  // 1. Static Comprehensive Product Catalog
  const products: SearchItem[] = [
    // Roofing & Walling - Atap
    {
      id: 'prod-trimlock',
      title: 'Trimlock',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap interlock tanpa sekrup luar (boltless clip) dengan sambungan mekanis presisi tinggi untuk kemiringan rendah hingga 2 derajat.',
      descriptionEn: 'Concealed fastener interlock roof with high-precision mechanical seaming for flat roofs down to 2 degrees.',
      link: '/detail-produk-roofing-wailing-atap-trimlock',
      image: '/assets/roofing-walling/atap/trimlock.png',
      badge: 'Boltless Clip',
      keywords: ['trimlock', 'atap klip', 'boltless', 'atap datar', 'zinium', 'atap spandek', 'atap industri', 'tanpa sekrup', 'atap miring rendah']
    },
    {
      id: 'prod-ecoclip',
      title: 'Ecoclip (690 & 1000)',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil atap sistem klip tanpa baut (boltless) dengan rusuk pengaku ganda, anti bocor untuk gedung bentang lebar.',
      descriptionEn: 'Boltless clip lightweight steel roofing profile with double stiffeners for wide span buildings.',
      link: '/detail-produk-roofingwailing-atap-ecolip',
      image: '/assets/roofing-walling/atap/ecoclip.png',
      badge: 'Boltless Clip',
      keywords: ['ecoclip', 'ekoklip', 'boltless', 'atap klip', 'atap lebar', '690', '1000', 'zinium']
    },
    {
      id: 'prod-ecosnap',
      title: 'Ecosnap 450',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap klip sistem jepit tersembunyi berpenampilan rapi modern, bebas lubang sekrup atas.',
      descriptionEn: 'Concealed fastener standing seam profile with sleek modern appearance.',
      link: '/detail-produk-roofing-wailing-atap-ecosnap',
      image: '/assets/roofing-walling/atap/ecosnap.png',
      badge: 'Boltless Clip',
      keywords: ['ecosnap 450', 'ecosnap', 'ekosnap', 'boltless', 'atap klip', 'snap lock', 'zinium']
    },
    {
      id: 'prod-kr3-760',
      title: 'KR3 760',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil 3 gelombang tinggi kokoh dengan kapasitas debit air sangat besar untuk proyek industri bentang panjang.',
      descriptionEn: 'Sturdy 3 high-rib profile with massive water flow capacity for industrial projects.',
      link: '/detail-produk-roofingwailing-atap-kr3-760',
      image: '/assets/roofing-walling/atap/kr3.png',
      badge: 'Atap Spandek',
      keywords: ['kr3', 'kr3 760', 'spandek', 'atap 3 gelombang', 'zinium', 'atap pabrik', 'atap gudang']
    },
    {
      id: 'prod-kr5-750',
      title: 'KR5 750',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Produk unggulan terpopuler KENCANA. 5 gelombang trapesium simetris dengan talang pengaman tumpang-tindih anti bocor.',
      descriptionEn: "KENCANA's flagship 5-rib profile with anti-capillary overlapping safety gutters.",
      link: '/detail-produk-roofingwailing-atap-kr5-750',
      image: '/assets/roofing-walling/atap/kr5.png',
      badge: 'Atap Spandek',
      keywords: ['kr5', 'kr5 750', 'spandek 5 gelombang', 'atap rumah', 'kanopi', 'zinium', 'atap terpopuler']
    },
    {
      id: 'prod-kr9-680',
      title: 'KR9 680',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap gelombang rapat dengan kekakuan lateral tinggi, ideal untuk atap perisai dan limasan kompleks.',
      descriptionEn: 'Dense ribbed roof with high lateral stiffness, suited for hip and pyramid roofs.',
      link: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
      image: '/assets/roofing-walling/atap/kr9.png',
      badge: 'Atap Spandek',
      keywords: ['kr9', 'kr9 680', 'spandek', 'atap perisai', 'atap limasan', 'atap gelombang rapat']
    },
    {
      id: 'prod-kr10-760',
      title: 'KR10 760',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil 10 gelombang serbaguna untuk bangunan residensial, dinding pembatas partisi luar, dan fasad tahan benturan.',
      descriptionEn: 'Versatile 10-rib profile for residential buildings, exterior partition wall claddings, and facades.',
      link: '/detail-produk-roofing-wailing-atap-kr10-760',
      image: '/assets/roofing-walling/atap/kr10.png',
      badge: 'Atap & Dinding',
      keywords: ['kr10', 'kr10 760', 'cladding dinding', 'fasad', 'dinding partisi', 'penutup dinding', 'walling']
    },
    {
      id: 'prod-kr12-930',
      title: 'KR12 930',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil 12 gelombang rapat lebar efektif 930 mm untuk penutup dinding gudang, partisi interior, dan langit-langit estetis.',
      descriptionEn: '12-rib profile with 930 mm effective width for warehouse walling and aesthetic ceilings.',
      link: '/detail-produk-roofing-wailing-atap-kr12-930',
      image: '/assets/roofing-walling/atap/kr12.png',
      badge: 'Atap & Dinding',
      keywords: ['kr12', 'kr12 930', 'dinding gudang', 'walling', 'spandek dinding', 'cladding']
    },
    {
      id: 'prod-ecospan',
      title: 'Ecospan (750 & 1000)',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap gelombang trapesium ekonomis berprofil efisien untuk kanopi rumah tinggal dan pabrik modern.',
      descriptionEn: 'Economical trapezoidal roof profile for residential canopies and modern factories.',
      link: '/detail-produk-roofingwailing-atap-ecospan-7501000',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Atap Spandek',
      keywords: ['ecospan', 'ekospan', '750', '1000', 'kanopi', 'spandek', 'atap rumah']
    },
    {
      id: 'prod-ecotrim',
      title: 'Ecotrim (1060)',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil atap lebar efektif ekstra 1060 mm, menghemat jumlah lembaran dan mempercepat pemasangan atap besar.',
      descriptionEn: 'Extra-wide 1060 mm roof profile, saving sheet counts and speeding up large installations.',
      link: '/detail-produk-roofingwailing-atap-ecotrim-1060',
      image: '/assets/roofing-walling/atap/ecotrim.png',
      badge: 'Atap Spandek',
      keywords: ['ecotrim', 'ekotrim', '1060', 'atap lebar', 'hemat lembaran', 'spandek']
    },
    {
      id: 'prod-econine',
      title: 'Econine',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Profil atap 9 gelombang ekonomis untuk bangunan komersial, perumahan, dan struktur ringan.',
      descriptionEn: 'Economical 9-rib roof profile for commercial buildings and residential housing.',
      link: '/detail-produk-roofingwailing-atap-econine',
      image: '/assets/roofing-walling/atap/econine.png',
      badge: 'Atap Spandek',
      keywords: ['econine', 'ekonine', 'atap 9 gelombang', 'spandek', 'atap murah']
    },
    {
      id: 'prod-gelombang-bulat',
      title: 'Gelombang Bulat',
      titleEn: 'Corrugated Round Wave',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap seng baja ringan gelombang bulat klasik dengan ketahanan korosi modern teknologi Zinium.',
      descriptionEn: 'Classic round wave galvanized corrugated roof with high Zinium anti-corrosion technology.',
      link: '/detail-produk-roofingwailing-atap-gelombang-bulat',
      image: '/assets/roofing-walling/atap/gelombang-bulat.png',
      badge: 'Atap Gelombang',
      keywords: ['gelombang bulat', 'seng gelombang', 'atap bulat', 'corrugated', 'atap klasik', 'seng zinium']
    },
    {
      id: 'prod-atap-lengkung',
      title: 'Atap Lengkung',
      titleEn: 'Curved Roof',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Solusi atap lengkung roll-forming presisi untuk gelanggang olahraga, kubah, kanopi lengkung, dan terminal.',
      descriptionEn: 'Precision curved roof roll-forming for sports halls, domes, curved canopies, and terminals.',
      link: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      image: '/assets/roofing-walling/atap/atap-lengkung.png',
      badge: 'Atap Lengkung',
      keywords: ['atap lengkung', 'kubah', 'kanopi lengkung', 'curved roof', 'crimping', 'atap gedung olah raga', 'gor']
    },
    {
      id: 'prod-lengkung-flora',
      title: 'Atap Lengkung Flora',
      titleEn: 'Flora Curved Roof',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Inovasi atap lengkung estetik dengan pola dekoratif khas untuk fasad dan kanopi arsitektural.',
      descriptionEn: 'Aesthetic curved roof with distinctive decorative patterns for facades and architectural canopies.',
      link: '/detail-produk-roofing-wailing-atap-lengkung-flora',
      image: '/assets/roofing-walling/atap/lengkung-flora.png',
      badge: 'Atap Lengkung',
      keywords: ['lengkung flora', 'atap dekoratif', 'kanopi floral', 'arsitektural']
    },
    {
      id: 'prod-upvc',
      title: 'uPVC KENCANA',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Atap uPVC peredam panas dan suara terbaik, tahan korosi kimia/asam/garam, ideal untuk pabrik dan pesisir pantai.',
      descriptionEn: 'Superior heat and sound dampening uPVC roof, resistant to chemical/acid/salt corrosion.',
      link: '/detail-produk-roofingwailing-atap-upvc',
      image: '/assets/roofing-walling/atap/upvc.png',
      badge: 'Atap uPVC',
      keywords: ['upvc', 'atap upvc', 'peredam panas', 'anti karat asam', 'pabrik kimia', 'pesisir laut', 'atap dingin']
    },
    {
      id: 'prod-airclad',
      title: 'Airclad',
      category: 'product',
      categoryLabel: 'Roofing & Walling',
      categoryLabelEn: 'Roofing & Walling',
      description: 'Panel atap & cladding insulasi modern berpenampilan elegan dengan insulasi termal superior.',
      descriptionEn: 'Modern insulated roof and wall cladding panel with superior thermal performance.',
      link: '/detail-produk-roofing-wailing-atap-airclad',
      image: '/assets/roofing-walling/atap/airclad.png',
      badge: 'Insulated Cladding',
      keywords: ['airclad', 'panel cladding', 'insulasi dinding', 'atap dingin', 'panel dinding']
    },

    // Roofing & Walling - Genteng Metal
    {
      id: 'prod-genteng-cakra',
      title: 'Genteng Cakra',
      titleEn: 'Cakra Metal Tile',
      category: 'product',
      categoryLabel: 'Genteng Metal',
      categoryLabelEn: 'Metal Roof Tiles',
      description: 'Genteng metal berpasir alami vulkanik peredam suara hujan dan panas matahari, profil minimalis modern.',
      descriptionEn: 'Natural volcanic stone-coated metal tile dampening rain noise and solar heat with a modern profile.',
      link: '/detail-produk-roofing-wailing-genteng-genteng-cakra',
      image: '/assets/roofing-walling/genteng/genteng-cakra.png',
      badge: 'Genteng Metal Pasir',
      keywords: ['genteng cakra', 'genteng metal pasir', 'genteng berpasir', 'stone coated', 'atap rumah', 'genteng peredam suara']
    },
    {
      id: 'prod-genteng-klasik',
      title: 'Genteng Klasik',
      titleEn: 'Classic Metal Tile',
      category: 'product',
      categoryLabel: 'Genteng Metal',
      categoryLabelEn: 'Metal Roof Tiles',
      description: 'Genteng metal polos 2x4 pola klasik tradisional, ringan, anti bocor, dan hemat beban struktur fondasi.',
      descriptionEn: 'Classic plain 2x4 metal tile, lightweight, leak-proof, reducing building foundation loads.',
      link: '/detail-produk-roofing-wailing-genteng-genteng-klasik',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      badge: 'Genteng Metal Polos',
      keywords: ['genteng klasik', 'genteng metal polos', 'genteng 2x4', 'genteng kencana', 'genteng warna']
    },
    {
      id: 'prod-genteng-rocky',
      title: 'Genteng Rocky',
      titleEn: 'Rocky Metal Tile',
      category: 'product',
      categoryLabel: 'Genteng Metal',
      categoryLabelEn: 'Metal Roof Tiles',
      description: 'Genteng metal bertekstur kokoh dengan pola tegas bergaya industrial, villa tropis, dan hunian mewah.',
      descriptionEn: 'Sturdy textured metal tile with a bold profile for industrial styles and tropical villas.',
      link: '/detail-produk-roofing-wailing-genteng-genteng-rocky',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      badge: 'Genteng Metal Pasir',
      keywords: ['genteng rocky', 'genteng pasir', 'genteng metal', 'genteng villa']
    },
    {
      id: 'prod-genteng-tora',
      title: 'Genteng Tora-Tora',
      titleEn: 'Tora-Tora Metal Tile',
      category: 'product',
      categoryLabel: 'Genteng Metal',
      categoryLabelEn: 'Metal Roof Tiles',
      description: 'Genteng metal premium berlapis pasir alam vulkanik dengan daya tahan iklim ekstrem dan warna tahan lama.',
      descriptionEn: 'Premium stone-coated metal tile engineered for extreme tropical climates and lasting color.',
      link: '/detail-produk-roofing-wailing-genteng-genteng-tora-tora',
      image: '/assets/roofing-walling/genteng/genteng-tora-tora.png',
      badge: 'Genteng Metal Pasir',
      keywords: ['genteng tora-tora', 'genteng tora tora', 'genteng pasir', 'genteng metal']
    },

    // Roofing & Walling - Aksesoris
    {
      id: 'prod-nok-cropping',
      title: 'Nok Cropping',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Penutup bubungan atap spandek dengan potongan presisi mengikuti lekuk gelombang atap anti bocor.',
      descriptionEn: 'Precision-cut ridge cap matching corrugated roof contours to prevent leaks.',
      link: '/detail-produk-roofing-wailing-aksesoris-nokcropping',
      image: '/assets/roofing-walling/aksesoris/nok-cropping.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok cropping', 'bubungan atap', 'aksesoris atap', 'nok spandek', 'rabung atap']
    },
    {
      id: 'prod-nok-genteng',
      title: 'Nok Genteng Metal',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Nok penutup wuwungan untuk genteng metal pasir dan polos KENCANA.',
      descriptionEn: 'Ridge capping designed for KENCANA classic and stone-coated metal roof tiles.',
      link: '/detail-produk-struktural-atap-nok-genteng',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok genteng', 'wuwungan genteng', 'nok pasir', 'nok genteng metal']
    },
    {
      id: 'prod-nok-bulat',
      title: 'Nok Bulat',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Nok penutup rabung setengah lingkaran yang rapi dan elegan untuk hunian modern.',
      descriptionEn: 'Neat half-round ridge cap for modern residential housing.',
      link: '/detail-produk-roofing-wailing-aksesoris-nokbulat',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok bulat', 'rabung bulat', 'nok bubungan', 'half round ridge']
    },
    {
      id: 'prod-nok-standar',
      title: 'Nok Standar (Segitiga)',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Bubungan atap bentuk segitiga standar serbaguna untuk segala tipe sudut kemiringan atap.',
      descriptionEn: 'Versatile triangular standard ridge capping for all roof pitch angles.',
      link: '/detail-produk-struktural-atap-nok-atap-standart',
      image: '/assets/roofing-walling/aksesoris/nok-standart.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok standar', 'nok segitiga', 'ridge cap standard', 'wuwung segitiga']
    },
    {
      id: 'prod-nok-lengkung',
      title: 'Nok Lengkung',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Penutup wuwung khusus untuk atap lengkung roll-on-site dan kubah kanopi.',
      descriptionEn: 'Specialized ridge capping for curved on-site roll-formed roofs and dome canopies.',
      link: '/detail-produk-roofing-wailing-aksesoris-atap-lengkung',
      image: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok lengkung', 'aksesoris atap lengkung']
    },
    {
      id: 'prod-nok-spc',
      title: 'Nok SPC',
      category: 'product',
      categoryLabel: 'Aksesoris Atap',
      categoryLabelEn: 'Roofing Accessories',
      description: 'Nok penutup profil khusus untuk atap komposit SPC tahan benturan dan cuaca panas.',
      descriptionEn: 'Custom ridge cap for heavy-duty composite SPC roofs.',
      link: '/detail-produk-struktural-atap-nok-spc',
      image: '/assets/roofing-walling/aksesoris/nok-spc.png',
      badge: 'Aksesoris Atap',
      keywords: ['nok spc', 'aksesoris spc', 'atap spc']
    },
    {
      id: 'prod-turbin-ventilator',
      title: 'Turbin Ventilator KENCANA',
      category: 'product',
      categoryLabel: 'Ventilasi Atap',
      categoryLabelEn: 'Roof Ventilation',
      description: 'Ventilasi atap otomatis tanpa listrik digerakkan tenaga angin, mengeluarkan udara panas dan lembab dari pabrik, gudang & rumah.',
      descriptionEn: 'Zero-electricity wind-driven automatic roof ventilation system, extracting heat and moisture 24/7.',
      link: '/detail-produk-struktural-atap-turbin-ventilator',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
      badge: 'Ventilasi Atap',
      keywords: ['turbin ventilator', 'ventilasi atap', 'exhaust atap', 'peredam panas', 'hemat listrik', 'ventilator gudang']
    },

    // Struktural - Rangka Atap
    {
      id: 'prod-kanal-c',
      title: 'Kanal C (Kencana Truss SNI)',
      category: 'product',
      categoryLabel: 'Rangka Atap Struktural',
      categoryLabelEn: 'Structural Roof Truss',
      description: 'Profil utama kuda-kuda baja ringan Zinium G550 SNI 8399:2017 berusuk pengaku ganda (C75 & C80). Anti rayap dan karat seumur hidup.',
      descriptionEn: 'Flagship Zinium G550 C-channel truss meeting SNI 8399:2017 with double stiffener ribs.',
      link: '/detail-produk-struktural-rangka-atap-kanal-c',
      image: '/assets/struktural/card-clean-kanal-c.png',
      badge: 'SNI 8399:2017',
      keywords: ['kanal c', 'c75', 'c80', 'truss', 'kuda kuda', 'baja ringan', 'sni 8399', 'g550', 'kencana truss', 'rangka atap']
    },
    {
      id: 'prod-reng',
      title: 'Reng Asimetris KENCANA',
      category: 'product',
      categoryLabel: 'Rangka Atap Struktural',
      categoryLabelEn: 'Structural Roof Truss',
      description: 'Profil dudukan reng genteng asimetris presisi untuk tumpuan genteng metal, keramik, maupun beton tanpa resiko melintir.',
      descriptionEn: 'Precision asymmetrical batten profile for metal, ceramic, and clay tile seating.',
      link: '/detail-produk-struktural-rangka-atap-reng',
      image: '/assets/struktural/card-clean-reng-asimetris.png',
      badge: 'SNI 8399:2017',
      keywords: ['reng', 'reng asimetris', 'reng u', 'reng genteng', 'batten', 'dudukan genteng', 'baja ringan']
    },
    {
      id: 'prod-shadow-line',
      title: 'Shadow Line KENCANA',
      category: 'product',
      categoryLabel: 'Rangka Atap & Plafon',
      categoryLabelEn: 'Ceiling Framing',
      description: 'Profil tepi tali air plafon untuk menghasilkan celah bayangan rapi dan modern di perbatasan dinding gipsum.',
      descriptionEn: 'Shadow line ceiling perimeter profile creating modern clean shadow gaps.',
      link: '/detail-produk-struktural-rangka-atap-shadow-line',
      image: '/assets/struktural/card-clean-shadow-line.png',
      badge: 'Rangka Plafon',
      keywords: ['shadow line', 'tali air plafon', 'tepi plafon', 'list plafon', 'tali air']
    },

    // Struktural - Baja Berat
    {
      id: 'prod-cnp-hitam',
      title: 'CNP Baja Hitam',
      category: 'product',
      categoryLabel: 'Baja Struktural Berat',
      categoryLabelEn: 'Heavy Structural Steel',
      description: 'Kanal C profil baja hitam struktural untuk gording atap, tiang kolom, dan balok rangka baja berat.',
      descriptionEn: 'Black steel structural C-channel for roof purlins, columns, and heavy steel framing.',
      link: '/detail-produk-struktural-baja-berat-cnp-baja-hitam',
      image: '/assets/struktural/card-clean-cnp-baja-hitam.png',
      badge: 'Baja Berat',
      keywords: ['cnp', 'cnp baja hitam', 'kanal c hitam', 'baja berat', 'gording', 'purlin']
    },
    {
      id: 'prod-kanalum',
      title: 'Kanalum (Kanal C Galvanis Tebal)',
      category: 'product',
      categoryLabel: 'Baja Struktural Berat',
      categoryLabelEn: 'Heavy Structural Steel',
      description: 'Profil baja struktural berlapis seng anti karat pengganti CNP konvensional tanpa perlu dicat ulang, hemat biaya perawatan.',
      descriptionEn: 'Heavy-gauge galvanized C-purlin replacing conventional painted steel with superior rust protection.',
      link: '/detail-produk-struktural-baja-berat-kanalum',
      image: '/assets/struktural/card-clean-kanalum.png',
      badge: 'Baja Berat',
      keywords: ['kanalum', 'c purlin', 'gording galvalum', 'baja berat galvanis', 'purlin galvalum']
    },

    // Struktural - Rangka Partisi
    {
      id: 'prod-metal-stud',
      title: 'Metal Stud (Rangka Partisi Dinding)',
      category: 'product',
      categoryLabel: 'Rangka Partisi',
      categoryLabelEn: 'Partition Framing',
      description: 'Batang vertikal rangka partisi dinding gipsum / kalsiboard tahan gempa, lurus presisi, dan anti rayap.',
      descriptionEn: 'Vertical structural stud framing for gypsum and fiber cement partitions.',
      link: '/detail-produk-struktural-rangka-partisi-metal-stud',
      image: '/assets/struktural/card-clean-metal-stud.png',
      badge: 'Rangka Partisi',
      keywords: ['metal stud', 'stud', 'rangka partisi', 'partisi gypsum', 'dinding partisi', 'sekat ruangan']
    },
    {
      id: 'prod-u-runner',
      title: 'U Runner (Rel Partisi Dinding)',
      category: 'product',
      categoryLabel: 'Rangka Partisi',
      categoryLabelEn: 'Partition Framing',
      description: 'Rel pengunci horizontal bawah dan atas untuk memasang tiang metal stud pada dinding partisi ruangan.',
      descriptionEn: 'Top and bottom horizontal track profile locking metal studs in partition walls.',
      link: '/detail-produk-struktural-rangka-partisi-urunner',
      image: '/assets/struktural/card-clean-u-runner.png',
      badge: 'Rangka Partisi',
      keywords: ['u runner', 'urunner', 'rel partisi', 'track partisi', 'dinding gypsum']
    },

    // Struktural - Rangka Plafon
    {
      id: 'prod-hollow',
      title: 'Hollow Plafon KENCANA (2x4 & 4x4)',
      category: 'product',
      categoryLabel: 'Rangka Plafon',
      categoryLabelEn: 'Ceiling Framing',
      description: 'Pipa kotak hollow plafon Zinium berembos logo KENCANA kuat cengkeram sekrup, tidak melengkung atau melorot.',
      descriptionEn: 'Embossed Zinium lightweight steel hollow framing for gypsum, PVC, and ceiling boards.',
      link: '/detail-produk-struktural-rangka-plafon-hollow',
      image: '/assets/struktural/card-clean-hollow.png',
      badge: 'Rangka Plafon',
      keywords: ['hollow', 'hollow plafon', 'hollow 2x4', 'hollow 4x4', 'rangka plafon', 'emboss kencana', 'plafon gypsum']
    },
    {
      id: 'prod-furing',
      title: 'Furing System Plafon',
      category: 'product',
      categoryLabel: 'Rangka Plafon',
      categoryLabelEn: 'Ceiling Framing',
      description: 'Sistem rangka penggantung plafon interlocking modular cepat, presisi tinggi, dan sangat kokoh.',
      descriptionEn: 'Interlocking modular ceiling furring channel suspension system for fast installation.',
      link: '/detail-produk-struktural-rangka-plafon-furing',
      image: '/assets/struktural/card-clean-furing.png',
      badge: 'Rangka Plafon',
      keywords: ['furing', 'furing system', 'furring channel', 'rangka plafon gantung', 'plafon akustik']
    },
    {
      id: 'prod-wall-angle',
      title: 'Wall Angle',
      category: 'product',
      categoryLabel: 'Rangka Plafon',
      categoryLabelEn: 'Ceiling Framing',
      description: 'Siku tepi dinding penyangga rangka hollow dan furing plafon agar bidang langit-langit rata sempurna.',
      descriptionEn: 'Wall angle perimeter support for hollow and furring ceiling systems.',
      link: '/detail-produk-struktural-rangka-plafon-wall-angle',
      image: '/assets/struktural/card-clean-wall-angle.png',
      badge: 'Rangka Plafon',
      keywords: ['wall angle', 'siku plafon', 'tepi dinding plafon', 'siku gipsum']
    },

    // Struktural - Floor Decking
    {
      id: 'prod-ecodeck',
      title: 'Ecodeck (Floor Decking Baja Ringan)',
      category: 'product',
      categoryLabel: 'Floor Decking',
      categoryLabelEn: 'Floor Decking',
      description: 'Plat lantai floordeck pengganti bekisting kayu dan tulangan positif pelat cor beton bertingkat.',
      descriptionEn: 'Permanent steel formwork floor decking replacing timber for concrete floor slabs.',
      link: '/detail-produk-struktural-struktural-decking-ecodeck',
      image: '/assets/struktural/card-clean-ecodeck.png',
      badge: 'Floor Decking',
      keywords: ['ecodeck', 'floordeck', 'plat cor lantai', 'decking', 'cor beton', 'bondek']
    },
    {
      id: 'prod-ecodeck-nt',
      title: 'Ecodeck NT',
      category: 'product',
      categoryLabel: 'Floor Decking',
      categoryLabelEn: 'Floor Decking',
      description: 'Floordeck profil tonjolan pengaku mekanik (emboss rib) ekstra untuk ikatan geser beton lebih masif.',
      descriptionEn: 'Enhanced mechanical emboss rib floor deck profile for heavy composite floor slabs.',
      link: '/detail-produk-struktural-struktural-decking-ecodeck-nt',
      image: '/assets/struktural/card-clean-ecodeck-nt.png',
      badge: 'Floor Decking',
      keywords: ['ecodeck nt', 'floordeck nt', 'plat bondek', 'cor bertingkat']
    },
    {
      id: 'prod-kf-620',
      title: 'KF 620 (High Tensile Floor Deck)',
      category: 'product',
      categoryLabel: 'Floor Decking',
      categoryLabelEn: 'Floor Decking',
      description: 'Profil floordeck gelombang dalam untuk bentang balok lebih lebar pada konstruksi gedung bertingkat.',
      descriptionEn: 'Deep-corrugation floor decking engineered for wider purlin/beam spans in high rises.',
      link: '/detail-produk-struktural-struktural-decking-kf-620',
      image: '/assets/struktural/card-clean-kf-620.png',
      badge: 'Floor Decking',
      keywords: ['kf 620', 'kf620', 'bondek kf', 'floordeck gedung', 'plat lantai beton']
    },
    {
      id: 'prod-end-stop',
      title: 'End Stop Decking',
      category: 'product',
      categoryLabel: 'Floor Decking',
      categoryLabelEn: 'Floor Decking',
      description: 'Penutup ujung rongga floordeck agar adukan cor semen basah tidak tumpah keluar saat pengecoran.',
      descriptionEn: 'End caps closing floor deck profile voids during concrete pouring.',
      link: '/detail-produk-struktural-struktural-decking-endstop',
      image: '/assets/struktural/card-clean-end-stop.png',
      badge: 'Aksesoris Decking',
      keywords: ['end stop', 'penutup floordeck', 'aksesoris decking', 'tutup cor']
    },
    {
      id: 'prod-wire-mesh',
      title: 'Wire Mesh KENCANA',
      category: 'product',
      categoryLabel: 'Floor Decking',
      categoryLabelEn: 'Floor Decking',
      description: 'Jaring kawat baja las bertegangan tinggi untuk tulangan pelat lantai cor dan jalan rabat beton.',
      descriptionEn: 'High-tensile welded steel wire mesh reinforcement for concrete slabs.',
      link: '/detail-produk-struktural-struktural-decking-wiremesh',
      image: '/assets/struktural/card-clean-wire-mesh.png',
      badge: 'Tulangan Beton',
      keywords: ['wire mesh', 'wiremesh', 'besi anyam', 'tulangan cor', 'besi wiremesh']
    },

    // Struktural Lainnya
    {
      id: 'prod-pipa-galvanis',
      title: 'Pipa Galvanis KENCANA',
      category: 'product',
      categoryLabel: 'Pipa Struktural',
      categoryLabelEn: 'Structural Pipes',
      description: 'Pipa baja bundar lapis galvanis tahan korosi untuk tiang pagar, kanopi, rangka struktural, dan saluran.',
      descriptionEn: 'Corrosion-resistant galvanized round steel pipes for posts, canopies, and frameworks.',
      link: '/detail-produk-struktural-pipa-galvanis',
      image: '/assets/struktural/card-clean-pipa-galvanis.png',
      badge: 'Pipa Galvanis',
      keywords: ['pipa galvanis', 'pipa baja', 'pipa besi', 'pipa bulat', 'tiang kanopi', 'pipa pagar']
    },
    {
      id: 'prod-greenhouse',
      title: 'Kerangka Green House & Spring Clip',
      category: 'product',
      categoryLabel: 'Greenhouse',
      categoryLabelEn: 'Greenhouse',
      description: 'Sistem struktur rangka baja ringan dan kawat pengunci plastik UV khusus untuk rumah kaca pertanian modern.',
      descriptionEn: 'Lightweight steel framing and spring clip lock channel systems for agricultural greenhouses.',
      link: '/detail-produk-struktural-green-house-spring-clip',
      image: '/assets/img/produk/cat-greenhouse.png',
      badge: 'Green House',
      keywords: ['greenhouse', 'green house', 'spring clip', 'rumah kaca', 'pertanian modern', 'plastik uv']
    },

    // Dekoratif / Arsitektural
    {
      id: 'prod-ceiling-3d',
      title: 'Ceiling 3D KENCANA',
      category: 'product',
      categoryLabel: 'Dekoratif & Interior',
      categoryLabelEn: 'Decorative & Interior',
      description: 'Plafon dekoratif bertekstur dimensi 3D modern tahan lembab, mewah, dan anti rapuh.',
      descriptionEn: 'Moisture-resistant 3D textured decorative ceiling panels for luxury interiors.',
      link: '/produk-sub-page-dekoratif-ceilling',
      image: '/assets/img/produk/cat-dekoratif.png',
      badge: 'Dekoratif',
      keywords: ['ceiling 3d', 'plafon 3d', 'plafon dekoratif', 'interior', 'plafon mewah']
    },
    {
      id: 'prod-louvre',
      title: 'Louvre KENCANA (Jalusi Baja Ringan)',
      category: 'product',
      categoryLabel: 'Dekoratif & Eksterior',
      categoryLabelEn: 'Decorative & Exterior',
      description: 'Kisi-kisi jalusi baja ringan dekoratif untuk sirkulasi udara fasad dan pelindung terik matahari.',
      descriptionEn: 'Lightweight steel architectural sun louvres and ventilation screens for facades.',
      link: '/produk-sub-page-dekoratif-louvre',
      image: '/assets/img/produk/cat-dekoratif.png',
      badge: 'Dekoratif',
      keywords: ['louvre', 'kisi-kisi', 'jalusi', 'sun shading', 'fasad arsitektural', 'ventilasi dinding']
    },
    {
      id: 'prod-pintu-baja',
      title: 'Pintu Baja Ringan KENCANA (Klasik & Modern)',
      category: 'product',
      categoryLabel: 'Pintu Dekoratif',
      categoryLabelEn: 'Decorative Doors',
      description: 'Pintu baja ringan modern tahan rayap, tahan air, tidak muai susut dengan engsel kokoh.',
      descriptionEn: 'Termite-proof, water-resistant steel doors with strong hinges and modern finishes.',
      link: '/produk-sub-dekoratif-pintu-classic',
      image: '/assets/img/produk/app-pintu.png',
      badge: 'Pintu Baja',
      keywords: ['pintu', 'pintu baja ringan', 'door', 'pintu klasik', 'pintu anti rayap', 'pintu rumah']
    },
    {
      id: 'prod-pintu-km',
      title: 'Pintu Kamar Mandi KENCANA',
      category: 'product',
      categoryLabel: 'Pintu Dekoratif',
      categoryLabelEn: 'Decorative Doors',
      description: 'Pintu kamar mandi tahan air 100%, anti karat, awet bebas jamur dan keropos.',
      descriptionEn: '100% waterproof and rust-proof bathroom doors engineered for humid conditions.',
      link: '/produk-sub-page-dekoratif-pintu-km',
      image: '/assets/img/produk/app-5-1.png',
      badge: 'Pintu Kamar Mandi',
      keywords: ['pintu kamar mandi', 'pintu km', 'pintu pvc baja', 'anti air', 'pintu wc', 'pintu toilet']
    },
    {
      id: 'prod-pintu-ruangan',
      title: 'Pintu Ruangan KENCANA',
      titleEn: 'KENCANA Interior Doors',
      category: 'product',
      categoryLabel: 'Pintu Dekoratif',
      categoryLabelEn: 'Decorative Doors',
      description: 'Pintu interior kamar tidur dan ruang utama berdesain minimalis mewah anti rayap.',
      descriptionEn: 'Minimalist luxury interior doors engineered with termite-proof steel cores.',
      link: '/detail-produk-dekoratif-pintu-ruangan',
      image: '/assets/img/produk/app-pintu.png',
      badge: 'Pintu Ruangan',
      badgeEn: 'Interior Doors',
      keywords: ['pintu ruangan', 'pintu kamar', 'pintu minimalis', 'pintu interior', 'interior door', 'interior doors']
    },
    {
      id: 'prod-para-para',
      title: 'Para-Para KENCANA',
      category: 'product',
      categoryLabel: 'Dekoratif & Interior',
      categoryLabelEn: 'Decorative & Interior',
      description: 'Struktur kisi-kisi pergola dan plafon terbuka estetik baja ringan bergaya Scandinavian.',
      descriptionEn: 'Scandinavian-inspired aesthetic open trellis and pergola steel frameworks.',
      link: '/detail-produk-dekoratif-para-para',
      image: '/assets/img/produk/cat-dekoratif.png',
      badge: 'Dekoratif',
      keywords: ['para-para', 'para para', 'pergola', 'kisi plafon', 'trellis', 'plafon terbuka']
    },

    // Komponen Pendukung
    {
      id: 'prod-talang',
      title: 'Talang Air KENCANA (Gutter System)',
      category: 'product',
      categoryLabel: 'Komponen Pendukung',
      categoryLabelEn: 'Supporting Systems',
      description: 'Sistem talang air baja ringan Zinium anti bocor, tahan karat debit tinggi untuk rumah & gudang.',
      descriptionEn: 'Leak-free high-capacity Zinium steel rainwater gutter systems for buildings.',
      link: '/detail-produk-pendukung-talang',
      image: '/assets/img/produk/app-gutter.png',
      badge: 'Talang Air',
      keywords: ['talang', 'talang air', 'gutter', 'saluran air hujan', 'talang seng', 'talang zinium']
    },
    {
      id: 'prod-insulasi',
      title: 'Bubble Insulation KENCANA',
      category: 'product',
      categoryLabel: 'Komponen Pendukung',
      categoryLabelEn: 'Supporting Systems',
      description: 'Insulasi aluminium foil gelembung udara peredam panas atap terik dan peredam bising rintik hujan.',
      descriptionEn: 'Double-sided reflective bubble foil insulation dampening roof heat and rain noise.',
      link: '/detail-produk-pendukung-bubble-insulation',
      image: '/assets/img/produk/cat-pendukung.png',
      badge: 'Peredam Panas',
      keywords: ['bubble insulation', 'insulasi', 'peredam panas', 'aluminium foil', 'foil atap', 'peredam suara hujan']
    }
  ]

  // 2. Main Pages & Interactive Tools
  const pages: SearchItem[] = [
    {
      id: 'page-kalkulator',
      title: 'Kalkulator Baja Ringan Kencana',
      titleEn: 'Kencana Steel Roof Calculator',
      category: 'page',
      categoryLabel: 'Alat & Fitur',
      categoryLabelEn: 'Tools & Features',
      description: 'Hitung otomatis kebutuhan atap, kuda-kuda truss kanal C, reng, sekrup, dan estimasi biaya konstruksi atap bangunan Anda.',
      descriptionEn: 'Calculate roof truss, purlins, battens, screws, and estimated costs automatically.',
      link: '/kalkulator-kencana',
      badge: 'Kalkulator',
      keywords: ['kalkulator', 'hitung baja ringan', 'simulasi biaya', 'kalkulator atap', 'estimasi genteng', 'hitung kebutuhan']
    },
    {
      id: 'page-perusahaan',
      title: 'Profil PT Kencana Maju Bersama',
      titleEn: 'About PT Kencana Maju Bersama',
      category: 'page',
      categoryLabel: 'Profil Perusahaan',
      categoryLabelEn: 'Company Profile',
      description: 'Profil perusahaan, sejarah inovasi sejak 1991, visi misi, sertifikasi SNI & TKDN, dan komitmen mutu #tidakTIPUTIPU.',
      descriptionEn: 'Company history, innovation since 1991, vision, mission, SNI & TKDN certifications.',
      link: '/perusahaan',
      badge: 'Tentang Kami',
      keywords: ['perusahaan', 'profil', 'pt kencana maju bersama', 'pabrik', 'sejarah', 'tentang kami', 'visi misi', 'sni', 'tkdn']
    },
    {
      id: 'page-katalog',
      title: 'Katalog Resmi Kencana (PDF Download)',
      titleEn: 'Official Kencana Product Catalog (PDF)',
      category: 'page',
      categoryLabel: 'Dokumen & Katalog',
      categoryLabelEn: 'Documents & Catalog',
      description: 'Unduh dan baca brosur katalog digital lengkap seluruh varian profil dan spesifikasi baja ringan KENCANA.',
      descriptionEn: 'Download and browse the full digital product catalog and technical specifications.',
      link: '/katalog',
      badge: 'Katalog PDF',
      keywords: ['katalog', 'brosur', 'download katalog', 'pdf', 'spesifikasi teknis', 'buku produk']
    },
    {
      id: 'page-proyek',
      title: 'Portofolio Proyek KENCANA Se-Indonesia',
      titleEn: 'Kencana National Project Portfolio',
      category: 'page',
      categoryLabel: 'Portofolio',
      categoryLabelEn: 'Portfolio',
      description: 'Dokumentasi proyek-proyek nasional institusi, komersial, perumahan, stadion, dan pergudangan bersama KENCANA.',
      descriptionEn: 'Showcase of national commercial, institutional, residential, and industrial projects.',
      link: '/proyek-kencana',
      badge: 'Proyek',
      keywords: ['proyek', 'portofolio', 'referensi proyek', 'gedung', 'perumahan', 'paspampres', 'stadion']
    },
    {
      id: 'page-cabang',
      title: 'Daftar 65+ Cabang & Distributor Kencana Se-Indonesia',
      titleEn: 'Directory of 65+ Kencana Branches & Distributors',
      category: 'page',
      categoryLabel: 'Jaringan Cabang',
      categoryLabelEn: 'Branch Network',
      description: 'Temukan alamat, nomor telepon, dan rute navigasi kantor cabang distributor resmi KENCANA terdekat di kota Anda.',
      descriptionEn: 'Find nearest authorized Kencana branch offices, phone numbers, and maps.',
      link: '/distributor-kencana',
      badge: 'Distributor',
      keywords: ['cabang', 'distributor', 'alamat toko', 'lokasi', 'agen', 'beli baja ringan', 'outlet', 'kantor kencana']
    },
    {
      id: 'page-karir',
      title: 'Karir & Lowongan Kerja PT Kencana Maju Bersama',
      titleEn: 'Careers & Job Opportunities at Kencana',
      category: 'page',
      categoryLabel: 'Karir',
      categoryLabelEn: 'Careers',
      description: 'Peluang bergabung dan mengembangkan karir profesional bersama industri baja ringan nomor 1 di Indonesia.',
      descriptionEn: 'Explore career vacancies and grow your professional journey with Kencana.',
      link: '/karir',
      badge: 'Karir',
      keywords: ['karir', 'lowongan kerja', 'rekrutmen', 'loker', 'job opening', 'kerja di kencana', 'hrd']
    },
    {
      id: 'page-mican',
      title: 'Tanya MiCan - Konsultasi Virtual AI Kencana',
      titleEn: 'Ask MiCan - Kencana Virtual AI Assistant',
      category: 'page',
      categoryLabel: 'Layanan Interaktif',
      categoryLabelEn: 'Interactive Services',
      description: 'Asisten virtual AI resmi Kencana siap membantu konsultasi produk, tips konstruksi, dan info cabang 24/7.',
      descriptionEn: 'Official Kencana AI virtual assistant ready to help with products and technical advice 24/7.',
      link: '/mican',
      badge: 'MiCan AI',
      keywords: ['mican', 'chatbot', 'ai', 'tanya mican', 'konsultasi', 'customer service', 'tanya produk']
    },
    {
      id: 'page-roofing-category',
      title: 'Katalog Produk Roofing & Walling Kencana',
      titleEn: 'Roofing & Walling Product Category',
      category: 'page',
      categoryLabel: 'Kategori Produk',
      categoryLabelEn: 'Product Category',
      description: 'Jajaran lengkap atap spandek, genteng metal, nok bubungan, serta aksesoris pelindung bangunan KENCANA.',
      descriptionEn: 'Complete collection of corrugated spandek, metal tiles, and roof accessories.',
      link: '/produk-roofing-wailling-2',
      badge: 'Kategori',
      keywords: ['roofing', 'walling', 'atap', 'dinding', 'spandek', 'genteng metal']
    },
    {
      id: 'page-struktural-category',
      title: 'Katalog Produk Baja Struktural Kencana',
      titleEn: 'Structural Steel Product Category',
      category: 'page',
      categoryLabel: 'Kategori Produk',
      categoryLabelEn: 'Product Category',
      description: 'Rangka atap truss kanal C, reng, baja berat purlin, rangka partisi metal stud, rangka plafon hollow, dan floordeck.',
      descriptionEn: 'Truss channels, purlins, battens, partition studs, ceiling hollows, and floor decking.',
      link: '/produk-struktural-2',
      badge: 'Kategori',
      keywords: ['struktural', 'baja ringan', 'truss', 'kanal c', 'hollow', 'floordeck', 'rangka baja']
    },
    {
      id: 'page-dekoratif-category',
      title: 'Katalog Produk Dekoratif & Arsitektural Kencana',
      titleEn: 'Decorative & Architectural Category',
      category: 'page',
      categoryLabel: 'Kategori Produk',
      categoryLabelEn: 'Product Category',
      description: 'Pintu baja modern, pintu kamar mandi anti air, ceiling 3D, kisi-kisi louvre, dan pergola para-para.',
      descriptionEn: 'Modern steel doors, waterproof bathroom doors, 3D ceilings, louvres, and pergolas.',
      link: '/produk-dekoratif',
      badge: 'Kategori',
      keywords: ['dekoratif', 'arsitektural', 'pintu', 'ceiling', 'louvre', 'para para', 'interior']
    },
    {
      id: 'page-pendukung-category',
      title: 'Katalog Komponen Pendukung Kencana',
      titleEn: 'Supporting Systems Category',
      category: 'page',
      categoryLabel: 'Kategori Produk',
      categoryLabelEn: 'Product Category',
      description: 'Sistem talang air Zinium anti karat dan insulasi peredam panas gelembung udara pelindung bangunan.',
      descriptionEn: 'Corrosion-proof gutter systems and thermal heat-reflective bubble insulation.',
      link: '/produk-pendukung',
      badge: 'Kategori',
      keywords: ['pendukung', 'talang', 'insulasi', 'komponen atap', 'pelengkap']
    }
  ]

  // 3. National Projects (from proyek-kencana.vue)
  const projects: SearchItem[] = [
    {
      id: 'proj-1',
      title: 'Perumahan Grand City Balikpapan',
      titleEn: 'Grand City Balikpapan Housing',
      category: 'project',
      categoryLabel: 'Proyek Residensial',
      categoryLabelEn: 'Residential Project',
      description: 'Aplikasi rangka atap baja ringan KENCANA Truss pada kawasan perumahan modern Grand City Balikpapan, Kalimantan Timur.',
      link: '/proyek-kencana',
      image: '/images/proyek/DJI_0680.JPG.webp',
      badge: 'Residensial',
      keywords: ['grand city balikpapan', 'perumahan balikpapan', 'kalimantan timur', 'residensial', 'perumahan modern']
    },
    {
      id: 'proj-2',
      title: 'Sekolah Citra Berkat Citraland',
      titleEn: 'Citra Berkat School Citraland',
      category: 'project',
      categoryLabel: 'Proyek Institusi',
      categoryLabelEn: 'Institutional Project',
      description: 'Konstruksi struktur atap kokoh berstandar SNI untuk gedung sarana pendidikan Sekolah Citra Berkat Citraland Surabaya.',
      link: '/proyek-kencana',
      image: '/images/proyek/Sekolah-Citra-Berkat-Citraland.png',
      badge: 'Institusi',
      keywords: ['sekolah citra berkat', 'citraland', 'surabaya', 'gedung sekolah', 'pendidikan', 'institusi']
    },
    {
      id: 'proj-3',
      title: 'Stadion Segiri Samarinda',
      titleEn: 'Segiri Stadium Samarinda',
      category: 'project',
      categoryLabel: 'Proyek Komersial',
      categoryLabelEn: 'Commercial Project',
      description: 'Pemasangan profil atap bentang lebar KENCANA untuk renovasi tribun Stadion Segiri Samarinda, Kalimantan Timur.',
      link: '/proyek-kencana',
      image: '/images/proyek/Stadion-Segiri-Samarinda-1.png',
      badge: 'Stadion',
      keywords: ['stadion segiri', 'samarinda', 'kalimantan timur', 'tribun stadion', 'atap bentang lebar', 'komersial']
    },
    {
      id: 'proj-4',
      title: '1979 Social Hotel Batu',
      titleEn: '1979 Social Hotel Batu',
      category: 'project',
      categoryLabel: 'Proyek Komersial',
      categoryLabelEn: 'Commercial Project',
      description: 'Struktur atap dan kanopi estetis baja ringan KENCANA pada hotel resort wisata Kota Batu, Jawa Timur.',
      link: '/proyek-kencana',
      image: '/assets/img/heroproyek.webp',
      badge: 'Hotel / Resort',
      keywords: ['1979 social hotel', 'batu', 'malang', 'jawa timur', 'hotel batu', 'kanopi hotel']
    },
    {
      id: 'proj-5',
      title: 'Pos Paspampres Hambalang',
      titleEn: 'Paspampres Post Hambalang',
      category: 'project',
      categoryLabel: 'Proyek Institusi',
      categoryLabelEn: 'Institutional Project',
      description: 'Pengaplikasian rangka baja struktural presisi tinggi KENCANA pada pos pengamanan kepresidenan Paspampres Hambalang, Bogor.',
      link: '/proyek-kencana',
      image: '/images/proyek/Pos-Paspampres-Hambalang-1.png',
      badge: 'Pemerintah',
      keywords: ['pos paspampres', 'hambalang', 'bogor', 'jawa barat', 'paspampres', 'gedung negara']
    },
    {
      id: 'proj-6',
      title: 'Pergudangan Purwokerto',
      titleEn: 'Purwokerto Warehousing',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Atap spandek dan penutup dinding industri bentang lebar KENCANA pada kompleks pergudangan logistik Purwokerto.',
      link: '/proyek-kencana',
      image: '/images/proyek/Pergudangan-Purwokerto-1.png',
      badge: 'Pergudangan',
      keywords: ['pergudangan purwokerto', 'purwokerto', 'jawa tengah', 'gudang logistik', 'atap spandek gudang']
    },
    {
      id: 'proj-7',
      title: 'Hangar Bandara Doho Kediri',
      titleEn: 'Doho Airport Hangar Kediri',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Struktur atap spesifikasi tinggi anti karat Zinium pada fasilitas hangar pesawat Bandara Internasional Dhoho Kediri.',
      link: '/proyek-kencana',
      image: '/images/proyek/Hangar-Bandara-Doho-Kediri-1-1.png',
      badge: 'Bandara',
      keywords: ['hangar bandara doho', 'bandara kediri', 'kediri', 'jawa timur', 'hangar pesawat', 'bandara dhoho']
    },
    {
      id: 'proj-8',
      title: 'Pabrik Garuda Food Bandung',
      titleEn: 'Garuda Food Factory Bandung',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Pemasangan sistem atap tahan korosi standar industri makanan higienis pada fasilitas manufaktur Garuda Food Bandung.',
      link: '/proyek-kencana',
      image: '/images/proyek/Pabrik-Garuda-Food-Bandung-1.png',
      badge: 'Pabrik',
      keywords: ['pabrik garuda food', 'bandung', 'jawa barat', 'manufaktur', 'atap pabrik']
    },
    {
      id: 'proj-9',
      title: 'GM Traktor Balikpapan',
      titleEn: 'GM Tractor Balikpapan',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Konstruksi atap workshop alat berat berkekuatan struktural tinggi di Balikpapan, Kalimantan Timur.',
      link: '/proyek-kencana',
      image: '/images/proyek/GM-Traktor-Balikpapan-1.png',
      badge: 'Alat Berat',
      keywords: ['gm traktor', 'balikpapan', 'alat berat', 'workshop', 'kalimantan timur']
    },
    {
      id: 'proj-10',
      title: 'Pergudangan Manyar Win Gresik',
      titleEn: 'Manyar Win Warehousing Gresik',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Aplikasi atap baja ringan dan dinding industri KENCANA pada kawasan pergudangan industri Manyar Gresik.',
      link: '/proyek-kencana',
      image: '/images/proyek/Pergudangan-Manyar-Win-Gresik-1.png',
      badge: 'Pergudangan',
      keywords: ['manyar win gresik', 'gresik', 'jawa timur', 'kawasan industri manyar', 'gudang gresik']
    },
    {
      id: 'proj-11',
      title: 'Pabrik Bakpia Kukus Semarang',
      titleEn: 'Bakpia Kukus Factory Semarang',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Sistem atap modern dan higienis KENCANA pada fasilitas produksi Bakpia Kukus di Semarang, Jawa Tengah.',
      link: '/proyek-kencana',
      image: '/images/proyek/Pabrik-Bakpia-Kukus-Semarang-1.png',
      badge: 'Pabrik',
      keywords: ['pabrik bakpia kukus', 'semarang', 'jawa tengah', 'manufaktur kuliner']
    },
    {
      id: 'proj-12',
      title: 'Kandang Ayam Sukabumi',
      titleEn: 'Sukabumi Poultry Farm',
      category: 'project',
      categoryLabel: 'Proyek Industri',
      categoryLabelEn: 'Industrial Project',
      description: 'Aplikasi atap uPVC dan baja ringan tahan asam kotoran unggas pada peternakan modern closed-house di Sukabumi.',
      link: '/proyek-kencana',
      image: '/images/proyek/Kandang-Ayam-Sukabumi-1.png',
      badge: 'Peternakan',
      keywords: ['kandang ayam sukabumi', 'sukabumi', 'jawa barat', 'peternakan modern', 'closed house', 'atap tahan asam']
    }
  ]

  // 4. Careers / Job Openings
  const careers: SearchItem[] = [
    {
      id: 'job-bm-gorontalo',
      title: 'Branch Manager Area Gorontalo',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Gorontalo. Memimpin strategi operasional dan penjualan distribusi baja ringan.',
      link: '/karir/branch-manager-area-gorontalo',
      badge: 'Full Time',
      keywords: ['branch manager', 'kepala cabang', 'gorontalo', 'sales manager', 'distribusi', 'lowongan', 'loker gorontalo']
    },
    {
      id: 'job-bm-palangkaraya',
      title: 'Branch Manager Area Palangkaraya',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Palangkaraya, Kalimantan Tengah. Memimpin manajemen cabang dan relasi toko bangunan.',
      link: '/karir/branch-manager-area-palangkaraya',
      badge: 'Full Time',
      keywords: ['branch manager', 'palangkaraya', 'kalimantan tengah', 'kepala cabang', 'loker palangkaraya']
    },
    {
      id: 'job-sales-sby',
      title: 'National Sales Project Manager (Surabaya)',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Penempatan Head Office Surabaya. Bertanggung jawab memimpin ekspansi proyek institusi dan korporasi nasional.',
      link: '/karir/national-sales-project-manager-surabaya',
      badge: 'Full Time',
      keywords: ['national sales project manager', 'surabaya', 'jawa timur', 'sales manager', 'b2b', 'proyek', 'loker surabaya']
    },
    {
      id: 'job-bm-sukabumi',
      title: 'Branch Manager Area Sukabumi',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Sukabumi, Jawa Barat. Memimpin operasional logistik dan penjualan regional.',
      link: '/karir/branch-manager-area-sukabumi',
      badge: 'Full Time',
      keywords: ['branch manager', 'sukabumi', 'jawa barat', 'kepala cabang', 'loker sukabumi']
    },
    {
      id: 'job-bm-majalengka',
      title: 'Branch Manager Area Majalengka',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Majalengka, Jawa Barat. Mengembangkan penetrasi pasar bahan bangunan lokal.',
      link: '/karir/branch-manager-area-majalengka',
      badge: 'Full Time',
      keywords: ['branch manager', 'majalengka', 'jawa barat', 'kepala cabang', 'loker majalengka']
    },
    {
      id: 'job-bm-magelang',
      title: 'Branch Manager Area Magelang',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Magelang, Jawa Tengah. Memimpin tim penjualan dan pergudangan bahan bangunan.',
      link: '/karir/branch-manager-area-magelang',
      badge: 'Full Time',
      keywords: ['branch manager', 'magelang', 'jawa tengah', 'kepala cabang', 'loker magelang']
    },
    {
      id: 'job-bm-garut',
      title: 'Branch Manager Area Garut',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Garut, Jawa Barat. Membina relasi distributor dan aplikator baja ringan terpercaya.',
      link: '/karir/branch-manager-area-garut',
      badge: 'Full Time',
      keywords: ['branch manager', 'garut', 'jawa barat', 'kepala cabang', 'loker garut']
    },
    {
      id: 'job-bm-kupang',
      title: 'Branch Manager Area Kupang',
      category: 'career',
      categoryLabel: 'Lowongan Kerja',
      categoryLabelEn: 'Career Vacancy',
      description: 'Kepala Cabang penempatan Kupang, Nusa Tenggara Timur (NTT). Memimpin ekspansi pasar KENCANA Indonesia Timur.',
      link: '/karir/branch-manager-area-kupang',
      badge: 'Full Time',
      keywords: ['branch manager', 'kupang', 'ntt', 'nusa tenggara timur', 'kepala cabang', 'loker kupang']
    }
  ]

  // 5. Branches & Distributors (from branchesData.ts)
  const branches: SearchItem[] = (KENCANA_BRANCHES || []).map(b => ({
    id: `branch-${b.id}`,
    title: b.name.startsWith('KMB') ? `Kencana Cabang ${b.name.replace(/^KMB\s*/i, '')} (${b.city})` : `${b.name} - ${b.city}`,
    titleEn: `Kencana Branch ${b.city}`,
    category: 'branch' as SearchCategory,
    categoryLabel: 'Cabang & Distributor',
    categoryLabelEn: 'Branch Office',
    description: `${b.address} • Telp: ${b.phone || '-'}`,
    link: `/distributor-kencana?id=${b.id}&q=${encodeURIComponent(b.city)}`,
    badge: b.region || 'Cabang Resmi',
    keywords: [
      b.name.toLowerCase(),
      b.city.toLowerCase(),
      b.region ? b.region.toLowerCase() : '',
      b.state ? b.state.toLowerCase() : '',
      'cabang',
      'distributor',
      'toko',
      'kencana',
      b.phone ? b.phone.replace(/[^0-9]/g, '') : ''
    ].filter(Boolean)
  }))

  // 6. Educational & News Articles (from wordpress_articles.json)
  const articles: SearchItem[] = ((wpArticles as any[]) || []).slice(0, 300).map(a => {
    const rawClean = (a.excerpt || a.meta_description || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&[a-z0-9#]+;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const desc = rawClean.length > 130 ? rawClean.slice(0, 130) + '...' : rawClean

    return {
      id: `art-${a.id}`,
      title: (a.title || '').replace(/KENCANA®|Kencana®/gi, 'KENCANA'),
      category: 'article' as SearchCategory,
      categoryLabel: a.category ? `Artikel: ${a.category.split(',')[0].trim()}` : 'Artikel & Berita',
      categoryLabelEn: 'News & Education',
      description: desc,
      link: `/berita/${a.slug}`,
      image: a.image || a.og_image || '/assets/img/berita.jpg',
      badge: a.category ? a.category.split(',')[0].trim() : 'Berita',
      keywords: [
        ...(a.title || '').toLowerCase().split(/[\s,.-]+/).filter((w: string) => w.length > 2),
        ...(a.focus_keyword ? a.focus_keyword.toLowerCase().split(/[\s,.-]+/) : []),
        a.category ? a.category.toLowerCase() : '',
        'artikel',
        'berita',
        'edukasi',
        'tips'
      ]
    }
  })

  // Combine into single indexed repository
  const allItems = computed<SearchItem[]>(() => [
    ...products,
    ...pages,
    ...projects,
    ...careers,
    ...branches,
    ...articles
  ])

  // Scoring-based Search Algorithm
  const searchResults = computed<SearchItem[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    if (!query) return []

    const queryWords = query.split(/\s+/).filter(Boolean)
    const activeCat = selectedCategory.value

    const scored: { item: SearchItem; score: number }[] = []

    for (const item of allItems.value) {
      if (activeCat !== 'all' && item.category !== activeCat) {
        continue
      }

      const title = item.title.toLowerCase()
      const titleEn = item.titleEn ? item.titleEn.toLowerCase() : ''
      const desc = item.description.toLowerCase()
      const descEn = item.descriptionEn ? item.descriptionEn.toLowerCase() : ''
      const badge = item.badge ? item.badge.toLowerCase() : ''
      const keywordsStr = item.keywords.join(' ')

      let score = 0

      // Exact match on title
      if (title === query || titleEn === query) {
        score += 200
      }
      // Title starts with query
      else if (title.startsWith(query) || titleEn.startsWith(query)) {
        score += 120
      }
      // Title contains full query string
      else if (title.includes(query) || titleEn.includes(query)) {
        score += 80
      }

      // Badge matches query
      if (badge && badge.includes(query)) {
        score += 40
      }

      // Keyword exact or contains
      if (item.keywords.some(k => k === query)) {
        score += 70
      } else if (keywordsStr.includes(query)) {
        score += 35
      }

      // Description contains full query
      if (desc.includes(query) || descEn.includes(query)) {
        score += 20
      }

      // Multi-word checking: give bonus if ALL words match anywhere in item
      if (queryWords.length > 1) {
        const itemCombined = `${title} ${titleEn} ${desc} ${descEn} ${badge} ${keywordsStr}`
        const allWordsPresent = queryWords.every(word => itemCombined.includes(word))
        if (allWordsPresent) {
          score += 50
        }
      }

      // Boost products, pages, and tools slightly when relevant
      if (score > 0) {
        if (item.category === 'product') score += 15
        if (item.category === 'page') score += 10
        scored.push({ item, score })
      }
    }

    // Sort descending by score
    scored.sort((a, b) => b.score - a.score)

    // Return top 35 results
    return scored.slice(0, 35).map(s => s.item)
  })

  // Category counts based on current search query
  const categoryCounts = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    if (!query) {
      return {
        all: allItems.value.length,
        product: products.length,
        article: articles.length,
        branch: branches.length,
        project: projects.length,
        career: careers.length,
        page: pages.length
      }
    }

    const queryWords = query.split(/\s+/).filter(Boolean)
    const counts: Record<SearchCategory, number> = {
      all: 0,
      product: 0,
      article: 0,
      branch: 0,
      project: 0,
      career: 0,
      page: 0
    }

    for (const item of allItems.value) {
      const title = item.title.toLowerCase()
      const titleEn = item.titleEn ? item.titleEn.toLowerCase() : ''
      const desc = item.description.toLowerCase()
      const badge = item.badge ? item.badge.toLowerCase() : ''
      const keywordsStr = item.keywords.join(' ')

      const match =
        title.includes(query) ||
        titleEn.includes(query) ||
        desc.includes(query) ||
        badge.includes(query) ||
        keywordsStr.includes(query) ||
        (queryWords.length > 1 && queryWords.every(w => `${title} ${desc} ${badge} ${keywordsStr}`.includes(w)))

      if (match) {
        counts.all++
        counts[item.category]++
      }
    }

    return counts
  })

  const popularTags = [
    { label: 'Trimlock', query: 'Trimlock' },
    { label: 'Kanal C SNI', query: 'Kanal C' },
    { label: 'Atap Spandek', query: 'Spandek' },
    { label: 'Genteng Metal', query: 'Genteng' },
    { label: 'Hollow Plafon', query: 'Hollow' },
    { label: 'Kalkulator', query: 'Kalkulator' },
    { label: 'Cabang Surabaya', query: 'Surabaya' },
    { label: 'Lowongan Karir', query: 'Karir' },
    { label: 'Ecodeck', query: 'Ecodeck' }
  ]

  const setCategory = (cat: SearchCategory) => {
    selectedCategory.value = cat
  }

  const clearSearch = () => {
    searchQuery.value = ''
    selectedCategory.value = 'all'
  }

  return {
    searchQuery,
    selectedCategory,
    searchResults,
    categoryCounts,
    popularTags,
    setCategory,
    clearSearch,
    totalItemsCount: computed(() => allItems.value.length)
  }
}

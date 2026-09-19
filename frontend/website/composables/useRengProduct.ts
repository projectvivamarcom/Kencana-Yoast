import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem,
  RoofingShowcaseItem
} from '~/types/roofing'

export const useRengProduct = () => {
  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedColor = ref<ColorSwatchItem | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectColor = (swatch: ColorSwatchItem) => {
    selectedColor.value = swatch
  }

  const navSections: NavSectionItem[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe & Varian' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: 'Produk Terkait' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '30 mm' },
    { label: 'Tinggi', value: '28 mm' },
    { label: 'Panjang', value: '6 M' },
    { label: 'Ketebalan', value: '0.40 | 0.45 | 0.50 mm' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Reng Asimetris KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Baja Ringan / Reng Atap' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) High Tensile G550' },
    { label: 'Standar Mutu', value: 'SNI 8399:2017 (Rangka Baja Ringan) & SNI 4096:2007/2019 (BjLAS)' },
    { label: 'Lapisan Pelindung (Coating)', value: 'AZ 100 / AZ 150 (Tahan Korosi & Iklim Tropis)' },
    { label: 'Panjang Standar', value: '6.00 Meter' },
    { label: 'Varian Profil', value: 'TH 25 (T:25mm), TH 30 (T:30mm), TH 45 (T:45mm)' },
    { label: 'Pilihan Ketebalan', value: '0.40 mm | 0.45 mm | 0.50 mm (#TidakTipuTipu)' },
    { label: 'Bentuk Penampang', value: 'Top Hat / Trapesium Asimetris dengan Bibir Pengaku Kunci' },
    { label: 'Fungsi Utama', value: 'Profil dudukan dan kuncian genteng metal, keramik, beton, dan tanah liat' },
    { label: 'Kompatibilitas Kasau', value: 'Kanal C75, Kanal C80, dan Rangka Baja Ringan KENCANA®' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Sudut Asimetris',
      title: 'Inovasi Sudut Asimetris: Genteng Rapi & Tidak Merosot',
      description:
        'Desain kemiringan asimetris pada puncak dan sayap reng KENCANA® menciptakan kuncian ergonomis bagi dudukan genteng. Genteng terpasang lurus sejajar, tidak goyang, dan terkunci aman bahkan pada sudut kemiringan atap terjal.',
      image: '/assets/struktural/spek-reng-asimetris.png',
      imageAlt: 'Diagram Profil Reng Asimetris Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Bahan Zinium G550',
      title: 'Kuat Menahan Beban Orang & Tumpuan Genteng Berat',
      description:
        'Diproduksi dari baja berkekuatan tarik tinggi G550 dengan ketebalan presisi terstandar SNI 8399:2017, reng tidak mudah melengkung atau melintir saat diinjak oleh tukang sewaktu proses pemasangan atap.',
      image: '/assets/struktural/prod-sub-reng-asimetris.webp',
      imageAlt: 'Reng Asimetris Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Kuncian Asimetris Presisi',
      description:
        'Sudut lekukan asimetris mempermudah penataan genteng agar lurus sejajar dan mencegah genteng merosot ke bawah.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Tidak Mudah Melintir Saat Disekrup',
      description:
        'Sayap samping (flange) dilengkapi rusuk penahan putaran baut, membuat sekrup SDS reng menancap kencang tanpa profil terpelintir.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-3',
      title: 'Baja High Tensile G550',
      description:
        'Material bermutu tinggi sanggup menahan beban tumpuan genteng keramik, genteng beton, dan beban dinamis angin badai.',
      iconName: 'Activity'
    },
    {
      id: 'feat-4',
      title: 'Tahan Korosi & Rayap Tropis',
      description:
        'Dilapisi paduan Aluminium-Zinc Zinium® tahan kelembapan udara tropis, tidak lapuk oleh serangan serangga pemakan kayu.',
      iconName: 'Flame'
    },
    {
      id: 'feat-5',
      title: 'Tersedia Varian TH 25, 30 & 45',
      description:
        'Memberikan fleksibilitas teknis bagi arsitek dan kontraktor untuk memilih profil reng sesuai bobot penutup atap yang dipakai.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Jaminan SNI 8399:2017',
      description:
        'Produk resmi bersertifikasi Standar Nasional Indonesia dengan ketebalan dan mutu baja terjamin #TidakTipuTipu.',
      iconName: 'Award'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Reng TH 25 (0.40 - 0.45 mm)',
      code: 'RENG-TH25',
      lebarEfektif: 'Tinggi 25 mm | Puncak 16 mm',
      tinggiGelombang: 'Sayap 10/10 mm | Bibir 4/4 mm',
      aplikasi: 'Panjang 6 Meter — Dudukan genteng metal berpasir, genteng metal polos, dan atap gelombang ringan.'
    },
    {
      name: 'Reng TH 30 Standar (0.40 - 0.50 mm)',
      code: 'RENG-TH30-STD',
      lebarEfektif: 'Tinggi 30 mm | Puncak 16 mm',
      tinggiGelombang: 'Sayap 11/11 mm | Bibir 3/3 mm',
      aplikasi: 'Panjang 6 Meter — Profil serbaguna terlaris untuk genteng metal, bitumen, dan genteng keramik pada proyek perumahan.'
    },
    {
      name: 'Reng TH 45 Heavy Duty (0.45 - 0.50 mm)',
      code: 'RENG-TH45-HD',
      lebarEfektif: 'Tinggi 45 mm | Puncak 25 mm',
      tinggiGelombang: 'Sayap 12/12 mm | Bibir 5/5 mm',
      aplikasi: 'Panjang 6 Meter — Tumpuan genteng beton dan keramik berat dengan daya topang ekstra besar saat diinjak teknisi.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Kanal C (Truss) KENCANA®',
      subtitle: 'Profil Kasau Kuda-Kuda Baja Ringan Zinium® G550',
      image: '/assets/struktural/prod-sub-kanal-c.webp',
      badge: 'Kasau Match',
      description: 'Kasau utama rangka kuda-kuda tempat reng bertumpu dan disekrup dengan kuat.',
      specs: [
        { label: 'Panjang', value: '6.00 Meter' },
        { label: 'Standar', value: 'SNI 8399:2017' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Reng Hex Head',
      subtitle: 'Sekrup Khusus Sayap Reng Baja Ringan',
      image: '/assets/pendukung/baut.webp',
      badge: 'Fastener',
      description: 'Sekrup pengikat sayap reng ke kasau kanal C dengan ulir halus berdaya cengkeram tinggi.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Tipe Kepala', value: 'Hex Washer Head' }
      ]
    },
    {
      name: 'Genteng Metal KENCANA®',
      subtitle: 'Genteng Zinium® Cakra, Klasik & Rocky Berpasir',
      image: '/assets/roofing-walling/genteng/genteng-cakra.png',
      badge: 'Roof Tile Match',
      description: 'Penutup atap genteng metal Zinium® varian Cakra, Klasik, Rocky, dan Tora-Tora.',
      specs: [
        { label: 'Lebar Efektif', value: '800 mm' },
        { label: 'Bahan', value: 'Zinium® AZ100' }
      ]
    },
    {
      name: 'Nok Genteng & Nok Bulat Kencana',
      subtitle: 'Aksesoris Penutup Bubungan Puncak Atap',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Ridge Cap',
      description: 'Aksesoris penutup bubungan puncak atap yang presisi dengan dudukan reng paling atas.',
      specs: [
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Koneksi', value: 'Presisi Anti Tempias' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan seluruh kuda-kuda dan kasau Kanal C KENCANA® telah terpasang sejajar, kokoh, dan berjarak konsisten.',
    'Mulai pemasangan reng dari bagian tepi bawah jurai tiris (eaves) menuju puncak bubungan atap.',
    'Ukur modul jarak antar reng menggunakan meteran atau mal pengatur jarak reng sesuai spesifikasi panjang gelombang genteng.',
    'Kencangkan sayap reng asimetris ke setiap kasau menggunakan 2 buah sekrup SDS reng di setiap titik pertemuan.',
    'Cek kelurusan garis reng dengan benang penarik sebelum seluruh genteng mulai disusun dan dikunci.'
  ]

  const productData = {
    title: 'Reng Asimetris',
    category: 'Reng',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Ringan',
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/struktural/exp-reng-asimetris-kebanjiran.jpg',
    introBadge: 'INOVASI SUDUT ASIMETRIS KUNCI PRESISI & SNI 8399:2017',
    introHeading: 'Reng Asimetris KENCANA®',
    introDescription:
      'Reng Asimetris KENCANA hadir sebagai solusi rangka baja ringan yang mampu menopang genteng dengan kokoh. Didesain secara inovatif dengan profil sudut asimetris yang membuat genteng terpasang dengan rapi, terkunci sempurna, dan tidak mudah merosot saat terpaan angin kencang maupun getaran.',
    sideImage: '/assets/struktural/prod-reng-asimetris-raw.png',
    horizontalProductImage: '/assets/struktural/prod-reng-asimetris-raw.png',
    technicalBannerBg: '/assets/struktural/exp-reng-asimetris-kebanjiran.jpg',
    technicalBannerText:
      'Profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh',
    technicalDrawingImage: '/assets/struktural/spek-reng-asimetris.png',
    model3dUrl: '/assets/struktural/Reng-TH25.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}

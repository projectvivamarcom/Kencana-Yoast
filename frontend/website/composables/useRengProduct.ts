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
    { label: 'Panjang', value: '6 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: 'Varian Profil', value: 'TH 25 | TH 30 | TH 45' },
    { label: 'Material', value: 'G 550 (SNI)' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Reng Asimetris' },
    { label: 'Panjang', value: '6 m' },
    { label: 'Ketebalan', value: '0.35 - 0.50 mm' },
    { label: 'Varian Profil', value: 'TH 25 (T:25 mm), TH 30 (T:30 mm), TH 45 (T:45 mm)' },
    { label: 'Material', value: 'G 550' },
    { label: 'Standar Mutu', value: 'SNI BjLAS 4096:2007/2019, SNI 8399:2017' },
  ]

  // Showcase Cards matching Excel (3 HTML cards)
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Dudukan genteng lebih stabil',
      image: '/assets/struktural/spek-reng-asimetris.png',
      imageAlt: 'Dudukan genteng lebih stabil Reng Asimetris'
    },
    {
      id: 'showcase-2',
      title: 'Profil asimetris presisi',
      image: '/assets/struktural/prod-sub-reng-asimetris.webp',
      imageAlt: 'Profil asimetris presisi Reng Asimetris'
    },
    {
      id: 'showcase-3',
      title: 'Struktur reng kokoh',
      image: '/assets/struktural/prod-reng-asimetris-raw.png',
      imageAlt: 'Struktur reng kokoh Reng Asimetris'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketebalan dan AZ Pasti terjamin',
      description: 'Sesuai UU SNI NO. 8399 2017',
      iconName: 'thickness 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Material G.550 (Tensile Strength)',
      description: 'Sudah memiliki SNI BjLAS 4096:2007/2019',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Profil memiliki rusuk pengaku',
      description: 'Sehingga kekuatan produk lebih kuat dan kokoh',
      iconName: 'silhouette 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Produk sudah mendapatkan rekomendasi HAKI',
      description: 'Desain profil inovatif yang resmi bersertifikat HAKI',
      iconName: 'certificate 1.png'
    },
    {
      id: 'feat-5',
      title: 'Memiliki software MaxiCAD',
      description: 'Untuk perhitungan struktur rangka dan beban',
      iconName: 'software 1.png'
    },
    {
      id: 'feat-6',
      title: 'Memiliki uji kekuatan tarik (Lab)',
      description: 'Teruji laboratorium independen untuk memastikan kekuatan tarik maksimal',
      iconName: 'test-tubes 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Spangle/bunga baja nampak jelas',
      description: 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat',
      description: 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      iconName: 'benefit 1 [Vectorized].png'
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
      name: 'Kanal C (Truss) KENCANA',
      subtitle: 'Profil Kasau Kuda-Kuda Baja Ringan Zinium G550',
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
      name: 'Genteng Metal KENCANA',
      subtitle: 'Genteng Zinium Cakra, Klasik & Rocky Berpasir',
      image: '/assets/roofing-walling/genteng/genteng-cakra.png',
      badge: 'Roof Tile Match',
      description: 'Penutup atap genteng metal Zinium varian Cakra, Klasik, Rocky, dan Tora-Tora.',
      specs: [
        { label: 'Lebar Efektif', value: '800 mm' },
        { label: 'Bahan', value: 'Zinium AZ100' }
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
    'Pastikan seluruh kuda-kuda dan kasau Kanal C KENCANA telah terpasang sejajar, kokoh, dan berjarak konsisten.',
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
    introHeading: 'Reng Asimetris KENCANA',
    introDescription:
      'Dirancang sebagai komponen pendukung rangka atap dengan bentuk asimetris yang memberikan tumpuan lebih stabil untuk pemasangan genteng. Desain presisinya membantu menjaga posisi genteng tetap rapi dan memperkuat struktur atap.',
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

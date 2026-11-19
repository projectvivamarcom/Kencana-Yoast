import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface RoofingCategoryCard {
  id: string
  title: string
  href: string
  image: string
  alt: string
  description: string
}

export interface RoofingProjectBannerData {
  title: string
  tagline: string
  description: string
  href: string
  image: string
  alt: string
}

export interface RoofingSolutionItem {
  id: string
  title: string
  tagline: string
  description: string
  href: string
  image: string
  badge: string
}

export const useRoofingWallingProducts = () => {
  const { locale } = useI18n()

  const categoryCards = computed<RoofingCategoryCard[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'atap',
        title: isEn ? 'Roofing' : 'Atap',
        href: '/produk-roofing-wailling-atap/',
        image: '/assets/roofing-walling/Group-48096732.png',
        alt: isEn ? 'Kencana Light Steel Roofing Products' : 'Produk Atap Baja Ringan Kencana',
        description: isEn
          ? 'SNI-certified Zinc-Aluminium coated steel roofing solutions that are sturdy, leak-proof, resistant to extreme weather, and corrosion-resistant for residential and industrial buildings.'
          : 'Solusi atap baja lapis Zinc-Aluminium berstandar SNI yang kokoh, anti bocor, tahan cuaca ekstrem, dan tahan karat untuk hunian maupun bangunan industri.'
      },
      {
        id: 'genteng',
        title: isEn ? 'Metal Tile' : 'Genteng',
        href: '/sub-produk-roofing-wailling-genteng/',
        image: '/assets/roofing-walling/Group-48096733-1.png',
        alt: isEn ? 'Kencana Metal Tile Products' : 'Produk Genteng Metal Kencana',
        description: isEn
          ? 'Innovative lightweight, aesthetic, and high-precision metal tiles with thermal protection and superior corrosion resistance.'
          : 'Genteng metal inovatif berbobot ringan, estetis, dan presisi tinggi dengan perlindungan termal serta ketahanan superior terhadap korosi.'
      },
      {
        id: 'aksesoris',
        title: isEn ? 'Accessories' : 'Aksesoris',
        href: '/sub-produk-roofing-wailling-aksesoris/',
        image: '/assets/roofing-walling/Group-48096614-1.png',
        alt: isEn ? 'Kencana Roofing Accessory Products' : 'Produk Aksesoris Roofing Kencana',
        description: isEn
          ? 'Complementary components for roofing and wall cladding systems including ridge caps, flashings, gutters, insulation, and high-grade fasteners.'
          : 'Komponen pelengkap sistem penutup atap dan dinding meliputi nok, flashing, talang air, insulasi, dan sekrup pengikat bermutu tinggi.'
      }
    ]
  })

  const projectBanner = computed<RoofingProjectBannerData>(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn ? 'Project References' : 'Referensi Proyek',
      tagline: isEn ? 'Portfolio & Architectural Inspiration' : 'Portofolio & Inspirasi Arsitektur',
      description: isEn
        ? 'Explore various implementations of KENCANA Roofing & Walling products across residential projects, commercial facilities, warehouses, to leading industrial areas throughout Indonesia.'
        : 'Eksplorasi ragam implementasi produk Roofing & Walling KENCANA pada berbagai proyek residensial, fasilitas komersial, pergudangan, hingga kawasan industri terkemuka di seluruh Indonesia.',
      href: '/proyek-kencana',
      image: '/assets/roofing-walling/Mask-group-1.png',
      alt: isEn ? 'Kencana Roofing & Walling Project Reference' : 'Referensi Proyek Roofing & Walling Kencana'
    }
  })

  const solutionItems = computed<RoofingSolutionItem[]>(() => {
    const isEn = locale.value === 'en'
    return [
      {
        id: 'limasan',
        title: isEn ? 'Hip & Pyramid Roof Shapes' : 'Bentuk Atap Limasan & Perisai',
        tagline: isEn ? 'Building Characteristics & Design' : 'Karakteristik & Desain Bangunan',
        description: isEn
          ? 'Understanding pitch slope differences, rainwater drainage efficiency, and structural aesthetics of hip versus pyramid roofs for tropical climates.'
          : 'Memahami perbedaan sudut kemiringan, efisiensi aliran air hujan, dan estetika struktur atap limasan versus perisai untuk iklim tropis Indonesia.',
        href: '/berita/atap-perisai-dan-limas-itu-berbeda-mending-pilih-mana',
        image: '/assets/roofing-walling/Bentuk-Atap-Limasan-dok.-Instagram.com-@dougsibb.jpg',
        badge: isEn ? 'Roof Design' : 'Desain Atap'
      },
      {
        id: 'genteng-metal',
        title: isEn ? 'Sand-Coated Metal Tile Care' : 'Perawatan Genteng Metal Pasir',
        tagline: isEn ? 'Durability & Sound Dampening' : 'Ketahanan & Peredam Suara',
        description: isEn
          ? 'Practical tips for maintaining sand granular coating to keep it clean, moss-free, and preserve heat and rain noise dampening longevity.'
          : 'Tips praktis menjaga lapisan butiran pasir genteng metal agar tetap bersih, bebas lumut, dan mempertahankan daya redam panas serta suara hujan lebih awet.',
        href: '/berita/genteng-metal-pasir-gampang-lumutan-begini-cara-merawatnya-agar-lebih-awet',
        image: '/assets/roofing-walling/kondisi-terkini-smkn-1-cileungsi-usai-atap-4-kelas-ambruk-31-siswa-jadi-korban-1757573866631_169.jpg',
        badge: isEn ? 'Maintenance' : 'Perawatan'
      },
      {
        id: 'rangka-baja',
        title: isEn ? 'Steel Truss & Tile Load' : 'Rangka Baja & Beban Genteng',
        tagline: isEn ? 'Guaranteed Structural Safety' : 'Keamanan Struktur Terjamin',
        description: isEn
          ? 'Dead and live load calculations when integrating roof coverings with BjLAS G550 light steel trusses for sturdy construction free of collapse risk.'
          : 'Perhitungan beban mati dan hidup saat mengintegrasikan penutup atap dengan rangka baja ringan BjLAS G550 agar konstruksi kokoh dan bebas risiko ambruk.',
        href: '/berita/rangka-baja-ringan-feat-atap-genteng-tanah-liat-apakah-cocok',
        image: '/assets/roofing-walling/PICT0374-768x577-1.jpg',
        badge: isEn ? 'Structural Safety' : 'Keamanan Struktur'
      },
      {
        id: 'anti-karat',
        title: isEn ? 'Zinium Anti-Corrosion Protection' : 'Perlindungan Anti Karat Zinium',
        tagline: isEn ? 'Long-Term Durability' : 'Durabilitas Jangka Panjang',
        description: isEn
          ? 'SNI-standard pure Zinc-Aluminium alloy technology locking the steel core against corrosion, acid rain, and environmental pollution exposure.'
          : 'Teknologi paduan Zinc-Aluminium murni berstandar SNI yang mengunci baja inti dari bahaya korosi, asam hujan, dan paparan polusi lingkungan.',
        href: '/berita/benarkah-baja-ringan-itu-anti-karat',
        image: '/assets/roofing-walling/WhatsApp-Image-2026-03-25-at-10.04.32-1.jpeg',
        badge: isEn ? 'Zinium Quality' : 'Mutu Zinium'
      },
      {
        id: 'ventilasi',
        title: isEn ? 'Roof Ventilation System' : 'Sistem Ventilasi Atap',
        tagline: isEn ? 'Energy Efficiency & Cool Temperature' : 'Efisiensi Energi & Suhu Sejuk',
        description: isEn
          ? 'Integration of turbine ventilators and roof air gaps to exhaust excess hot air, maintain stable humidity, and save cooling energy.'
          : 'Integrasi ventilator turbin dan celah udara atap untuk membuang udara panas berlebih, menjaga kelembaban stabil, dan menghemat konsumsi energi pendingin ruang.',
        href: '/berita/bagaimana-cara-kerja-turbin-ventilator',
        image: '/assets/roofing-walling/metallic-ventilation-system-768x577-1.jpg',
        badge: isEn ? 'Air Ventilation' : 'Ventilasi Udara'
      }
    ]
  })

  const seoData = computed(() => {
    const isEn = locale.value === 'en'
    return {
      title: isEn
        ? 'Roofing & Walling Products - Kencana Light Steel Specialist'
        : 'Produk Roofing & Walling - Kencana Ahlinya Baja Ringan',
      description: isEn
        ? 'High-quality roof coverings, metal tiles, and wall accessories from KENCANA. Strong, corrosion-resistant, leak-proof, and designed for tropical climates.'
        : 'Solusi penutup atap, genteng metal, dan aksesoris dinding berkualitas tinggi dari KENCANA. Kuat, tahan karat, anti bocor, dan dirancang untuk iklim tropis Indonesia.',
      ogImage: '/assets/roofing-walling/Group-48096732.png'
    }
  })

  return {
    categoryCards,
    projectBanner,
    solutionItems,
    seoData
  }
}

import type { Tag } from '../types/tag.types'

const FIRST_20_TAGS: Tag[] = [
  { id: 1, name: 'Ahlinya Baja Ringan', slug: 'ahlinya-baja-ringan', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 2, name: 'Aluminium', slug: 'aluminium', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 3, name: 'Aluminium Foil', slug: 'aluminium-foil', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 4, name: 'Aplikator Baja Ringan', slug: 'aplikator-baja-ringan', count: 4, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 5, name: 'ARCH', slug: 'arch', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 6, name: 'Asbestosis', slug: 'asbestosis', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 7, name: 'Atap', slug: 'atap', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 8, name: 'Atap Asbes', slug: 'atap-asbes', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 9, name: 'Atap Baja Ringan', slug: 'atap-baja-ringan', count: 21, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 10, name: 'Atap Baja Ringan KENCANA', slug: 'atap-baja-ringan-kencana', count: 5, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 11, name: 'Atap Bocor', slug: 'atap-bocor', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 12, name: 'Atap Datar', slug: 'atap-datar', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 13, name: 'Atap Gelombang', slug: 'atap-gelombang', count: 2, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 14, name: 'Atap Gelombang Bulat', slug: 'atap-gelombang-bulat', count: 2, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 15, name: 'Atap Kencana', slug: 'atap-kencana', count: 3, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 16, name: 'Atap KR5 Rocky KENCANA', slug: 'atap-kr5-rocky-kencana', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 17, name: 'Atap Limas', slug: 'atap-limas', count: 2, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 18, name: 'Atap Pasir', slug: 'atap-pasir', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 19, name: 'Atap Pelana', slug: 'atap-pelana', count: 7, seoScore: 'poor', readabilityScore: 'na', cornerstone: false },
  { id: 20, name: 'Atap Perisai', slug: 'atap-perisai', count: 1, seoScore: 'poor', readabilityScore: 'na', cornerstone: false }
]

const ADDITIONAL_TAG_NAMES = [
  'Atap Rumah', 'Atap Seng', 'Atap Spandek', 'Atap Tingkat', 'Baja Galvalum',
  'Baja Ringan Anti Karat', 'Baja Ringan Murah', 'Baja Ringan SNI', 'Baja Ringan Surabaya', 'Baja Ringan Terbaik',
  'Bangun Rumah', 'Baut Atap', 'Baut Baja Ringan', 'Baut Roofing', 'Besi Beton',
  'Besi Hollow', 'Besi Hollow Galvanis', 'Besi WF', 'Bongkar Pasang Atap', 'Brosur Kencana',
  'Canal C', 'Canal C 75', 'Canal C Kencana', 'Cat Anti Bocor', 'Cat Atap',
  'Colorbond', 'Dak Beton', 'Desain Atap Rumah', 'Distributor Kencana', 'Dynabolt Kencana',
  'Eco Friendly Roofing', 'Fabrikasi Baja', 'Fasade Bangunan', 'Fastener Roofing', 'Flashing Atap',
  'Floordeck 0.75', 'Floordeck Kencana', 'Galvalume Sheet', 'Galvalume SNI', 'Galvanis Celup',
  'Genteng Asbes', 'Genteng Beton', 'Genteng Keramik', 'Genteng Metal', 'Genteng Metal Pasir',
  'Genteng Minimalis', 'Genteng Sirap', 'Green Building', 'Gudang Baja', 'Gudang Kencana',
  'Gypsum Board', 'Gypsum Rangka', 'Harga Atap Spandek', 'Harga Baja Ringan', 'Harga Reng Kencana',
  'Hollow 2x4', 'Hollow 4x4', 'Hollow Galvanis', 'Hollow Gypsum', 'Hollow Plafon',
  'Inovasi Baja Ringan', 'Insulasi Alumunium', 'Insulasi Panas', 'Insulasi Suara', 'Instalasi Rangka Atap',
  'Interior Modern', 'Investasi Bangunan', 'Jasa Pasang Baja Ringan', 'Jendela Aluminium', 'Jurang Atap',
  'Kanal C 0.75', 'Kanal C Kencana', 'Kanal U', 'Katalog Kencana', 'Kekuatan Baja Ringan',
  'Kencana Truss C75', 'Kencana Truss Reng', 'Ketebalan Baja Ringan', 'Knock Down Truss', 'Koleksi Atap Kencana',
  'Konstruksi Atap Baja', 'Konstruksi Bangunan Modern', 'Konstruksi Cepat', 'Konstruksi Gudang', 'Konstruksi Pabrik',
  'Lapisan Seng Aluminium', 'Lem Atap', 'Lisplang GRC', 'Lisplang Minimalis', 'Material Berkualitas',
  'Material Konstruksi', 'Material SNI', 'Nok Atap', 'Nok Genteng', 'Nok Pasir',
  'Overstek Atap', 'Pabrik Baja Ringan', 'Panel Surya Atap', 'Papan Gypsum', 'Partisi Ruangan',
  'Pemasangan Kencana Truss', 'Penutup Atap', 'Perawatan Atap', 'Pipa Kotak Galvanis', 'Plafon Akustik',
  'Plafon Drop Ceiling', 'Plafon Gypsum Elegan', 'Plafon PVC Minimalis', 'Plat Strip', 'Poliuretan Atap',
  'Presisi Baja', 'Profil Baja Ringan', 'Proyek Perumahan', 'Rangka Atap Baja Ringan', 'Rangka Atap Dome',
  'Rangka Atap Joglo', 'Rangka Atap Lengkung', 'Rangka Atap Spandek', 'Rangka Plafon Holo', 'Reng 0.45',
  'Reng Asimetris', 'Reng Baja Kencana', 'Renovasi Atap', 'Renovasi Rumah', 'Residential Roofing',
  'Roof Insulation', 'Roof Truss System', 'Screw Fastener', 'Screw Self Drilling', 'Seng Gelombang Galvalum',
  'Seng Talang', 'Sertifikasi SNI Kencana', 'Simulasi Biaya Atap', 'Sistem Drainase Atap', 'Smart Roofing',
  'Spandek Bening', 'Spandek Lengkung', 'Spandek Peredam', 'Spandek Warna', 'Spesifikasi Kencana Truss',
  'Struktur Atap Kayu vs Baja', 'Struktur Baja Ringan', 'Surabaya Properti', 'Talang Jurai', 'Talang U Kencana',
  'Teknologi Roll Forming', 'Tips Memilih Rangka Atap', 'Tips Merawat Baja Ringan', 'Truss Kencana Premium', 'Underlayment Atap',
  'Ventilasi Atap', 'Wall Angle Kencana', 'Waterproofing Atap', 'Wiremesh M6', 'Zinc Aluminium Coated'
]

// Generate up to 313 tags to match the exact total in the screenshot
export function getInitialTags(): Tag[] {
  const tags: Tag[] = [...FIRST_20_TAGS]
  let currentId = 21

  for (let i = 0; i < ADDITIONAL_TAG_NAMES.length && tags.length < 313; i++) {
    const name = ADDITIONAL_TAG_NAMES[i]
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const count = (i % 7) + 1
    tags.push({
      id: currentId++,
      name,
      slug,
      count,
      seoScore: 'poor',
      readabilityScore: 'na',
      cornerstone: false
    })
  }

  // If still under 313, supplement with numbered variants
  while (tags.length < 313) {
    const idx = tags.length + 1
    tags.push({
      id: currentId++,
      name: `Material Baja ${idx}`,
      slug: `material-baja-${idx}`,
      count: (idx % 5) + 1,
      seoScore: 'poor',
      readabilityScore: 'na',
      cornerstone: false
    })
  }

  return tags
}

export const INITIAL_TAGS: Tag[] = getInitialTags()


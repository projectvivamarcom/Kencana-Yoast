import type { ColorSwatchItem } from '~/types/product'

/**
 * Official Zinium Color Coated swatches for KENCANA Roofing & Walling products.
 * Exact 1:1 mapping with KATALOG KENCANA 2026:
 * Pilihan Warna:
 * 1. Biru Bromo
 * 2. Merah Merapi
 * 3. Merah Carita
 * 4. Netral
 * 5. Hijau Borneo
 * 6. Coklat Bengkalis
 * 7. Hitam Rumbai
 */
export const getZiniumColorSwatches = (): ColorSwatchItem[] => [
  {
    id: 'biru-bromo',
    name: 'Biru Bromo',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Color Coated Royal Blue'
  },
  {
    id: 'merah-merapi',
    name: 'Merah Merapi',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    description: 'Color Coated Crimson Red'
  },
  {
    id: 'merah-carita',
    name: 'Merah Carita',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    description: 'Color Coated Scarlet Red'
  },
  {
    id: 'netral-zinium',
    name: 'Netral',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    description: 'Zinium Natural Spangle (Netral)'
  },
  {
    id: 'hijau-borneo',
    name: 'Hijau Borneo',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    description: 'Color Coated Emerald Green'
  },
  {
    id: 'coklat-bengkalis',
    name: 'Coklat Bengkalis',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    description: 'Color Coated Brown'
  },
  {
    id: 'hitam-rumbai',
    name: 'Hitam Rumbai',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    description: 'Color Coated Slate / Charcoal'
  }
]

/**
 * Official Color swatches for Genteng Rocky (KATALOG KENCANA 2026 Hal. 22).
 * Strictly 6 colors with natural stone granule coating:
 * Netral is EXCLUDED because Genteng Rocky is fully coated with colored stone granules.
 */
export const getRockyColorSwatches = (): ColorSwatchItem[] => [
  {
    id: 'biru-bromo',
    name: 'Biru Bromo',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Taburan Pasir Batu Alam Biru Bromo'
  },
  {
    id: 'merah-merapi',
    name: 'Merah Merapi',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    description: 'Taburan Pasir Batu Alam Merah Merapi'
  },
  {
    id: 'merah-carita',
    name: 'Merah Carita',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    description: 'Taburan Pasir Batu Alam Merah Carita'
  },
  {
    id: 'hijau-borneo',
    name: 'Hijau Borneo',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    description: 'Taburan Pasir Batu Alam Hijau Borneo'
  },
  {
    id: 'coklat-bengkalis',
    name: 'Coklat Bengkalis',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    description: 'Taburan Pasir Batu Alam Coklat Bengkalis'
  },
  {
    id: 'hitam-rumbai',
    name: 'Hitam Rumbai',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    description: 'Taburan Pasir Batu Alam Hitam Rumbai'
  }
]

/**
 * Standard unpainted/natural swatches for structural products (Baja Ringan, Floordeck, Hollow, Furing, dll.)
 * Strictly matching KATALOG KENCANA 2026 where structural products do not have painted color variants.
 */
export const getStructuralNetralSwatches = (
  variant: 'zinium' | 'black-steel' | 'wf-steel' = 'zinium'
): ColorSwatchItem[] => {
  if (variant === 'black-steel') {
    return [
      {
        id: 'hitam-baja',
        name: 'Hitam',
        bgPattern: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
        maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
        description: 'Baja Hitam Natural (Unpainted Black Steel)'
      }
    ]
  }
  if (variant === 'wf-steel') {
    return [
      {
        id: 'abu-abu-wf',
        name: 'Abu-abu (Baja WF)',
        bgPattern: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
        maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
        description: 'Baja WF Profil Struktural (Hot Rolled Steel)'
      }
    ]
  }
  return [
    {
      id: 'netral-zinium',
      name: 'Netral',
      bgPattern: '/assets/struktural/warna-kanal-c.png',
      maskImage: '/assets/struktural/warna-kanal-c.png',
      description: 'Warna standar Zinium Galvalum KENCANA (Netral)'
    }
  ]
}

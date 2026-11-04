import type { ColorSwatchItem } from '~/types/product'

/**
 * Official Zinium Color Coated swatches for KENCANA Roofing products.
 * Exact 1:1 mapping with verified image files and text labels:
 * - Mask-group-5-1: Biru Bromo (Blue)
 * - Mask-group-4-3: Hijau Borneo (Green)
 * - Mask-group-2-5: Merah Merapi (Crimson Red)
 * - Mask-group-1-7: Merah Carita (Scarlet Red)
 * - Mask-group-1-8: Coklat Bengkalis (Brown)
 * - Mask-group-7:   Hitam Rumbai (Charcoal Black)
 * - Mask-group-1-5: Netral (Silver Galvanized)
 */
export const getZiniumColorSwatches = (): ColorSwatchItem[] => [
  {
    id: 'biru-bromo',
    name: 'Biru Bromo',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-bromo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Color Coated Royal Blue'
  },
  {
    id: 'hijau-borneo',
    name: 'Hijau Borneo',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hijau-borneo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    description: 'Color Coated Emerald Green'
  },
  {
    id: 'merah-merapi',
    name: 'Merah Merapi',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-merapi.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    description: 'Color Coated Crimson Red'
  },
  {
    id: 'merah-carita',
    name: 'Merah Carita',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-carita.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    description: 'Color Coated Scarlet Red'
  },
  {
    id: 'coklat-bengkalis',
    name: 'Coklat Bengkalis',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-coklat-bengkalis.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    description: 'Color Coated Brown'
  },
  {
    id: 'hitam-rumbai',
    name: 'Hitam Rumbai',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    description: 'Color Coated Slate / Charcoal'
  },
  {
    id: 'netral-zinium',
    name: 'Netral Zinium',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    description: 'Zinium Natural Spangle'
  }
]

/**
 * Official Neutral (Silver Zinium / Galvanized) swatch for structural and standard Zinium products
 * that are only available in a neutral finish.
 */
export const getNeutralColorSwatches = (): ColorSwatchItem[] => [
  {
    id: 'netral-zinium',
    name: 'Netral',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/struktural/swatch-netral.png',
    hex: '#CBD5E0',
    description: 'Warna Netral Alami Zinium KENCANA'
  }
]

/**
 * Official Stone-Coated (Taburan Pasir Batu Alam) swatches for Genteng Rocky.
 * Defaults to the signature Merah Merapi red granule.
 */
export const getGentengRockyColorSwatches = (): ColorSwatchItem[] => [
  {
    id: 'merah-merapi',
    name: 'Merah Merapi',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-merapi.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    description: 'Crimson Red / Merah Marun'
  },
  {
    id: 'merah-carita',
    name: 'Merah Carita',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-carita.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    description: 'Bright Scarlet Red'
  },
  {
    id: 'hijau-borneo',
    name: 'Hijau Borneo',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hijau-borneo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    description: 'Emerald Green'
  },
  {
    id: 'biru-bromo',
    name: 'Biru Bromo',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-bromo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Royal Blue'
  },
  {
    id: 'coklat-bengkalis',
    name: 'Coklat Bengkalis',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-coklat-bengkalis.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    description: 'Warm Chocolate Brown'
  },
  {
    id: 'biru-laut',
    name: 'Biru Laut',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-laut.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Cerulean / Sky Blue'
  },
  {
    id: 'netral-zinium',
    name: 'Netral Zinium',
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    description: 'Silver Galvanized / Abu-Abu'
  }
]


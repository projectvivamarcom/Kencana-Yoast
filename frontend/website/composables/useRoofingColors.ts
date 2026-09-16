import type { ColorSwatchItem } from '~/types/product'

/**
 * Official Zinium® Color Coated swatches for KENCANA Roofing products.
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
    bgPattern: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    description: 'Biru Bromo (Color Coated Royal Blue)'
  },
  {
    id: 'hijau-borneo',
    name: 'Hijau Borneo',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    description: 'Hijau Borneo (Color Coated Emerald Green)'
  },
  {
    id: 'merah-merapi',
    name: 'Merah Merapi',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    description: 'Merah Merapi (Color Coated Crimson Red)'
  },
  {
    id: 'merah-carita',
    name: 'Merah Carita',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    description: 'Merah Carita (Color Coated Scarlet Red)'
  },
  {
    id: 'coklat-bengkalis',
    name: 'Coklat Bengkalis',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    description: 'Coklat Bengkalis (Color Coated Brown)'
  },
  {
    id: 'hitam-rumbai',
    name: 'Hitam Rumbai',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    description: 'Hitam Rumbai (Color Coated Slate / Charcoal)'
  },
  {
    id: 'netral-zinium',
    name: 'Netral Zinium®',
    bgPattern: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    description: 'Zinium® Natural Spangle (Al-Zn Coated Steel)'
  }
]


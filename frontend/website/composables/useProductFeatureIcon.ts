export interface FeatureIconInput {
  id?: string
  title?: string
  description?: string
  icon?: string
  iconName?: string
}

export type FeatureLike = FeatureIconInput

// Exact guide titles mapped to their verified icon in assets/img/icon
const EXACT_TITLE_MAP: Record<string, string> = {
  // Guide 1
  'hemat beton hingga 18.31%': 'money-2 1 [Vectorized].png',
  'hemat beton': 'money-2 1 [Vectorized].png',
  'ekonomis': 'benefit 1 [Vectorized].png',
  'sistem tumpangan': 'Union.png',
  'dimensi dan ketebalan yang sesuai': '3d-printer (2) 1.png',
  'dapat dilas seperti cnp konvensional': 'welding-mask 1 [Vectorized].png',
  'dilapisi oleh zinc': 'overlay (1) 1.png',
  'kaku & rigid': 'collapse 1.png',
  'kaku dan rigid': 'collapse 1.png',
  'sistem sambungan anti rembes ketika pengecoran beton': 'leaking 1.png',
  'ringan dan praktis': 'practice 1.png',
  'dapat diaplikasikan untuk berbagai kebutuhan konstruksi dan dekoratif': 'building 1.png',
  'menahan luberan air beton cor': 'concrete 1.png',
  'zero waste bekisting dan irit perancah': 'house (1) 1.png',
  'tahan api': 'fire-prevention 1.png',
  'motif sirip pengaku sebagai connector': 'right 1.png',
  'motif sirip pengaku connector': 'right 1.png',
  'profil pengunci': 'Union-2.png',

  // Spring Clip Features
  'pemasangan lebih praktis': 'link 1.png',
  'more practical installation': 'link 1.png',
  'tahan berbagai cuaca': 'rain (1) 1.png',
  'weather resistant': 'rain (1) 1.png',
  'jepitan lebih rapat': 'collapse 1.png',
  'tighter clamping grip': 'collapse 1.png',
  'tighter clamp': 'collapse 1.png',
  'tahan karat dengan lapisan aluminium-zinc': 'shield (6) 1.png',
  'tahan karat dengan lapisan aluminium zinc': 'shield (6) 1.png',
  'rust-resistant with aluminium-zinc coating': 'shield (6) 1.png',

  // Kanal C & Reng Asimetris Features
  'material baja lapis zinc–aluminium': 'layer 1.png',
  'material baja lapis zinc-aluminium': 'layer 1.png',
  'material baja lapis zinc aluminium': 'layer 1.png',
  'zinc–aluminium coated steel material': 'layer 1.png',
  'zinc-aluminium coated steel material': 'layer 1.png',
  'tahan karat & rayap': 'shield (6) 1.png',
  'tahan karat dan rayap': 'shield (6) 1.png',
  'rust & termite resistant': 'shield (6) 1.png',
  'rust and termite resistant': 'shield (6) 1.png',
  'lebih hemat daripada kayu': 'money-2 1 [Vectorized].png',
  'more cost-effective than wood': 'money-2 1 [Vectorized].png',
  'free jasa konsultasi & estimasi perhitungan struktur rangka atap': 'software 1.png',
  'free jasa konsultasi & estimasi perhitungan rangka atap': 'software 1.png',
  'free roof truss structural consultation & calculation estimation': 'software 1.png',

  // Guide 2
  'pemasangan cepat & praktis': 'practice 1.png',
  'pemasangan cepat dan praktis': 'practice 1.png',
  'fast & practical installation': 'practice 1.png',
  'fast and practical installation': 'practice 1.png',
  'lebih ringan & hemat struktur': 'fabric 1.png',
  'lebih ringan dan hemat struktur': 'fabric 1.png',
  'lighter & structural savings': 'fabric 1.png',
  'lighter and structural savings': 'fabric 1.png',
  'anti bocor & tahan karat, tahan panas, redam suara': 'shield (6) 1.png',
  'anti bocor & tahan karat': 'shield (6) 1.png',
  'anti-leak & rust-resistant, heat-resistant, sound-dampening': 'shield (6) 1.png',
  'hemat biaya pemasangan & biaya konstruksi rangka atap hingga 50%': 'money-2 1 [Vectorized].png',
  'hemat biaya pemasangan & biaya konstruksi rangka atap': 'money-2 1 [Vectorized].png',
  'save installation & roof truss construction costs up to 50%': 'money-2 1 [Vectorized].png',
  'kuat & tahan lama': 'courage 1 [Vectorized].png',
  'tahan kelembapan tinggi': 'rain (1) 1.png',
  'high moisture resistance': 'rain (1) 1.png',
  'kuat dan tahan lama': 'courage 1 [Vectorized].png',
  'sejuk dan tahan terhadap sinar matahari': 'cool 1.png',
  'desain 9 gelombang': 'water-waves 1 [Vectorized].png',
  'bisa dilengkung dengan sudut sesuai pesanan': 'corner 1.png',
  'pemasangan lebih praktis & cepat': 'practice 1.png',
  'pemasangan praktis & cepat': 'practice 1.png',
  'pemasangan praktis dan cepat': 'practice 1.png',
  'cegah tampias hujan': 'leaking 1.png',
  'practical & fast installation': 'practice 1.png',
  'practical and fast installation': 'practice 1.png',
  'prevents rain splash': 'leaking 1.png',
  'pemasangan lebih praktis dan cepat': 'practice 1.png',
  'pengikat tersembunyi': 'no-vision 1.png',
  'tahan bocor': 'rain (1) 1.png',
  'tahan terhadap kebocoran': 'rain (1) 1.png',
  'menahan beban angin yang cukup kuat': 'wind-shield 1.png',
  'menahan beban angin kuat': 'wind-shield 1.png',
  'menahan beban angin': 'wind-shield 1.png',
  'sesuai untuk bentang lebar': 'warehouse 1.png',
  'mudah dipasang': 'setting 1.png',
  'ringan & mudah dipasang': 'fabric 1.png',
  'ringan dan mudah dipasang': 'fabric 1.png',
  'fasilitas roll on site (ros)': 'rolling 1.png',
  'fasilitas roll on site': 'rolling 1.png',
  'roll on site': 'rolling 1.png',
  'daya tampung curah hujan tinggi': 'rain (3) 1.png',
  'dapat melengkung': 'asbestos 1 [Vectorized].png',
  'daya tampung air lebih besar': 'rain (3) 1.png',
  'sistem tali air pengaman': 'stack 1.png',
  'tidak mengalami pelubangan (boltless)': 'nut-bolt 1 [Vectorized].png',
  'tidak mengalami pelubangan ( boltless )': 'nut-bolt 1 [Vectorized].png',
  'tidak mengalami pelubangan': 'nut-bolt 1 [Vectorized].png',
  'ketahanan super': 'courage 1 [Vectorized].png',
  'mengurangi biaya perawatan atap': 'money 1.png',

  // Guide 3
  'produk sudah mendapatkan rekomendasi haki': 'certificate 1.png',
  'terdapat lubang support': 'hole 1.png',
  'tersedia lubang support': 'hole 1.png',
  'lebih praktis dan tahan lama': 'practice 1.png',
  'bahan yang ringan': 'fabric 1.png',
  'spangle/bunga baja nampak jelas': 'pattern-2 1 [Vectorized].png',
  'tampilan estetik': 'star 1.png',
  'material berkualitas tinggi': 'coil (1) 1.png',
  'memiliki uji kekuatan tarik (lab)': 'test-tubes 1 [Vectorized].png',
  'tahan cuaca ekstrem': 'weather-warning 1.png',
  'tampilan profesional': 'premium-quality 1 [Vectorized].png',
  'profil memiliki rusuk pengaku': 'silhouette 1 [Vectorized].png',
  'kualitas premium': 'premium-quality 1 [Vectorized].png',
  'memiliki software maxicad': 'software 1.png',
  'penyambungan': 'link 1.png',
  'ketebalan dan az pasti terjamin': 'thickness 1 [Vectorized].png',
  'presisi tinggi': 'measure 1 [Vectorized].png',
  'plastik tidak rusak': 'textile 1.png',

  // Guide 4
  'tidak perlu dicat': 'paint 1.png',
  'anti jamur & rayap': 'bug_690870 1 [Vectorized].png',
  'anti jamur dan rayap': 'bug_690870 1 [Vectorized].png',
  'biaya pemasangan lebih efisien': 'money 1.png',
  'dirancang untuk memperoleh sistem sirkulasi udara yang baik': 'air-conditioner 1.png',
  'pengaturan cahaya': 'brightness-2 1 [Vectorized].png',
  'panjang sesuai pesanan': 'width 1.png',
  'panjang sesuai kebutuhan': 'width 1.png',
  'desain meminimalkan tampias air hujan': 'leaking 1.png',
  'efisiensi energi': 'energy-saving 1.png',
  'umur pakai lebih lama': 'on-time 1.png',
  'bahan yang berkualitas': 'layer 1.png',
  'tersedia varian warna': 'art 1.png',
  'tahan karat': 'shield (6) 1.png',
  'estetika': 'star 1.png',
  'penghalang visual': 'witness 1.png',
  'desain minimalis dan estetik': 'house 1.png',
  'sambungan yang tertutup dan rapi': 'overlay (1) 1.png',
  'minim perawatan': 'technical-support 1.png',
  'bebas perawatan': 'healthcare 1.png',
  'sirkulasi udara': 'air-conditioner 1.png',
  'anti rayap': 'bug_690870 1 [Vectorized].png',
  'awet': 'shield (6) 1.png',
  'pemasangan praktis': 'practice 1.png',
  'durable': 'shield (6) 1.png',
  'durable & long-lasting': 'shield (6) 1.png',
  'practical installation': 'practice 1.png',

  // Live website variations & additional items
  'sesuai untuk bentangan lebar': 'warehouse 1.png',
  'pemasangan mudah': 'setting 1.png',
  'pemasangan cepat': 'practice 1.png',
  'mudah cepat': 'practice 1.png',
  'ukuran sesuai permintaan': 'width 1.png',
  'ukuran custom': 'width 1.png',
  'custom size': 'width 1.png',
  'jarak dan panjuang sesuai pesanan': 'width 1.png',
  'jarak dan panjang sesuai pesanan': 'width 1.png',
  'beragam pilihan warna': 'art 1.png',
  'pilihan warna beragam': 'art 1.png',
  'sudut siku pipa': 'corner (1) 1.png',
  'tahan korosi karena dilapisi dengan bahan zinc': 'benefit 1 [Vectorized].png',
  'anti karat dan tahan lama': 'benefit 1 [Vectorized].png',
  'tahan korosi': 'benefit 1 [Vectorized].png',
  'sudah memenuhi standart sii': 'certificate 1.png',
  'material g.550 (tensile strength)': 'courage 1 [Vectorized].png',
  'desain atap gelombang': 'water-waves 1 [Vectorized].png',
  'efisiensi biaya dan waktu': 'money 1.png',
  'fleksibilitas desain': 'setting 1.png',
  'ringan namun kuat': 'fabric 1.png',
  'harga yang terjangkau': 'money 1.png',
  'desain minimalis dan modern': 'house 1.png',
  'tanpa pengecatan ulang': 'paint 1.png',
  'tanpa pengecetan ulang': 'paint 1.png',

  // English variants
  'strong & durable': 'courage 1 [Vectorized].png',
  'strong and durable': 'courage 1 [Vectorized].png',
  'termite resistant': 'bug_690870 1 [Vectorized].png',
  'custom size upon request': 'width 1.png',
  'custom sizes upon request': 'width 1.png',
  'minimalist & modern design': 'house 1.png',
  'minimalist and modern design': 'house 1.png',
  'more practical & faster installation': 'practice 1.png',
  'more practical and faster installation': 'practice 1.png',
  'low maintenance': 'technical-support 1.png',
  'no painting required': 'paint 1.png',
  'rust resistant': 'shield (6) 1.png',
  'high wind load resistance': 'wind-shield 1.png'
}

// Old /assets/icons/ paths mapping
const OLD_ICON_PATHS_MAP: Record<string, string> = {
  '/assets/icons/1.png': 'practice 1.png',
  '/assets/icons/2.png': 'money 1.png',
  '/assets/icons/3.png': 'width 1.png',
  '/assets/icons/4.png': 'on-time 1.png',
  '/assets/icons/5.png': 'healthcare 1.png',
  '/assets/icons/6.png': 'paint 1.png',
  '/assets/icons/7.png': 'bug_690870 1 [Vectorized].png',
  '/assets/icons/8.png': 'benefit 1 [Vectorized].png',
  '/assets/icons/9.png': 'overlay (1) 1.png',
  '/assets/img/icon-termite.png': 'bug_690870 1 [Vectorized].png'
}

// Lucide icon name fallback to standardized icon from the guide
const LUCIDE_ICON_MAP: Record<string, string> = {
  shieldcheck: 'benefit 1 [Vectorized].png',
  droplets: 'rain (1) 1.png',
  lock: 'nut-bolt 1 [Vectorized].png',
  wind: 'wind-shield 1.png',
  coins: 'money 1.png',
  zap: 'energy-saving 1.png',
  layers: 'overlay (1) 1.png',
  truck: 'rolling 1.png',
  eyeoff: 'no-vision 1.png',
  maximize2: 'width 1.png',
  minimize2: 'width 1.png',
  scale: 'money 1.png',
  ruler: 'measure 1 [Vectorized].png',
  building2: 'house 1.png',
  umbrella: 'rain (1) 1.png',
  checkcircle2: 'setting 1.png',
  sparkles: 'star 1.png',
  award: 'premium-quality 1 [Vectorized].png',
  wrench: 'setting 1.png',
  sun: 'brightness-2 1 [Vectorized].png',
  sunmedium: 'brightness-2 1 [Vectorized].png',
  feather: 'fabric 1.png',
  activity: 'courage 1 [Vectorized].png',
  flame: 'fire-prevention 1.png',
  anchor: 'right 1.png',
  link2: 'link 1.png',
  clock: 'on-time 1.png',
  paintbucket: 'paint 1.png',
  settings2: 'setting 1.png',
  palette: 'art 1.png'
}

const FALLBACK_ICONS = [
  'courage 1 [Vectorized].png',
  'setting 1.png',
  'star 1.png',
  'benefit 1 [Vectorized].png',
  'overlay (1) 1.png',
  'measure 1 [Vectorized].png',
  'fabric 1.png',
  'width 1.png'
]

function hasWord(pattern: string, text: string): boolean {
  return new RegExp(`\\b${pattern}\\b`, 'i').test(text)
}

/**
 * Resolves any product feature (from composable or page) into the standardized
 * icon image path in `/assets/img/icon/...` according to the 4 reference guide sheets.
 */
export function resolveFeatureIconFilename(
  title?: string,
  iconOrName?: string,
  fallbackIdx = 0
): string {
  const t = (title || '').toLowerCase().trim()
  const rawIcon = (iconOrName || '').trim()
  const ic = rawIcon.toLowerCase()

  // 1. Exact title match from reference guides
  if (EXACT_TITLE_MAP[t]) {
    return EXACT_TITLE_MAP[t]
  }

  // 2. Direct path already pointing to /assets/img/icon/
  if (rawIcon.includes('/assets/img/icon/')) {
    const filename = rawIcon.split('/assets/img/icon/').pop()
    if (filename) {
      if (filename === 'shield (6) 1.png' && (t.includes('angin') || t.includes('wind'))) {
        return 'wind-shield 1.png'
      }
      return filename
    }
  }

  // 3. Map old icon paths
  if (OLD_ICON_PATHS_MAP[rawIcon]) {
    return OLD_ICON_PATHS_MAP[rawIcon]
  }

  // 4. Keyword and concept matching based on the 4 reference sheets
  // --- Sheet 1: Struktural / Decking / Flooring ---
  if (t.includes('hemat beton')) return 'money-2 1 [Vectorized].png'
  if (t.includes('sirip pengaku') || hasWord('connector', t)) return 'right 1.png'
  if (t.includes('luberan air') || t.includes('beton cor') || t.includes('semen cor')) return 'concrete 1.png'
  if (t.includes('zero waste') || t.includes('bekisting') || t.includes('perancah')) return 'house (1) 1.png'
  if (hasWord('dilas', t) || hasWord('pengelasan', t) || hasWord('las', t)) return 'welding-mask 1 [Vectorized].png'
  if (t.includes('dilapisi') && t.includes('zinc')) return 'overlay (1) 1.png'
  if (t.includes('kaku') && t.includes('rigid')) return 'collapse 1.png'
  if (t.includes('rembes') || t.includes('tampias')) return 'leaking 1.png'
  if (t.includes('tahan api') || hasWord('api', t)) return 'fire-prevention 1.png'
  if (t.includes('profil pengunci')) return 'Union-2.png'
  if (t.includes('dimensi dan ketebalan')) return '3d-printer (2) 1.png'

  // --- Sheet 2: Roofing / Walling / Genteng ---
  if (t.includes('9 gelombang') || t.includes('sembilan gelombang') || t.includes('gelombang bulat')) {
    return 'water-waves 1 [Vectorized].png'
  }
  if (t.includes('sejuk') || t.includes('sinar matahari') || t.includes('panas surya') || t.includes('thermal')) {
    return 'cool 1.png'
  }
  if (hasWord('lengkung', t) || hasWord('melengkung', t)) {
    if (t.includes('sudut') || t.includes('busur') || t.includes('pesanan')) return 'corner 1.png'
    return 'asbestos 1 [Vectorized].png'
  }
  if (
    t.includes('boltless') ||
    t.includes('tanpa pelubangan') ||
    t.includes('tidak mengalami pelubangan') ||
    t.includes('bebas lubang sekrup')
  ) {
    return 'nut-bolt 1 [Vectorized].png'
  }
  if (t.includes('roll on site') || hasWord('ros', t)) return 'rolling 1.png'
  if (t.includes('curah hujan') || t.includes('tampung air') || t.includes('aliran air') || t.includes('pembuangan air')) {
    return 'rain (3) 1.png'
  }
  if (t.includes('bentang lebar')) return 'warehouse 1.png'
  if (t.includes('tali air')) return 'stack 1.png'
  if (t.includes('beban angin') || t.includes('terpaan angin') || hasWord('angin', t)) return 'wind-shield 1.png'
  if (t.includes('tersembunyi') || t.includes('concealed')) return 'no-vision 1.png'
  if (t.includes('tumpangan') || t.includes('overlapping')) return 'Union-1.png'
  if (
    t.includes('bocor') ||
    t.includes('kebocoran') ||
    t.includes('kedap air') ||
    t.includes('alur kapiler') ||
    t.includes('alur pengaman')
  ) {
    return 'rain (1) 1.png'
  }
  if (t.includes('super') && t.includes('ketahanan')) return 'courage 1 [Vectorized].png'
  if (t.includes('biaya perawatan')) return 'money 1.png'

  // --- Sheet 3: Struktural / Rangka / Baja Berat / Quality ---
  if (hasWord('haki', t) || t.includes('rekomendasi haki')) return 'certificate 1.png'
  if (t.includes('lubang support') || hasWord('trekstang', t)) return 'hole 1.png'
  if (t.includes('spangle') || t.includes('bunga baja')) return 'pattern-2 1 [Vectorized].png'
  if (hasWord('koil', t) || hasWord('coil', t)) return 'coil (1) 1.png'
  if (hasWord('lab', t) || t.includes('kekuatan tarik') || t.includes('uji')) return 'test-tubes 1 [Vectorized].png'
  if (t.includes('cuaca')) return 'weather-warning 1.png'
  if (t.includes('profesional') || hasWord('premium', t)) return 'premium-quality 1 [Vectorized].png'
  if (t.includes('rusuk pengaku') || t.includes('penguat') || t.includes('garis penguat')) return 'silhouette 1 [Vectorized].png'
  if (t.includes('maxicad') || hasWord('software', t)) return 'software 1.png'
  if (t.includes('penyambungan') || t.includes('interlock')) return 'link 1.png'
  if (t.includes('az pasti') || (t.includes('ketebalan') && t.includes('terjamin')) || t.includes('tebal')) {
    return 'thickness 1 [Vectorized].png'
  }
  if (t.includes('presisi') || hasWord('akurasi', t)) return 'measure 1 [Vectorized].png'
  if (hasWord('plastik', t) || hasWord('uv', t)) return 'textile 1.png'

  // --- Sheet 4: Plafon, Louvre, Para-para, Dekoratif ---
  if (t.includes('tidak perlu dicat') || t.includes('tanpa pengecatan') || hasWord('dicat', t) || hasWord('cat', t)) {
    return 'paint 1.png'
  }
  if (t.includes('rayap') || t.includes('jamur')) return 'bug_690870 1 [Vectorized].png'
  if (t.includes('biaya') || t.includes('efisien') || t.includes('ekonomis') || t.includes('hemat')) {
    return 'money 1.png'
  }
  if (t.includes('sirkulasi') || t.includes('ventilasi') || t.includes('udara')) return 'air-conditioner 1.png'
  if (t.includes('cahaya')) return 'brightness-2 1 [Vectorized].png'
  if (
    t.includes('panjang sesuai') ||
    t.includes('sesuai pesanan') ||
    t.includes('sesuai kebutuhan') ||
    t.includes('dimensi') ||
    t.includes('lebar') ||
    t.includes('ukuran')
  ) {
    return 'width 1.png'
  }
  if (t.includes('energi') || hasWord('listrik', t)) return 'energy-saving 1.png'
  if (t.includes('umur pakai') || t.includes('tahan lama') || t.includes('jangka panjang')) return 'on-time 1.png'
  if (t.includes('varian warna') || t.includes('warna')) return 'art 1.png'
  if (t.includes('karat') || t.includes('korosi')) return 'benefit 1 [Vectorized].png'
  if (t.includes('sambungan yang tertutup') || t.includes('sambungan rapi')) return 'overlay (1) 1.png'
  if (t.includes('estetik') || t.includes('estetika') || t.includes('elegan') || t.includes('indah') || t.includes('rapi')) {
    return 'star 1.png'
  }
  if (t.includes('penghalang') || t.includes('visual')) return 'witness 1.png'
  if (t.includes('desain minimalis') || hasWord('fasad', t) || t.includes('rumah')) return 'house 1.png'
  if (t.includes('sambungan')) return 'overlay (1) 1.png'
  if (t.includes('minim perawatan')) return 'technical-support 1.png'
  if (t.includes('bebas perawatan') || t.includes('perawatan')) return 'healthcare 1.png'
  if (t.includes('praktis')) return 'practice 1.png'
  if (t.includes('ringan')) return 'fabric 1.png'
  if (t.includes('mudah') || t.includes('pasang') || t.includes('pemasangan') || t.includes('instalasi')) return 'setting 1.png'
  if (hasWord('sni', t) || t.includes('standar sni')) return 'certificate 1.png'
  if (
    t.includes('kuat') ||
    t.includes('kokoh') ||
    t.includes('kekuatan') ||
    t.includes('durabilitas') ||
    t.includes('tensile') ||
    t.includes('beban')
  ) {
    return 'courage 1 [Vectorized].png'
  }
  if (t.includes('material berkualitas') || t.includes('baja berkualitas') || t.includes('bahan yang berkualitas')) {
    return 'coil (1) 1.png'
  }

  // 5. Fallback via Lucide icon name if provided
  if (LUCIDE_ICON_MAP[ic]) {
    return LUCIDE_ICON_MAP[ic]
  }

  // 6. Final safety fallback from the standardized icon set
  return FALLBACK_ICONS[fallbackIdx % FALLBACK_ICONS.length]
}

/**
 * Returns the web-accessible URL for the standardized feature icon.
 */
export function getFeatureIconUrl(
  featureOrTitle?: FeatureLike | string,
  iconOrIndex?: string | number,
  fallbackIdx = 0
): string {
  let title = ''
  let iconName = ''
  let idx = 0

  if (typeof featureOrTitle === 'object' && featureOrTitle !== null) {
    title = featureOrTitle.title || ''
    iconName = featureOrTitle.icon || featureOrTitle.iconName || ''
    idx = typeof iconOrIndex === 'number' ? iconOrIndex : fallbackIdx
  } else if (typeof featureOrTitle === 'string') {
    title = featureOrTitle
    if (typeof iconOrIndex === 'string') {
      iconName = iconOrIndex
      idx = fallbackIdx
    } else if (typeof iconOrIndex === 'number') {
      idx = iconOrIndex
    }
  }

  const filename = resolveFeatureIconFilename(title, iconName, idx)
  return `/assets/img/icon/${filename}`
}

export const useProductFeatureIcon = () => {
  return {
    resolveFeatureIconFilename,
    getFeatureIconUrl
  }
}

export interface ProductTechItem {
  name?: string
  code?: string
  technicalImage?: string
  image?: string
  route?: string
  href?: string
}

interface ProductTechEntry {
  test: RegExp
  image: string
  route: string
}

export const PRODUCT_TECH_MAPPINGS: ProductTechEntry[] = [
  // Atap & Spandek - specific variant crops first
  { test: /ecoclip[-\s]?690/i, image: '/assets/roofing-walling/atap/ecoclip-690-tech.png', route: '/detail-produk-roofingwailing-atap-ecolip' },
  { test: /ecoclip[-\s]?1000/i, image: '/assets/roofing-walling/atap/ecoclip-1000-tech.png', route: '/detail-produk-roofingwailing-atap-ecolip' },
  { test: /ecospan[-\s]?750/i, image: '/assets/roofing-walling/atap/ecospan-750-tech.png', route: '/detail-produk-roofingwailing-atap-ecospan-7501000' },
  { test: /ecospan[-\s]?1000/i, image: '/assets/roofing-walling/atap/ecospan-1000-tech.png', route: '/detail-produk-roofingwailing-atap-ecospan-7501000' },
  { test: /lengkung[-\s]?750/i, image: '/assets/roofing-walling/atap/ecospan-750-tech.png', route: '/detail-produk-roofing-wailing-atap-atap-lengkung' },
  { test: /lengkung[-\s]?1000/i, image: '/assets/roofing-walling/atap/ecospan-1000-tech.png', route: '/detail-produk-roofing-wailing-atap-atap-lengkung' },
  { test: /kr[-\s]?9[-\s]?680|kr9/i, image: '/assets/roofing-walling/atap/kr9-680-tech.png', route: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930' },
  { test: /kr[-\s]?10[-\s]?760|kr10/i, image: '/assets/roofing-walling/atap/kr10-760-tech.png', route: '/detail-produk-roofing-wailing-atap-kr10-760' },
  { test: /kr[-\s]?12[-\s]?930|kr12/i, image: '/assets/roofing-walling/atap/kr12-930-tech.png', route: '/detail-produk-roofing-wailing-atap-kr12-930' },
  { test: /kr[-\s]?5[-\s]?750|kr5/i, image: '/assets/roofing-walling/atap/ecospan-750-tech.png', route: '/detail-produk-roofingwailing-atap-kr5-750' },
  { test: /ecospan/i, image: '/assets/roofing-walling/atap/ecospan-1000-tech.png', route: '/detail-produk-roofingwailing-atap-ecospan-7501000' },
  { test: /ecoclip/i, image: '/assets/roofing-walling/atap/ecoclip-690-tech.png', route: '/detail-produk-roofingwailing-atap-ecolip' },
  { test: /ecosnap/i, image: '/assets/roofing-walling/atap/spek-ecosnap1.png', route: '/detail-produk-roofing-wailing-atap-ecosnap' },
  { test: /econine/i, image: '/assets/roofing-walling/atap/Detail-Produk-Econine.png', route: '/detail-produk-roofingwailing-atap-econine' },
  { test: /ecotrim/i, image: '/assets/roofing-walling/atap/Detail-Produk-Ecotrim-1060.png', route: '/detail-produk-roofingwailing-atap-ecotrim-1060' },
  { test: /kr[-\s]?3/i, image: '/assets/roofing-walling/atap/Detail-Produk-KR3-760.png', route: '/detail-produk-roofingwailing-atap-kr3-760' },
  { test: /airclad/i, image: '/assets/roofing-walling/atap/Detail-Produk-Airclad.png', route: '/detail-produk-roofing-wailing-atap-airclad' },
  { test: /trimlock/i, image: '/assets/roofing-walling/atap/Detail-Produk-Trimlock.png', route: '/detail-produk-roofing-wailing-atap-trimlock' },
  { test: /gelombang[-\s]?bulat/i, image: '/assets/roofing-walling/atap/Detail-Produk-Gelombang-Bulat.png', route: '/detail-produk-roofingwailing-atap-gelombang-bulat' },
  { test: /upvc/i, image: '/assets/roofing-walling/atap/spek-upvc.png', route: '/detail-produk-roofingwailing-atap-upvc' },
  { test: /lengkung[-\s]?flora/i, image: '/assets/roofing-walling/atap/spek-atap-lengkung-flora.png', route: '/detail-produk-roofing-wailing-atap-lengkung-flora' },
  { test: /atap[-\s]?lengkung/i, image: '/assets/roofing-walling/atap/spek-atap-lengkung.png', route: '/detail-produk-roofing-wailing-atap-atap-lengkung' },

  // Genteng Metal
  { test: /cakra/i, image: '/assets/roofing-walling/genteng/spek-genteng-cakra.png', route: '/detail-produk-roofing-wailing-genteng-genteng-cakra' },
  { test: /klasik/i, image: '/assets/roofing-walling/genteng/spesifikasi-genteng-klasik.png', route: '/detail-produk-roofing-wailing-genteng-genteng-klasik' },
  { test: /rocky/i, image: '/assets/roofing-walling/genteng/spesifikasi-genteng-rocky.png', route: '/detail-produk-roofing-wailing-genteng-genteng-rocky' },
  { test: /tora[-\s]?tora/i, image: '/assets/roofing-walling/genteng/spek-genteng-tora-tora.png', route: '/detail-produk-roofing-wailing-genteng-genteng-tora-tora' },

  // Aksesoris Atap & Bubungan
  { test: /nok[-\s]?atap[-\s]?lengkung/i, image: '/assets/roofing-walling/aksesoris/spek-nok-atap-lengkung.png', route: '/detail-produk-roofing-wailing-aksesoris-atap-lengkung' },
  { test: /nok[-\s]?bulat/i, image: '/assets/roofing-walling/aksesoris/spek-nok-bulat.png', route: '/detail-produk-roofing-wailing-aksesoris-nokbulat' },
  { test: /nok[-\s]?cropping/i, image: '/assets/roofing-walling/aksesoris/spek-nok-cropping.png', route: '/detail-produk-roofing-wailing-aksesoris-nokcropping' },
  { test: /nok[-\s]?standar/i, image: '/assets/roofing-walling/aksesoris/spek-nok-standar.png', route: '/detail-produk-struktural-atap-nok-atap-standart' },
  { test: /nok[-\s]?genteng/i, image: '/assets/roofing-walling/aksesoris/spek-nok-genteng.png', route: '/detail-produk-struktural-atap-nok-genteng' },
  { test: /nok[-\s]?spc/i, image: '/assets/roofing-walling/aksesoris/spek-nok-spc.png', route: '/detail-produk-struktural-atap-nok-spc' },
  { test: /turbin/i, image: '/assets/roofing-walling/aksesoris/spek-turbin-ventilator.png', route: '/detail-produk-struktural-atap-turbin-ventilator' },

  // Struktural Rangka Atap, Rangka Baja & Baja Berat
  { test: /kanal[-\s]?c|truss/i, image: '/assets/struktural/spek-kanal-c-teknis.png', route: '/detail-produk-struktural-rangka-atap-kanal-c' },
  { test: /kanalum/i, image: '/assets/struktural/spek-kanalum-teknis.png', route: '/detail-produk-struktural-baja-berat-kanalum' },
  { test: /cnp/i, image: '/assets/struktural/spek-cnp-baja-hitam.png', route: '/detail-produk-struktural-baja-berat-cnp-baja-hitam' },
  { test: /reng/i, image: '/assets/struktural/spek-reng-asimetris.png', route: '/detail-produk-struktural-rangka-atap-reng' },
  { test: /shadow[-\s]?line/i, image: '/assets/struktural/spek-shadow-line.png', route: '/detail-produk-struktural-rangka-atap-shadow-line' },

  // Struktural Decking / Floordeck
  { test: /ecodeck[-\s]?nt/i, image: '/assets/struktural/spek-ecodeck-nt.png', route: '/detail-produk-struktural-struktural-decking-ecodeck-nt' },
  { test: /ecodeck/i, image: '/assets/struktural/spek-ecodeck-teknis.png', route: '/detail-produk-struktural-struktural-decking-ecodeck' },
  { test: /kf[-\s]?620/i, image: '/assets/struktural/spek-kf-620.png', route: '/detail-produk-struktural-struktural-decking-kf-620' },
  { test: /wire[-\s]?mesh/i, image: '/assets/struktural/spek-wiremesh.png', route: '/detail-produk-struktural-struktural-decking-wiremesh' },
  { test: /end[-\s]?stop/i, image: '/assets/struktural/spek-endstop.png', route: '/detail-produk-struktural-struktural-decking-endstop' },

  // Rangka Partisi & Plafon
  { test: /metal[-\s]?stud/i, image: '/assets/struktural/spek-metal-stud.png', route: '/detail-produk-struktural-rangka-partisi-metal-stud' },
  { test: /u[-\s]?runner/i, image: '/assets/struktural/spek-u-runner.png', route: '/detail-produk-struktural-rangka-partisi-urunner' },
  { test: /hollow/i, image: '/assets/struktural/spesifikasi-hollow-furing-sistem.jpg', route: '/detail-produk-struktural-rangka-plafon-hollow' },
  { test: /furing/i, image: '/assets/struktural/spesifikasi-hollow-furing-sistem.jpg', route: '/detail-produk-struktural-rangka-plafon-furing' },
  { test: /wall[-\s]?angle/i, image: '/assets/struktural/spesifikasi-hollow-furing-sistem.jpg', route: '/detail-produk-struktural-rangka-plafon-wall-angle' },

  // Lainnya
  { test: /pipa/i, image: '/assets/struktural/Group-48096809-2.png', route: '/detail-produk-struktural-pipa-galvanis' },
  { test: /spring[-\s]?clip/i, image: '/assets/greenhouse/spring-clip-technical-drawing.png', route: '/detail-produk-struktural-green-house-spring-clip' },
  { test: /ceiling/i, image: '/assets/img/spek-ceiling-3D-PU.png', route: '/produk-sub-page-dekoratif-ceilling' },
  { test: /louvre/i, image: '/images/products/louvre/Group-48096536.png', route: '/produk-sub-page-dekoratif-louvre' },
  { test: /para[-\s]?para/i, image: '/images/products/para-para/teknis-para-para.png', route: '/detail-produk-dekoratif-para-para' }
]

export function resolveProductTechImage(
  item?: ProductTechItem,
  fallbackProp?: string,
  currentPath?: string
): string {
  if (item?.technicalImage) {
    return item.technicalImage
  }

  const query = `${item?.code || ''} ${item?.name || ''}`.trim()
  if (query) {
    const found = PRODUCT_TECH_MAPPINGS.find(entry => entry.test.test(query))
    if (found) {
      return found.image
    }
  }

  if (fallbackProp) {
    return fallbackProp
  }

  if (currentPath) {
    const found = PRODUCT_TECH_MAPPINGS.find(entry => entry.test.test(currentPath))
    if (found) {
      return found.image
    }
  }

  return '/assets/roofing-walling/atap/spek-2D-ecospan.png'
}

export function resolveProductRoute(
  item?: ProductTechItem,
  fallbackProp?: string,
  currentPath?: string
): string {
  if (item?.route) {
    return item.route
  }
  if (item?.href) {
    return item.href
  }

  const query = `${item?.code || ''} ${item?.name || ''}`.trim()
  if (query) {
    const found = PRODUCT_TECH_MAPPINGS.find(entry => entry.test.test(query))
    if (found) {
      return found.route
    }
  }

  if (fallbackProp) {
    return fallbackProp
  }

  if (currentPath) {
    return currentPath
  }

  return '/produk'
}

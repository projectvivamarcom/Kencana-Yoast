<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, nextTick, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'
import articlesContentEn from '~/locales/articles_content_en.json'

const SITE_URL = 'https://kencanaindonesia.co.id'

const absoluteUrl = (value: unknown): string => {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  return `${SITE_URL}${raw.startsWith('/') ? '' : '/'}${raw}`
}

const toIsoDateTime = (value: unknown): string | undefined => {
  if (!value) return undefined
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

const { t, locale } = useI18n()
useHeroScroll('#article-detail-content')

definePageMeta({
  alias: ['/articles/:slug']
})

const route = useRoute()
const slugParam = (route.params.slug as string) || ''
if (slugParam === 'sni-bmt-tct') {
  await navigateTo('/berita/cara-mengukur-ketebalan-baja-ringan-yang-benar', { redirectCode: 301, replace: true })
}

const { getArticleBySlug, articles } = await useArticles()

// Bilingual data untuk artikel featured (CSR, Arch.ID, Surabaya Vaganza, IMPACT+, dan Archifest 2023)
const featuredArticles: Record<string, { id: { title: string; category: string; date: string; author: string; excerpt: string; image: string; content: string }; en: { title: string; category: string; date: string; author: string; excerpt: string; image: string; content: string } }> = {
  'kencana-peduli-ypac-surabaya': {
    id: {
      title: 'Kencana Peduli YPAC Surabaya: Aksi Nyata Berbagi untuk Sesama',
      category: 'CSR',
      date: '24 Februari 2026',
      author: 'Tim CSR PT Kencana Maju Bersama',
      excerpt: 'Sebagai wujud kepedulian sosial kemasyarakatan, PT Kencana Maju Bersama menyalurkan bantuan sosial dan dukungan fasilitas bagi anak-anak di YPAC Surabaya.',
      image: '/assets/img/csr-2026.jpg',
      content: `<p>Sebagai wujud kepedulian sosial kemasyarakatan yang berkelanjutan, PT Kencana Maju Bersama menggelar aksi sosial bertajuk "Kencana Peduli" bersama Yayasan Pembinaan Anak Cacat (YPAC) Surabaya. Program ini merupakan komitmen nyata perusahaan dalam mendukung pemberdayaan dan kesejahteraan anak-anak berkebutuhan khusus agar dapat terus berkarya dan memiliki sarana fasilitas yang memadai.</p><p>Dalam kegiatan ini, manajemen dan tim relawan KENCANA menyerahkan bantuan renovasi sarana fisik bangunan menggunakan profil baja ringan ramah lingkungan, serta perlengkapan edukasi dan terapi. Kehadiran tim KENCANA disambut hangat oleh segenap pengurus yayasan, dewan guru, dan para siswa YPAC Surabaya.</p><p>"Kami meyakini bahwa kemajuan industri konstruksi nasional harus selalu berjalan beriringan dengan kontribusi positif bagi masyarakat. Dukungan bagi YPAC Surabaya ini adalah langkah nyata kami untuk menghadirkan ruang tumbuh yang lebih aman, nyaman, dan ramah bagi anak-anak berprestasi," ungkap perwakilan manajemen PT Kencana Maju Bersama.</p><p>KENCANA terus berkomitmen menjalankan berbagai pilar program CSR di bidang pendidikan, sosial, dan kepedulian lingkungan di berbagai pelosok Indonesia sebagai perwujudan visi Membangun Negeri Bersama KENCANA.</p>`
    },
    en: {
      title: 'Kencana Cares for YPAC Surabaya: Tangible Action of Compassion and Community Support',
      category: 'CSR',
      date: 'February 24, 2026',
      author: 'PT Kencana Maju Bersama CSR Team',
      excerpt: 'Demonstrating sustainable corporate social responsibility, PT Kencana Maju Bersama distributed essential social aid and facility support to empower children at YPAC Surabaya.',
      image: '/assets/img/csr-2026.jpg',
      content: `<p>Demonstrating sustainable corporate social responsibility, PT Kencana Maju Bersama held a dedicated community outreach titled "Kencana Cares" alongside the Foundation for Children with Disabilities (YPAC) Surabaya. This initiative reflects the company's firm commitment to bolstering the empowerment and daily well-being of children with special needs so they can realize their full potential with high-quality facilities.</p><p>During this initiative, KENCANA management and volunteers delivered facility renovation assistance utilizing certified eco-friendly lightweight steel profiles, along with developmental educational kits and therapy equipment. The KENCANA delegation was warmly received by the foundation board, teachers, and bright students of YPAC Surabaya.</p><p>"We firmly believe that advancements across the construction industry must go hand in hand with uplifting our surrounding communities. Our support for YPAC Surabaya represents a tangible step toward creating safer, more resilient, and welcoming educational spaces for talented youth," stated a representative of PT Kencana Maju Bersama management.</p><p>KENCANA remains steadfast in executing its corporate social responsibility pillars spanning education, community empowerment, and environmental sustainability throughout Indonesia as part of its vision of Building the Nation with KENCANA.</p>`
    }
  },
  'kencana-arch-id-inovasi-konstruksi': {
    id: {
      title: 'Kencana di Arch:ID: Eksplorasi Inovasi Rangka Baja Ringan Masa Depan',
      category: 'Event & Arsitektur',
      date: '16 Maret 2026',
      author: 'Tim Rekayasa Desain Kencana',
      excerpt: 'KENCANA hadir dalam pameran arsitektur bergengsi Arch:ID di ICE BSD City, menampilkan instalasi struktur baja ringan presisi tinggi.',
      image: '/assets/img/section2.jpg',
      content: `<p>PT Kencana Maju Bersama kembali berpartisipasi dalam pameran arsitektur bergengsi terbesar di Indonesia, Arch:ID, yang berlangsung di Indonesia Convention Exhibition (ICE) BSD City. Dalam perhelatan arsitektur ini, KENCANA memamerkan serangkaian inovasi profil baja lapis seng aluminium berstandar SNI dan bergaransi resmi yang dikembangkan khusus untuk menjawab tantangan desain bangunan modern.</p><p>Stan instalasi KENCANA menyajikan sinergi harmonis antara efisiensi struktural dan nilai estetika arsitektur. Ratusan arsitek profesional, konsultan konstruksi, dan akademisi berkunjung untuk menyaksikan secara langsung performa rangka atap truss, reng asimetris presisi tinggi, profil kisi-kisi fasad arsitektural, hingga bondek lantai cepat bangun.</p><p>"Sinergi erat dengan para arsitek menjadi kunci penting dalam mewujudkan bangunan ramah lingkungan yang aman dari risiko gempa, tahan rayap, dan berdurabilitas tinggi. KENCANA bangga dapat menyajikan produk berstandar SNI dan sertifikasi TKDN yang teruji untuk proyek-proyek prestisius di seluruh Indonesia," jelas perwakilan rekayasa teknis KENCANA.</p>`
    },
    en: {
      title: 'Kencana at Arch:ID: Showcasing Future Lightweight Steel Structural Innovations',
      category: 'Events & Architecture',
      date: 'March 16, 2026',
      author: 'Kencana Design Engineering Team',
      excerpt: 'KENCANA showcased high-precision lightweight steel structural innovations at the prestigious Arch:ID architecture exhibition at ICE BSD City.',
      image: '/assets/img/section2.jpg',
      content: `<p>PT Kencana Maju Bersama proudly took part in Indonesia's premier architecture festival, Arch:ID, hosted at the Indonesia Convention Exhibition (ICE) BSD City. In this architectural showcase, KENCANA presented an array of SNI-certified, officially warrantied aluminum-zinc coated steel profiles engineered specifically to solve contemporary design challenges.</p><p>The KENCANA exhibit seamlessly harmonized structural efficiency with aesthetic sophistication. Hundreds of practicing architects, consulting engineers, and academics visited to observe first-hand the capabilities of truss roof frameworks, high-precision asymmetric battens, modern facade louvers, and rapid-curing floor decking solutions.</p><p>"Close collaboration with the architectural community is essential to creating sustainable buildings that resist seismic activity, remain termite-proof, and offer exceptional longevity. KENCANA is proud to supply certified SNI and TKDN materials that power landmark projects nationwide," remarked a representative of the KENCANA engineering department.</p>`
    }
  },
  'kencana-surabaya-vaganza': {
    id: {
      title: 'Semarak Surabaya Vaganza: Partisipasi Kencana Memeriahkan HUT Kota Surabaya',
      category: 'Event & Arsitektur',
      date: '28 Mei 2025',
      author: 'Redaksi Kencana',
      excerpt: 'Kemeriahan pawai budaya dan parade bunga Surabaya Vaganza didukung oleh kehadiran kendaraan hias bertema karya baja ringan KENCANA.',
      image: '/assets/img/vaganza.jpeg',
      content: `<p>Menyemarakkan peringatan Hari Jadi Kota Surabaya (HJKS), PT Kencana Maju Bersama turut ambil bagian dalam kemeriahan parade budaya tahunan Surabaya Vaganza. Karnaval bunga dan pawai budaya yang menempuh rute jalan protokol pusat kota Surabaya ini menyedot antusiasme puluhan ribu penonton dari berbagai kalangan.</p><p>Mobil hias KENCANA mengusung kreasi arsitektural yang memanfaatkan profil kanal C, reng, dan plat baja ringan yang dibentuk menjadi ornamen instalasi bunga artistik berdaya pikat tinggi. Kehadiran instalasi ini memperlihatkan kepada masyarakat luas bahwa material baja ringan modern tidak hanya andal untuk konstruksi struktural, tetapi juga sangat fleksibel untuk karya kreatif inovatif.</p><p>Keikutsertaan ini mempertegas dedikasi PT Kencana Maju Bersama sebagai entitas industri nasional yang lahir di Jawa Timur dan senantiasa bangga bertumbuh bersama masyarakat Indonesia.</p>`
    },
    en: {
      title: 'Vibrant Surabaya Vaganza: Kencana Celebrates Surabaya City Anniversary',
      category: 'Events & Architecture',
      date: 'May 28, 2025',
      author: 'Kencana Editorial Team',
      excerpt: 'The festive cultural parade and floral floats of Surabaya Vaganza were celebrated with KENCANA lightweight steel artistic float installations.',
      image: '/assets/img/vaganza.jpeg',
      content: `<p>Celebrating the grand anniversary of Surabaya City, PT Kencana Maju Bersama proudly joined the annual Surabaya Vaganza cultural parade. The vibrant floral procession navigating the historic boulevards of Surabaya drew enthusiastic cheers from tens of thousands of spectators and visitors.</p><p>KENCANA's festival float featured an inventive architectural installation utilizing channel C profiles, precision battens, and coated steel plates crafted into intricate floral motifs. This captivating float vividly demonstrated to the public that modern lightweight steel is not merely a dependable structural material, but an adaptable medium for expressive architectural art.</p><p>This participation underscores PT Kencana Maju Bersama's deep roots and pride as a homegrown East Java manufacturing leader devoted to building communities across the archipelago.</p>`
    }
  },
  'kencana-impact-yogyakarta': {
    id: {
      title: 'IMPACT+ Yogyakarta: Simposium Konstruksi dan Rekayasa Baja Ringan Kencana',
      category: 'Event & Arsitektur',
      date: '10 November 2025',
      author: 'Tim Teknis Kencana',
      excerpt: 'Simposium teknis IMPACT+ Kencana di Yogyakarta menghadirkan para kontraktor, aplikator, dan konsultan konstruksi se-Jawa Bagian Tengah.',
      image: '/assets/img/section3.jpg',
      content: `<p>PT Kencana Maju Bersama sukses menyelenggarakan simposium teknis dan temu aplikator bertajuk IMPACT+ di Yogyakarta. Forum edukasi konstruksi ini dihadiri oleh ratusan kontraktor umum, aplikator baja ringan bersertifikasi, serta konsultan sipil se-wilayah DI Yogyakarta dan Jawa Tengah.</p><p>Rangkaian simposium berfokus pada pelatihan teknis perhitungan beban angin dan gempa, standarisasi kekuatan sambungan sekrup baja ringan, metode perakitan kuda-kuda bentang lebar, serta pengujian mutu lapisan AZ anti-karat berstandar SNI.</p><p>Melalui inisiatif berkelanjutan IMPACT+, KENCANA berkomitmen terus meningkatkan kompetensi dan profesionalisme para tukang dan aplikator di garis depan konstruksi nasional demi keselamatan jangka panjang para pemilik bangunan.</p>`
    },
    en: {
      title: 'IMPACT+ Yogyakarta: Kencana Construction and Lightweight Steel Engineering Symposium',
      category: 'Events & Architecture',
      date: 'November 10, 2025',
      author: 'Kencana Technical Team',
      excerpt: 'Kencana IMPACT+ technical symposium in Yogyakarta convened contractors, applicators, and civil consultants across Central Java.',
      image: '/assets/img/section3.jpg',
      content: `<p>PT Kencana Maju Bersama successfully convened its signature IMPACT+ technical symposium and contractor gathering in Yogyakarta. This construction education forum was attended by hundreds of general contractors, certified lightweight steel applicators, and civil engineering consultants across DI Yogyakarta and Central Java.</p><p>The symposium sessions focused on precise wind and seismic load computation techniques, standardized screw fastener testing, wide-span roof truss prefabrication methodologies, and laboratory verification of SNI-compliant AZ anti-corrosion zinc-aluminum coatings.</p><p>Through the continuous IMPACT+ series, KENCANA remains dedicated to sharpening the technical competence and safety standards of construction craftspeople nationwide, safeguarding homeowners and commercial builders alike.</p>`
    }
  },
  'archifest-2023': {
    id: {
      title: 'Archifest 2023 - Ciputra World Surabaya, Indonesia',
      category: 'Event & Arsitektur',
      date: '15 Mei 2023',
      author: 'Tim Rekayasa Desain PT Kencana Maju Bersama',
      excerpt: 'Ciputra World Surabaya, Indonesia — Eksplorasi material baja ringan KENCANA dalam karya inovasi arsitektur masa depan.',
      image: 'https://lh3.googleusercontent.com/aida/AEtjO1Vq72oAZwhvAuwk7KHVx_UaeOBDSIz_659zsGOWURtZaO6hJhmu2sUQcVkuXcXQmC8v5t2c55pMVSzRyz_StVUFx4Ixnj7DZKjBB9LR3Zn9Mf9v1JdmPZ3DrxrXseMCHE_5tgk9OJ2m_xKKjQhO2Ey9lxz2CBReJcaWSUhyhlg5QA4U4eHkqzXIn7BpzQ0uAh_45jpEWDt79ykn-Fbua7yf-lOvqKribKIwKHe3_S4SoN1jEUteNQ2wlZxl',
      content: `<p>Partisipasi PT Kencana Maju Bersama dalam ajang bergengsi Archifest 2023 yang diselenggarakan di Ciputra World Surabaya menjadi momentum penting dalam memperlihatkan fleksibilitas serta kekuatan profil baja ringan untuk aplikasi arsitektural kontemporer. Melalui pameran karya instalasi ini, KENCANA menghadirkan pembuktian bahwa baja ringan tidak hanya berfungsi sebagai elemen struktural atap tersembunyi, melainkan mampu diolah menjadi fasad, partisi modular, serta elemen estetika arsitektur berdaya saing tinggi.</p><p>Dalam gelaran Archifest tahun ini, para arsitek ternama, akademisi, dan praktisi konstruksi berkumpul untuk mendiskusikan paradigma material masa depan yang ramah lingkungan, efisien dalam pemasangan, dan memiliki durabilitas prima. Profil baja lapis aluminium seng (AZ) berstandar SNI produksi Kencana berhasil menarik antusiasme ratusan pengunjung yang tertarik pada konsep modularitas bangunan cepat bangun serta presisi sambungan mekanisnya.</p><p>Keterangan tentang proyek yang ditampilkan mencakup eksplorasi kisi-kisi louvre baja ringan, plafon akustik struktural, serta purlin berkekuatan tarik tinggi yang dirancang adaptif terhadap bentang lebar. Pameran ini sekaligus mengedukasi publik mengenai pentingnya memilih baja ringan bergaransi resmi yang tahan terhadap iklim tropis Indonesia, kelembaban tinggi, dan risiko korosi.</p><p>Keberhasilan penyelenggaraan Archifest di Surabaya ini menegaskan komitmen berkelanjutan KENCANA untuk terus berkolaborasi bersama asosiasi arsitek (IAI), perguruan tinggi teknik terkemuka, dan para pengembang properti guna menciptakan standar hunian yang lebih aman, kokoh, dan berestetika modern.</p>`
    },
    en: {
      title: 'Archifest 2023 - Ciputra World Surabaya, Indonesia',
      category: 'Events & Architecture',
      date: 'May 15, 2023',
      author: 'PT Kencana Maju Bersama Design Engineering Team',
      excerpt: 'Ciputra World Surabaya, Indonesia — Exploring KENCANA lightweight steel materials in future architectural innovation.',
      image: 'https://lh3.googleusercontent.com/aida/AEtjO1Vq72oAZwhvAuwk7KHVx_UaeOBDSIz_659zsGOWURtZaO6hJhmu2sUQcVkuXcXQmC8v5t2c55pMVSzRyz_StVUFx4Ixnj7DZKjBB9LR3Zn9Mf9v1JdmPZ3DrxrXseMCHE_5tgk9OJ2m_xKKjQhO2Ey9lxz2CBReJcaWSUhyhlg5QA4U4eHkqzXIn7BpzQ0uAh_45jpEWDt79ykn-Fbua7yf-lOvqKribKIwKHe3_S4SoN1jEUteNQ2wlZxl',
      content: `<p>PT Kencana Maju Bersama's participation in the prestigious Archifest 2023 exhibition at Ciputra World Surabaya marked a pivotal milestone in demonstrating the structural versatility and aesthetic refinement of lightweight steel profiles in contemporary architecture. Through this pavilion installation, KENCANA demonstrated that lightweight steel transcends hidden roof trusses to become expressive exterior facades, modular acoustic ceilings, and refined architectural elements.</p><p>During this edition of Archifest, eminent architects, university professors, and construction practitioners convened to deliberate sustainable material paradigms prioritizing rapid assembly, eco-friendly recyclability, and lifelong structural durability. Kencana's SNI-certified aluminum-zinc (AZ) coated steel profiles drew broad acclaim for their modular construction speed and precise mechanical jointing.</p><p>The installation featured architectural sun louvers, modular acoustic framing, and high-tensile purlins engineered for expansive architectural spans. The showcase simultaneously educated the public on the importance of selecting genuine warrantied lightweight steel resilient to Indonesia's humid tropical climate and salt-air corrosion.</p><p>The successful showing at Archifest Surabaya highlights KENCANA's continuing partnership with the Indonesian Institute of Architects (IAI), leading engineering faculties, and real estate developers to elevate national building quality to new heights.</p>`
    }
  }
}

const config = useRuntimeConfig()
const apiBase = config.public?.apiBase || ''

const { data: dynamicArticleDetail } = await useAsyncData(
  () => `article-detail-${route.params.slug}`,
  async () => {
    const s = (route.params.slug as string) || ''
    if (!s || featuredArticles[s]) return null
    try {
      const res = await $fetch<{ status: string; data: any }>(`${apiBase}/api/v1/public/articles/${s}`, {
        timeout: 4000
      })
      return res?.data || null
    } catch {
      return null
    }
  },
  { watch: [() => route.params.slug] }
)

// Validasi keberadaan artikel: jika slug tidak ditemukan sama sekali, tampilkan 404 (bukan fake fallback)
if (
  slugParam &&
  !featuredArticles[slugParam] &&
  !getArticleBySlug(slugParam, locale.value === 'en') &&
  !dynamicArticleDetail.value
) {
  throw createError({
    statusCode: 404,
    statusMessage: locale.value === 'en' ? 'Article Not Found' : 'Artikel Tidak Ditemukan',
    fatal: true
  })
}

// Satu artikel = satu URL resmi. Slug lama atau variasi diarahkan permanen (301) ke slug kanonik.
// Tujuannya agar Google tidak melihat dua halaman dengan isi yang sama.
if (slugParam && dynamicArticleDetail.value?.slug && dynamicArticleDetail.value.slug !== slugParam) {
  await navigateTo(`/berita/${dynamicArticleDetail.value.slug}`, { redirectCode: 301, replace: true })
}

const isFeaturedSlug = computed(() => {
  const slug = (route.params.slug as string) || ''
  return Boolean(featuredArticles[slug])
})

const isPublishedArticle = computed(() => {
  const art = currentArticle.value as any
  const slug = (art?.slug || route.params.slug || '') as string
  if (!slug) return false
  if (art?.title === 'Article Not Found' || art?.title === 'Artikel Tidak Ditemukan') return false
  const status = String(dynamicArticleDetail.value?.status || art?.status || 'published').toLowerCase()
  return status !== 'draft' && status !== 'archived'
})

// Mengambil data artikel berdasarkan slug dari URL, fallback ke featuredArticles
const currentArticle = computed(() => {
  const slug = (route.params.slug as string) || ''
  const isEn = locale.value === 'en'

  // 1. Cek apakah ada di daftar artikel featured
  if (featuredArticles[slug]) {
    const feat = featuredArticles[slug][isEn ? 'en' : 'id']
    return {
      id: 0,
      slug,
      ...feat,
      readTime: isEn ? '3 min read' : '3 menit',
      seo: {
        title: isEn ? `${feat.title} | KENCANA Indonesia` : `${feat.title} | KENCANA Indonesia`,
        description: feat.excerpt,
        og_title: feat.title,
        og_description: feat.excerpt,
        og_image: feat.image,
        twitter_title: feat.title,
        twitter_description: feat.excerpt,
        twitter_image: feat.image
      }
    }
  }

  // 2. Cari dari database / composable artikel dinamis
  const found = getArticleBySlug(slug, isEn)
  if (found) {
    if (dynamicArticleDetail.value) {
      const d = dynamicArticleDetail.value
      const enContent = isEn ? (d.content_en || (articlesContentEn as Record<string, string>)[slug] || dynamicEnglishContent.value) : null
      return {
        ...found,
        title: isEn ? (d.title_en || found.title) : (d.title || found.title),
        content: enContent || (isEn ? (d.content_en || found.content) : (d.content || found.content)),
        author: isEn ? (found.author || 'Kencana Editorial Team') : (d.author || found.author),
        readTime: isEn ? (found.readTime || '3 min read') : (d.read_time || found.readTime),
        image: d.image || d.og_image || found.image,
        excerpt: isEn ? (d.excerpt_en || found.excerpt) : (d.excerpt || found.excerpt),
        seo: {
          ...found.seo,
          title: isEn ? (d.seo_title_en || found.seo?.title) : (d.seo_title || d.title || found.seo?.title),
          description: isEn ? (d.meta_description_en || found.seo?.description) : (d.meta_description || d.excerpt || found.seo?.description),
          og_title: isEn ? (d.og_title_en || d.title_en || found.seo?.og_title) : (d.og_title || d.title || found.seo?.og_title),
          og_description: isEn ? (d.og_description_en || d.excerpt_en || found.seo?.og_description) : (d.og_description || d.excerpt || found.seo?.og_description),
          og_image: d.og_image || d.image || found.seo?.og_image
        }
      }
    }
    return found
  }

  // 2b. Jika tidak ditemukan di getArticleBySlug tapi ada di dynamicArticleDetail (artikel baru / slug hasil edit)
  if (dynamicArticleDetail.value) {
    const d = dynamicArticleDetail.value
    const enContent = isEn ? (d.content_en || (articlesContentEn as Record<string, string>)[slug] || dynamicEnglishContent.value) : null
    const articleTitle = isEn ? (d.title_en || d.title || 'News & Articles') : (d.title || 'Berita & Artikel')
    const articleExcerpt = isEn ? (d.excerpt_en || d.excerpt || '') : (d.excerpt || '')
    return {
      id: d.id || 0,
      slug: d.slug || slug,
      title: articleTitle,
      category: d.category || (isEn ? 'News' : 'Berita'),
      excerpt: articleExcerpt,
      content: enContent || d.content || '',
      author: isEn ? 'Kencana Editorial Team' : (d.author || 'Redaksi Kencana'),
      date: d.date_published || d.published_at || '',
      rawDate: d.published_at || d.created_at || '',
      readTime: isEn ? '3 min read' : (d.read_time || '3 menit'),
      image: d.image || d.og_image || '',
      seo: {
        title: isEn ? (d.seo_title_en || `${articleTitle} | KENCANA Indonesia`) : (d.seo_title || articleTitle),
        description: isEn ? (d.meta_description_en || articleExcerpt) : (d.meta_description || articleExcerpt),
        focus_keyword: isEn ? (d.focus_keyword_en || d.focus_keyword || '') : (d.focus_keyword || ''),
        robots_index: d.robots_index || 'index',
        robots_follow: d.robots_follow || 'follow',
        schema_article_type: d.schema_article_type || 'Article',
        schema_page_type: d.schema_page_type || 'WebPage',
        og_title: isEn ? (d.og_title_en || articleTitle) : (d.og_title || articleTitle),
        og_description: isEn ? (d.og_description_en || articleExcerpt) : (d.og_description || articleExcerpt),
        og_image: d.og_image || d.image || '',
        twitter_title: isEn ? (d.twitter_title_en || articleTitle) : (d.twitter_title || articleTitle),
        twitter_description: isEn ? (d.twitter_description_en || articleExcerpt) : (d.twitter_description || articleExcerpt),
        twitter_image: d.twitter_image || d.image || '',
        canonical: d.canonical_url || `/berita/${d.slug || slug}`
      }
    }
  }

  // 3. Jika tidak ditemukan sama sekali, jangan tampilkan artikel lain secara diam-diam
  return {
    id: 0,
    slug,
    title: isEn ? 'Article Not Found' : 'Artikel Tidak Ditemukan',
    category: isEn ? 'Not Found' : 'Tidak Ditemukan',
    excerpt: isEn ? 'The article you are looking for is not available or has been moved.' : 'Maaf, artikel yang Anda cari tidak tersedia atau tautan telah dipindahkan.',
    content: isEn
      ? '<p>The article you are looking for is not available. Please return to the <a href="/berita" class="text-red-600 font-semibold underline">news list</a>.</p>'
      : '<p>Maaf, artikel yang Anda cari tidak tersedia. Silakan kembali ke <a href="/berita" class="text-red-600 font-semibold underline">halaman berita Kencana</a> untuk melihat artikel lainnya.</p>',
    author: 'Kencana',
    date: '',
    rawDate: '',
    readTime: '',
    image: '',
    seo: {
      title: isEn ? 'Article Not Found | KENCANA Indonesia' : 'Artikel Tidak Ditemukan | KENCANA Indonesia',
      description: isEn ? 'The article you are looking for is not available.' : 'Artikel yang Anda cari tidak tersedia.',
      og_title: isEn ? 'Article Not Found' : 'Artikel Tidak Ditemukan',
      og_description: isEn ? 'The article you are looking for is not available.' : 'Artikel yang Anda cari tidak tersedia.',
      og_image: '',
      twitter_title: isEn ? 'Article Not Found' : 'Artikel Tidak Ditemukan',
      twitter_description: isEn ? 'The article you are looking for is not available.' : 'Artikel yang Anda cari tidak tersedia.',
      twitter_image: ''
    }
  }
})

// Artikel terkait (mengambil 6 artikel dari composable atau data mockup)
const relatedArticles = computed(() => {
  const list = (unref(articles) || []).filter(a => a.slug !== route.params.slug)
  if (list.length >= 6) return list.slice(0, 6)
  return list
})

// Artikel terbaru untuk sidebar
const recentArticles = computed(() => {
  return (unref(articles) || []).slice(0, 7)
})

// Kategori populer terjemahan
const popularCategories = computed(() => [
  { id: 'Architecture', label: 'Architecture' },
  { id: 'Branding', label: 'Branding' },
  { id: 'Company', label: 'Company' },
  { id: 'Events', label: locale.value === 'en' ? 'Events' : 'Event' },
  { id: 'Industry', label: locale.value === 'en' ? 'Industry' : 'Industri' },
  { id: 'News', label: locale.value === 'en' ? 'News' : 'Berita' },
  { id: 'Product', label: locale.value === 'en' ? 'Product' : 'Produk' },
  { id: 'Testimonials', label: locale.value === 'en' ? 'Testimonials' : 'Testimoni' },
  { id: 'Tips & Tricks', label: 'Tips & Tricks' }
])

// Produk best seller
const bestSellers = computed(() => [
  { 
    code: 'GT', 
    name: 'Genteng Tora-Tora', 
    desc: locale.value === 'en' ? 'Leak-Proof & Elegant Metal Tile' : 'Genteng Metal Anti Bocor & Elegan', 
    image: '/assets/roofing-walling/genteng/genteng-toratora.png',
    isRed: true, 
    link: '/sub-produk-roofing-wailling-genteng' 
  },
  { 
    code: 'KC', 
    name: 'Kanal C Truss SNI', 
    desc: locale.value === 'en' ? 'Kencana Roof Truss Profile' : 'Profil Rangka Atap Kencana', 
    image: '/assets/struktural/card-clean-kanal-c.png',
    isRed: false, 
    link: '/produk-struktural-rangkaatap' 
  },
  { 
    code: 'RG', 
    name: 'Reng Asimetris Presisi', 
    desc: locale.value === 'en' ? 'Precision Asymmetric Batten Lock' : 'Kuncian Reng Kokoh Anti Melintir', 
    image: '/assets/struktural/card-clean-reng-asimetris.png',
    isRed: false, 
    link: '/detail-produk-struktural-rangka-atap-reng' 
  },
  { 
    code: 'KR', 
    name: 'Atap KR5 750 Spandek', 
    desc: locale.value === 'en' ? '5-Rib Industrial & Warehouse Profile' : 'Profil 5 Gelombang Industri & Gudang', 
    image: '/assets/roofing-walling/atap/kr5.png',
    isRed: false, 
    link: '/detail-produk-roofingwailing-atap-kr5-750' 
  },
  { 
    code: 'ED', 
    name: 'Ecodeck Decking', 
    desc: locale.value === 'en' ? 'Permanent Concrete Formwork Deck' : 'Bondek Pengganti Bekisting Cor', 
    image: '/assets/struktural/card-clean-ecodeck.png',
    isRed: false, 
    link: '/produk-sub-struktural-struktural-decking' 
  }
])

const { data: dynamicEnglishContent } = await useAsyncData(
  () => `article-en-body-${route.params.slug}-${locale.value}`,
  async () => {
    if (locale.value !== 'en') return null
    const slug = (route.params.slug as string) || ''
    if (featuredArticles[slug]?.en?.content) return featuredArticles[slug].en.content
    if ((articlesContentEn as Record<string, string>)[slug]) {
      return (articlesContentEn as Record<string, string>)[slug]
    }
    try {
      const res = await $fetch<{ content: string }>(`/api/article-content?slug=${slug}&locale=en`)
      return res?.content || null
    } catch {
      return null
    }
  },
  { watch: [locale, () => route.params.slug] }
)

// Mengubah konten artikel agar tag HTML dari WordPress dirender sempurna
const formattedContent = computed(() => {
  let raw = ''
  if (locale.value === 'en') {
    const slug = (route.params.slug as string) || ''
    raw = dynamicArticleDetail.value?.content_en || (articlesContentEn as Record<string, string>)[slug] || dynamicEnglishContent.value || currentArticle.value?.content || dynamicArticleDetail.value?.content || ''
  } else {
    raw = dynamicArticleDetail.value?.content || currentArticle.value?.content || ''
  }
  if (!raw) return ''

  // 1. Bersihkan escaping slashes bawaan database/JSON (seperti \" atau \')
  raw = raw.replace(/\\"/g, '"').replace(/\\'/g, "'")

  // Pastikan marker komentar review internal admin tidak pernah tampil di publik
  raw = raw.replace(/<mark\b[^>]*\bdata-review-comment-id=(["'])[^"']*\1[^>]*>([\s\S]*?)<\/mark>/gi, '$2')

  // Hapus atribut srcset bawaan WordPress agar browser tidak memuat ukuran thumbnail yang tidak ada
  raw = raw.replace(/\ssrcset=["'][^"']*["']/gi, '')

  // Normalisasi URL gambar wp-content/uploads langsung ke path statis /images/articles/ dengan cache-buster
  raw = raw.replace(
    /(<img[^>]+src=["'])(?:https?:\/\/[^/"']+)?\/wp-content\/uploads\/(?:[^/"']+\/)*([^/"'?]+)(?:\?[^"']*)?(["'])/gi,
    '$1/images/articles/$2?v=2$3'
  )

  // 2. Parse shortcode WordPress [caption ...]<img ... /> Caption Text[/caption]
  raw = raw.replace(/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/gi, (_match, inner) => {
    const imgMatch = inner.match(/(<a[^>]*>)?\s*(<img[^>]+>)\s*(<\/a>)?/i)
    if (imgMatch) {
      let fullImgHtml = imgMatch[0]
      // Tambahkan onerror fallback cerdas: jika /images/articles gagal, coba /wp-content/uploads, jika tetap gagal sembunyikan figure
      if (!fullImgHtml.includes('onerror=')) {
        fullImgHtml = fullImgHtml.replace(/<img\s+/i, '<img onerror="if(!this.dataset.retry){this.dataset.retry=\'1\';var n=this.src.split(\'/\').pop().split(\'?\')[0];this.src=\'/wp-content/uploads/\'+n+\'?v=2\';}else{this.onerror=null;var f=this.closest(\'figure\');if(f)f.style.display=\'none\';else this.style.display=\'none\';}" loading="lazy" ')
      }
      const capText = inner.replace(imgMatch[0], '').trim()
      const capHtml = capText
        ? `<figcaption class="wp-caption-text text-sm text-slate-500 mt-2.5 italic text-center font-medium">${capText}</figcaption>`
        : ''
      return `<figure class="wp-caption aligncenter my-6 max-w-full mx-auto text-center">${fullImgHtml}${capHtml}</figure>`
    }
    return inner
  })

  // 3. Tambahkan onerror fallback ke semua <img> di dalam artikel yang belum memiliki onerror
  raw = raw.replace(/<img\s+(?!onerror)[^>]+>/gi, (imgTag) => {
    if (imgTag.includes('onerror=')) return imgTag
    return imgTag.replace(/<img\s+/i, '<img onerror="if(!this.dataset.retry){this.dataset.retry=\'1\';var n=this.src.split(\'/\').pop().split(\'?\')[0];this.src=\'/wp-content/uploads/\'+n+\'?v=2\';}else{this.onerror=null;this.style.display=\'none\';}" loading="lazy" ')
  })

  // 4. Bersihkan shortcode WordPress lainnya yang mungkin tersisa
  raw = raw.replace(/\[\/?(?:caption|gallery|audio|video)[^\]]*\]/gi, '')

  // 5. Bersihkan tag script inline bawaan WordPress yang tidak dieksekusi agar tidak menyisakan ruang kosong
  raw = raw.replace(/<p>\s*<script[^>]*instagram\.com\/embed\.js[^>]*><\/script>\s*<\/p>/gi, '')
  raw = raw.replace(/<script[^>]*instagram\.com\/embed\.js[^>]*><\/script>/gi, '')

  // 6. Standarisasi penulisan KENCANA: tanpa simbol ® dan dibuat bold
  raw = raw.replace(/KENCANA®|Kencana®/gi, '<strong>KENCANA</strong>')

  // 7. Sesuaikan link internal artikel lama ke slug resmi
  raw = raw.replace(/\/articles\//g, '/berita/')
  raw = raw.replace(/\/branches\b/g, '/distributor-kencana')
  raw = raw.replace(/\/about\b/g, '/perusahaan')
  raw = raw.replace(/\/proyek\b/g, '/proyek-kencana')
  raw = raw.replace(/\/kalkulator-kencana\b/g, '/kalkulator-baja-ringan-kencana')
  raw = raw.replace(/\/products\b/g, '/produk')

  // 8. Bersihkan karakter UTF-8 rusak & copy-paste metadata
  raw = raw
    .replace(/â€œ|â€|â€ /g, '"')
    .replace(/â€™|â€˜/g, "'")
    .replace(/â€“|â€”/g, '–')
    .replace(/Â²/g, '²')

  // Bersihkan atribut & kelas sampah Google Docs / Gutenberg
  raw = raw.replace(/\s*(?:data-pm-slice|data-start|data-end|data-path-to-node|data-text-offset)="[^"]*"/gi, '')
  raw = raw.replace(/\s*class="(?:PDq2pG|kix-[^"]*)"/gi, '')
  raw = raw.replace(/\s*style="[^"]*font-weight:\s*400;?[^"]*"/gi, (match) => {
    const cleaned = match.replace(/font-weight:\s*400;?/gi, '').replace(/style="\s*"/gi, '')
    return cleaned.trim() === 'style=""' ? '' : cleaned
  })
  raw = raw.replace(/<span\s*(?:style=""\s*)?>([\s\S]*?)<\/span>/gi, '$1')

  // 9. Format Callout "Baca juga" yang rapi dan konsisten
  raw = raw.replace(
    /<p>\s*(?:<strong>|<b>)?\s*(?:Baca juga|BACA JUGA)\s*:\s*<a\s+([^>]+)>([\s\S]*?)<\/a>\s*(?:<\/strong>|<\/b>)?\s*<\/p>/gi,
    '<div class="article-read-also my-6 p-4 rounded-xl bg-red-50/70 border-l-4 border-[#E3000F] flex items-center gap-3"><span class="text-xs font-bold tracking-wider text-[#E3000F] px-2.5 py-1 bg-red-100 rounded-md shrink-0">Baca juga</span><a $1 class="font-semibold text-gray-900 hover:text-[#E3000F] transition leading-snug">$2</a></div>'
  )

  // 10. Normalisasi Heading: <h4><b>...</b></h4> -> <h3>...</h3>
  raw = raw.replace(/<h4[^>]*>\s*<b[^>]*>([\s\S]*?)<\/b>\s*<\/h4>/gi, '<h3>$1</h3>')
  raw = raw.replace(/<h4[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong>\s*<\/h4>/gi, '<h3>$1</h3>')

  // 11. Keamanan & Sanitasi: Hapus elemen tersembunyi / cloaked elements khas injeksi judol
  raw = raw.replace(/<([a-z0-9]+)\b[^>]*style=["'][^"']*(?:display\s*:\s*none|position\s*:\s*absolute\s*;\s*left\s*:\s*-\d+|visibility\s*:\s*hidden|font-size\s*:\s*0|opacity\s*:\s*0)[^"']*["'][^>]*>(?:(?!<\/\1>)[\s\S])*?<\/\1>/gi, '')

  // 12. Keamanan SEO: Paksa rel="nofollow noopener noreferrer" pada semua link keluar eksternal (mencegah pencurian PageRank)
  raw = raw.replace(/<a\s+([^>]*?)href=["'](https?:\/\/[^"']+)["']([^>]*)>/gi, (match, prefix, href, suffix) => {
    // Lewatkan jika link internal domain Kencana atau localhost
    if (/kencana\.(org|id|co\.id|com)|localhost/i.test(href)) {
      return match
    }
    // Jika link sudah ada atribut rel, pastikan ada nofollow noopener
    if (match.includes('rel=')) {
      return match.replace(/rel=["'][^"']*["']/i, 'rel="nofollow noopener noreferrer"')
    }
    return `<a ${prefix}href="${href}" rel="nofollow noopener noreferrer" target="_blank"${suffix}>`
  })

  // 13. Hapus tag script berbahaya yang tidak sengaja terbawa
  raw = raw.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')

  // 14. Jika sudah berformat HTML dari WordPress (mengandung <p>, <div>, <h2>, dll)
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return raw
  }
  // 15. Jika teks polos biasa dengan newline ganda, bungkus menjadi <p>
  return raw
    .split(/\n\n+/)
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
})

// Inisialisasi dan render otomatis untuk Instagram Reel / Embed
const processInstagramEmbeds = () => {
  if (typeof window === 'undefined') return

  const run = () => {
    if ((window as any).instgrm?.Embeds?.process) {
      (window as any).instgrm.Embeds.process()
    }
  }

  // Jika script Instagram sudah aktif di window
  if ((window as any).instgrm?.Embeds) {
    run()
    setTimeout(run, 300)
    setTimeout(run, 1000)
    return
  }

  // Jika script belum ada di DOM, tambahkan secara dinamis
  let script = document.getElementById('instagram-embed-script') as HTMLScriptElement | null
  if (!script) {
    script = document.createElement('script')
    script.id = 'instagram-embed-script'
    script.src = 'https://www.instagram.com/embed.js'
    script.async = true
    script.onload = () => {
      run()
      setTimeout(run, 300)
      setTimeout(run, 1000)
    }
    document.body.appendChild(script)
  } else {
    // Polling jika script sedang dalam proses unduh
    let count = 0
    const interval = setInterval(() => {
      count++
      if ((window as any).instgrm?.Embeds?.process) {
        clearInterval(interval)
        run()
        setTimeout(run, 300)
      } else if (count > 25) {
        clearInterval(interval)
      }
    }, 150)
  }
}

// View Count Tracker (Real-Time 24h Window with Admin Exclusion)
let lastTrackedSlug = ''

async function trackArticleView(slug: string) {
  if (!import.meta.client || !slug) return
  if (lastTrackedSlug === slug) return
  lastTrackedSlug = slug

  // 1. Filter Bot & Crawler
  const ua = (navigator?.userAgent || '').toLowerCase()
  if (/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|twitterbot|pinterest|bytespider/i.test(ua)) {
    return
  }

  // 2. Strict Admin / Internal Staff Exclusion
  let adminToken = ''
  try {
    adminToken = localStorage.getItem('kencana_auth_token') ||
      localStorage.getItem('kencana_admin_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('auth_token') || ''
    const authUser = localStorage.getItem('kencana_auth_user')

    // If logged in as admin/staff in this browser, do not count views
    if (adminToken || authUser) {
      return
    }
  } catch {}

  // 3. Client-side 30s anti-spam debounce (prevents redundant network hits on rapid refresh)
  const cacheKey = `kcn_view_${slug}`
  try {
    const lastView = localStorage.getItem(cacheKey)
    if (lastView && Date.now() - parseInt(lastView, 10) < 30 * 1000) {
      return
    }
  } catch {}

  // 4. Persistent anonymous Device ID
  let deviceId = ''
  try {
    deviceId = localStorage.getItem('kencana_did') || ''
    if (!deviceId || deviceId.length < 16) {
      deviceId = 'kcn_' + Math.random().toString(36).substring(2, 12) + '_' + Date.now().toString(36)
      localStorage.setItem('kencana_did', deviceId)
    }
  } catch {
    deviceId = 'kcn_anon_' + Date.now().toString(36)
  }

  // 5. Send real-time view ping
  try {
    const config = useRuntimeConfig()
    const apiBase = config.public?.apiBase || ''
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (adminToken) {
      headers['X-Admin-Token'] = adminToken
      headers['Authorization'] = `Bearer ${adminToken}`
    }

    const res: any = await $fetch(`${apiBase}/api/v1/public/articles/${slug}/view`, {
      method: 'POST',
      headers,
      body: { device_id: deviceId }
    })

    if (res?.status === 'success') {
      try {
        localStorage.setItem(cacheKey, Date.now().toString())
      } catch {}
    }
  } catch {
    // Fail silently
  }
}

onMounted(() => {
  nextTick(() => {
    processInstagramEmbeds()
  })
  const s = (route.params.slug as string) || ''
  if (s) {
    trackArticleView(s)
  }
})

onUnmounted(() => {
  // Safe cleanup
})

watch(() => route.params.slug, (newSlug) => {
  nextTick(() => {
    processInstagramEmbeds()
  })
  if (newSlug) {
    trackArticleView(newSlug as string)
  }
})

const canonicalHref = computed(() => {
  const art = currentArticle.value as any
  const slug = String(art?.slug || slugParam || '').trim()
  return slug ? `${SITE_URL}/berita/${encodeURIComponent(slug)}` : SITE_URL
})

useHead({
  title: computed(() => {
    const art = currentArticle.value as any
    const seoTitle = String(art?.seo?.title || '').trim()
    if (seoTitle) {
      // Judul SEO dari panel post dipakai apa adanya bila sudah memuat nama brand.
      if (/kencana/i.test(seoTitle)) return seoTitle
      const suffix = locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'
      return `${seoTitle} - ${suffix}`
    }
    const base = art?.title || (locale.value === 'en' ? 'News & Articles' : 'Berita & Artikel')
    const suffix = locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'
    return `${base} - ${suffix}`
  }),
  meta: [
    { name: 'description', content: computed(() => (currentArticle.value as any)?.seo?.description || currentArticle.value.excerpt) },
    { property: 'og:title', content: computed(() => (currentArticle.value as any)?.seo?.og_title || currentArticle.value.title) },
    { property: 'og:description', content: computed(() => (currentArticle.value as any)?.seo?.og_description || currentArticle.value.excerpt) },
    { property: 'og:image', content: computed(() => (currentArticle.value as any)?.seo?.og_image || currentArticle.value.image) },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: canonicalHref },
    { property: 'og:site_name', content: 'KENCANA Indonesia' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: computed(() => (currentArticle.value as any)?.seo?.twitter_title || (currentArticle.value as any)?.seo?.title || currentArticle.value.title) },
    { name: 'twitter:description', content: computed(() => (currentArticle.value as any)?.seo?.twitter_description || (currentArticle.value as any)?.seo?.description || currentArticle.value.excerpt) },
    { name: 'twitter:image', content: computed(() => (currentArticle.value as any)?.seo?.twitter_image || (currentArticle.value as any)?.seo?.og_image || currentArticle.value.image) },
    {
      name: 'robots',
      content: computed(() => {
        const art = currentArticle.value as any
        const status = (art?.status || '').toLowerCase()
        const isDraftOrArchived = status === 'draft' || status === 'archived'
        const isNoindex = art?.seo?.robots_index === 'noindex' || art?.robotsIndex === 'noindex'
        if (isDraftOrArchived || isNoindex) {
          return 'noindex, nofollow'
        }
        // max-image-preview:large mewajibkan Google menampilkan thumbnail gambar resolusi tinggi di SERP
        return 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      })
    }
  ],
  link: computed(() => [
    { rel: 'canonical', href: canonicalHref.value }
  ]),
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        const art = currentArticle.value as any
        const schemaType = art?.seo?.schema_article_type || 'Article'
        const canonicalUrl = canonicalHref.value
        const imageUrl = absoluteUrl(art?.seo?.og_image || art?.image)
        const publishedIso = toIsoDateTime(art?.published_at || art?.rawDate || art?.date)
        const modifiedIso = toIsoDateTime(art?.updated_at || art?.published_at || art?.rawDate || art?.date)

        const schema: Record<string, any> = {
          '@context': 'https://schema.org',
          '@type': schemaType,
          'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': canonicalUrl
          },
          'url': canonicalUrl,
          'headline': String(art?.seo?.title || art?.title || '').slice(0, 110),
          'description': art?.seo?.description || art?.excerpt,
          'image': imageUrl ? [imageUrl] : [],
          'author': {
            '@type': 'Organization',
            'name': art?.author || 'Redaksi Kencana',
            'url': `${SITE_URL}/`
          },
          'publisher': {
            '@type': 'Organization',
            'name': 'PT Kencana Maju Bersama',
            'url': `${SITE_URL}/`,
            'logo': {
              '@type': 'ImageObject',
              'url': `${SITE_URL}/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp`
            }
          }
        }
        if (publishedIso) schema.datePublished = publishedIso
        if (modifiedIso) schema.dateModified = modifiedIso
        return JSON.stringify(schema)
      })
    }
  ]
})
</script>

<template>
  <div class="bg-[#FBFBFB] antialiased text-gray-800 font-sans">
    <!-- HERO SECTION -->
    <section class="relative w-full h-[480px] xs:h-[520px] sm:h-[580px] md:h-screen md:min-h-[580px] bg-neutral-900 overflow-hidden group/hero flex flex-col justify-center">
      <img 
        v-if="currentArticle.image"
        :src="currentArticle.image" 
        :alt="currentArticle.title" 
        class="absolute inset-0 w-full h-full object-cover object-[center_35%] md:object-center pointer-events-none select-none transition-transform duration-700 ease-out"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div v-if="currentArticle.image" class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>
      <div v-else class="absolute inset-0 bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950"></div>

      <div class="relative z-10 flex flex-col items-center justify-center text-center max-w-5xl mx-auto my-auto px-4 pt-20 sm:pt-24 pb-6 sm:pb-12 animate-hero-content-down font-sans">
        <!-- Badge Kategori Rapi -->
        <div class="mb-4 sm:mb-6 inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-[#E3000F] text-white text-[11px] sm:text-xs font-semibold tracking-wider shadow-md font-sans">
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
          {{ currentArticle.category }}
        </div>

        <!-- Judul di tengah (Rapi, Seimbang & Spasi Nyaman) -->
        <h1 class="text-2xl xs:text-3xl sm:text-4xl lg:text-[44px] font-normal text-white tracking-normal drop-shadow-sm text-center px-2 sm:px-6 leading-[1.38] sm:leading-[1.42] lg:leading-[1.45] line-clamp-3 sm:line-clamp-none font-sans">
          {{ currentArticle.title }}
        </h1>

        <!-- Meta Info Pill Rapi (Hanya Tanggal Publikasi) -->
        <div class="mt-5 sm:mt-7 inline-flex items-center gap-1.5 sm:gap-2 text-[11px] xs:text-xs sm:text-sm text-white/90 bg-black/40 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full border border-white/15 shadow-sm font-sans">
          <span>{{ locale === 'en' ? 'Published:' : 'Dipublikasikan:' }} <strong class="text-white font-medium">{{ currentArticle.date }}</strong></span>
        </div>
      </div>
    </section>

    <!-- MAIN EDITORIAL CONTENT CONTAINER (2 COLUMNS) -->
    <main id="article-detail-content" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mb-8 pb-4 border-b border-gray-200 flex-wrap">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition">{{ t('breadcrumb.home', {}, 'Home') }}</NuxtLink>
        <span class="text-gray-400">/</span>
        <NuxtLink to="/berita" class="hover:text-[#E3000F] transition">{{ t('breadcrumb.news', {}, 'News') }}</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-semibold line-clamp-1">{{ currentArticle.title }}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        <!-- LEFT COLUMN: MAIN ARTICLE -->
        <article class="lg:col-span-8 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-gray-200/80">
          <!-- Section Label -->
          <div class="flex items-center gap-2 text-xs font-bold text-[#E3000F] tracking-wider mb-6">
            <span class="w-2 h-2 rounded-full bg-[#E3000F]"></span>
            {{ currentArticle.category }}
          </div>

          <!-- Article Body Content (WordPress Rich HTML) -->
          <div 
            class="article-content text-base text-gray-700 leading-normal font-normal font-sans tracking-normal" 
            v-html="formattedContent"
          />

          <!-- DIVIDER -->
          <hr class="my-10 border-gray-200">

          <!-- KATEGORI POPULER -->
          <div class="mb-4">
            <h3 class="text-2xl font-bold text-gray-900 mb-4 font-sans">{{ locale === 'en' ? 'Popular Categories' : 'Kategori Populer' }}</h3>
            <div class="flex flex-wrap gap-3">
              <NuxtLink 
                v-for="cat in popularCategories" 
                :key="cat.id" 
                to="/berita" 
                class="px-4 py-2 rounded border border-gray-300 bg-white hover:border-[#E3000F] hover:text-[#E3000F] transition font-medium text-sm text-gray-700 shadow-sm"
              >
                {{ cat.label }}
              </NuxtLink>
            </div>
          </div>

        </article>

        <!-- RIGHT COLUMN: SIDEBAR WIDGETS -->
        <aside class="lg:col-span-4 space-y-8">
          
          <!-- WIDGET 1: ARTIKEL TERBARU KAMI -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 class="text-lg font-bold text-gray-900 font-sans flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#E3000F]"></span>
                {{ locale === 'en' ? 'Our Latest Articles' : 'Artikel Terbaru Kami' }}
              </h3>
              <NuxtLink to="/berita" class="text-xs text-[#E3000F] font-semibold hover:underline">{{ t('common.view_all') }}</NuxtLink>
            </div>

            <!-- List Items -->
            <div class="divide-y divide-gray-100 text-sm">
              <NuxtLink 
                v-for="recent in recentArticles" 
                :key="recent.id" 
                :to="`/berita/${recent.slug}`" 
                class="py-3 block hover:text-[#E3000F] transition group"
              >
                <span class="text-[11px] font-bold text-[#E3000F] tracking-wider block mb-0.5">
                  {{ recent.category }}
                </span>
                <p class="font-semibold text-gray-800 group-hover:text-[#E3000F] line-clamp-2 leading-snug">
                  {{ recent.title }}
                </p>
              </NuxtLink>
            </div>
          </div>

          <!-- WIDGET 2: PRODUK BEST SELLER -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <h3 class="text-lg font-bold text-gray-900 font-sans flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#E3000F]"></span>
                {{ locale === 'en' ? 'Best Seller Products' : 'Produk Best Seller' }}
              </h3>
              <span class="text-xs bg-red-50 text-[#E3000F] px-2 py-1 rounded font-bold">SNI &amp; TKDN</span>
            </div>

            <div class="space-y-3">
              <NuxtLink 
                v-for="prod in bestSellers" 
                :key="prod.code" 
                :to="prod.link"
                class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#E3000F]/50 hover:bg-red-50/20 transition group"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-12 h-12 rounded-xl bg-white border border-gray-200/80 p-1 flex items-center justify-center shrink-0 shadow-xs group-hover:border-[#E3000F]/40 group-hover:shadow-sm transition duration-300">
                    <img 
                      v-if="prod.image" 
                      :src="prod.image" 
                      :alt="prod.name" 
                      class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div 
                      v-else 
                      class="w-full h-full rounded-lg flex items-center justify-center font-black text-xs"
                      :class="prod.isRed ? 'bg-red-100 text-[#E3000F]' : 'bg-gray-200 text-gray-700'"
                    >
                      {{ prod.code }}
                    </div>
                  </div>
                  <div class="min-w-0">
                    <h4 class="text-sm font-bold text-gray-900 group-hover:text-[#E3000F] transition-colors leading-snug line-clamp-1">{{ prod.name }}</h4>
                    <p class="text-xs text-gray-500 leading-snug line-clamp-1">{{ prod.desc }}</p>
                  </div>
                </div>
                <span class="text-gray-400 group-hover:text-[#E3000F] group-hover:translate-x-0.5 transition-all text-sm font-bold shrink-0 ml-2">→</span>
              </NuxtLink>
            </div>
          </div>

          <!-- WIDGET 3: 60+ CABANG INFO -->
          <div class="bg-gradient-to-br from-red-600 to-red-800 text-white p-6 rounded-2xl shadow-md">
            <span class="inline-block px-2.5 py-1 bg-white/20 text-white rounded text-[11px] font-bold tracking-wider mb-3">{{ locale === 'en' ? 'National Distribution' : 'Distribusi Nasional' }}</span>
            <h4 class="text-lg font-bold mb-2">{{ locale === 'en' ? 'Available in 60+ Branches' : 'Hadir dengan 60+ Cabang' }}</h4>
            <p class="text-xs text-red-100 leading-relaxed mb-4">{{ locale === 'en' ? 'Find the nearest KENCANA lightweight steel branch store across Java, Bali, Sumatra, Kalimantan, and Sulawesi.' : 'Temukan cabang toko baja ringan KENCANA terdekat di Jawa, Bali, Sumatera, Kalimantan, hingga Sulawesi.' }}</p>
            <NuxtLink to="/distributor-kencana" class="inline-flex items-center justify-center w-full py-2.5 px-4 bg-white text-[#E3000F] rounded-lg font-bold text-xs tracking-wider hover:bg-gray-100 transition shadow">
              {{ locale === 'en' ? 'Find Nearest Branch' : 'Cari Cabang Terdekat' }}
            </NuxtLink>
          </div>

          <!-- WIDGET 4: KUISIONER PEMBACA ARTIKEL -->
          <ArticleSurveyWidget
            v-if="isPublishedArticle"
            :slug="currentArticle.slug || (route.params.slug as string)"
            :article-title="currentArticle.title"
          />

        </aside>

      </div>

      <!-- SEKSI ARTIKEL TERKAIT -->
      <section class="mt-20 pt-12 border-t border-gray-200">
        <div class="flex items-center justify-between mb-8">
          <div>
            <span class="text-xs font-bold text-[#E3000F] tracking-wider block mb-1">{{ locale === 'en' ? 'Education & Publications' : 'Edukasi & Publikasi' }}</span>
            <h3 class="text-3xl font-bold text-gray-900 font-sans">{{ locale === 'en' ? 'Related Articles' : 'Artikel Terkait' }}</h3>
          </div>
          <NuxtLink to="/berita" class="text-sm font-semibold text-[#E3000F] hover:underline flex items-center gap-1">
            {{ locale === 'en' ? 'View All News' : 'Lihat Semua Berita' }} <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>

        <!-- Grid Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink 
            v-for="rel in relatedArticles" 
            :key="rel.id" 
            :to="`/berita/${rel.slug}`" 
            class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200/90 flex flex-col group hover:shadow-lg transition"
          >
            <div class="relative h-48 bg-slate-100 overflow-hidden flex items-center justify-center">
              <img 
                v-if="rel.image"
                :src="rel.image" 
                :alt="rel.title" 
                class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              >
              <div v-else class="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-50 text-slate-300 select-none">
                <svg class="w-8 h-8 stroke-[1.2] text-slate-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                <span class="text-[10px] tracking-wider font-medium text-slate-400">{{ t('articles.no_image') }}</span>
              </div>
              <span class="absolute top-3 left-3 bg-[#494949] text-white text-xs font-semibold px-3 py-1 rounded">
                {{ rel.category }}
              </span>
            </div>
            <div class="p-6 flex flex-col flex-1">
              <h4 class="text-lg font-bold text-gray-900 group-hover:text-[#E3000F] transition mb-2 line-clamp-2">
                {{ rel.title }}
              </h4>
              <p class="text-sm text-gray-500 line-clamp-2 mb-4">
                {{ rel.excerpt }}
              </p>
              <div class="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span>{{ rel.date }}</span>
                <span class="text-[#E3000F] font-semibold">{{ t('articles.read_more') }} →</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.hero-mask {
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.82) 0%, rgba(15, 23, 42, 0.95) 100%),
              radial-gradient(circle at 80% 20%, rgba(227, 0, 15, 0.25) 0%, transparent 60%);
}
.footer-gradient {
  background: linear-gradient(180deg, #E3000F 0%, #7C0000 100%);
}

/* Styling Khusus Konten Artikel WordPress (v-html) disesuaikan dengan main.css */
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Fira+Code:wght@400;600&family=Inter:wght@400;600;700&family=Lato:wght@400;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;600;700&family=Nunito:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Oswald:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;600;700&family=Poppins:wght@400;600;700&family=Roboto:wght@400;500;700&display=swap');

.article-content {
  font-family: 'Figtree', sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #374151;
}

.article-content :deep(p) {
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  letter-spacing: 0em;
  margin-top: 0;
  margin-bottom: 20px;
  color: #374151;
  text-align: left;
}

.article-content :deep(p + p) {
  margin-top: 20px;
}

.article-content :deep(h1) {
  font-family: inherit;
  font-size: 2rem;
  line-height: 1.2;
  font-weight: 800;
  color: #111827;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
  letter-spacing: 0em;
}

.article-content :deep(h2) {
  font-family: inherit;
  font-size: 1.5rem;
  line-height: 1.25;
  font-weight: 800;
  color: #111827;
  margin-top: 2rem;
  margin-bottom: 0.75rem;
  letter-spacing: 0em;
}

.article-content :deep(h3) {
  font-family: inherit;
  font-size: 1.25rem;
  line-height: 1.3;
  font-weight: 600;
  color: #1f2937;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  letter-spacing: 0em;
}

.article-content :deep(h4) {
  font-family: inherit;
  font-size: 1.125rem;
  line-height: 1.35;
  font-weight: 600;
  color: #1f2937;
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  letter-spacing: 0em;
}

.article-content :deep(h5),
.article-content :deep(h6) {
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.4;
  font-weight: 600;
  color: #374151;
  margin-top: 1rem;
  margin-bottom: 0.25rem;
  letter-spacing: 0em;
}

.article-content :deep(a) {
  color: #E3000F;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 600;
  transition: color 0.15s ease-in-out;
}

.article-content :deep(a:hover) {
  color: #a5000a;
}

.article-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.5rem;
}

.article-content :deep(ul > li::marker) {
  color: #E3000F;
}

.article-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.5rem;
}

.article-content :deep(ol > li::marker) {
  color: #E3000F;
  font-weight: 700;
}

.article-content :deep(li) {
  font-family: inherit;
  margin-bottom: 0.5rem;
  font-size: inherit;
  line-height: 1.6;
  letter-spacing: 0em;
  color: #374151;
}

.article-content :deep(li > p) {
  margin-top: 0.25rem;
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.article-content :deep(strong),
.article-content :deep(b) {
  color: #111827;
  font-weight: 700;
}

/* Callout 'Baca juga' yang Elegan & Branded */
.article-content :deep(.article-read-also) {
  margin: 1.75rem 0;
  padding: 1rem 1.25rem;
  background-color: #FEF2F2;
  border-left: 4px solid #E3000F;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease-in-out;
}

.article-content :deep(.article-read-also:hover) {
  background-color: #FEE2E2;
}

.article-content :deep(.article-read-also a) {
  color: #1F2937;
  text-decoration: none;
  font-weight: 600;
  line-height: 1.45;
}

.article-content :deep(.article-read-also a:hover) {
  color: #E3000F;
}

/* Formula Box */
.article-content :deep(.article-formula-box) {
  margin: 1.75rem auto;
  padding: 1.25rem 1.5rem;
  background-color: #F8FAFC;
  border: 1px dashed #CBD5E1;
  border-radius: 0.75rem;
  text-align: center;
}

.article-content :deep(img) {
  max-width: 100% !important;
  height: auto !important;
  border-radius: 0.75rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  margin: 1.75rem auto;
  display: block;
}

.article-content :deep(.wp-caption) {
  max-width: 100% !important;
  width: auto !important;
  margin: 2rem auto !important;
  text-align: center;
}

.article-content :deep(.wp-caption-text) {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.625rem;
  font-style: italic;
  text-align: center;
}

.article-content :deep(blockquote:not(.instagram-media)) {
  border-left: 4px solid #E3000F;
  background-color: #FEF2F2;
  padding: 1.25rem 1.5rem;
  border-radius: 0 0.75rem 0.75rem 0;
  margin: 2rem 0;
  font-style: italic;
  color: #1f2937;
}

/* Instagram Reel & Post Embed (Presisi di Tengah, Rapi & Elegan) */
.article-content :deep(blockquote.instagram-media) {
  margin: 2.25rem auto !important;
  display: block !important;
  max-width: 540px !important;
  min-width: 280px !important;
  width: 100% !important;
  border-radius: 16px !important;
  border: 1px solid #e5e7eb !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.07), 0 8px 10px -6px rgba(0, 0, 0, 0.03) !important;
  background: #ffffff !important;
}

.article-content :deep(iframe.instagram-media),
.article-content :deep(.instagram-media-rendered) {
  margin-left: auto !important;
  margin-right: auto !important;
  margin-top: 2.25rem !important;
  margin-bottom: 2.25rem !important;
  display: block !important;
  border-radius: 16px !important;
  border: 1px solid #e5e7eb !important;
  box-shadow: 0 12px 28px -5px rgba(0, 0, 0, 0.09), 0 8px 10px -6px rgba(0, 0, 0, 0.04) !important;
  max-width: 540px !important;
}

.article-content :deep(figure) {
  max-width: 100% !important;
  margin: 2rem 0;
}

.article-content :deep(figcaption) {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.5rem;
  text-align: center;
  font-style: italic;
}

.article-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.75rem 0;
}

.article-content :deep(th),
.article-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 0.75rem 1rem;
  text-align: left;
}

.article-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}
</style>

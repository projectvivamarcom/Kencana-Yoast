<script setup lang="ts">
import { Download } from 'lucide-vue-next'

useHead({
  title: 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: 'PT Kencana Maju Bersama adalah distributor produk-produk bahan bangunan terutama baja ringan berkualitas merek KENCANA® berstandar SNI di Indonesia.'
    },
    { property: 'og:title', content: 'Profil Perusahaan | PT Kencana Maju Bersama' },
    { property: 'og:description', content: 'Distributor bahan bangunan baja ringan terpercaya di Indonesia dengan jaringan cabang luas.' },
    { property: 'og:image', content: '/assets/img/Group-48096996.png' }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/perusahaan/' }
  ]
})

useSeoMeta({
  title: 'Profil Perusahaan | PT Kencana Maju Bersama - Ahlinya Baja Ringan',
  ogTitle: 'PT Kencana Maju Bersama | Profil Perusahaan',
  ogDescription: 'Perusahaan distributor bahan bangunan baja ringan terpercaya dengan merek KENCANA® Ahlinya Baja Ringan, TIDAK TIPU-TIPU.',
  ogUrl: 'https://kencanaindonesia.co.id/perusahaan/',
  ogImage: '/assets/img/Group-48096996.png'
})

const misiList = [
  'Mendistribusikan produk - produk bahan bangunan berkualitas',
  'Mendistribusikan produk secara merata di seluruh wilayah Indonesia',
  'Menjaga kontinuitas pasokan',
  'Menjaga kepuasan pelanggan'
]

const nilaiPerusahaan = [
  {
    judul: 'INTEGRITAS',
    img: '/assets/img/integritas.webp',
    deskripsi: [
      'Perusahaan harus mampu melahirkan dan mempertahankan produk sesuai regulasi dan membentuk sumber daya manusia (SDM) yang kredibel.',
      'Produk atau pelayanan harus diberikan bukan sekedar memenuhi yang dikampanyekan, tapi juga dilakukan dengan penuh suka cita, komitmen, dan konsisten.',
      'Menjunjung tinggi kepercayaan pelanggan yang sudah diberikan dengan melalui pelayanan yang bertanggung jawab dan berkesinambungan.'
    ]
  },
  {
    judul: 'KUALITAS',
    img: '/assets/img/kualitas.webp',
    deskripsi: [
      'Perusahaan harus mampu melahirkan dan mempertahankan produk bernilai tinggi di sepanjang waktu yang dihasilkan oleh SDM bermutu.',
      'Memberikan produk dan layanan kepada pelanggan dalam rangka memenuhi atau melampaui harapan yang diinginkan.',
      'Senantiasa memberikan pelatihan pelatihan bagi pengembangan Sumber Daya Manusia di semua posisi untuk hasil kerja terbaik.'
    ]
  },
  {
    judul: 'HARMONI',
    img: '/assets/img/harmoni.webp',
    deskripsi: [
      'Menjadikan keselarasan pola pikir dan tindakan sebagai peran penting bagi setiap anak usaha dan departemen dalam mencapai cita harapan perusahaan secara holistik.',
      'Membuka saluran komunikasi yang efektif dan terbuka antara manajemen dan karyawan dalam rangka menjaga kondusifitas dan mendukung peningkatan produktifitas.',
      'Kepercayaan dibangun dengan rasa memiliki yang tinggi dengan tetap menjaga profesionalitas dalam setiap penyelesaian persoalan.'
    ]
  },
  {
    judul: 'DINAMIS',
    img: '/assets/img/dinamis.webp',
    deskripsi: [
      'Perusahaan berkemampuan dengan cepat menghadapi segala perubahan terjadi, baik perubahan regulasi, perubahan lingkungan, serta perubahan pasar.',
      'Seluruh sumber daya yang ada harus bisa diintegrasikan untuk mencapai tujuan pengembangan produk maupun bisnis baru.',
      'Setiap kompetensi individu bersiap sedia untuk dikonfigurasi ulang sesuai kebutuhan dalam organisasi.'
    ]
  },
  {
    judul: 'INOVATIF',
    img: '/assets/img/inovatif.webp',
    deskripsi: [
      'Perusahaan berproses terus menerus untuk menghasilkan ide ide baru, baik untuk produk, layanan, maupun model bisnis yang membawa perubahan dalam operasional maupun industri secara keseluruhan.',
      'Seluruh elemen perusahaan berfokus pada penciptaan nilai tambah dan keunggulan kompetitif produk yang dihasilkan dengan cara cara baru yang efektif dan efisien.',
      'Menyadari sepenuhnya bahwa untuk mencapai kesuksesan jangka Panjang, menjadi kreatif adalah salah satu kunci keberhasilan.'
    ]
  }
]

const keunggulanPillars = [
  {
    title: 'STANDARISASI SNI',
    desc: 'Semua produk KENCANA® telah lulus uji dan bersertifikasi SNI Profil Rangka Baja Ringan No. 8399:2017 serta SNI BJLAS No. 4096:2007/2019 demi keselamatan bangunan Anda.'
  },
  {
    title: 'KOMITMEN TKDN',
    desc: 'Tingkat Komponen Dalam Negeri (TKDN) tinggi membuktikan dedikasi penuh KENCANA® dalam memajukan industri manufaktur baja ringan serta perekonomian nasional.'
  },
  {
    title: 'SOFTWARE MAXICAD',
    desc: 'Sistem software MaxiCAD dirancang khusus untuk perhitungan kuda-kuda baja ringan KENCANA® secara presisi, akurat, hemat waktu, dan terjamin keamanannya.'
  },
  {
    title: 'GARANSI HINGGA 20 TAHUN',
    desc: 'KENCANA® memberikan jaminan perlindungan garansi resmi hingga 20 tahun terhadap ketahanan karat dan integritas struktural produk untuk ketenangan jangka panjang.'
  }
]
</script>

<template>
  <div class="font-sans bg-white overflow-x-hidden w-full">

<!-- ========== HERO SECTION ========== -->
<section class="relative bg-neutral-900 overflow-hidden group/hero">
  <div class="relative w-full min-h-[380px] xs:min-h-[420px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[640px] flex items-center">
    <!-- Hero Background Image -->
    <img
      src="/assets/img/Group-48096996.png"
      alt="Profil Perusahaan PT Kencana Maju Bersama"
      class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
      loading="eager"
    />
    <!-- Subtle gradient overlay on the left for contrast -->
    <div class="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent"></div>

    <!-- Hero Content Overlay -->
    <div class="relative z-10 w-full max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 pt-10 sm:pt-12 pb-20 sm:pb-24">
      <div class="max-w-full sm:max-w-md md:max-w-xl text-white">
        <h1 class="hero-anim hero-anim-1 text-3xl xs:text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white leading-[1.1] tracking-tight mb-3 drop-shadow-md">
          Profil<br />Perusahaan
        </h1>
        <p class="hero-anim hero-anim-2 text-[11px] xs:text-xs sm:text-sm lg:text-base font-bold text-white uppercase tracking-[0.15em] sm:tracking-[0.2em] drop-shadow">
          PT KENCANA MAJU BERSAMA
        </p>
      </div>
    </div>

    <!-- Straight Layered Diagonal V-Cut Divider (bottom of hero) -->
    <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-10 sm:h-14 md:h-20 lg:h-28">
      <svg
        viewBox="0 0 1440 120"
        fill="none"
        preserveAspectRatio="none"
        class="w-full h-full block"
      >
        <!-- Background subtle translucent layer -->
        <path
          d="M0,120 L0,20 L720,95 L1440,20 L1440,120 Z"
          fill="rgba(255,255,255,0.45)"
        />
        <!-- Foreground solid white layer -->
        <path
          d="M0,120 L0,55 L720,120 L1440,55 L1440,120 Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  </div>
</section>


    <!-- ========== BREADCRUMB ========== -->
    <div class="bg-white px-5 sm:px-8 md:px-10 lg:px-16 pt-6 sm:pt-8 pb-3">
      <div class="max-w-[1340px] mx-auto flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-500">
        <NuxtLink to="/" class="hover:text-kencana-red transition-colors font-medium">Home Page</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-bold">Perusahaan</span>
      </div>
    </div>


    <!-- ========== SEJARAH SINGKAT ========== -->
    <section id="sejarah" class="pt-4 sm:pt-6 pb-10 sm:pb-14 md:pb-16 bg-white">
      <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-start">

          <!-- Title -->
          <div class="md:col-span-4 lg:col-span-3">
            <h2 class="text-2xl sm:text-3xl md:text-3xl lg:text-[2.6rem] font-bold text-gray-800 leading-[1.15] tracking-tight">
              Sejarah<br class="hidden sm:block" /> Singkat
            </h2>
          </div>

          <!-- Description + Download PDF Button + Certification Badges -->
          <div class="md:col-span-8 lg:col-span-5 space-y-4 text-sm sm:text-[15px] text-gray-700 leading-relaxed">
            <p class="text-justify">
              PT Kencana Maju Bersama merupakan perusahaan distributor produk-produk bahan bangunan,
              terutama produk baja ringan dengan merek dagang KENCANA® yang diproduksi oleh PT Kepuh Kencana Arum.
            </p>
            <p class="text-justify">
              Didirikan pada tahun <span class="text-kencana-red font-bold">1991</span>,
              perusahaan ini memiliki komitmen untuk terus menyediakan produk berkualitas dengan merek
              <strong class="text-gray-900 font-bold">KENCANA®</strong> yang diproduksi oleh PT Kepuh Kencana Arum,
              produsen baja ringan terkemuka yang telah memiliki pengalaman dalam industri selama puluhan tahun.
            </p>
            <p class="text-justify">
              PT Kencana Maju Bersama telah hadir di berbagai kota besar di Indonesia, untuk memberikan kemudahan
              bagi masyarakat dalam mendapatkan produk-produk
              <strong class="text-gray-900 font-bold">KENCANA® Ahlinya Baja Ringan, TIDAK TIPU-TIPU</strong>.
            </p>

            <!-- Download Company Profile PDF Button -->
            <div class="pt-2">
              <a
                href="/docs/Company-Profile.pdf"
                download="Company-Profile-PT-Kencana-Maju-Bersama.pdf"
                target="_blank"
                class="inline-flex items-center justify-center gap-2.5 bg-[#E3000F] hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-6 py-3 sm:py-2.5 min-h-[44px] rounded-full transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 w-full xs:w-auto"
              >
                <Download class="w-4 h-4 shrink-0" />
                <span>DOWNLOAD PDF</span>
              </a>
            </div>

            <!-- Certification Badges (SNI, LRQA, KAN, TOP BRAND, etc.) -->
            <div class="pt-3 sm:pt-4">
              <img
                src="/images/general/sni-dkk.png"
                alt="Sertifikasi Mutu SNI, LRQA, KAN, TOP BRAND Kencana"
                class="h-8 sm:h-9 md:h-11 w-auto max-w-full object-contain"
                loading="lazy"
              />
            </div>
          </div>

          <!-- Video Player Embed -->
          <div class="md:col-span-12 lg:col-span-4 w-full">
            <div class="relative w-full overflow-hidden rounded-2xl shadow-xl border border-gray-100 bg-slate-900 aspect-video max-w-full">
              <iframe
                src="https://www.youtube.com/embed/lyIFEuSWm8E"
                title="KENCANA Ahlinya Baja Ringan, TIDAK TIPU-TIPU!"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                loading="lazy"
                class="absolute inset-0 w-full h-full border-0"
              ></iframe>
            </div>
          </div>

        </div>
      </div>
    </section>


<!-- ========== VISI & MISI (COMPACT, DIVIDED-LIST STYLE) ========== -->
<section id="visi-misi" class="pt-2 sm:pt-4 pb-8 sm:pb-12 md:pb-16 bg-white">
  <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-8 items-stretch">

      <!-- VISI: kartu foto, compact -->
      <div class="md:col-span-5 relative rounded-2xl overflow-hidden shadow-lg group min-h-[240px] xs:min-h-[280px] sm:min-h-[320px] md:min-h-[340px] lg:min-h-[360px]">
        <img
          src="/assets/img/visi.jpeg"
          alt="Visi PT Kencana Maju Bersama"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35"></div>

        <div class="relative z-10 h-full flex flex-col justify-between p-5 xs:p-6 sm:p-8 lg:p-10">
          <span class="inline-flex items-center gap-2 text-white/75 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em]">
            <span class="w-5 h-[2px] bg-[#E4231C]"></span>
            Visi Perusahaan
          </span>

         <h3 class="text-base xs:text-lg sm:text-xl lg:text-[22px] font-semibold text-white leading-[1.45] tracking-[-0.005em] max-w-[260px] drop-shadow-sm">
          Menjadi perusahaan distribusi bahan bangunan terbesar di Indonesia
        </h3>
        </div>
      </div>

      <!-- MISI: panel terang, divided list -->
      <div class="md:col-span-7 rounded-2xl bg-[#F7F5F2] border border-black/5 p-5 xs:p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
        <span class="inline-flex items-center gap-2 text-[#1A1A1A]/60 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] mb-5 sm:mb-6">
          <span class="w-5 h-[2px] bg-[#E4231C]"></span>
          Misi Perusahaan
        </span>

        <ol class="divide-y divide-black/10">
          <li
            v-for="(misi, i) in misiList"
            :key="i"
            class="flex items-start gap-3 sm:gap-4 py-3.5 sm:py-4 first:pt-0 last:pb-0"
          >
            <span class="text-lg lg:text-xl font-bold text-[#E4231C] tabular-nums tracking-tight shrink-0 w-7 sm:w-8">
              {{ String(i + 1).padStart(2, '0') }}
            </span>
            <p class="text-[#1A1A1A] text-sm lg:text-[15px] font-medium leading-relaxed pt-0.5">
              {{ misi }}
            </p>
          </li>
        </ol>
      </div>

    </div>
  </div>
</section>

    <!-- ========== TRANSITION DIVIDER: WHITE TO RED (SHARP V-WEDGE) ========== -->
    <div class="relative w-full overflow-hidden leading-none -mb-1">
      <svg
        viewBox="0 0 1440 120"
        fill="none"
        preserveAspectRatio="none"
        class="w-full h-10 sm:h-14 md:h-20 lg:h-28 block"
      >
        <!-- Base Red Chevron Polygon -->
        <path d="M0,0 L720,120 L1440,0 L1440,120 L0,120 Z" fill="#dc0404" />
        <!-- Subtle Top Darker Red Wings for dimension -->
        <path d="M0,0 L720,120 L0,25 Z" fill="rgba(0,0,0,0.12)" />
        <path d="M1440,0 L720,120 L1440,25 Z" fill="rgba(0,0,0,0.12)" />
      </svg>
    </div>


    <!-- ========== NILAI-NILAI PERUSAHAAN (RED BACKGROUND: #dc0404) ========== -->
    <section id="nilai" class="bg-[#dc0404] text-white pt-2 sm:pt-4 pb-12 sm:pb-20 md:pb-24">
      <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">

        <!-- Heading -->
        <div class="mb-8 sm:mb-10 md:mb-14">
          <h2 class="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
            Nilai - nilai<br />Perusahaan
          </h2>
        </div>

        <!-- Value Cards -->
        <div class="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
          <div
            v-for="nilai in nilaiPerusahaan"
            :key="nilai.judul"
            class="border border-white/15 sm:border-transparent hover:border-white rounded-xl p-4 sm:p-5 flex flex-col justify-start h-full transition-all duration-300 ease-out"
          >
            <!-- Trapezoid Header Badge Image (fixed height wrapper for alignment) -->
            <div class="mb-4 sm:mb-5 h-[90px] sm:h-[110px] flex justify-center items-center">
              <img
                :src="nilai.img"
                :alt="nilai.judul"
                class="max-w-[140px] sm:max-w-[160px] max-h-full w-auto h-auto object-contain hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>

            <!-- Bullet Descriptions -->
            <div class="space-y-3 text-left w-full">
              <p
                v-for="(desc, di) in nilai.deskripsi"
                :key="di"
                class="text-white/95 text-xs leading-relaxed font-normal"
              >
                {{ desc }}
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>


    <!-- ========== KEUNGGULAN PRODUK (RED BACKGROUND: #dc0404) ========== -->
    <section id="keunggulan" class="bg-[#dc0404] text-white pt-5 sm:pt-6 pb-12 sm:pb-20 md:pb-24">
      <div class="max-w-[1340px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">

        <!-- Left Subtitle -->
        <div class="mb-2">
          <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Keunggulan<br />Produk
          </h3>
        </div>

        <!-- Center Big Heading -->
        <div class="text-center my-5 sm:my-6 md:my-8">
          <h2 class="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-wide sm:tracking-wider uppercase drop-shadow-md">
            KEUNGGULAN PRODUK
          </h2>
        </div>

        <!-- Center Product Hero Graphic -->
        <div class="flex justify-center items-center my-5 sm:my-6 md:my-10">
          <div class="relative max-w-[680px] w-full px-2 sm:px-4">
            <img
              src="/images/general/keunggulan-produk-transparent.png"
              alt="Keunggulan Produk Atap Baja Ringan Kencana Bergaransi 20 Tahun"
              class="w-full h-auto object-contain mx-auto drop-shadow-[0_20px_35px_rgba(0,0,0,0.35)] hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </div>
        </div>

        <!-- 4 Feature Columns -->
        <div class="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 md:gap-8 pt-6 sm:pt-8 md:pt-12 text-left">
          <div
            v-for="(item, idx) in keunggulanPillars"
            :key="idx"
            class="space-y-2 border-t border-white/20 pt-4"
          >
            <h4 class="text-sm sm:text-base font-extrabold text-white tracking-wide uppercase">
              {{ item.title }}
            </h4>
            <p class="text-white/90 text-xs sm:text-[13px] leading-relaxed">
              {{ item.desc }}
            </p>
          </div>
        </div>

      </div>
    </section>


    <!-- ========== SERTIFIKAT ========== -->
    <!-- FIX: bg dipasang langsung di section ini (bukan cuma di div pembungkus luar),
         supaya sama persis polanya dengan section banner di halaman Berita yang sudah terbukti tidak ada gap -->
    <section id="sertifikat" class="bg-[#C90000] text-white py-12 sm:py-16 md:py-24">
      <div class="max-w-[1100px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 md:gap-16 items-start">

        <!-- Certificate 1: SNI -->
        <div class="flex flex-col items-center text-center space-y-4">
          <div>
            <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white tracking-widest uppercase">
              SERTIFIKAT
            </h3>
            <p class="text-xs sm:text-sm font-semibold text-white/90 uppercase tracking-wider mt-1">
              STANDAR NASIONAL INDONESIA
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[280px] sm:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif1.webp"
              alt="Sertifikat Standar Nasional Indonesia Kencana"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-SNI-1.pdf"
              download="Sertifikat-SNI-Kencana.pdf"
              target="_blank"
              class="inline-flex items-center justify-center gap-2 bg-[#E32828] hover:bg-white hover:text-[#E32828] text-white border-2 border-white font-extrabold text-xs sm:text-sm px-8 py-3 sm:py-2.5 min-h-[44px] rounded-full transition-all duration-200 shadow-lg active:scale-95 w-full xs:w-auto"
            >
              <Download class="w-4 h-4" />
              <span>DOWNLOAD</span>
            </a>
          </div>

          <p class="text-white/90 text-xs sm:text-[13px] max-w-xs leading-relaxed">
            KENCANA telah memperoleh sertifikat SNI dari Badan Sertifikat SNI.
          </p>
        </div>

        <!-- Certificate 2: ISO 9001:2015 -->
        <div class="flex flex-col items-center text-center space-y-4">
          <div>
            <h3 class="text-xl xs:text-2xl sm:text-3xl font-extrabold text-white tracking-widest uppercase">
              SERTIFIKAT
            </h3>
            <p class="text-xs sm:text-sm font-semibold text-white/90 uppercase tracking-wider mt-1">
              STANDAR MUTU ISO
            </p>
          </div>

          <!-- Framed Certificate Image -->
          <div class="w-full max-w-[280px] sm:max-w-[340px] transition-transform duration-300 hover:scale-[1.02]">
            <img
              src="/assets/img/sertif2.webp"
              alt="Sertifikat ISO 9001:2015 LRQA Kencana"
              class="w-full h-auto object-contain mx-auto drop-shadow-2xl"
              loading="lazy"
            />
          </div>

          <!-- Download Button -->
          <div class="pt-2 w-full flex justify-center">
            <a
              href="/docs/SERTIFIKAT-ISO.pdf"
              download="Sertifikat-ISO-Kencana.pdf"
              target="_blank"
              class="inline-flex items-center justify-center gap-2 bg-[#E32828] hover:bg-white hover:text-[#E32828] text-white border-2 border-white font-extrabold text-xs sm:text-sm px-8 py-3 sm:py-2.5 min-h-[44px] rounded-full transition-all duration-200 shadow-lg active:scale-95 w-full xs:w-auto"
            >
              <Download class="w-4 h-4" />
              <span>DOWNLOAD</span>
            </a>
          </div>

          <p class="text-white/90 text-xs sm:text-[13px] max-w-xs leading-relaxed">
            PT Kepuh Kencana Arum memberikan jaminan mutu produk melalui standar mutu internasional ISO.
          </p>
        </div>

      </div>
      </div>
    </section>


    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block m-0 p-0">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block m-0 p-0"
        loading="lazy"
      />
    </section>

  </div>
</template>
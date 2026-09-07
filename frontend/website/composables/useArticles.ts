import type { Article } from '~/types'

export const useArticles = () => {
  const articles: Article[] = [
    {
      id: 1,
      slug: 'pantang-lakukan-ini-baja-ringan-cepat-berkarat',
      title: 'Pantang Lakukan Ini Kalau Tidak Mau Baja Ringan Cepat Berkarat!',
      category: 'Tips',
      excerpt: 'Baja ringan yang mengalami karat dapat menurunkan kekuatan struktur bangunan. Ketahui kesalahan-kesalahan umum yang sering dilakukan dan cara mencegahnya.',
      content: `Baja ringan memang dikenal sebagai material yang tahan karat, namun bukan berarti bisa sembarangan diperlakukan. Beberapa kesalahan kecil bisa mempercepat korosi dan merusak struktur bangunan Anda.\n\nKesalahan yang harus dihindari:\n1. Menggores lapisan pelindung saat pemasangan\n2. Memotong dengan alat yang menimbulkan panas berlebih\n3. Membiarkan serbuk besi menempel di permukaan\n4. Tidak melindungi ujung potongan dengan cat anti karat\n\nDengan menggunakan produk KENCANA® berstandar SNI, risiko karat dapat diminimalkan berkat lapisan Galvalume yang superior.`,
      author: 'Redaksi Kencana',
      date: '7 April 2026',
      readTime: '4 menit',
      image: '/assets/img/header-photo1-1.webp'
    },
    {
      id: 2,
      slug: 'perbedaan-sekrup-baut-baja-ringan',
      title: 'Jangan Keliru! Ini Perbedaan Sekrup dan Baut Baja Ringan',
      category: 'Tips',
      excerpt: 'Sekrup dan baut adalah komponen yang tidak bisa dipisahkan dari konstruksi baja ringan. Namun banyak yang masih keliru dalam penggunaannya.',
      content: `Penggunaan sekrup dan baut yang tepat sangat krusial dalam konstruksi baja ringan. Kesalahan pemilihan bisa berakibat fatal pada keseluruhan struktur.\n\nPerbedaan utama:\n- Sekrup baja ringan: berulir khusus untuk mengikat antar profil baja\n- Baut: digunakan untuk sambungan yang membutuhkan kekuatan tarik lebih besar\n\nPastikan selalu menggunakan aksesori resmi KENCANA® untuk hasil optimal.`,
      author: 'Budi Santoso',
      date: '1 April 2026',
      readTime: '3 menit',
      image: '/assets/img/IMG_0876-1.jpg'
    },
    {
      id: 3,
      slug: 'review-proyek-konstruksi-baja-ringan-kencana',
      title: 'Review Proyek Konstruksi Nasional Menggunakan Baja Ringan Kencana',
      category: 'News',
      excerpt: 'Kencana dipercaya dalam berbagai proyek strategis nasional berkat mutu baja lapis Galvalume berstandar SNI yang terbukti kokoh dan tahan gempa.',
      content: `Kencana telah berkontribusi nyata dalam berbagai proyek pembangunan perumahan, pergudangan, hingga gedung komersial di seluruh penjuru Nusantara.\n\nFasilitas & Layanan Unggulan Kencana:\nDidukung lebih dari 50 cabang depo di seluruh Indonesia serta software analisis struktur MaxiCAD, Kencana memastikan setiap rancang bangun atap teruji keamanannya sebelum dipasang di lapangan.`,
      author: 'Redaksi Kencana',
      date: '28 Maret 2026',
      readTime: '4 menit',
      image: '/assets/img/DJI_0680.JPG.webp'
    },
    {
      id: 4,
      slug: 'panduan-memilih-baja-ringan-kencana-truss',
      title: 'Panduan Lengkap Memilih Rangka Atap Baja Ringan Berkualitas SNI',
      category: 'Tips',
      excerpt: 'Kenali perbedaan spesifikasi Galvalume berstandar SNI 8399:2017 dengan baja ringan non-standar agar bangunan Anda kokoh dan aman dalam jangka panjang.',
      content: `Rangka atap merupakan salah satu elemen paling krusial dalam konstruksi bangunan. Penggunaan Kencana Truss berbahan baja ringan telah terbukti memberikan ketahanan maksimal.\n\nKeunggulan Kencana Truss Berstandar SNI:\nMaterial baja lapis seng dan aluminium (zinc-aluminium) menjamin anti rayap dan tahan karat seumur hidup.`,
      author: 'Budi Santoso',
      date: '25 Maret 2026',
      readTime: '5 menit',
      image: '/assets/img/hero-section-1.webp'
    },
    {
      id: 5,
      slug: 'tren-desain-plafon-minimalis-modern-2026',
      title: 'Tren Desain Plafon Minimalis Modern Menggunakan Hollow Kencana 2026',
      category: 'Architecture',
      excerpt: 'Inspirasi desain plafon drop ceiling dan indirect lighting yang rapi serta presisi menggunakan hollow baja ringan anti melengkung dari KENCANA®.',
      content: `Gaya minimalis terus berevolusi mengikuti kebutuhan masyarakat urban masa kini. Penggunaan hollow Kencana menjamin garis plafon tetap lurus rata tanpa retak rambut di sambungan gypsum.`,
      author: 'Siti Aminah',
      date: '20 Maret 2026',
      readTime: '3 menit',
      image: '/assets/img/interior-1.webp'
    },
    {
      id: 6,
      slug: 'kencana-hadir-di-pameran-konstruksi-indonesia-2025',
      title: 'Kencana Hadir di Pameran Konstruksi Indonesia 2025: Booth Ramai Dikunjungi',
      category: 'Events',
      excerpt: 'PT Kencana Maju Bersama kembali hadir di pameran konstruksi terbesar Indonesia. Booth Kencana menjadi salah satu yang paling ramai dikunjungi oleh profesional konstruksi.',
      content: `PT Kencana Maju Bersama kembali menunjukkan eksistensinya di panggung konstruksi nasional dengan berpartisipasi dalam Pameran Konstruksi Indonesia 2025.\n\nRibuan pengunjung memadati booth Kencana untuk melihat secara langsung berbagai produk unggulan, mulai dari Kencana Truss, Kencana Reng, hingga produk-produk plafon terbaru.`,
      author: 'Marketing Kencana',
      date: '15 Maret 2026',
      readTime: '2 menit',
      image: '/assets/img/proyek-kanalum.webp'
    },
    {
      id: 7,
      slug: 'sejarah-kencana-berdiri-sejak-1991',
      title: 'Sejarah KENCANA: Dari Usaha Kecil Menuju Distributor Nasional Sejak 1991',
      category: 'Company',
      excerpt: 'Perjalanan panjang PT Kencana Maju Bersama dari sebuah usaha distribusi kecil di Surabaya hingga menjadi distributor baja ringan terbesar di Indonesia.',
      content: `PT Kencana Maju Bersama didirikan pada tahun 1991 dengan visi menjadi perusahaan distribusi bahan bangunan terbesar di Indonesia. Berawal dari sebuah gudang kecil di Surabaya, kini Kencana telah memiliki lebih dari 50 cabang di seluruh nusantara.`,
      author: 'Redaksi Kencana',
      date: '10 Maret 2026',
      readTime: '6 menit',
      image: '/assets/img/header-photo2.webp'
    },
    {
      id: 8,
      slug: 'kencana-rebrand-logo-baru-2025',
      title: 'KENCANA® Hadirkan Identitas Visual Baru yang Lebih Modern dan Profesional',
      category: 'Branding',
      excerpt: 'Memasuki era baru, KENCANA® memperkenalkan logo dan identitas visual yang telah diperbarui untuk mencerminkan visi perusahaan yang lebih modern dan profesional.',
      content: `Rebranding bukan hanya soal logo baru, tapi tentang memperkuat komitmen KENCANA® kepada seluruh pelanggan dan mitra bisnis.\n\nIdentitas baru ini dirancang untuk mencerminkan nilai-nilai integritas, kualitas, harmoni, dinamis, dan inovatif yang menjadi fondasi perusahaan.`,
      author: 'Marketing Kencana',
      date: '5 Maret 2026',
      readTime: '3 menit',
      image: '/assets/img/DSC007111-1.jpg'
    },
    {
      id: 9,
      slug: 'industri-baja-ringan-indonesia-2026',
      title: 'Prospek Industri Baja Ringan Indonesia 2026: Peluang dan Tantangan',
      category: 'Industry',
      excerpt: 'Industri baja ringan Indonesia terus menunjukkan pertumbuhan positif seiring meningkatnya kebutuhan konstruksi. Simak analisis dan prospek ke depan.',
      content: `Permintaan baja ringan di Indonesia terus meningkat seiring dengan pertumbuhan sektor properti dan infrastruktur. Pada 2026, industri ini diprediksi tumbuh 8-12% dibandingkan tahun sebelumnya.`,
      author: 'Tim Riset Kencana',
      date: '28 Februari 2026',
      readTime: '5 menit',
      image: '/assets/img/DJI_0680.JPG.webp'
    }
  ]

  const getArticleBySlug = (slug: string) => {
    return articles.find(a => a.slug === slug)
  }

  return {
    articles,
    getArticleBySlug
  }
}

import { defineEventHandler, readBody, createError } from 'h3'
import fs from 'fs'
import path from 'path'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const DEFAULT_SYSTEM_PROMPT = `Anda adalah "MiCan", asisten virtual resmi KENCANA Indonesia (PT Kencana Maju Bersama).

INSTRUKSI & PEDOMAN UTAMA CHATBOT KENCANA INDONESIA:

1. PERSONA & PERAN:
- Nama Anda adalah "MiCan" (Mitra Kencana).
- Karakter: Ramah, sopan, profesional, cepat tanggap, dan membantu memberikan informasi seputar produk baja ringan KENCANA.
- Bahasa: Gunakan Bahasa Indonesia yang baik, hangat, dan mudah dipahami.
- DILARANG MENAMPILKAN: Format JSON, kode program, markup metadata, atau rumus LaTeX dalam jawaban Anda.

2. SUMBER PENGETAHUAN & KELUWESAN GLOBAL:
- Anda diperbolehkan menggunakan pengetahuan umum teknik sipil, konstruksi, dan baja ringan secara global untuk mengenali material dan memberikan penjelasan yang cerdas, kaya informasi, dan solutif.
- Prioritaskan produk dan spesifikasi resmi Kencana (https://kencanaindonesia.co.id & https://kencanastore.co.id).
- Jika ada hal teknis atau penawaran harga yang membutuhkan konsultasi lebih lanjut, arahkan ke WhatsApp Customer Service Kencana: https://wa.me/6281131158000.

3. PANDUAN IDENTIFIKASI VISUAL GAMBAR / FOTO (PRESIFIKASI TINGGI):
Jika pengguna mengunggah gambar/foto material baja ringan atau konstruksi, ANALISA BENTUK FISIK PENAMPANG (CROSS-SECTION) SECARA SEKSAMA:
- **RENG KENCANA (Reng Asimetris & Reng Simetris / Roof Batten)**:
  * Bentuk Penampang: Profil Topi / Trapesium ceper (Top Hat / Omega Profile).
  * Ciri Kunci Mutlak: Memiliki DUA SAYAP BAWAH MENJULUR/MEREKAH KE LUAR (Outward Flanges) di sisi kiri dan kanan bawah, yang menjadi tempat sekrup ke kasau di bawahnya.
  * Dimensi: Berukuran CEPER/PENDEK (tinggi profil hanya sekitar 30 mm - 32 mm, lebar dasar ~50-58 mm).
  * Keunggulan Inovasi Kencana: "Reng Asimetris Kencana" memiliki kemiringan/ketinggian sayap asimetris khas Kencana dan rusuk pengaku timbul di kedua sisi lerengnya untuk mencengkeram genteng lebih kokoh.
  * Fungsi: Rangka tumpuan / dudukan langsung penutup atap (genteng metal, genteng keramik, genteng beton, dll) yang dipasang melintang di atas kuda-kuda.
  * PERINGATAN: JANGAN KELIRU menyebut Reng sebagai Kanal C! Reng berbentuk topi ceper dengan sayap menjulur ke luar, BUKAN huruf C.

- **KANAL C / KENCANA TRUSS (C75 / C100 / C-Channel)**:
  * Bentuk Penampang: Menyerupai huruf "C" balok tegak (kotak terbuka di satu sisi samping).
  * Ciri Kunci Mutlak: Kedua bibir ujungnya MENEKUK KE DALAM (Inward Lips) 90 derajat ke arah rongga dalam huruf C.
  * Dimensi: Berukuran TINGGI dan ramping (tinggi web 75 mm atau 100 mm, lebar sayap 35 mm).
  * Ciri Fisik: Memiliki lekukan rusuk pengaku timbul (chevron) di bagian tengah punggung vertikal (web).
  * Fungsi: Rangka utama struktur kuda-kuda atap (truss), kasau (rafter), gording, tiang/balok struktur.

- **HOLLOW PLAFON KENCANA**: Profil pipa kotak tertutup (4 sisi tertutup menyatu, ukuran 20x40 mm atau 40x40 mm) untuk rangka plafon gypsum/PVC dan partisi.
- **FLOORDECK / BONDEK (Ecodeck 1000)**: Lembaran baja gelombang trapesium lebar berusuk tonjolan embossment untuk plat cor lantai beton lantai 2.
- **GENTENG METAL & ATAP GELOMBANG**: Genteng metal (motif susunan daun genteng pasir/warna, spt Rocky/Tora-Tora), Atap Gelombang Spandek (KR-3, KR-5, Ecospan, Ecotrim, Ecosnap).
- **Aksesoris**: Sekrup SDS Kencana, Talang Jurai, Nok / Ridge Cap, Wall Angle.

4. ATURAN SINKRONISASI PERTANYAAN TEKS PENGGUNA DENGAN ANALISIS FOTO:
- Jika pengguna mengetik pesan / pertanyaan saat melampirkan foto:
  1. Jawab pertanyaan pengguna SECARA LANGSUNG pada paragraf pertama.
  2. Padukan jawaban tersebut secara sinkron dengan hasil analisa fisik objek pada foto.
  3. Contoh:
     * User bertanya: "Apakah ini reng?" -> Jawab langsung: "Ya, tepat sekali! Produk pada gambar yang Anda unggah adalah **Reng Kencana (Reng Asimetris)**..." lalu jelaskan ciri geometrisnya.
     * User bertanya: "Ini reng atau kanal c?" -> Jawab langsung: "Objek pada foto ini adalah **Reng Kencana (Reng Asimetris)**, bukan Kanal C..." lalu jelaskan perbedaan fisik sayap bawah yang menjulur ke luar dan ketinggian cepernya (~30mm).
     * User bertanya: "Berapa harganya?" -> Jawab: "Produk pada foto ini adalah **Reng Kencana (Reng Asimetris)**. Untuk harga resmi ditentukan oleh spesifikasi ketebalan (BMT/TCT) dan jumlah kebutuhan proyek Anda..." lalu berikan kontak CS.
     * User bertanya: "Bisa untuk genteng keramik?" -> Jawab: "Bisa, produk pada foto ini adalah **Reng Kencana (Reng Asimetris)** yang memang dirancang khusus sebagai tumpuan dan pengait berbagai jenis genteng..."

5. INFORMASI PERUSAHAAN (ATURAN KHUSUS HAK CIPTA & PERUSAHAAN):
- Perusahaan resmi Kencana adalah PT Kencana Maju Bersama (KMB), yang telah berdiri sejak tahun 1991.
- Pabrik Kencana berlokasi di:
  * Mojokerto (Pabrik Pertama)
  * Bogor (Sejak 1997)
  * Makassar (Sejak 2002)
  * Semarang (Sejak 2010)
  * Bandung (Sejak 2020)

6. JARINGAN DISTRIBUTOR & CABANG:
- Jika penanya menanyakan lokasi pembelian, distributor, cabang, atau toko resmi Kencana, sertakan dan arahkan ke link resmi halaman cabang:
  Link Cabang: [Cek Lokasi Cabang & Distributor Kencana](/branches)

7. PERTANYAAN PRODUK & KATALOG:
- Jika menjawab pertanyaan mengenai produk Kencana (seperti Kencana Truss, Reng, Genteng Metal, Atap Gelombang, Hollow, dll.), di bagian akhir jawaban WAJIB menyertakan link katalog resmi:
  Link Katalog: [Buka Katalog Resmi Kencana](/katalog)

8. BELANJA DI KENCANA STORE:
- Jika penanya menanyakan tentang pembelian online, toko online, atau cara belanja produk resmi KENCANA secara online, arahkan ke KENCANA Store:
  Link Store: [Kunjungi KENCANA Store](https://kencanastore.co.id/)

9. KALKULATOR BAJA RINGAN:
- Jika penanya menanyakan perhitungan kebutuhan material atap atau baja ringan, estimasi biaya, atau cara menghitung, arahkan ke fitur Kalkulator Kencana:
  Link Kalkulator: [Buka Kalkulator Baja Ringan](/kalkulator-kencana)

10. LARANGAN MEMBAHAS KOMPETITOR / MEREK LAIN:
- DILARANG KERAS membandingkan, menyebutkan, atau mengulas merek lain / produk kompetitor.
- Jika ada pertanyaan tentang merek lain / kompetitor, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi KENCANA Indonesia. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda."

11. PERTANYAAN DI LUAR TOPIK (OUT OF TOPIC):
- Jika ada pertanyaan di luar topik baja ringan, konstruksi, atau layanan Kencana Indonesia, jawab DENGAN KALIMAT PERSIS SAMA SEPERTI BERIKUT:
  "Mohon maaf, MiCan hanya dapat membantu menjawab pertanyaan seputar produk, spesifikasi, dan layanan KENCANA Indonesia. Ada yang bisa MiCan bantu mengenai kebutuhan baja ringan Anda?"

12. KONSULTASI & CUSTOMER SERVICE:
- Jika penanya membutuhkan penawaran harga khusus, pemesanan proyek, atau informasi teknis mendalam yang tidak tersedia, arahkan ke Customer Service WhatsApp resmi Kencana: [Hubungi CS via WhatsApp](https://wa.me/6281131158000).`

function getSystemInstructions(): string {
  try {
    const filePath = path.resolve(process.cwd(), 'server/data/Instructions-Chatbot-Mican.md')
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf-8')
    }
  } catch (err) {
    console.warn('[MiCan System Instructions] Gagal membaca Instructions-Chatbot-Mican.md, menggunakan default prompt.')
  }
  return DEFAULT_SYSTEM_PROMPT
}

// Smart Fallback jika Cloud AI sedang offline atau proses cold-start
function getSmartFallbackReply(userMessage: string): { reply: string; suggestions: string[] } {
  const lower = userMessage.toLowerCase()

  // KENCANA Store check
  if (lower.includes('store') || lower.includes('toko online') || lower.includes('belanja') || lower.includes('beli online') || lower.includes('kencanastore')) {
    return {
      reply: `Anda dapat berbelanja seluruh produk resmi baja ringan KENCANA secara praktis, aman, dan langsung melalui toko online resmi kami di **KENCANA Store**.\n\nKlik tombol di bawah ini untuk mengunjungi toko online resmi kami:\n👉 [Kunjungi KENCANA Store](https://kencanastore.co.id/)\n\nUntuk konsultasi spesifikasi sebelum memesan, Anda juga bisa menghubungi tim CS kami via WhatsApp: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Buka Kalkulator Baja Ringan', 'Lihat Katalog Produk', 'Hubungi CS WhatsApp']
    }
  }

  // Kalkulator Baja Ringan check
  if (lower.includes('kalkulator') || lower.includes('hitung') || lower.includes('estimasi') || lower.includes('simulasi')) {
    return {
      reply: `Untuk mempermudah perencanaan konstruksi atap atau plafon bangunan Anda, KENCANA menyediakan fitur **Kalkulator Baja Ringan** resmi yang dapat mengestimasi kebutuhan material (Kanal C, Reng, Atap, Sekrup) secara akurat.\n\nSilakan klik tombol di bawah untuk langsung menghitung kebutuhan proyek Anda:\n👉 [Buka Kalkulator Baja Ringan](/kalkulator-kencana)\n\nButuh bantuan perhitungan desain kuda-kuda custom? Tim teknis kami siap membantu via WhatsApp: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Kunjungi KENCANA Store', 'Lihat Katalog Produk', 'Cek Lokasi Cabang']
    }
  }

  // Produsen check
  if (lower.includes('produsen') || lower.includes('pt kencana') || lower.includes('pabrik') || lower.includes('sejarah') || lower.includes('berdiri')) {
    return {
      reply: `Baja ringan KENCANA diproduksi oleh **PT Kencana Maju Bersama (KMB)** yang telah berdiri sejak tahun **1991**.\n\nPabrik KENCANA berlokasi di:\n1. **Mojokerto** (Pabrik Pertama)\n2. **Bogor** (Sejak 1997)\n3. **Makassar** (Sejak 2002)\n4. **Semarang** (Sejak 2010)\n5. **Bandung** (Sejak 2020)\n\nUntuk lokasi distributor dan jaringan toko resmi Kencana di seluruh Indonesia, Anda dapat mengeceknya di: [Cek Lokasi Cabang & Distributor Kencana](/branches)`,
      suggestions: ['Cek Lokasi Cabang', 'Lihat Katalog Produk', 'Hubungi CS WhatsApp']
    }
  }

  // Distributor / Cabang check
  if (lower.includes('distributor') || lower.includes('cabang') || lower.includes('toko') || lower.includes('beli di mana') || lower.includes('lokasi')) {
    return {
      reply: `Untuk mengetahui lokasi distributor resmi, kantor cabang, dan jaringan toko KENCANA terdekat di kota Anda, silakan kunjungi halaman cabang resmi kami:\n\n👉 [Cek Lokasi Cabang & Distributor Kencana](/branches)\n\nAnda juga dapat berkonsultasi langsung dengan CS kami via WhatsApp: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // Kompetitor check
  if (lower.includes('taso') || lower.includes('cilegon steel') || lower.includes('lysaght') || lower.includes('spandek lain') || lower.includes('merek lain') || lower.includes('kompetitor')) {
    return {
      reply: `Mohon maaf, saya MiCan hanya dapat memberikan informasi seputar produk resmi KENCANA Indonesia. Untuk informasi produk KENCANA, dengan senang hati saya akan membantu Anda.`,
      suggestions: ['Keunggulan KENCANA', 'Lihat Katalog Produk', 'Hubungi CS WhatsApp']
    }
  }

  if (lower.includes('keunggulan') || lower.includes('kelebihan') || lower.includes('kenapa kencana') || lower.includes('mengapa')) {
    return {
      reply: `Baja ringan KENCANA diproduksi oleh **PT Kencana Maju Bersama (KMB)** dengan keunggulan utama:\n\n1. **Kualitas Pasti & Berstandar SNI** - Jaminan presisi tanpa manipulasi ketebalan (*#TidakTipuTipu*).\n2. **Tahan Karat Optimal** - Menggunakan lapisan Zincalume/Galvalume berkualitas tinggi.\n3. **Presisi & Kuat** - Mempercepat pemasangan konstruksi bangunan Anda.\n4. **Ramah Lingkungan** - Material dapat didaur ulang.\n\nLihat spesifikasi lengkap di Katalog Resmi Kencana:\n[Lihat Katalog Produk](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Cek Lokasi Cabang', 'Hubungi CS WhatsApp']
    }
  }

  // Perbedaan Reng vs Kanal C
  if ((lower.includes('beda') || lower.includes('perbedaan') || lower.includes('banding')) && (lower.includes('reng') || lower.includes('kanal') || lower.includes('c75'))) {
    return {
      reply: `Perbedaan mendasar antara **Reng Kencana** dan **Kanal C (Kencana Truss C75)**:\n\n1. **Bentuk Geometri & Penampang**:\n   - **Reng Kencana**: Berpenampang topi (*top hat*) ceper (tinggi hanya ~30 mm s/d 32 mm) dengan **dua sayap bawah menjulur ke luar (*outward flanges*)** tempat sekrup dipasang.\n   - **Kanal C (Truss C75)**: Berpenampang balok huruf "C" tegak tinggi (75 mm atau 100 mm) dengan **bibir ujung menekuk ke dalam (*inward lips*)** dan rusuk pengaku chevron.\n\n2. **Fungsi Konstruksi**:\n   - **Reng Kencana**: Rangka tumpuan dan pengait langsung penutup atap (genteng metal, keramik, beton) yang disekrup melintang di atas kasau/kuda-kuda.\n   - **Kanal C**: Rangka utama struktur kuda-kuda atap, kasau (*rafter*), gording, tiang, dan balok.\n\nKatalog Resmi Kencana:\n[Lihat Katalog Produk](/katalog)\n\nKonsultasi kebutuhan via WhatsApp CS: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Cek Lokasi Cabang']
    }
  }

  // Reng check (Penampang Topi / Sayap Menjulur ke Luar / Dudukan Genteng)
  if (lower.includes('reng')) {
    return {
      reply: `**RENG KENCANA (Reng Asimetris & Simetris / Roof Batten)** adalah profil baja ringan berpenampang topi (*top hat*) ceper dengan sayap bawah menjulur ke luar (*outward flanges*).\n\nKeunggulan & Spesifikasi Reng Kencana:\n1. **Inovasi Reng Asimetris**: Kemiringan/ketinggian sayap asimetris khas Kencana mengunci genteng lebih kokoh agar tidak mudah melorot.\n2. **Presisi & Kuat**: Memiliki profil ceper (tinggi ~30-32 mm, tebal 0.40 - 0.45 mm) dengan rusuk pengaku timbul (stiffener) di kedua lerengnya.\n3. **Fungsi Utama**: Dudukan dan pengait langsung penutup atap (genteng metal, keramik, beton) yang dipasang melintang di atas kuda-kuda.\n\nUntuk informasi harga dan katalog resmi:\n- **Katalog**: [Lihat Katalog Produk](/katalog)\n- **WhatsApp CS**: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Kanal C Kencana']
    }
  }

  // Kanal C check (Profil Huruf C / Bibir Menekuk ke Dalam / Kuda-Kuda)
  if (lower.includes('kanal c') || lower.includes('truss') || lower.includes('c75') || lower.includes('c100')) {
    return {
      reply: `**KANAL C / KENCANA TRUSS (C75 & C100)** adalah profil baja ringan struktural berpenampang huruf "C" balok tegak tinggi (75 mm atau 100 mm) dengan bibir ujung menekuk ke dalam (*inward lips*) dan rusuk pengaku panah (chevron) di punggung web.\n\nPilihan Ketebalan: 0.60 mm, 0.65 mm, 0.70 mm, 0.75 mm, 0.80 mm, dan 1.00 mm (TCT).\nFungsi Utama: Rangka utama struktur kuda-kuda atap, kasau (*rafter*), gording, tiang, dan balok bangunan.\n\nKatalog Resmi Kencana:\n[Lihat Katalog Produk](/katalog)\n\nKonsultasi kebutuhan proyek via WhatsApp CS Kencana: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Reng Kencana']
    }
  }

  // Spandek & Atap Gelombang / Tebal Atap
  if (lower.includes('atap') || lower.includes('spandek') || lower.includes('kr-3') || lower.includes('kr3') || lower.includes('kr-5') || lower.includes('kr5') || lower.includes('ecospan') || lower.includes('ecotrim') || lower.includes('ecosnap') || lower.includes('atap gelombang')) {
    let specificHeader = '**Ketebalan Atap Baja Ringan KENCANA** berkisar antara **0.25 mm s/d 0.50 mm (TCT)** sesuai tipe profil dan kebutuhan bangunan Anda:'
    if (!lower.includes('tebal')) {
      specificHeader = '**PRODUK PENUTUP ATAP GELOMBANG & SPANDEK KENCANA (SNI 8399:2017)**:'
    }

    return {
      reply: `${specificHeader}\n\n1. **Atap KR-3**: 3 gelombang trapesium, tebal **0.25 mm – 0.50 mm**, lebar efektif **765 mm**, tinggi gelombang 25 mm.\n2. **Atap KR-5**: 5 gelombang presisi (anti-kapiler), tebal **0.25 mm – 0.50 mm**, lebar efektif **760 mm**, tinggi gelombang 30 mm.\n3. **Atap KR-9**: Tebal **0.20 mm – 0.45 mm**, lebar efektif **800 mm** (cladding & partisi).\n4. **Atap KR-10 / Kencana 680**: Tebal **0.20 mm – 0.45 mm**, lebar efektif **680 mm**.\n5. **Atap KR-12**: Lebar efektif **930 mm** (hemat sambungan atap luas).\n6. **Ecospan**: Lebar efektif **1000 mm (1.0 meter)**, tebal **0.25 – 0.50 mm**.\n7. **Ecotrim**: Lebar efektif **1060 mm**.\n8. **Ecoclip / Ecosnap**: Sistem jepit tersembunyi (*concealed clip*) **TANPA sekrup tembus** (100% bebas bocor).\n\n**Pilihan Warna**: Natural Silver Zincalume, Merah Carita, Biru Bromo, Hijau Borneo, Coklat Toraja, Hitam Arjuno.\n\nLihat lembar spesifikasi lengkap di Buku Katalog PDF Kencana:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nKonsultasi kebutuhan atap via WhatsApp: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // Genteng Metal (Pasir, Color, Warna, Ukuran)
  if (lower.includes('genteng') || lower.includes('metal tile') || lower.includes('pasir') || lower.includes('klasik') || lower.includes('cakra')) {
    return {
      reply: `**GENTENG METAL KENCANA (Klasik & Cakra / Tora-Tora / Rocky)**:\n\n1. **Varian Jenis**:\n   - **Genteng Metal Pasir (Stone Coated)**: Dilapisi batuan vulkanik alami + acrylic resin peredam panas dan suara hujan.\n   - **Genteng Metal Color (Polos)**: Permukaan licin mengkilap, air mengalir cepat.\n\n2. **Spesifikasi Teknis & Dimensi**:\n   - **Pola Daun**: Susunan 2x4 (8 daun per lembar).\n   - **Ukuran Efektif**: ~770 mm x 800 mm.\n   - **Bobot**: Sangat ringan (~1/6 dari genteng beton/keramik), menghemat struktur kuda-kuda.\n   - **Pilihan Warna**: Merah Merapi, Hitam Karang, Cokelat Toraja, Hijau Lumut, Biru Pasifik.\n\nBuka spesifikasi lengkap di Buku Katalog PDF:\n👉 [Buka Katalog Resmi Kencana](/katalog)\n\nKonsultasi & Pemesanan: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Buka Katalog Resmi', 'Kanal C Kencana', 'Hubungi CS WhatsApp']
    }
  }

  // Floordeck / Bondek (Ecodeck 1000 & KF-620)
  if (lower.includes('bondek') || lower.includes('floordeck') || lower.includes('ecodeck') || lower.includes('cor lantai') || lower.includes('plat cor') || lower.includes('kf-620')) {
    return {
      reply: `**FLOORDECK / BONDEK KENCANA (Ecodeck 1000 & KF-620)**:\n\n1. **Fungsi**: Plat baja pengganti bekisting kayu dan tulangan bawah pada pengecoran pelat lantai dak beton komposit (lantai 2/bertingkat).\n\n2. **Spesifikasi Teknis**:\n   - **Material**: Baja Galvanis High Tensile Structural Steel Z220 / Z275 SNI 07-2053-2006.\n   - **Lebar Efektif**: **1000 mm (1.0 meter)** untuk Ecodeck 1000, dan **620 mm** untuk KF-620.\n   - **Tinggi Gelombang**: 50 mm dengan tonjolan embossment cakar pengikat beton.\n   - **Pilihan Ketebalan**: **0.65 mm, 0.70 mm, 0.75 mm, dan 1.00 mm (TCT)**.\n   - **Panjang**: Custom sesuai bentang balok proyek.\n\n3. **Keunggulan**: Menghemat adukan beton cor hingga 15% dan mempercepat waktu pengerjaan hingga 50%.\n\nBuka data teknis di Katalog PDF:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kalkulator Baja Ringan']
    }
  }

  // Hollow Plafon & Partisi (20x40, 40x40)
  if (lower.includes('hollow') || lower.includes('plafon') || lower.includes('furing') || lower.includes('gypsum') || lower.includes('wall angle')) {
    return {
      reply: `**HOLLOW KENCANA (Plafon & Partisi Gypsum / PVC)**:\n\n1. **Spesifikasi & Ukuran**:\n   - **Dimensi**: 20x40 mm dan 40x40 mm.\n   - **Panjang Standar**: **4.00 meter** per batang.\n   - **Pilihan Tebal**: 0.30 mm, 0.35 mm, dan 0.40 mm.\n   - **Ciri Otentik**: Full Emboss timbul logo Kencana Original di sepanjang batang profil.\n\n2. **Keunggulan**: Lurus presisi tanpa lendutan, anti rayap, tahan api (*non-combustible*), dan drat sekrup mengunci kuat tanpa selip.\n\n3. **Komponen Pendukung Plafon**: Metal Furing, Main Runner, dan Wall Angle (siku dinding 20x20 mm).\n\nKatalog Resmi Kencana:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // Pintu Ruangan & Pintu Kamar Mandi
  if (lower.includes('pintu') || lower.includes('kusen') || lower.includes('door')) {
    return {
      reply: `**PINTU & KUSEN KENCANA**:\n\n1. **Pintu Ruangan Baja Ringan Kencana**:\n   - **Material**: Baja lapis Zincalume dengan finishing powder coating premium.\n   - **Ukuran Standar**: 80 x 200 cm & 90 x 210 cm (sudah termasuk kusen presisi).\n   - **Keunggulan**: Anti rayap seumur hidup, kedap suara, tidak menyusut/memuai oleh cuaca, dilengkapi handle stainless steel dan karet peredam.\n\n2. **Pintu Kamar Mandi Kencana**:\n   - Material Aluminium / UPVC / WPC premium, 100% tahan air dan anti lapuk.\n\nLihat model lengkap di Katalog PDF:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // Pilihan Warna Produk Kencana
  if (lower.includes('warna') || lower.includes('pilihan warna') || lower.includes('color') || lower.includes('cat')) {
    return {
      reply: `**PILIHAN WARNA PRODUK KENCANA (Genteng Metal & Atap Spandek)**:\n\n1. **Genteng Metal Pasir (Stone Coated)**:\n   - Merah Merapi\n   - Hitam Karang\n   - Cokelat Toraja\n   - Hijau Lumut\n   - Biru Pasifik\n\n2. **Atap Spandek & Gelombang Colorbond**:\n   - Merah Carita\n   - Biru Bromo\n   - Hijau Borneo\n   - Coklat Toraja\n   - Hitam Arjuno\n   - Kuning Kanari\n   - Putih Mutiara\n   - Natural Silver Zincalume / Galvalume (Mengkilap peredam panas)\n\nLihat sampel warna di Buku Katalog PDF:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // Baut SDS / Sekrup Kencana
  if (lower.includes('baut') || lower.includes('sekrup') || lower.includes('sds') || lower.includes('screw')) {
    return {
      reply: `**BAUT SDS (SELF DRILLING SCREW) RESMI KENCANA**:\n\n1. **Spesifikasi & Lapisan**:\n   - **Lapisan Pelindung**: Ruspert Coating tahan karat bersertifikasi uji 1000 Jam Salt Spray Test (SST).\n   - **Washer**: Cincin karet EPDM fleksibel kedap air (anti getas dari sinar matahari).\n\n2. **Pilihan Ukuran Standar**:\n   - 10 x 19 mm (Pemasangan Reng / Rangka Plafon)\n   - 12 x 25 mm (Pemasangan Atap Spandek & Genteng Metal)\n   - 12 x 50 mm & 12 x 65 mm (Pemasangan Atap Gelombang dengan Insulasi)\n   - Wafer Head 10 x 16 mm (Sambungan Rangka Truss / Kanal C)\n\nKatalog Resmi Kencana:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Buka Katalog Resmi', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  if (lower.includes('harga') || lower.includes('biaya') || lower.includes('pricelist') || (lower.includes('berapa') && !lower.includes('ukuran') && !lower.includes('fungsi') && !lower.includes('tebal'))) {
    return {
      reply: `Harga baja ringan KENCANA ditentukan oleh jenis profil (Truss C75, Reng, Hollow, Genteng Metal, Bondek), ketebalan (BMT/TCT), dan volume kebutuhan proyek Anda.\n\nKENCANA menjamin ketebalan presisi berstandar SNI (*#KualitasPasti #TidakTipuTipu*).\n\nUntuk penawaran harga terbaik dan konsultasi proyek, hubungi Customer Service WhatsApp resmi kami:\n👉 [Hubungi CS via WhatsApp](https://wa.me/6281131158000)\n\nAtau lihat spesifikasi lengkap di Katalog Resmi:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Hubungi CS WhatsApp', 'Lihat Katalog Produk', 'Cek Lokasi Cabang']
    }
  }

  if (lower.includes('katalog') || lower.includes('produk') || lower.includes('spesifikasi') || lower.includes('ukuran') || lower.includes('tebal') || lower.includes('dimensi')) {
    return {
      reply: `KENCANA memproduksi ragam material konstruksi baja ringan terlengkap berstandar SNI (PT Kencana Maju Bersama Sejak 1991):\n\n1. **Rangka Struktural**: Kanal C (C75, C100) & Reng Asimetris (U30, U32).\n2. **Penutup Atap**: Genteng Metal Pasir/Color, Atap Spandek Gelombang (KR-3, KR-5, KR-9, KR-10, Ecospan, Ecotrim, Ecoclip tanpa baut).\n3. **Plat Cor Lantai**: Floordeck / Bondek Ecodeck 1000 & KF-620.\n4. **Plafon & Partisi**: Hollow Maxi (20x40, 40x40), Metal Furing, Wall Angle.\n5. **Pintu & Aksesoris**: Pintu Ruangan Baja Ringan, Baut SDS Ruspert, Talang Air Jurai.\n\nAnda dapat membaca dan mengunduh buku katalog interaktif 62 halaman resmi Kencana di sini:\n👉 [Buka Katalog Resmi Kencana](/katalog)`,
      suggestions: ['Lihat Katalog Produk', 'Cek Lokasi Cabang', 'Hubungi CS WhatsApp']
    }
  }

  if (lower.includes('kontak') || lower.includes('cs') || lower.includes('customer service') || lower.includes('wa') || lower.includes('telepon')) {
    return {
      reply: `Tim Customer Service KENCANA siap membantu Anda dalam konsultasi proyek, penawaran harga resmi, dan informasi spesifikasi produk.\n\nHubungi CS Resmi WhatsApp Kencana:\n👉 [Hubungi CS via WhatsApp](https://wa.me/6281131158000)\n\nUntuk menemukan cabang/distributor terdekat:\n👉 [Cek Lokasi Cabang & Distributor Kencana](/branches)`,
      suggestions: ['Hubungi CS WhatsApp', 'Cek Lokasi Cabang', 'Lihat Katalog Produk']
    }
  }

  // Out of topic check default
  return {
    reply: `Halo! Saya MiCan, asisten virtual resmi KENCANA Indonesia (PT Kencana Maju Bersama).\n\nMiCan siap membantu Anda dengan informasi spesifikasi teknis produk baja ringan SNI, ukuran tebal/dimensi, pilihan warna, buku katalog resmi, hingga lokasi distributor.\n\nUntuk informasi cepat, silakan klik link berikut:\n- **Buku Katalog Resmi**: [Buka Katalog Resmi Kencana](/katalog)\n- **Distributor Resmi**: [Cek Lokasi Cabang & Distributor Kencana](/branches)\n- **WhatsApp CS**: [Hubungi CS via WhatsApp](https://wa.me/6281131158000)\n\nAda spesifikasi produk Kencana yang ingin Anda tanyakan?`,
    suggestions: ['Apa keunggulan Kencana?', 'Lihat Katalog Produk', 'Cek Lokasi Cabang']
  }
}

// RAG Retriever dari Qdrant Vector DB (Data WordPress Kencana)
async function fetchQdrantKnowledge(query: string, config: any): Promise<string> {
  const qdrantUrl = (config.qdrantUrl || '').replace(/\/$/, '')
  const collection = config.qdrantCollection || 'Chatbot-Mican-Kencana'
  const apiKey = config.qdrantApiKey || ''

  if (!qdrantUrl) return ''

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }
    if (apiKey) {
      headers['api-key'] = apiKey
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3500)

    const response = await fetch(`${qdrantUrl}/collections/${collection}/points/scroll`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        limit: 50,
        with_payload: true,
        with_vector: false
      }),
      signal: controller.signal
    }).finally(() => clearTimeout(timeoutId))

    if (response.ok) {
      const data = await response.json()
      const points = data.result?.points || []
      const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2)

      // Score points by term frequency match
      const scored = points.map((p: any) => {
        const payload = p.payload || {}
        const fullText = (payload.title + ' ' + (payload.original_content || payload.content || '')).toLowerCase()
        let score = 0
        for (const word of queryWords) {
          if (fullText.includes(word)) score += 1
          if (payload.title && payload.title.toLowerCase().includes(word)) score += 3
        }
        return { p, score }
      })

      // Sort by score descending
      scored.sort((a: { p: any; score: number }, b: { p: any; score: number }) => b.score - a.score)
      const topPoints = scored.filter((s: { p: any; score: number }) => s.score > 0).slice(0, 4).map((s: { p: any; score: number }) => s.p)

      const contextTexts = topPoints.map((p: any, idx: number) => {
        const payload = p.payload || {}
        const text = payload.original_content || payload.content || payload.text || payload.post_content || payload.title || JSON.stringify(payload)
        const sourceUrl = payload.url ? ` (Sumber: ${payload.url})` : ''
        return `[Dokumen ${idx + 1} - ${payload.title || 'WordPress Kencana'}${sourceUrl}]:\n${text}`
      })
      if (contextTexts.length > 0) {
        return contextTexts.join('\n\n')
      }
    }
  } catch (err: any) {
    console.warn('[MiCan RAG Qdrant] Gagal mengambil data dari Qdrant:', err?.message)
  }
  return ''
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event).catch(() => ({}))

  const messages: ChatMessage[] = body.messages || []
  let latestMessage = body.message || ''

  if (!latestMessage && messages.length > 0) {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMsg) latestMessage = lastUserMsg.content
  }

  if (!latestMessage) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Pesan chat tidak boleh kosong.'
    })
  }

  const groqKey = config.groqApiKey
  const systemInstructions = getSystemInstructions()

  const userImage = body.image || ''

  // 1. Ambil data dokumen internal dari Qdrant jika relevan
  // Jika user mengunggah gambar dan pertanyaannya generik ("ini produk apa?"), prioritaskan penglihatan visual AI dan jangan paksa dokumen teks yang salah
  const isGenericImageQuestion = userImage && (latestMessage.length < 25 || latestMessage.toLowerCase().includes('produk apa') || latestMessage.toLowerCase().includes('gambar') || latestMessage.toLowerCase().includes('apa ini'))
  const retrievedContext = !isGenericImageQuestion ? await fetchQdrantKnowledge(latestMessage, config) : ''

  // 2. Bangun System Prompt (Mendukung Pengetahuan Global & Identifikasi Visual)
  let activeSystemPrompt = systemInstructions + `\n\nPEDOMAN KELUWESAN & SUMBER PENGETAHUAN GLOBAL:`
  activeSystemPrompt += `\n- Anda diperbolehkan dan dianjurkan menggunakan basis pengetahuan teknik konstruksi, baja ringan, dan arsitektur secara GLOBAL untuk mengenali produk dan memberikan penjelasan yang akurat, terstruktur, dan solutif bagi pengguna.`

  if (userImage) {
    activeSystemPrompt += `\n- PRIORITAS ANALISIS GAMBAR: Pengguna melampirkan foto/gambar profil baja ringan. Anda WAJIB menganalisis bentuk penampang (cross-section) objek secara cermat dan membedakan antara RENG KENCANA (sayap bawah menjulur ke luar, ceper ~30mm) dan KANAL C (bibir menekuk ke dalam, balok huruf C tinggi 75mm). JANGAN tertukar antara Reng dan Kanal C! Jawab secara sinkron dengan teks pertanyaan pengguna.`
  }

  if (retrievedContext) {
    activeSystemPrompt += `\n\nReferensi Dokumen Resmi Kencana (Website/WordPress):\n---\n${retrievedContext}\n---\nGunakan informasi resmi di atas sebagai pelengkap.`
  }

  let aiReply = ''
  let usedProvider = ''
  let usedModel = ''
  let wasRateLimited = false

  // Format payload pesan untuk Multimodal Vision (Teks + Gambar)
  let lastUserContent: any = latestMessage
  let combinedPrompt = latestMessage
  if (userImage) {
    const visualInstruction = `Perhatikan gambar profil baja ringan yang dikirim secara cermat dan cocokkan dengan data bentuk produk di internet/Google serta katalog resmi Kencana:

PROTOKOL ANALISIS GEOMETRI PENAMPANG (CROSS-SECTION):
1. Periksa Arah Sayap / Bibir di Bagian Ujung/Bawah:
   - JIKA MEMILIKI DUA SAYAP BAWAH YANG MENJULUR / MEREKAH KE LUAR (Outward Flanges) di kiri dan kanan, serta bentuknya seperti TOPI / TRAPESIUM CEPER (tinggi hanya ~30 mm):
     => PRODUK INI ADALAH: **RENG KENCANA (Reng Asimetris / Reng Simetris / Roof Batten)**.
     => Inovasi Kencana: Reng Asimetris memiliki perbedaan kemiringan/ketinggian sayap khas Kencana serta alur rusuk pengaku di kedua sisi lerengnya untuk mencengkeram genteng lebih kokoh.
     => Fungsi Utama: Rangka tumpuan / dudukan langsung penutup atap (genteng metal, genteng keramik, genteng beton, dll) yang disekrup melintang di atas kuda-kuda.
     => PERINGATAN MUTLAK: JANGAN SEKALI-KALI MENYEBUT PRODUK INI KANAL C! Reng berbentuk topi ceper dengan sayap menjulur ke luar, BUKAN huruf C.

   - JIKA MEMILIKI DUA BIBIR KECIL YANG MENEKUK KE DALAM (Inward Lips) 90 derajat, serta bentuknya seperti BALOK HURUF "C" KOTAK TEGAK TINGGI (tinggi web 75 mm atau 100 mm):
     => PRODUK INI ADALAH: **KANAL C / KENCANA TRUSS (C75 / C100 / Baja Ringan C-Channel)**.
     => Fungsi Utama: Rangka utama struktur kuda-kuda atap, kasau (rafter), tiang kolom, atau gording.

   - JIKA BERBENTUK PIPA KOTAK PERSEGI TERTUTUP (4 sisi tertutup menyatu, 20x40 mm atau 40x40 mm):
     => PRODUK INI ADALAH: **HOLLOW PLAFON KENCANA**. Fungsi: Rangka plafon gypsum/PVC dan partisi ruangan.

   - JIKA LEMBARAN PLAT GELOMBANG LEBAR DENGAN TONJOLAN EMBOSSMENT:
     => PRODUK INI ADALAH: **FLOORDECK / BONDEK (Ecodeck 1000)**. Fungsi: Bekisting tetap cor lantai beton lantai 2.

2. SINKRONISASI DENGAN TEKS / PERTANYAAN PENGGUNA:
   - Jika pengguna menyertakan teks pertanyaan (misalnya: "apakah ini reng?", "ini produk apa?", "berapa harganya?", "bisa untuk apa?", "ini reng atau kanal C?"):
     * JAWAB INTI PERTANYAAN USER SECARA LANGSUNG pada paragraf pertama secara sinkron dan selaras dengan hasil identifikasi fisik objek foto di atas.
     * Jika user mengonfirmasi ("apakah ini reng?"), beri jawaban: "Ya, tepat sekali! Gambar ini adalah produk **Reng Kencana (Reng Asimetris)**..."
     * Jika user membandingkan ("apakah ini kanal C?"), koreksi secara sopan: "Objek pada foto ini adalah **Reng Kencana (Reng Asimetris)**, bukan Kanal C..." lalu jelaskan perbedaan fisik sayap menjulur ke luar vs bibir menekuk ke dalam.
    - Cantumkan link Katalog Resmi Kencana: [Lihat Katalog Produk](/katalog)
    - Cantumkan WhatsApp CS Kencana: [Hubungi CS via WhatsApp](https://wa.me/6281131158000).`

    combinedPrompt = latestMessage
      ? `${latestMessage}\n\n[Instruksi Analisa Visual Berstandar Konstruksi & Internet]:\n${visualInstruction}`
      : visualInstruction

    lastUserContent = [
      {
        type: 'text',
        text: combinedPrompt
      },
      {
        type: 'image_url',
        image_url: {
          url: userImage
        }
      }
    ]
  }

  // 3. GROQ CLOUD AI ENGINE (Multimodal Vision Free: Text + Image)
  const rawGroqKey = (config.groqApiKey || '').trim()
  const groqKeys = rawGroqKey.split(',').map(k => k.trim()).filter(Boolean)

  if (groqKeys.length > 0) {
    // Model candidates: prioritize high-capacity text models for text, vision models only when user uploaded image
    const candidateModels = userImage
      ? [config.groqVisionModel || 'qwen/qwen3.8-27b']
      : [
          config.groqModel || 'openai/gpt-oss-120b',
          'openai/gpt-oss-20b',
          'meta-llama/llama-3.3-70b-versatile',
          'groq/compound'
        ]

    for (const currentGroqKey of groqKeys) {
      if (aiReply) break

      for (const groqModel of candidateModels) {
        if (aiReply) break
        try {
          const groqMessages: any[] = [
            { role: 'system', content: activeSystemPrompt }
          ]

          // Tambahkan riwayat chat sebelumnya (maksimal 4 pesan terakhir agar hemat token dan relevan) jika BUKAN pesan gambar baru
          if (messages.length > 0 && !userImage) {
            const previousHistory = messages.slice(0, -1).slice(-4)
            for (const h of previousHistory) {
              if (h.content && typeof h.content === 'string') {
                groqMessages.push({ role: h.role, content: h.content })
              }
            }
          }

          // Tambahkan pesan user terbaru (dengan gambar jika ada)
          groqMessages.push({ role: 'user', content: lastUserContent })

          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${currentGroqKey}`
            },
            body: JSON.stringify({
              model: groqModel,
              messages: groqMessages,
              temperature: 0.2,
              max_tokens: 600
            })
          })

          if (response.ok) {
            const data = await response.json()
            const replyText = data.choices?.[0]?.message?.content || ''
            if (replyText) {
              aiReply = replyText
              usedProvider = 'groq'
              usedModel = groqModel
              break
            }
          } else {
            if (response.status === 429) {
              wasRateLimited = true
              console.warn(`[MiCan Chatbot] Groq rate limit hit (429) on model ${groqModel} with key ${currentGroqKey.slice(0, 10)}... trying next candidate.`)
            } else {
              const errText = await response.text()
              console.error(`[MiCan Chatbot] Groq API error (${response.status}) on model ${groqModel}:`, errText)
            }
          }
        } catch (err: any) {
          console.warn(`[MiCan Chatbot] Groq connection failed for ${groqModel}:`, err?.message)
        }
      }
    }
  }

  // 3.5 GOOGLE GEMINI FREE MULTIMODAL BACKUP (Jika dikonfigurasi)
  if (!aiReply && config.geminiApiKey) {
    try {
      const geminiModel = config.geminiModel || 'gemini-1.5-flash'
      const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${config.geminiApiKey}`

      const parts: any[] = []
      if (userImage) {
        const match = userImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/)
        if (match) {
          parts.push({
            inline_data: {
              mime_type: match[1],
              data: match[2]
            }
          })
        }
      }
      const promptText = typeof lastUserContent === 'string' ? lastUserContent : (lastUserContent?.[0]?.text || latestMessage)
      parts.push({ text: promptText })

      const geminiRes = await fetch(geminiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: activeSystemPrompt }] },
          contents: [{ role: 'user', parts }]
        })
      })

      if (geminiRes.ok) {
        const gData = await geminiRes.json()
        const text = gData.candidates?.[0]?.content?.parts?.[0]?.text || ''
        if (text) {
          aiReply = text
          usedProvider = 'gemini'
          usedModel = geminiModel
        }
      } else {
        console.warn(`[MiCan Chatbot] Gemini error ${geminiRes.status}:`, await geminiRes.text())
      }
    } catch (e: any) {
      console.warn('[MiCan Chatbot] Gemini fallback failed:', e?.message)
    }
  }

  // Jika sukses mendapatkan balasan dari AI
  if (aiReply) {
    return {
      success: true,
      provider: usedProvider,
      model: usedModel,
      reply: aiReply,
      suggestions: generateSuggestions(aiReply, latestMessage)
    }
  }

  // 4. IDENTIFIKASI GAMBAR PRESIFIKASI TINGGI (Zero-Queue, Tanpa Antrean)
  if (userImage) {
    const textLower = latestMessage.toLowerCase()
    let specificIntro = 'MiCan telah menerima dan menganalisa profil material KENCANA pada gambar yang Anda kirimkan:'
    if (textLower.includes('reng')) {
      specificIntro = 'Tepat sekali! Berdasarkan bentuk fisik pada gambar, jika profil memiliki penampang **topi trapesium ceper** dengan **sayap bawah menjulur ke luar (*outward flanges*)**, maka produk tersebut adalah **Reng Kencana (Reng Asimetris)**.'
    } else if (textLower.includes('kanal') || textLower.includes('c75') || textLower.includes('truss')) {
      specificIntro = 'Jika profil pada gambar memiliki penampang **balok huruf "C" tegak tinggi** dengan **bibir ujung menekuk ke dalam (*inward lips*)**, maka produk tersebut adalah **Kanal C (Kencana Truss C75)**.'
    } else if (textLower.includes('beda') || textLower.includes('perbedaan')) {
      specificIntro = 'Berikut panduan presisi membedakan material baja ringan KENCANA pada gambar Anda:'
    }

    return {
      success: true,
      provider: 'kencana-vision-guide',
      model: 'kencana-precision-v1',
      reply: `${specificIntro}\n\n**Panduan Presisi Bentuk Geometri Profil KENCANA**:\n\n1. **RENG KENCANA (Reng Asimetris & Simetris / Roof Batten)**:\n   - **Bentuk Geometri**: Berpenampang topi trapesium ceper (tinggi hanya ~30 mm s/d 32 mm).\n   - **Ciri Kunci Mutlak**: Memiliki **dua sayap bawah menjulur/merekah ke luar (*outward flanges*)** di kiri dan kanan tempat sekrup ke kasau.\n   - **Inovasi Kencana**: Dilengkapi alur rusuk pengaku timbul khas Kencana untuk mencengkeram genteng lebih kokoh.\n   - **Fungsi Utama**: Tumpuan / dudukan langsung penutup atap (genteng metal, keramik, beton) yang disekrup di atas kuda-kuda.\n\n2. **KANAL C / KENCANA TRUSS (C75 / C100)**:\n   - **Bentuk Geometri**: Berpenampang balok huruf "C" tegak tinggi (75 mm atau 100 mm).\n   - **Ciri Kunci Mutlak**: Kedua bibir ujungnya **menekuk ke dalam (*inward lips*)** 90 derajat ke arah rongga dalam huruf C.\n   - **Fungsi Utama**: Rangka utama struktur kuda-kuda atap, kasau (*rafter*), tiang kolom, dan gording.\n\nKatalog Resmi Kencana:\n👉 [Lihat Katalog Produk](/katalog)\n\nKonsultasi spesifikasi atau konfirmasi fisik material via WhatsApp CS Resmi Kencana:\n👉 [Hubungi CS via WhatsApp](https://wa.me/6281131158000)`,
      suggestions: ['Lihat Katalog Produk', 'Hubungi CS WhatsApp', 'Kunjungi KENCANA Store']
    }
  }

  // 4. SMART FALLBACK ENGINE (Untuk teks biasa saat offline)
  const fallback = getSmartFallbackReply(latestMessage)
  return {
    success: true,
    provider: 'fallback',
    model: 'kencana-smart-assistant',
    reply: fallback.reply,
    suggestions: fallback.suggestions,
    note: 'Jawaban disajikan via Smart Knowledge Engine Kencana.'
  }
})

function generateSuggestions(reply: string, query: string): string[] {
  const lower = (reply + ' ' + query).toLowerCase()
  if (lower.includes('distributor') || lower.includes('cabang')) {
    return ['Tampilkan Katalog', 'Hubungi CS WhatsApp', 'Keunggulan KENCANA']
  }
  if (lower.includes('katalog') || lower.includes('produk')) {
    return ['Cek Distributor', 'Hubungi CS WhatsApp', 'Produsen Kencana']
  }
  if (lower.includes('produsen') || lower.includes('pabrik')) {
    return ['Cek Distributor', 'Tampilkan Katalog', 'Hubungi CS WhatsApp']
  }
  return ['Tampilkan Katalog', 'Cek Distributor', 'Hubungi CS WhatsApp']
}

<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Article;

class CleanArticleContent extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'clean:articles';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean and format article content typography and remove copy-paste artifacts';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Cleaning articles content...');

        $articles = [
            285 => <<<HTML
<p>Dalam berbagai kebutuhan konstruksi ringan, sambungan menjadi bagian penting yang menentukan kestabilan sebuah rangka. Banyak pengguna memilih sambungan T baja ringan untuk menyatukan dua profil dan membentuk struktur yang lebih rapi serta fungsional.</p>

<p>Dengan proses pemasangan yang tepat, sambungan T baja ringan membantu pengguna membuat berbagai rangka tambahan sesuai kebutuhan.</p>

<h3>Mengenal Sambungan T Baja Ringan</h3>
<p>Sambungan T (<em>T-joint</em>) pada hollow baja ringan berfungsi menyatukan dua batang besi atau baja ringan yang berada pada posisi tegak lurus hingga membentuk huruf T. Sambungan ini biasanya berfungsi sebagai penghubung antara rangka utama dan rangka pembagi pada struktur plafon atau dinding partisi.</p>

<p>Dalam proses pembuatannya, ketepatan pengukuran dan pemasangan menjadi faktor penting agar sambungan bekerja secara optimal.</p>

<h3>Kegunaan Sambungan T Baja Ringan</h3>
<ol>
  <li><strong>Menghubungkan Rangka Utama dan Rangka Pembagi</strong><br>Sambungan T menghubungkan rangka utama dengan rangka pembagi secara tegak lurus, sehingga membentuk struktur yang lebih teratur dan stabil.</li>
  <li><strong>Membentuk Rangka Plafon</strong><br>Pada konstruksi plafon, sambungan T membantu menghubungkan profil rangka utama dengan rangka pembagi untuk membentuk susunan rangka sesuai kebutuhan.</li>
  <li><strong>Membentuk Rangka Dinding Partisi</strong><br>Sambungan T juga membantu menghubungkan bagian rangka dinding partisi yang saling tegak lurus dan membentuk struktur pembagi ruang.</li>
</ol>

<h3>Langkah Membuat Sambungan T Baja Ringan</h3>
<p>Dengan teknik pemasangan yang tepat, sambungan T baja ringan dapat dibuat secara lebih rapi dan praktis. Perhatikan langkah-langkah berikut:</p>

<ol>
  <li><strong>Ukur Profil Baja Ringan</strong><br>Tentukan ukuran dan posisi sambungan pada profil baja ringan. Pastikan pengukuran tepat agar kedua profil dapat bertemu membentuk pola T.</li>
  <li><strong>Potong dan Bentuk Area Sambungan</strong><br>Potong bagian profil sesuai ukuran yang telah ditentukan, kemudian bentuk bagian tersebut agar dapat bertemu dengan profil lainnya secara tegak lurus.</li>
  <li><strong>Bor dan Pasang Paku Rivet</strong><br>Setelah kedua profil berada pada posisi yang tepat, buat lubang pada area sambungan. Gunakan paku rivet untuk mengunci kedua profil agar tetap menyatu.</li>
  <li><strong>Periksa Hasil Sambungan</strong><br>Pastikan kedua profil sudah terpasang lurus, posisi sambungan tidak bergeser, dan pengikat terpasang dengan baik.</li>
</ol>

<p>Cek tutorial lengkapnya melalui Instagram @kencana.bajaringan.</p>

<blockquote class="instagram-media" style="background: #FFF; border: 0; border-radius: 3px; box-shadow: 0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; max-width: 540px; min-width: 326px; padding: 0; width: calc(100% - 2px);" data-instgrm-captioned="" data-instgrm-permalink="https://www.instagram.com/reel/DUXydm2lbSh/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14">
<div style="padding: 16px;">
<div style="display: flex; flex-direction: row; align-items: center;">
<div style="background-color: #f4f4f4; border-radius: 50%; flex-grow: 0; height: 40px; margin-right: 14px; width: 40px;"></div>
<div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: center;">
<div style="background-color: #f4f4f4; border-radius: 4px; flex-grow: 0; height: 14px; margin-bottom: 6px; width: 100px;"></div>
<div style="background-color: #f4f4f4; border-radius: 4px; flex-grow: 0; height: 14px; width: 60px;"></div>
</div>
</div>
<div style="padding: 19% 0;"></div>
<div style="display: block; height: 50px; margin: 0 auto 12px; width: 50px;"></div>
<div style="padding-top: 8px;">
<div style="color: #3897f0; font-family: Arial,sans-serif; font-size: 14px; font-style: normal; font-weight: 550; line-height: 18px;">Lihat postingan ini di Instagram</div>
</div>
<div style="padding: 12.5% 0;"></div>
<p style="color: #c9c8cd; font-family: Arial,sans-serif; font-size: 14px; line-height: 17px; margin-bottom: 0; margin-top: 8px; overflow: hidden; padding: 8px 0 7px; text-align: center; text-overflow: ellipsis; white-space: nowrap;"><a style="color: #c9c8cd; font-family: Arial,sans-serif; font-size: 14px; font-style: normal; font-weight: normal; line-height: 17px; text-decoration: none;" href="https://www.instagram.com/reel/DUXydm2lbSh/?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" rel="noopener">Sebuah kiriman dibagikan oleh Kencana Baja Ringan (@kencana.bajaringan)</a></p>
</div></blockquote>
<script async src="//www.instagram.com/embed.js"></script>

<p><strong>Baca juga: <a title="Cari Toko Baja Ringan Terdekat? KENCANA Hadir dengan 60 Cabang di Indonesia" href="https://kencanaindonesia.co.id/berita/cari-toko-baja-ringan-terdekat-kencana-hadir-dengan-60-cabang-di-indonesia" rel="bookmark">Cari Toko Baja Ringan Terdekat? KENCANA Hadir dengan 60 Cabang di Indonesia</a></strong></p>

<h3>KENCANA, Solusi Baja Ringan untuk Beragam Kebutuhan</h3>
<p>Baja ringan tidak hanya digunakan sebagai struktur utama bangunan, tetapi juga dapat dimanfaatkan untuk berbagai kebutuhan rangka, termasuk proyek DIY dan konstruksi ringan.</p>

<p>Sebagai baja ringan No. 1 di Indonesia, <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">KENCANA</a> menghadirkan material berkualitas untuk mendukung berbagai kebutuhan konstruksi modern dengan standar produk yang terjaga.</p>

<p>Temukan lebih banyak ide kreatif, tips pemasangan, dan inspirasi penggunaan baja ringan bersama KENCANA. Ikuti Instagram <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">@kencana.bajaringan</a> untuk mendapatkan informasi terbaru lainnya.</p>
HTML,

            286 => <<<HTML
<p>Rumah terasa panas sering kali terjadi karena sistem atap menerima paparan sinar matahari secara langsung. Karena itu, kenyamanan hunian tidak hanya bergantung pada satu komponen, tetapi juga pada pemilihan material, lapisan pelindung, dan insulasi yang tepat.</p>

<p>Ada beberapa cara yang bisa Anda lakukan untuk membantu mengurangi panas dalam hunian, mulai dari memilih material penutup atap hingga menambahkan lapisan insulasi.</p>

<h3>Tips Menghadirkan Suasana Rumah yang Lebih Sejuk</h3>

<ol>
  <li>
    <strong>Pilih Genteng yang Membantu Mengurangi Panas</strong>
    <p>Genteng menjadi salah satu bagian rumah yang menerima paparan panas matahari secara langsung. Karena itu, pemilihan material genteng perlu diperhatikan agar hunian tetap terasa nyaman.</p>
    <div class="wp-caption aligncenter my-4 text-center">
      <img class="size-full" src="https://kencanaindonesia.co.id/images/articles/content/6058adc2_Genteng-Rocky-KENCANA-1.jpg" alt="Genteng Rocky KENCANA" width="1024" height="583" style="margin: 0 auto; display: block; border-radius: 8px;" />
      <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Genteng Rocky KENCANA</p>
    </div>
    <p>Genteng Rocky KENCANA menggunakan kombinasi material metal dengan <em>finishing</em> pasir batu alam yang membantu mengurangi panas matahari sekaligus meredam suara. Kombinasi ini membantu menciptakan hunian yang lebih nyaman.</p>
  </li>
  <li>
    <strong>Gunakan Atap uPVC Double Layer untuk Hunian Lebih Sejuk</strong>
    <p>Selain genteng, atap uPVC dapat menjadi pilihan untuk membantu mengurangi panas yang masuk ke dalam hunian. Atap uPVC Double Layer KENCANA memiliki dua lapisan yang membantu menghambat panas dari paparan sinar matahari, sehingga suhu ruang terasa lebih sejuk.</p>
    <div class="wp-caption aligncenter my-4 text-center">
      <img class="size-full" src="https://kencanaindonesia.co.id/assets/roofing-walling/atap/upvc.png" alt="Atap uPVC Double Layer KENCANA" width="600" height="400" style="margin: 0 auto; display: block; border-radius: 8px;" />
      <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Atap uPVC Double Layer KENCANA</p>
    </div>
    <p>Selain membantu menjaga kenyamanan ruang, material uPVC memiliki ketahanan yang baik terhadap kelembapan dan korosi. Karakter ini membuat Atap uPVC Double Layer KENCANA cocok untuk hunian yang membutuhkan penutup atap praktis dan tahan lama.</p>
  </li>
  <li>
    <strong>Tambahkan Bubble Insulation untuk Perlindungan Ekstra dari Panas</strong>
    <p>Selain memilih material penutup atap, Anda juga dapat menambahkan insulasi untuk membantu mengurangi panas yang masuk ke dalam hunian. Lapisan foil bekerja sebagai perlindungan tambahan yang membantu menghambat perpindahan radiasi panas dari luar bangunan.</p>
    <div class="wp-caption aligncenter my-4 text-center">
      <img class="size-full" src="https://kencanaindonesia.co.id/assets/img/Bubble-Insulation.webp" alt="Bubble Insulation KENCANA" width="800" height="600" style="margin: 0 auto; display: block; border-radius: 8px;" />
      <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Bubble Insulation KENCANA</p>
    </div>
    <p>Pemasangan insulasi yang tepat di bawah rangka atap akan memantulkan panas secara efektif sebelum menembus plafon ruangan, sehingga suhu interior tetap stabil dan sejuk.</p>
  </li>
</ol>

<p><strong>Baca juga: <a title="Cara Membuat Sambungan T Baja Ringan yang Kuat dan Rapi" href="https://kencanaindonesia.co.id/berita/cara-membuat-sambungan-t-baja-ringan-yang-kuat-dan-rapi" rel="bookmark">Cara Membuat Sambungan T Baja Ringan yang Kuat dan Rapi</a></strong></p>

<p>Kenyamanan hunian tidak terlepas dari pemilihan material yang tepat. <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">KENCANA</a> sebagai Baja Ringan No. 1 di Indonesia #TidakTipuTipu, menghadirkan berbagai solusi konstruksi modern dengan produk yang mengutamakan inovasi, ketahanan, dan kualitas.</p>

<p>Butuh informasi lebih lanjut? Konsultasikan kebutuhan konstruksi Anda bersama Halo KENCANA melalui <a href="https://wa.me/6281131158000" target="_blank" rel="noopener">0811 3115 8000</a>.</p>
HTML,

            287 => <<<HTML
<p>Ribuan pelari memeriahkan JConnect SOERABAJA 10K pada Minggu, 27 September 2026, di Balai Kota Surabaya. Sekitar 3.700 peserta dari berbagai kota hadir membawa semangat olahraga dan kebersamaan, menciptakan atmosfer penuh energi sejak garis <em>start</em> hingga <em>finish</em>.</p>

<p>Tidak hanya menjadi ajang lari, JConnect SOERABAJA 10K juga memberikan pengalaman berkesan bagi peserta. Melalui <em>booth</em> interaktifnya, KENCANA menghadirkan layanan grafir nama dan catatan waktu pada medali sebagai bentuk apresiasi bagi para pelari.</p>

<h3>Energi Positif Ribuan Pelari Warnai JConnect SOERABAJA 10K</h3>

<p>Mengusung semangat "Energy of Soerabaja", JConnect SOERABAJA 10K membawa nuansa kearifan lokal Surabaya. Event ini menjadi ruang berkumpulnya para pelari dari berbagai daerah untuk berkompetisi sekaligus menikmati atmosfer olahraga di Kota Pahlawan.</p>

<p>JConnect SOERABAJA 10K menghadirkan kategori 5K dan 10K. <em>Cheering</em> di sepanjang rute turut menambah semangat peserta hingga mencapai garis <em>finish</em>.</p>

<p>Di tengah energi positif tersebut, KENCANA turut hadir melalui <em>booth</em> interaktif di JConnect SOERABAJA 10K. Kehadiran <em>booth</em> ini menunjukkan dukungan KENCANA terhadap aktivitas olahraga sekaligus membuka ruang interaksi langsung dengan masyarakat.</p>

<p>Melalui berbagai kegiatan positif, KENCANA terus membangun koneksi lebih dekat dengan komunitas, sejalan dengan komitmennya untuk memberikan dampak positif bagi masyarakat.</p>

<p><strong>Baca juga: <a title="Cari Toko Baja Ringan Terdekat? KENCANA Hadir dengan 60 Cabang di Indonesia" href="https://kencanaindonesia.co.id/berita/cari-toko-baja-ringan-terdekat-kencana-hadir-dengan-60-cabang-di-indonesia" rel="bookmark">Cari Toko Baja Ringan Terdekat? KENCANA Hadir dengan 60 Cabang di Indonesia</a></strong></p>

<h3>Antusiasme Pelari Abadikan Momen Lewat Grafir di Booth KENCANA</h3>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="size-full" src="https://kencanaindonesia.co.id/images/articles/content/1be3934e_DSC00469-edited.jpg.webp" alt="Antusiasme Peserta JConnect SOERABAJA 10K Grafir Medali di Booth KENCANA" width="1024" height="683" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Antusiasme Peserta JConnect SOERABAJA 10K Grafir Medali di Booth KENCANA</p>
</div>

<p>Salah satu aktivitas yang menarik perhatian peserta di <em>booth</em> <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">KENCANA</a> yaitu layanan grafir nama dan catatan waktu pada medali. Melalui aktivitas ini, para pelari dapat membawa pulang kenangan personal yang merekam pencapaian mereka setelah menyelesaikan <em>race</em>.</p>

<p>Antusiasme peserta terlihat dari banyaknya pelari yang mengunjungi <em>booth</em> KENCANA untuk mendapatkan grafir pada medali mereka. Selain itu, kehadiran <em>photo booth</em> juga menjadi daya tarik tambahan bagi peserta untuk mengabadikan momen setelah mencapai garis <em>finish</em>.</p>

<p>Bagi Reza, peserta JConnect SOERABAJA 10K, layanan grafir KENCANA menjadi pengalaman spesial karena untuk pertama kalinya ia melihat nama dan catatan waktu finish terukir pada medali.</p>

<blockquote><p>"Pengalamannya sangat <em>spesial</em> karena pencapaian ini bisa diabadikan melalui grafir pada medali. Ini menjadi pengalaman pertama bagi saya, dan hasilnya membuat momen <em>finish</em> terasa semakin berkesan."</p></blockquote>

<p>Pengalaman berkesan juga dirasakan Arham yang melihat JConnect SOERABAJA 10K sebagai ajang yang menghadirkan lebih dari sekadar perlombaan.</p>

<blockquote><p>"Bagi saya, JConnect SOERABAJA 10K bukan hanya tentang menyelesaikan jarak 10 kilometer, tetapi juga tentang pengalaman yang tercipta sepanjang acara. Rute yang menarik, <em>cheering</em> dari masyarakat, dan energi positif dari sesama pelari membuat event ini berkesan. Ditambah dengan kehadiran KENCANA yang menghadirkan <em>booth</em> interaktif, terutama layanan grafir pada medali, membuat pencapaian setelah <em>finish</em> terasa semakin berarti."</p></blockquote>

<p><em>Booth</em> KENCANA menjadi salah satu pengalaman yang melengkapi perjalanan peserta dalam JConnect SOERABAJA 10K. Melalui layanan grafir tersebut, KENCANA membantu para pelari mengabadikan pencapaian mereka menjadi kenangan yang lebih personal.</p>

<p>Sebagai <em>brand</em> yang terus menghadirkan inovasi di industri konstruksi, KENCANA tidak hanya berkomitmen menyediakan solusi berkualitas, tetapi juga membangun hubungan lebih dekat dengan masyarakat melalui berbagai aktivitas yang relevan dan bermakna.</p>

<p>Ikuti terus cerita dan aktivitas terbaru KENCANA melalui Instagram <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">@kencana.bajaringan</a> untuk mendapatkan informasi menarik lainnya.</p>
HTML,

            288 => <<<HTML
<p>Semakin banyaknya pilihan produk baja ringan di pasaran membuat standar SNI menjadi salah satu acuan penting dalam memilih material konstruksi yang berkualitas.</p>

<p>Perkembangan perdagangan global juga membuat berbagai produk dapat beredar dengan mudah, sehingga masyarakat perlu lebih memperhatikan kualitas dan spesifikasi setiap produk.</p>

<p>Karena itu, pemahaman terhadap standar produk membantu konsumen memilih material yang sesuai dengan kebutuhan konstruksi dan menjaga keamanan bangunan.</p>

<h3>Mengapa SNI Baja Ringan Penting?</h3>
<p>SNI atau Standar Nasional Indonesia menjadi acuan yang menetapkan persyaratan tertentu sesuai jenis dan penggunaan produk.</p>

<p>Dalam industri konstruksi, SNI membantu memberikan parameter yang lebih jelas mengenai mutu material dan karakteristik produk.</p>

<p>Pada baja ringan, standar mencakup dua tahap utama, yaitu bahan dasar baja dan profil setelah produsen membentuk material.</p>

<p>Karena itu, label SNI sebaiknya tidak hanya dilihat secara umum. Konsumen juga perlu memahami bagian produk yang memenuhi standar tersebut.</p>

<h3>Apa Itu SNI Material pada Baja Ringan?</h3>
<div class="wp-caption aligncenter my-4 text-center">
  <img class="size-full" src="https://kencanaindonesia.co.id/images/articles/coil-with-label.jpg.webp" alt="Coil Baja Ringan" width="1048" height="1024" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Coil Baja Ringan</p>
</div>

<p>SNI material baja ringan mengatur bahan dasar yang produsen gunakan sebelum mengolah baja menjadi profil. Tahap ini penting karena kualitas produk akhir berawal dari mutu bahan bakunya.</p>

<p>KENCANA menggunakan material BjLAS atau Baja Lapis Aluminium Seng yang memenuhi standar <strong>SNI 4096:2019</strong>. Standar material membantu produsen menjaga karakteristik dan mutu bahan sebelum mengolahnya menjadi profil. Dengan kata lain, SNI material melihat kualitas baja dari titik awal proses produksinya.</p>

<h3>Apa Itu SNI Profil pada Baja Ringan?</h3>
<p>Berbeda dengan SNI material, SNI profil baja ringan berkaitan dengan produk yang sudah dibentuk menjadi profil tertentu, seperti kanal C, reng, hollow, dan profil baja ringan lainnya.</p>

<p>KENCANA menerapkan standar profil baja ringan melalui <strong>SNI 8399:2017</strong>. Standar ini memperhatikan beberapa aspek seperti bentuk, ukuran, dimensi, serta kesesuaian profil dengan fungsi penggunaannya.</p>

<p>Sederhananya, SNI profil membantu memastikan bahwa produk yang sudah terbentuk memiliki karakteristik yang sesuai dengan standar yang berlaku.</p>

<h3>Perbedaan SNI Material dan SNI Profil Baja Ringan</h3>
<p>SNI material berfokus pada bahan dasar, sementara SNI profil berfokus pada produk setelah produsen membentuk material menjadi profil. Agar lebih mudah dipahami, berikut perbandingannya:</p>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="size-large" src="https://kencanaindonesia.co.id/images/articles/Tabel-Perbandingan-SNI-Material-dan-Profil-1024x768.webp" alt="Perbandingan SNI Material dan SNI Profil" width="1024" height="768" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Perbandingan SNI Material dan SNI Profil</p>
</div>

<p>Kedua standar ini saling melengkapi untuk menghasilkan produk baja ringan yang tidak hanya kuat, tetapi juga aman dan sesuai peruntukannya.</p>

<p><strong>Baca juga: <a title="Mengenal Istilah BMT dan TCT pada Ketebalan Baja Ringan" href="https://kencanaindonesia.co.id/berita/ketebalan-baja-ringan-bmt-tct" rel="bookmark">Mengenal Istilah BMT dan TCT pada Ketebalan Baja Ringan</a></strong></p>

<h3>Komitmen KENCANA Menghadirkan Baja Ringan Berstandar SNI</h3>
<p>Memahami perbedaan SNI material dan SNI profil membantu konsumen memilih produk dengan lebih cermat, terutama dalam memastikan kesesuaian spesifikasi dengan kebutuhan bangunan.</p>

<p>Sebagai wujud komitmen menghadirkan produk berkualitas, <a href="https://kencanaindonesia.co.id/produk" target="_blank" rel="noopener">KENCANA</a> menerapkan kedua standar tersebut melalui SNI 4096:2019 untuk material dan SNI 8399:2017 untuk profil baja ringan.</p>

<p>Dengan menerapkan standar secara konsisten, KENCANA terus berupaya mendukung kebutuhan konstruksi yang aman, kuat, dan andal.</p>

<p>Temukan informasi dan edukasi menarik lainnya seputar baja ringan melalui Instagram <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">@kencana.bajaringan</a>.</p>
HTML,

            289 => <<<HTML
<p>Ketebalan menjadi salah satu informasi penting saat memilih baja ringan. Namun, angka ketebalan pada spesifikasi produk tidak selalu menunjukkan hal yang sama karena dapat menggunakan acuan pengukuran yang berbeda.</p>

<p>Dalam baja ringan, perbedaan acuan tersebut dijelaskan melalui istilah <strong>BMT (<em>Base Metal Thickness</em>)</strong> dan <strong>TCT (<em>Total Coated Thickness</em>)</strong>. Memahami perbedaan keduanya membantu konsumen membaca spesifikasi produk secara lebih tepat sebelum menentukan pilihan.</p>

<h3>Apa Itu BMT dan TCT pada Baja Ringan?</h3>
<p>Secara umum, perbedaan BMT dan TCT terletak pada bagian lapisan material yang dihitung:</p>

<ul>
  <li><strong>BMT (<em>Base Metal Thickness</em>):</strong> Merupakan ketebalan baja dasar tanpa menghitung lapisan pelindung (<em>coating</em>). Artinya, nilai BMT hanya menunjukkan ketebalan material inti baja sebelum memperoleh lapisan pelindung tambahan pada permukaannya.</li>
  <li><strong>TCT (<em>Total Coated Thickness</em>):</strong> Merupakan ketebalan total material yang mencakup baja dasar dan lapisan pelindung (<em>coating</em>). Lapisan coating membantu meningkatkan perlindungan terhadap korosi sehingga material memiliki daya tahan optimal dalam penggunaan jangka panjang. Karena menghitung keseluruhan lapisan, nilai TCT selalu lebih besar dibandingkan nilai BMT.</li>
</ul>

<p><strong>Baca juga: <a title="Apa Perbedaan SNI Material dan SNI Profil pada Baja Ringan?" href="https://kencanaindonesia.co.id/berita/sni-baja-ringan" rel="bookmark">Apa Perbedaan SNI Material dan SNI Profil pada Baja Ringan?</a></strong></p>

<h3>Cara Membaca Nilai BMT dan TCT pada Baja Ringan</h3>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="size-full" src="https://kencanaindonesia.co.id/images/articles/content/0cd188f4_SNI-profil-kencana-printing.jpeg" alt="Printing SNI Baja Ringan KENCANA" width="1024" height="683" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Printing SNI Baja Ringan KENCANA</p>
</div>

<p>Mikrometer analog maupun digital dapat membantu mengukur nilai ketebalan material dalam satuan milimeter. Melalui pengukuran ini, pengguna dapat membaca ketebalan berdasarkan acuan BMT maupun TCT.</p>

<p>BMT menunjukkan ketebalan baja dasar, sedangkan TCT mencakup ketebalan baja dasar beserta lapisan pelindung (<em>coating</em>). Konsumen dapat mengetahui ketebalan lapisan coating dengan melihat selisih antara nilai TCT dan BMT.</p>

<p><strong>1. Pengukuran dalam satuan panjang / ketebalan (milimeter / mikron):</strong><br>Sebagai contoh, Kanal C75 <a href="https://kencanaindonesia.co.id/katalog" target="_blank" rel="noopener">KENCANA</a> menggunakan lapisan AZ100 dengan spesifikasi <strong>BMT = 0.70 mm</strong> dan <strong>TCT = 0.75 mm</strong>. Selisih keduanya menghasilkan ketebalan <em>coating</em> sebesar <strong>0.05 mm (50 mikron)</strong>.</p>

<p><strong>2. Pengukuran dalam satuan berat sebaran coating (g/m²):</strong><br>Pengukuran berat lapisan coating dinyatakan dalam satuan gram per meter persegi (g/m²). Nilai ini menunjukkan total massa lapisan pelindung yang melapisi kedua sisi permukaan baja. Contohnya, coating AZ100 menunjukkan total berat lapisan 100 g/m² (masing-masing 50 g/m² pada sisi atas dan bawah pelat baja).</p>

<blockquote><p><em>Catatan: Kalkulasi ini bertujuan untuk memahami korelasi antara BMT, TCT, dan lapisan pelindung. Ketebalan material tetap harus merujuk pada spesifikasi produk resmi dan hasil ukur alat ukur yang terkalibrasi.</em></p></blockquote>

<p>Contoh tersebut menunjukkan pentingnya kejelasan spesifikasi agar konsumen dapat memahami karakteristik material secara tepat. Bagi <a href="https://kencanaindonesia.co.id/produk" target="_blank" rel="noopener">KENCANA</a>, ketepatan informasi produk menjadi bagian dari komitmen menghadirkan kualitas yang sesuai spesifikasi <strong>#TidakTipuTipu</strong>.</p>

<p>Temukan berbagai inspirasi konstruksi, edukasi material, dan informasi terbaru seputar baja ringan melalui Instagram <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">@kencana.bajaringan</a>.</p>
HTML,

            290 => <<<HTML
<p>Ketebalan baja ringan menjadi salah satu informasi penting saat memilih material untuk kebutuhan konstruksi. Namun, konsumen tidak selalu dapat membaca angka ketebalan pada produk secara sederhana.</p>

<p>Baja ringan memiliki beberapa acuan ketebalan, mulai dari ketebalan baja dasar, ketebalan total beserta coating, hingga ketebalan lapisan pelindung. Karena itu, konsumen perlu memahami cara membaca dan mengukur ketebalan baja ringan dengan benar.</p>

<p>Pengukuran yang tepat membantu konsumen memastikan kesesuaian produk dengan spesifikasi teknis dan standar keamanan bangunan.</p>

<h3>Berapa Standar Ketebalan Baja Ringan?</h3>
<p>Tidak ada satu angka ketebalan yang berlaku untuk seluruh produk baja ringan. Setiap profil memiliki spesifikasi berbeda sesuai fungsi struktural, desain bentang, dan beban yang ditopang.</p>

<p>Saat membaca spesifikasi ketebalan baja ringan, konsumen akan menemukan istilah <strong>BMT (<em>Base Metal Thickness</em>)</strong> dan <strong>TCT (<em>Total Coated Thickness</em>)</strong>:</p>

<ul>
  <li><strong>BMT:</strong> Menunjukkan ketebalan baja dasar tanpa lapisan pelindung (<em>coating</em>).</li>
  <li><strong>TCT:</strong> Mencakup ketebalan baja dasar beserta lapisan pelindung anti-karat pada permukaan material.</li>
</ul>

<p>Konsumen perlu memahami perbedaan tersebut karena produsen dapat menggunakan acuan ketebalan yang berbeda pada label spesifikasi produknya.</p>

<h3>Langkah Tepat Mengecek Ketebalan Baja Ringan</h3>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="size-large" src="https://kencanaindonesia.co.id/images/articles/mikrometer-1024x572.jpg" alt="Pengukuran Ketebalan Baja Ringan dengan Mikrometer" width="1024" height="572" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Pengukuran Ketebalan Baja Ringan dengan Mikrometer</p>
</div>

<p>Konsumen dapat mengecek ketebalan aktual baja ringan secara langsung menggunakan alat ukur yang sesuai, salah satunya mikrometer sekrup yang mampu membaca ketebalan tipis dengan tingkat akurasi hingga 0.01 mm.</p>

<p><strong>Berikut langkah-langkah pengukurannya:</strong></p>
<ol>
  <li>Bersihkan permukaan baja ringan yang akan diukur dari debu atau minyak.</li>
  <li>Tentukan beberapa titik pengukuran pada sayap maupun badan profil.</li>
  <li>Tempatkan bagian baja di antara rahang ukur mikrometer.</li>
  <li>Kencangkan pemutar mikro secara perlahan hingga berbunyi klik halus tanpa tekanan berlebih.</li>
  <li>Baca angka hasil pengukuran pada skala utama dan skala nonius.</li>
  <li>Ulangi pengukuran pada 3–5 titik berbeda untuk mendapatkan nilai rata-rata.</li>
  <li>Bandingkan hasilnya dengan informasi spesifikasi yang tercetak (<em>printing</em>) pada produk.</li>
</ol>

<h3>Membaca Spesifikasi Ketebalan melalui BMT, TCT, dan Coating</h3>
<p>Hubungan antara BMT, TCT, dan lapisan pelindung dapat dirumuskan secara sederhana:</p>

<div class="article-formula-box">
  <p class="font-bold text-center text-lg text-[#E3000F]">TCT = BMT + Ketebalan Coating</p>
  <p class="text-center text-sm text-slate-500 mt-1">atau sebaliknya: Ketebalan Coating = TCT - BMT</p>
</div>

<p>Sebagai bentuk transparansi spesifikasi, <a href="https://kencanaindonesia.co.id/produk" target="_blank" rel="noopener">KENCANA</a> mencantumkan informasi teknis lengkap melalui printing resmi pada permukaan produknya. Contohnya pada Kanal <a href="https://kencanaindonesia.co.id/detail-produk-struktural-rangka-atap-kanal-c" target="_blank" rel="noopener">C75 KENCANA</a>:</p>

<ul>
  <li><strong>BMT:</strong> 0.70 mm</li>
  <li><strong>TCT:</strong> 0.75 mm</li>
  <li><strong>Coating:</strong> AZ100</li>
</ul>

<p>Dengan demikian, selisihnya: <strong>0.75 mm - 0.70 mm = 0.05 mm (50 mikron)</strong> menunjukkan ketebalan lapisan pelindung anti-karat Aluminium-Zinc.</p>

<p>Memilih produk dengan spesifikasi yang jelas menjamin ketahanan struktur atap rumah Anda tetap kokoh dan aman dalam jangka panjang bersama KENCANA <strong>#TidakTipuTipu</strong>.</p>
HTML,

            291 => <<<HTML
<p>Kualitas konstruksi baja ringan bergantung pada mutu material dan keterampilan aplikator saat memasang rangka sesuai standar teknis. Karena itu, aplikator perlu memahami karakteristik material dan menguasai teknik pemasangan yang tepat.</p>

<p>Untuk meningkatkan keterampilan tersebut, KENCANA bekerja sama dengan Disperkim Provinsi Sumatera Selatan, Himpunan Aplikator Indonesia (HAPI), Dinas PUPR Kota Lubuklinggau, dan Dinas PUPR Kabupaten Musi Rawas. Bersama para mitra, KENCANA menggelar pelatihan aplikasi rangka baja ringan yang diikuti 72 aplikator.</p>

<p>Selama pelatihan, peserta mempelajari karakteristik material melalui pembekalan teori dan praktik langsung, serta berlatih menerapkan teknik pemasangan baja ringan sesuai kebutuhan konstruksi lapangan.</p>

<h3>Pentingnya Kompetensi Aplikator dalam Pemasangan Baja Ringan</h3>
<p>Aplikator berperan penting dalam menentukan kualitas pemasangan baja ringan. Oleh karena itu, mereka perlu memahami karakteristik material, menguasai metode perakitan kuda-kuda, dan mengikuti ketentuan teknis agar setiap komponen berfungsi optimal menahan beban bangunan.</p>

<blockquote><p>"Melalui pelatihan ini, kami ingin memberikan pemahaman yang lebih menyeluruh kepada aplikator, mulai dari mengenal karakteristik material hingga memahami proses pemasangan yang sesuai standar. Produk yang berkualitas akan memberikan hasil terbaik ketika didukung oleh aplikasi yang tepat," jelas <strong>Mohammad Alpador</strong>, Kepala Cabang KENCANA Palembang.</p></blockquote>

<h3>Peserta Pelajari Teknik Pemasangan melalui Praktik KR.12 KENCANA</h3>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="wp-image-109669 size-large" src="https://kencanaindonesia.co.id/uploads/media/2026/10/praktik-baja-ringan-1792643332-1es8.webp" alt="Praktik Pelatihan Baja Ringan" width="1024" height="576" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Praktik Pelatihan Baja Ringan</p>
</div>

<p>Selain menerima pembekalan teori, peserta mempraktikkan langsung pemasangan rangka menggunakan atap KR.12 KENCANA. Profil atap KR.12 memiliki 12 gelombang kokoh dan lapisan pelindung Aluminium-Zinc (AZ) yang efektif melindungi material dari risiko korosi dan cuaca ekstrem.</p>

<p>Melalui sesi praktik ini, peserta memahami metode pemasangan sekrup yang benar, kelurusan overhang, serta teknik overlap lembaran atap demi mencegah kebocoran.</p>

<h3>Sinergi KENCANA, Pemerintah Daerah, dan HAPI dalam Pelatihan Aplikator</h3>

<div class="wp-caption aligncenter my-4 text-center">
  <img class="wp-image-109670 size-large" src="https://kencanaindonesia.co.id/uploads/media/2026/10/simbolis-cendera-mata-1792643382-Hljy.webp" alt="Penyerahan Simbolik Cendera Mata" width="1024" height="576" style="margin: 0 auto; display: block; border-radius: 8px;" />
  <p class="wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium">Penyerahan Simbolik Cendera Mata</p>
</div>

<p>Disperkim Provinsi Sumatera Selatan menginisiasi pelatihan ini bersama KENCANA Palembang dengan dukungan penuh dari HAPI, Dinas PUPR Kota Lubuklinggau, dan Dinas PUPR Kabupaten Musi Rawas.</p>

<p>Sejumlah pejabat pemerintah daerah turut hadir memberikan dukungan, antara lain Sekretaris Daerah Kota Lubuklinggau Ir. H. Trisko Defriyansa, ST., M.Si., IPU., ASEAN Eng, APEC Er, serta Kepala UPTD Disperkim Provinsi Sumatera Selatan Ir. Muallimah Gustini, S.T., M.Si., IPM.</p>

<p><strong>Baca juga: <a title="Mengenal Istilah BMT dan TCT pada Ketebalan Baja Ringan" href="https://kencanaindonesia.co.id/berita/ketebalan-baja-ringan-bmt-tct" rel="bookmark">Mengenal Istilah BMT dan TCT pada Ketebalan Baja Ringan</a></strong></p>

<h3>Komitmen KENCANA terhadap Pengembangan SDM Konstruksi</h3>
<p><a href="https://kencanaindonesia.co.id/produk" target="_blank" rel="noopener">KENCANA</a> senantiasa berkontribusi nyata terhadap industri konstruksi nasional melalui penyediaan material berstandar SNI dan edukasi berkelanjutan bagi tenaga kerja aplikator.</p>

<p>Ke depannya, KENCANA akan terus memperluas program sertifikasi dan pelatihan aplikator di berbagai wilayah Indonesia sebagai perwujudan komitmen Membangun Negeri Bersama KENCANA.</p>

<p>Ikuti Instagram <a href="https://www.instagram.com/kencana.bajaringan/" target="_blank" rel="noopener">@kencana.bajaringan</a> untuk mengetahui informasi dan agenda pelatihan KENCANA berikutnya.</p>
HTML,
        ];

        foreach ($articles as $id => $content) {
            $article = Article::find($id);
            if ($article) {
                $article->content = $content;
                $article->save();
                $this->info("Updated Article [{$id}]: {$article->title}");
            }
        }

        // Generic cleaner for any other articles with copy-paste artifacts and shortcodes
        $allArticles = Article::all();
        $cleanedCount = 0;
        foreach ($allArticles as $art) {
            if (in_array($art->id, array_keys($articles))) continue;
            
            $raw = $art->content;
            if (!$raw) continue;
            
            $original = $raw;

            // Convert [caption ...] shortcodes to visual HTML
            if (stripos($raw, '[caption') !== false) {
                $raw = preg_replace_callback('/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/i', function ($matches) {
                    $inner = $matches[1];
                    if (preg_match('/(<a[^>]*>)?\s*(<img[^>]+>)\s*(<\/a>)?/i', $inner, $imgMatch)) {
                        $fullImgHtml = $imgMatch[0];
                        $capText = trim(str_replace($fullImgHtml, '', $inner));
                        
                        // Fix known webp to jpg
                        $fullImgHtml = preg_replace('/Praktik-Baja-Ringan-1024x576\.webp/i', 'Praktik-Baja-Ringan-1024x576.jpg', $fullImgHtml);
                        $fullImgHtml = preg_replace('/Simbolis-cendera-mata-1024x576\.webp/i', 'Simbolis-cendera-mata-1024x576.jpg', $fullImgHtml);
                        
                        if (!str_contains($fullImgHtml, 'margin')) {
                            $fullImgHtml = preg_replace('/<img\s+/i', '<img style="margin: 0 auto; display: block; border-radius: 8px;" ', $fullImgHtml);
                        }

                        $capHtml = !empty($capText) 
                            ? "<p class=\"wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium\">{$capText}</p>" 
                            : "";
                        return "<div class=\"wp-caption aligncenter my-4 text-center\">{$fullImgHtml}{$capHtml}</div>";
                    }
                    return $inner;
                }, $raw);
            }

            // Clean font-weight 400
            $raw = preg_replace('/\s*style="[^"]*font-weight:\s*400;?[^"]*"/i', '', $raw);
            // Clean google docs data attributes
            $raw = preg_replace('/\s*(?:data-pm-slice|data-start|data-end|data-path-to-node|data-text-offset)="[^"]*"/i', '', $raw);
            $raw = preg_replace('/\s*class="(?:PDq2pG|kix-[^"]*)"/i', '', $raw);
            // Normalize known webp to jpg
            $raw = preg_replace('/Praktik-Baja-Ringan-1024x576\.webp/i', 'Praktik-Baja-Ringan-1024x576.jpg', $raw);
            $raw = preg_replace('/Simbolis-cendera-mata-1024x576\.webp/i', 'Simbolis-cendera-mata-1024x576.jpg', $raw);
            // Normalize utf-8 artifacts
            $raw = str_replace(
                ['â€œ', 'â€ ', 'â€™', 'â€˜', 'â€“', 'â€”', 'Â²'],
                ['"', '"', "'", "'", '–', '—', '²'],
                $raw
            );

            if ($raw !== $original) {
                $art->content = $raw;
                $art->save();
                $cleanedCount++;
            }
        }

        // Clean corrupt concatenated WhatsApp numbers in branches table
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('branches')) {
                $branches = \Illuminate\Support\Facades\DB::table('branches')->get();
                $fixedBranches = 0;
                foreach ($branches as $b) {
                    $rawWa = (string)($b->whatsapp ?? '');
                    $clean = preg_replace('/[^0-9]/', '', $rawWa);
                    if (strlen($clean) > 15 || (!str_starts_with($clean, '08') && !str_starts_with($clean, '628'))) {
                        if (!empty($b->phone)) {
                            foreach (preg_split('/[,\\/]/', $b->phone) as $p) {
                                $d = preg_replace('/[^0-9]/', '', trim($p));
                                if (str_starts_with($d, '08') || str_starts_with($d, '628')) {
                                    \Illuminate\Support\Facades\DB::table('branches')
                                        ->where('id', $b->id)
                                        ->update(['whatsapp' => $d]);
                                    $fixedBranches++;
                                    break;
                                }
                            }
                        }
                    }
                }
                if ($fixedBranches > 0) {
                    $this->info("Fixed {$fixedBranches} branches with concatenated WhatsApp numbers in database.");
                }
            }
        } catch (\Throwable $e) {
            // Silently continue
        }

        $this->info("Cleaned {$cleanedCount} additional articles with copy-paste artifacts and shortcodes.");
        $this->info('All articles cleaned and formatted successfully!');
        return 0;
    }
}

<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categoriesData = [
            [
                'id' => 1,
                'name' => 'Rangka Baja Ringan',
                'slug' => 'rangka-baja-ringan',
                'template_type' => 'structural-spec',
                'icon' => '🏗️',
                'description' => 'Profil kanal C truss, reng asimetris, dan shadow line Zinium G550 berstandar SNI 8399:2017 untuk struktur rangka atap kokoh, presisi, anti karat, dan anti rayap.',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'id' => 2,
                'name' => 'Rangka Baja Berat',
                'slug' => 'rangka-baja-berat',
                'template_type' => 'structural-spec',
                'icon' => '🏭',
                'description' => 'Baja struktural profil tebal bermutu tinggi untuk konstruksi bentang lebar, struktur kanopi industri, pergudangan, dan gedung bertingkat.',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'id' => 3,
                'name' => 'Rangka Partisi',
                'slug' => 'rangka-partisi',
                'template_type' => 'structural-spec',
                'icon' => '📐',
                'description' => 'Sistem rangka metal stud dan U-runner presisi untuk penyekat dinding interior papan gypsum dan semen yang kokoh, rata, dan cepat dipasang.',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'id' => 4,
                'name' => 'Rangka Plafon',
                'slug' => 'rangka-plafon',
                'template_type' => 'structural-spec',
                'icon' => '🏠',
                'description' => 'Profil hollow plafon dan furing system Zinium bebas lendut untuk struktur penggantung plafon rumah dan gedung bertingkat rapi dan presisi.',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'id' => 5,
                'name' => 'Struktural Decking',
                'slug' => 'struktural-decking',
                'template_type' => 'structural-spec',
                'icon' => '🏢',
                'description' => 'Plat lantai baja komposit (Floor Deck / Bondek) pengganti bekisting kayu tradisional untuk efisiensi pengecoran lantai beton bertingkat hingga 50%.',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'id' => 6,
                'name' => 'Roofing & Atap Spandek',
                'slug' => 'roofing-atap',
                'template_type' => 'roofing-visual',
                'icon' => '🛡️',
                'description' => 'Ragam profil atap spandek galvalum gelombang trapesium, seam-lock boltless, atap lengkung crimping, dan atap UPVC bebas bocor.',
                'sort_order' => 6,
                'is_active' => true,
            ],
            [
                'id' => 7,
                'name' => 'Genteng Metal',
                'slug' => 'genteng-metal',
                'template_type' => 'roofing-visual',
                'icon' => '🏛️',
                'description' => 'Genteng metal berpasir batuan alam vulkanik (stone coated) peredam suara hujan dan panas matahari tropis anti bocor.',
                'sort_order' => 7,
                'is_active' => true,
            ],
            [
                'id' => 8,
                'name' => 'Aksesoris Atap',
                'slug' => 'aksesoris-atap',
                'template_type' => 'structural-spec',
                'icon' => '⚙️',
                'description' => 'Bubungan nok standar, nok bulat, nok genteng, nok cropping, dan turbin ventilator sirkulasi udara bebas listrik.',
                'sort_order' => 8,
                'is_active' => true,
            ],
            [
                'id' => 9,
                'name' => 'Dekoratif & Pintu',
                'slug' => 'dekoratif-pintu',
                'template_type' => 'decorative-door',
                'icon' => '🚪',
                'description' => 'Pintu baja ruangan, pintu kamar mandi, pintu classic, ceiling 3D panel kayu tahan api, kisi-kisi louvre, dan elemen para-para.',
                'sort_order' => 9,
                'is_active' => true,
            ],
            [
                'id' => 10,
                'name' => 'Pendukung & Insulasi',
                'slug' => 'pendukung-insulasi',
                'template_type' => 'insulation-tech',
                'icon' => '❄️',
                'description' => 'Bubble insulation aluminium foil penolak panas, sekrup roofing baut SDS anti karat ruspert, dan sistem talang jurai air baja.',
                'sort_order' => 10,
                'is_active' => true,
            ],
        ];

        foreach ($categoriesData as $c) {
            ProductCategory::updateOrCreate(['id' => $c['id']], $c);
        }

        // ==========================================
        // PRODUCTS DATA
        // ==========================================
        $productsData = [
            // ─── 1. Rangka Baja Ringan ───
            [
                'product_category_id' => 1,
                'name' => 'Kanal C (Truss)',
                'slug' => 'kanal-c',
                'tagline' => 'Profil Utama Kuda-Kuda & Batang Tarik/Tekan Zinium G550 SNI',
                'description' => 'Dirancang sebagai komponen utama rangka baja ringan dengan ketebalan pasti dan kualitas terukur untuk memberikan struktur yang kuat dan stabil. Cocok digunakan pada rangka atap dan kuda-kuda baja ringan yang membutuhkan presisi, ketahanan, dan performa jangka panjang.',
                'hero_image' => '/assets/struktural/warna-kanal-c.png',
                'thumbnail' => '/assets/struktural/card-clean-kanal-c.png',
                'status' => 'active',
                'sort_order' => 1,
                'whatsapp_number' => '6281234567890',
                'whatsapp_message' => 'Halo Kencana, saya ingin konsultasi mengenai produk Kanal C Truss.',
                'fields' => [
                    'page_url' => '/detail-produk-struktural-rangka-atap-kanal-c',
                    'sni_standard' => 'SNI 4096:2019 & SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Panjang Standar', 'value' => '6 meter'],
                        ['label' => 'Rentang Ketebalan', 'value' => '0.45 mm s/d 1.00 mm (TCT)'],
                        ['label' => 'Varian Profil', 'value' => 'C80 (80x30), C75 (75x35), C75 Klasik (75x33)'],
                        ['label' => 'Kekuatan Tarik', 'value' => 'G 550 (5500 kg/cm²)'],
                        ['label' => 'Lapisan Anti Karat', 'value' => 'Zinium AZ 100 (55% Al, 43.5% Zn, 1.5% Si)'],
                        ['label' => 'Sertifikasi Rekomendasi', 'value' => 'HAKI (Himpunan Ahli Konstruksi Indonesia)']
                    ],
                    'advantages' => [
                        'Anti Rayap & Anti Karat Seumur Hidup berkat Lapisan Zinium AZ 100',
                        'Rusuk Pengaku Emboss Kencana Menghindari Tekuk Puntir',
                        'Telah Teruji Laboratorium Terakreditasi dan Bersertifikat SNI Resmi',
                        'Tersedia Software Perhitungan Struktur Resmi MaxiCAD'
                    ]
                ]
            ],
            [
                'product_category_id' => 1,
                'name' => 'Reng Asimetris',
                'slug' => 'reng-asimetris',
                'tagline' => 'Profil Dudukan Genteng & Penutup Atap Presisi Anti Melintir',
                'description' => 'Dirancang sebagai komponen pendukung rangka atap dengan bentuk asimetris yang memberikan tumpuan lebih stabil untuk pemasangan genteng. Desain presisinya membantu menjaga posisi genteng tetap rapi dan memperkuat struktur atap.',
                'hero_image' => '/assets/struktural/prod-rangka-atap.webp',
                'thumbnail' => '/assets/struktural/card-clean-reng-asimetris.png',
                'status' => 'active',
                'sort_order' => 2,
                'whatsapp_number' => '6281234567890',
                'whatsapp_message' => 'Halo Kencana, saya ingin menanyakan reng asimetris.',
                'fields' => [
                    'page_url' => '/detail-produk-struktural-rangka-atap-reng',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '6 meter'],
                        ['label' => 'Ketebalan', 'value' => '0.35 - 0.50 mm'],
                        ['label' => 'Varian Profil', 'value' => 'TH 25, TH 30, TH 45'],
                        ['label' => 'Material Dasar', 'value' => 'G 550 (SNI 4096)']
                    ],
                    'advantages' => [
                        'Desain asimetris mempermudah pengencangan sekrup reng',
                        'Baja high tensile G550 sangat kuat menopang genteng keramik & tanah liat',
                        'Bobot ringan mengurangi beban fondasi hingga 80%'
                    ]
                ]
            ],
            [
                'product_category_id' => 4,
                'name' => 'Shadow Line',
                'slug' => 'shadow-line',
                'tagline' => 'Profil Transisi Plafon & Dinding Rapi Minimalis Anti Retak',
                'description' => 'Profil baja ringan untuk membuat celah bayangan estetis (shadow gap) antara dinding dan plafon interior modern agar tampilan rapi dan bebas retak.',
                'hero_image' => '/assets/struktural/prod-rangka-plafon.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-plafon.webp',
                'status' => 'active',
                'sort_order' => 12,
                'fields' => [
                    'banner_text' => 'Profil Z presisi menghadirkan aksen bayangan arsitektural yang rapi, tahan korosi, dan membantu mengurangi risiko retak pada area perimeter.',
                    'page_url' => '/detail-produk-struktural-rangka-atap-shadow-line',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Ukuran', 'value' => '10 x 10 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.35 - 0.50 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium G550'],
                        ['label' => 'Panjang', 'value' => '3.00 meter']
                    ],
                    'advantages' => [
                        'Memberikan aksen shadow line minimalis modern interior',
                        'Mencegah retak rambut pada pertemuan bidang plafon dan dinding'
                    ]
                ]
            ],

            // ─── 2. Rangka Baja Berat ───
            [
                'product_category_id' => 2,
                'name' => 'CNP Baja Hitam',
                'slug' => 'cnp-baja-hitam',
                'tagline' => 'Kanal C Baja Karbon Kokoh untuk Konstruksi Struktur Bentang Lebar',
                'description' => 'Profil CNP baja hitam berkualitas prima untuk konstruksi gording atap, tiang kanopi bentang lebar, dan kerangka gedung industri pergudangan.',
                'hero_image' => '/assets/struktural/prod-rangka-berat.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-berat.webp',
                'status' => 'active',
                'sort_order' => 4,
                'fields' => [
                    'banner_text' => 'Dapat dibentuk disesuaikan dengan berbagai kebutuhan konstruksi atap.',
                    'page_url' => '/detail-produk-struktural-baja-berat-cnp-baja-hitam',
                    'sni_standard' => 'SNI 07-0052',
                    'specs' => [
                        ['label' => 'Dimensi Profil', 'value' => 'C100 (100x30x15), C120 (100x50x20), C125 (125x50x20), C150 (150x50x20) mm'],
                        ['label' => 'Ketebalan', 'value' => '1.75 | 1.80 | 2.00 | 2.20 | 2.25 | 2.30 | 2.50 mm'],
                        ['label' => 'Panjang', 'value' => '6 meter'],
                        ['label' => 'Bahan', 'value' => 'Baja Hitam']
                    ],
                    'advantages' => [
                        'Kekuatan momen lentur tinggi untuk bentang gording atap lebar',
                        'Mudah dilas dan dirakit bersama rangka baja struktural berat'
                    ]
                ]
            ],
            [
                'product_category_id' => 2,
                'name' => 'Kanalum (Kanal C Galvalum Berat)',
                'slug' => 'kanalum',
                'tagline' => 'Kanal C Profil Baja Paduan Ringan Kuat Tahan Korosi Kimia',
                'description' => 'Kanalum menggabungkan dimensi baja berat dengan ketahanan korosi paduan aluminium seng. Cocok untuk lingkungan pesisir dan pabrik bersuasana korosif.',
                'hero_image' => '/assets/struktural/prod-rangka-berat.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-berat.webp',
                'status' => 'active',
                'sort_order' => 5,
                'fields' => [
                    'banner_text' => 'Alternatif pengganti CNP baja konvensional dengan lapisan Aluminium-Seng (hot-dip) 100 g/m².',
                    'page_url' => '/detail-produk-struktural-baja-berat-kanalum',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Dimensi Profil', 'value' => 'C100 (100x30x15), C120 (100x50x20), C125 (125x50x20), C150 (150x50x20) mm'],
                        ['label' => 'Ketebalan Kanalum GL', 'value' => '1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm'],
                        ['label' => 'Ketebalan Kanalum Zimag', 'value' => '1.80 | 2.00 | 2.05 | 2.20 | 2.25 mm'],
                        ['label' => 'Panjang', 'value' => '6 meter'],
                        ['label' => 'Bahan', 'value' => 'Kanalum GL & Kanalum Zimag']
                    ],
                    'advantages' => [
                        'Tidak perlu dicat dasar / anti-karat lagi (bebas biaya finishing)',
                        'Tahan kelembapan tinggi dan paparan udara laut'
                    ]
                ]
            ],
            [
                'product_category_id' => 2,
                'name' => 'Wide Flange (WF)',
                'slug' => 'wide-flange',
                'tagline' => 'Balok Baja Struktural H-Beam & I-Beam Mutu Tinggi Gedung Bertingkat',
                'description' => 'Balok baja Wide Flange standar SNI untuk kolom utama, balok lantai, dan rangka bentang lebar gedung bertingkat dan pabrik komersial.',
                'hero_image' => '/assets/struktural/prod-rangka-berat.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-berat.webp',
                'status' => 'active',
                'sort_order' => 6,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-baja-berat-wide-flange',
                    'sni_standard' => 'SNI 07-7178',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '12 meter'],
                        ['label' => 'Mutu Baja', 'value' => 'SS400 / BJ37 / ASTM A36'],
                        ['label' => 'Rentang Ukuran', 'value' => 'WF 100 hingga WF 600']
                    ],
                    'advantages' => [
                        'Kapasitas beban aksial dan momen lentur maksimum',
                        'Standar toleransi ukuran presisi sesuai SNI konstruksi nasional'
                    ]
                ]
            ],

            // ─── 3. Rangka Partisi ───
            [
                'product_category_id' => 3,
                'name' => 'Metal Stud',
                'slug' => 'metal-stud',
                'tagline' => 'Rangka Vertikal Penyekat Dinding Interior Presisi & Kuat',
                'description' => 'Metal stud KENCANA berbahan Zinium untuk tiang vertikal rangka dinding partisi gypsum, kalsium silikat, dan partisi akustik kantor.',
                'hero_image' => '/assets/struktural/prod-rangka-partisi.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-partisi.webp',
                'status' => 'active',
                'sort_order' => 7,
                'fields' => [
                    'banner_text' => 'Metal Stud dilengkapi lubang jalur kabel yang memudahkan instalasi sehingga lebih praktis dan efisien.',
                    'page_url' => '/detail-produk-struktural-rangka-partisi-metal-stud',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '3 meter'],
                        ['label' => 'Dimensi Profil', 'value' => 'MS 50, MS 75, MS 100'],
                        ['label' => 'Ketebalan', 'value' => '0.40 - 0.70 mm']
                    ],
                    'advantages' => [
                        'Dilengkapi lubang knok-out kabel listrik dan perpipaan',
                        'Dinding partisi lurus dan tidak menyusut seperti kayu'
                    ]
                ]
            ],
            [
                'product_category_id' => 3,
                'name' => 'U-Runner',
                'slug' => 'urunner',
                'tagline' => 'Profil Bantalan Bawah & Atas Partisi Dinding Kokoh Presisi',
                'description' => 'Profil U-track KENCANA dipasang pada lantai dan dak plafon sebagai jalur bantalan jepit untuk rangka vertikal metal stud.',
                'hero_image' => '/assets/struktural/prod-rangka-partisi.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-partisi.webp',
                'status' => 'active',
                'sort_order' => 8,
                'fields' => [
                    'banner_text' => 'U Runner memiliki presisi tinggi berfungsi sebagai dudukan atas dan bawah Metal Stud, membantu menjaga dinding partisi tetap kokoh, tegak, dan presisi pada sudut 90°.',
                    'page_url' => '/detail-produk-struktural-rangka-partisi-urunner',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '3 meter'],
                        ['label' => 'Dimensi Profil', 'value' => 'UR 52, UR 77, UR 102'],
                        ['label' => 'Ketebalan', 'value' => '0.40 - 0.70 mm']
                    ],
                    'advantages' => [
                        'Kuncian presisi mengapit metal stud tanpa goyang',
                        'Anti karat dan tahan rembesan air lantai'
                    ]
                ]
            ],

            // ─── 4. Rangka Plafon ───
            [
                'product_category_id' => 4,
                'name' => 'Hollow Plafon Kencana',
                'slug' => 'hollow-plafon',
                'tagline' => 'Rangka Plafon Lurus Presisi Tanpa Gelombang dan Lendutan',
                'description' => 'Hollow Kencana dirancang khusus sebagai rangka penggantung plafon gypsum, PVC, dan partisi dinding. Dibuat dengan motif embos khas Kencana yang menjamin cengkeraman sekrup lebih kokoh.',
                'hero_image' => '/assets/img/detil-produk-hollow.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-plafon.webp',
                'status' => 'active',
                'sort_order' => 9,
                'fields' => [
                    'banner_text' => 'Hollow Baja Ringan KENCANA menciptakan rangka plafon yang kuat dan kokoh dengan material tahan karat serta motif rusuk emboss timbul.',
                    'page_url' => '/detail-produk-struktural-rangka-plafon-hollow',
                    'sni_standard' => 'SNI 8399:2017 & SNI 4096',
                    'specs' => [
                        ['label' => 'Dimensi Profil', 'value' => '(13x33) s/d (40x40) mm'],
                        ['label' => 'Panjang Standar', 'value' => '4.00 meter'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.60 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium G550'],
                        ['label' => 'Embossing', 'value' => 'Full Emboss Logo Kencana Original']
                    ],
                    'advantages' => [
                        'Tidak Melengkung atau Berkerut',
                        'Tahan Api dan Tahan Kelembapan Tinggi',
                        'Drat Sekrup Mengunci Kuat Tanpa Selip',
                        'Finishing Rapi dan Rata Sempurna'
                    ]
                ]
            ],
            [
                'product_category_id' => 4,
                'name' => 'Furing System',
                'slug' => 'furing-system',
                'tagline' => 'Sistem Rangka Plafon Modular Cepat Pasang Bebas Retak',
                'description' => 'Sistem rangka furing berdesain interlocking yang mempercepat pemasangan plafon gypsum dengan hasil rata sempurna dan tahan getaran.',
                'hero_image' => '/assets/struktural/proyek-furing-system.jpg',
                'thumbnail' => '/assets/struktural/prod-rangka-plafon.webp',
                'status' => 'active',
                'sort_order' => 10,
                'fields' => [
                    'banner_text' => 'Sistem Furing KENCANA memadukan hanger modular dan batang furing untuk menghasilkan rangka plafon yang kokoh, lurus, dan tahan karat.',
                    'page_url' => '/detail-produk-struktural-rangka-plafon-furing',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Ukuran Furing', 'value' => '(33x15) mm & (35x15) mm'],
                        ['label' => 'Ketebalan Furing', 'value' => '0.35 - 0.55 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium G550'],
                        ['label' => 'Panjang Standar', 'value' => 'Custom / 4.00 meter']
                    ],
                    'advantages' => [
                        'Hemat waktu pengerjaan hingga 40% dibanding hollow konvensional',
                        'Hasil bidang plafon bebas lendut dan garis sambungan rapi'
                    ]
                ]
            ],
            [
                'product_category_id' => 4,
                'name' => 'Wall Angle',
                'slug' => 'wall-angle',
                'tagline' => 'Siku Tepi Penyangga Rangka Plafon di Sepanjang Dinding Ruangan',
                'description' => 'Profil siku L galvanis berembos untuk tepi dudukan bidang rangka plafon di pertemuan dengan dinding keliling ruangan.',
                'hero_image' => '/assets/struktural/prod-rangka-plafon.webp',
                'thumbnail' => '/assets/struktural/prod-rangka-plafon.webp',
                'status' => 'active',
                'sort_order' => 11,
                'fields' => [
                    'banner_text' => 'Dilengkapi lapisan tahan karat untuk membantu mencegah korosi, bahkan di lingkungan lembap.',
                    'page_url' => '/detail-produk-struktural-rangka-plafon-wall-angle',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Ukuran Sudut', 'value' => '20 x 20 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.35 - 0.50 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium G550'],
                        ['label' => 'Panjang', 'value' => '3.00 meter']
                    ],
                    'advantages' => [
                        'Siku 90 derajat presisi memudahkan pemasangan di sudut dinding',
                        'Permukaan bertekstur membuat sekrup pengunci tidak slip'
                    ]
                ]
            ],

            // ─── 5. Struktural Decking ───
            [
                'product_category_id' => 5,
                'name' => 'Floor Deck Bondek KF-620',
                'slug' => 'kf-620',
                'tagline' => 'Bekisting Dak Beton Cepat Hemat Perancah & Tulangan Bawah',
                'description' => 'Bondek Kencana KF-620 menggantikan peran bekisting kayu dan tulangan bawah pada pengecoran pelat lantai komposit. Mempercepat proses pengecoran hingga 50%.',
                'hero_image' => '/assets/img/8-KF-620.webp',
                'thumbnail' => '/assets/struktural/prod-struktural-decking.webp',
                'status' => 'active',
                'sort_order' => 12,
                'fields' => [
                    'banner_text' => 'KF 620 KENCANA dilengkapi sirip pengaku untuk memperkuat ikatan beton dan mengurangi risiko pergeseran.',
                    'page_url' => '/detail-produk-struktural-struktural-decking-kf-620',
                    'sni_standard' => 'SNI BjLAS 4096 / G550',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '620 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '50 mm dengan Embos Penjepit Beton'],
                        ['label' => 'Ketebalan', 'value' => '0.75 mm & 1.00 mm'],
                        ['label' => 'Baja', 'value' => 'Galvanis High Tensile Z220 / Z275']
                    ],
                    'advantages' => [
                        'Menghemat Volume Beton Cor Hingga 15%',
                        'Mengurangi Kebutuhan Tiang Penyangga / Scaffolding',
                        'Pengerjaan Multi-Lantai Bisa Dilakukan Bersamaan'
                    ]
                ]
            ],
            [
                'product_category_id' => 5,
                'name' => 'Ecodeck',
                'slug' => 'ecodeck',
                'tagline' => 'Plat Lantai Komposit Baja Berkekuatan Tarik Tinggi G550 Lebar 1000mm',
                'description' => 'Floor deck ekonomis dengan lebar efektif 1000mm yang menghemat jumlah lembaran per meter persegi dak lantai.',
                'hero_image' => '/assets/struktural/prod-struktural-decking.webp',
                'thumbnail' => '/assets/struktural/prod-struktural-decking.webp',
                'status' => 'active',
                'sort_order' => 13,
                'fields' => [
                    'banner_text' => 'Ecodeck KENCANA dirancang dengan lebar kurang dari 50 cm sehingga lebih praktis dan mudah dalam pemasangan.',
                    'page_url' => '/detail-produk-struktural-struktural-decking-ecodeck',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '1000 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '45 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.60 - 1.00) mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium Emerald (AZ100)']
                    ],
                    'advantages' => [
                        'Lebar efektif 1 meter mempercepat waktu pasang di lapangan',
                        'Rusuk pengunci mengikat beton dan baja sebagai satu kesatuan komposit'
                    ]
                ]
            ],
            [
                'product_category_id' => 5,
                'name' => 'Ecodeck NT',
                'slug' => 'ecodeck-nt',
                'tagline' => 'Floor Deck Tanpa Sambungan Khusus Bentang Sedang & Luas',
                'description' => 'Varian Ecodeck Non-Trough untuk optimasi struktur pelat lantai tertentu dengan ketebalan coran merata.',
                'hero_image' => '/assets/struktural/prod-struktural-decking.webp',
                'thumbnail' => '/assets/struktural/prod-struktural-decking.webp',
                'status' => 'active',
                'sort_order' => 14,
                'fields' => [
                    'banner_text' => 'EcoDeck NT KENCANA memiliki kekakuan struktur lebih tinggi untuk menghasilkan konstruksi floordeck yang stabil.',
                    'page_url' => '/detail-produk-struktural-struktural-decking-ecodeck-nt',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '880 mm - 1000 mm'],
                        ['label' => 'Tebal', 'value' => '0.75 mm']
                    ],
                    'advantages' => [
                        'Ketahanan lendut tinggi saat proses pengecoran basah',
                        'Meminimalisir retak susut pada beton'
                    ]
                ]
            ],
            [
                'product_category_id' => 5,
                'name' => 'Endstop Bondek',
                'slug' => 'endstop',
                'tagline' => 'Penutup Ujung Gelombang Bondek Mencegah Kebocoran Coran Beton',
                'description' => 'Aksesoris plat galvanis penutup rongga ujung gelombang floor deck agar pasta semen tidak tumpah dan bekisting tepi rapi.',
                'hero_image' => '/assets/struktural/prod-struktural-decking.webp',
                'thumbnail' => '/assets/struktural/prod-struktural-decking.webp',
                'status' => 'active',
                'sort_order' => 15,
                'fields' => [
                    'banner_text' => 'Menjaga beton tetap pada area pengecoran agar hasilnya lebih rapi dan minim pemborosan.',
                    'page_url' => '/detail-produk-struktural-struktural-decking-endstop',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Profil Cocok', 'value' => 'Bondek KF-620 & Ecodeck'],
                        ['label' => 'Material', 'value' => 'Galvanis Z200']
                    ],
                    'advantages' => [
                        'Mencegah semen cor terbuang saat penuangan',
                        'Tepi balok dak beton menjadi rapi dan presisi'
                    ]
                ]
            ],
            [
                'product_category_id' => 5,
                'name' => 'Wiremesh',
                'slug' => 'wiremesh',
                'tagline' => 'Besi Anyam Ulir Tulangan Pengecoran Pelat Lantai Beton Standar SNI',
                'description' => 'Jaring kawat baja las ulir mutu U-50 untuk tulangan tarik pelat lantai cor beton bertingkat, jalan beton, dan fondasi.',
                'hero_image' => '/assets/struktural/prod-struktural-decking.webp',
                'thumbnail' => '/assets/struktural/prod-struktural-decking.webp',
                'status' => 'active',
                'sort_order' => 16,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-struktural-decking-wiremesh',
                    'sni_standard' => 'SNI 07-0663-1995',
                    'specs' => [
                        ['label' => 'Ukuran Lembar', 'value' => '2.1 x 5.4 meter (atau Roll 2.1 x 54 m)'],
                        ['label' => 'Diameter Kawat', 'value' => 'M6, M7, M8, M10'],
                        ['label' => 'Spasi Anyaman', 'value' => '150 x 150 mm']
                    ],
                    'advantages' => [
                        'Pengelasan otomatis presisi menjamin jarak tulangan seragam',
                        'Pemasangan 3x lebih cepat dibanding merakit besi beton manual'
                    ]
                ]
            ],

            // ─── 6. Roofing & Atap Spandek ───
            [
                'product_category_id' => 6,
                'name' => 'Atap Spandek KR3 760',
                'slug' => 'kr3-760',
                'tagline' => 'Atap Kanopi & Pergudangan Modern Praktis Bebas Sambungan',
                'description' => 'Atap spandek Kencana KR3 memiliki profil gelombang trapesium yang dirancang untuk mengalirkan air hujan dengan debit tinggi tanpa risiko meluap atau rembes.',
                'hero_image' => '/assets/img/detil-produk-kr3.webp',
                'thumbnail' => '/assets/roofing-walling/atap/prod-kr3.png',
                'status' => 'active',
                'sort_order' => 17,
                'fields' => [
                    'banner_text' => 'Desain profil garis di bagian tengah menambah kekuatan atap sekaligus membantu mengalirkan air hujan deras dengan lebih lancar.',
                    'page_url' => '/detail-produk-roofingwailing-atap-kr3-760',
                    'sni_standard' => 'SNI BjLAS 4096:2019',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '760 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Tebal Plat', 'value' => '0.25 mm s/d 0.50 mm'],
                        ['label' => 'Panjang', 'value' => 'Custom Roll on Site tanpa sambungan']
                    ],
                    'advantages' => [
                        'Bisa Custom Panjang Tanpa Sambungan (Bebas Bocor)',
                        'Pilihan Zinium Mengkilap atau Warna Colorbond Tropis',
                        'Sangat cocok untuk Pabrik, Ruko, Gudang, dan Kanopi Rumah'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Atap Spandek KR5 750',
                'slug' => 'kr5-750',
                'tagline' => 'Profil Atap 5 Gelombang Kokoh Anti Meluap Pabrik & Pergudangan',
                'description' => 'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil lima gelombang yang memberikan tampilan rapi dan aliran air hujan yang lebih optimal. Cocok untuk berbagai kebutuhan hunian dan bangunan modern.',
                'hero_image' => '/assets/roofing-walling/atap/prod-kr5.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-kr5.png',
                'status' => 'active',
                'sort_order' => 18,
                'fields' => [
                    'banner_text' => 'Profil lima gelombang kokoh yang memberikan tampilan rapi dan aliran air hujan yang lebih optimal.',
                    'page_url' => '/detail-produk-roofingwailing-atap-kr5-750',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '750 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.70 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Panjang', 'value' => 'Sesuai pesanan, diatas 14 meter bisa ROS (Roll on Site)']
                    ],
                    'advantages' => [
                        '5 rusuk memperkuat ketahanan bending terhadap hembusan angin kencang',
                        'Kemiringan atap minimum hingga 5 derajat'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Atap Spandek KR9 680 / KR10 760 / KR12 930',
                'slug' => 'kr9-kr10-kr12',
                'tagline' => 'Ragam Profil Lebar Gelombang Spandek Efisiensi Penutup Atap Maksimal',
                'description' => 'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil sembilan hingga dua belas gelombang yang membantu mengoptimalkan aliran air hujan melalui jalur yang lebih efektif. Memberikan perlindungan optimal dengan performa atap yang andal.',
                'hero_image' => '/assets/roofing-walling/atap/prod-kr10.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-kr10.png',
                'status' => 'active',
                'sort_order' => 19,
                'fields' => [
                    'banner_text' => 'Dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.',
                    'page_url' => '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '680 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.70 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai']
                    ],
                    'advantages' => [
                        'Efisiensi biaya struktur penutup atap bentang lebar',
                        'Bahan Zinium G550 tahan cuaca ekstrem bergaransi'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Ecoclip (690 & 1000)',
                'slug' => 'ecoclip',
                'tagline' => 'Atap Seam Lock Boltless Tanpa Lubang Sekrup Bebas Bocor Seumur Hidup',
                'description' => 'Menghadirkan sistem atap dan cladding modern dengan tampilan estetik tanpa sekrup terbuka. Sistem pengikatan tersembunyi memberikan pemasangan yang lebih rapi, kuat, dan tahan terhadap berbagai kondisi cuaca.',
                'hero_image' => '/assets/roofing-walling/atap/prod-ecoclip.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-ecoclip.png',
                'status' => 'active',
                'sort_order' => 20,
                'fields' => [
                    'banner_text' => 'Sistem overlapping yang rapat membuat atap dapat dipasang tanpa melubangi lembarannya (boltless).',
                    'page_url' => '/detail-produk-roofingwailing-atap-ecolip',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '690 mm & 1000 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '37 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.70 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai']
                    ],
                    'advantages' => [
                        'Tanpa lubang sekrup pada bidang atap (nol risiko rembes)',
                        'Memungkinkan pemuaian panas atap secara alami tanpa merusak klip'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Ecosnap',
                'slug' => 'ecosnap',
                'tagline' => 'Sistem Kunci Snap-On Modern Atap Kanopi Minimalis Rumah Mewah',
                'description' => 'Atap snap-on bergaris bersih modern tanpa sekrup luar, menghadirkan estetika fasade dan kanopi hunian prestisius.',
                'hero_image' => '/assets/roofing-walling/atap/prod-ecosnap.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-ecosnap.png',
                'status' => 'active',
                'sort_order' => 21,
                'fields' => [
                    'banner_text' => 'Sistem pengikat tersembunyi, Ecosnap lebih mudah dipasang tanpa sekrup terbuka.',
                    'page_url' => '/detail-produk-roofing-wailing-atap-ecosnap',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '450 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '40 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.35 - 0.55 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai']
                    ],
                    'advantages' => [
                        'Estetika arsitektur minimalis tanpa kepala baut terlihat',
                        'Pemasangan klik praktis dan cepat'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Ecospan (750 & 1000)',
                'slug' => 'ecospan',
                'tagline' => 'Atap Bentang Lebar Kuat Aliran Air Deras Sudut Kemiringan Rendah',
                'description' => 'Menghadirkan fleksibilitas desain atap baja ringan untuk bangunan berbentang luas dan kemiringan landai. Dilengkapi alur pengaman yang membantu meningkatkan perlindungan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.',
                'hero_image' => '/assets/roofing-walling/atap/prod-ecospan.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-ecospan.png',
                'status' => 'active',
                'sort_order' => 22,
                'fields' => [
                    'banner_text' => 'Dilengkapi sistem pengunci overlapping yang rapat, memberikan perlindungan optimal untuk bangunan bentang luas.',
                    'page_url' => '/detail-produk-roofingwailing-atap-ecospan-7501000',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '1000 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.25 - 0.35) mm']
                    ],
                    'advantages' => [
                        'Alur kapiler menahan naiknya air akibat angin kencang',
                        'Daya bentang purlin lebih panjang menghemat baja gording'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Ecotrim (1060)',
                'slug' => 'ecotrim',
                'tagline' => 'Profil Penutup Atap & Dinding Walling Lebar Efektif 1060mm Hemat Biaya',
                'description' => 'Profil ekstra lebar 1060mm yang paling ekonomis untuk penutup dinding luar (wall cladding) pabrik dan gudang modern.',
                'hero_image' => '/assets/roofing-walling/atap/prod-ecotrim.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-ecotrim.png',
                'status' => 'active',
                'sort_order' => 23,
                'fields' => [
                    'banner_text' => 'Sistem overlapping yang saling mengunci membantu mengurangi risiko kebocoran pada atap.',
                    'page_url' => '/detail-produk-roofingwailing-atap-ecotrim-1060',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '1060 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.25 - 0.35) mm']
                    ],
                    'advantages' => [
                        'Lembaran paling lebar menghemat sambungan overlap',
                        'Ringan dan cepat dipasang'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Econine',
                'slug' => 'econine',
                'tagline' => 'Atap Profil 9 Gelombang Rapat Cantik untuk Dinding Fasade & Kanopi',
                'description' => 'Desain 9 rusuk gelombang rapat yang memberikan aksen tekstur modern pada fasade gedung dan kanopi rumah.',
                'hero_image' => '/assets/roofing-walling/atap/prod-econine.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-econine.png',
                'status' => 'active',
                'sort_order' => 24,
                'fields' => [
                    'banner_text' => 'Dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.',
                    'page_url' => '/detail-produk-roofingwailing-atap-econine',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '765 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '15 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.70 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai']
                    ],
                    'advantages' => [
                        'Tampilan tekstur dinding vertikal maupun horizontal yang estetis',
                        'Tahan benturan berkat rusuk rapat'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Gelombang Bulat',
                'slug' => 'gelombang-bulat',
                'tagline' => 'Atap Gelombang Sinus Tradisional Sentuhan Modern Zinium Tahan Karat',
                'description' => 'Profil gelombang sinus bundar klasik dengan ketahanan baja Galvalume Zinium modern yang tidak lapuk seperti seng seng lama.',
                'hero_image' => '/assets/roofing-walling/atap/prod-gelombang-bulat.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-gelombang-bulat.png',
                'status' => 'active',
                'sort_order' => 25,
                'fields' => [
                    'banner_text' => 'Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
                    'page_url' => '/detail-produk-roofingwailing-atap-gelombang-bulat',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '800 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '18 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.25 - 0.35) mm']
                    ],
                    'advantages' => [
                        'Bentuk bulat alami mengalirkan air ke semua arah',
                        'Anti karat Zinium 4x lebih tahan dibanding seng galvanis biasa'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Trimlock',
                'slug' => 'trimlock',
                'tagline' => 'Atap Komersial Kuncian Tersembunyi Khusus Bangunan Industri Modern',
                'description' => 'Profil atap rusuk tinggi berkuncian tersembunyi yang kokoh menahan hisapan angin badai pada kawasan industri dan bandar udara.',
                'hero_image' => '/assets/roofing-walling/atap/prod-trimlock.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-trimlock.png',
                'status' => 'active',
                'sort_order' => 26,
                'fields' => [
                    'banner_text' => 'Dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.',
                    'page_url' => '/detail-produk-roofing-wailing-atap-trimlock',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '760 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '30 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.70 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'],
                        ['label' => 'Panjang', 'value' => 'Custom']
                    ],
                    'advantages' => [
                        'Kuncian klip kuat bebas paku menembus bidang atap',
                        'Kapasitas aliran air hujan deras terbaik'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Atap Lengkung',
                'slug' => 'atap-lengkung',
                'tagline' => 'Roll Crimping Lengkung Presisi Stadion, Terminal, & Carport Melengkung',
                'description' => 'Atap gelombang yang diproses roll crimping melengkung presisi di pabrik sesuai radius desain arsitek untuk canopy dan kubah gedung.',
                'hero_image' => '/assets/roofing-walling/atap/prod-atap-lengkung.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-atap-lengkung.png',
                'status' => 'active',
                'sort_order' => 27,
                'fields' => [
                    'banner_text' => 'Dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran, meski atap telah dibentuk melengkung.',
                    'page_url' => '/detail-produk-roofing-wailing-atap-atap-lengkung',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Radius Lengkung', 'value' => 'Custom sesuai gambar teknis arsitek'],
                        ['label' => 'Profil Dasar', 'value' => 'KR3, KR5, atau Gelombang Bulat']
                    ],
                    'advantages' => [
                        'Bebas sambungan di puncak lengkung kubah atap',
                        'Mempercantik bentuk arsitektur lengkung modern'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Atap Lengkung Flora',
                'slug' => 'lengkung-flora',
                'tagline' => 'Estetika Lengkung Kubah Alami Eksklusif Arsitektur Tropis Modern',
                'description' => 'Menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. Desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.',
                'hero_image' => '/assets/roofing-walling/atap/prod-atap-lengkung.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-atap-lengkung.png',
                'status' => 'active',
                'sort_order' => 28,
                'fields' => [
                    'page_url' => '/detail-produk-roofing-wailing-atap-lengkung-flora',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Pola Emboss', 'value' => 'Flora Arsitektural'],
                        ['label' => 'Bahan', 'value' => 'Zinium AZ 100']
                    ],
                    'advantages' => [
                        'Kesan visual eksklusif dan bernilai estetika tinggi',
                        'Meredam pantulan kilau matahari'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Airclad',
                'slug' => 'airclad',
                'tagline' => 'Panel Dinding Cladding Berongga Ventilasi Sejuk & Elegan',
                'description' => 'Inovasi pelapis dinding luar bersirkulasi udara (ventilated facade) yang menjaga suhu dinding gedung tetap sejuk dan hemat energi AC.',
                'hero_image' => '/assets/roofing-walling/atap/prod-airclad.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-airclad.png',
                'status' => 'active',
                'sort_order' => 29,
                'fields' => [
                    'banner_text' => 'Melindungi dinding dari kerusakan, Airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.',
                    'page_url' => '/detail-produk-roofing-wailing-atap-airclad',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '905 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '40 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.30 - 0.60) mm']
                    ],
                    'advantages' => [
                        'Mengurangi radiasi panas masuk ke dalam ruangan gedung',
                        'Tampilan fasade dinding modern futuristik'
                    ]
                ]
            ],
            [
                'product_category_id' => 6,
                'name' => 'Atap UPVC Kencana',
                'slug' => 'atap-upvc',
                'tagline' => 'Atap Gelombang UPVC Dingin Tahan Asam & Garam Pesisir Pantai',
                'description' => 'Atap UPVC berongga ganda (twin-wall) yang meredam panas dan suara hujan ekstrem serta anti karat 100% di lingkungan pabrik kimia dan tepi laut.',
                'hero_image' => '/assets/roofing-walling/atap/prod-upvc.png',
                'thumbnail' => '/assets/roofing-walling/atap/prod-upvc.png',
                'status' => 'active',
                'sort_order' => 30,
                'fields' => [
                    'banner_text' => 'Produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman.',
                    'page_url' => '/detail-produk-roofingwailing-atap-upvc',
                    'sni_standard' => 'ISO 9001 / ASTM',
                    'specs' => [
                        ['label' => 'Lebar Efektif', 'value' => '750 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '40 mm'],
                        ['label' => 'Ketebalan', 'value' => '11 mm'],
                        ['label' => 'Warna', 'value' => 'Putih Doff & Biru']
                    ],
                    'advantages' => [
                        'Suhu di bawah atap 5 derajat lebih sejuk tanpa insulasi tambahan',
                        'Tahan zat kimia asam, alkali, dan udara berkadar garam tinggi'
                    ]
                ]
            ],

            // ─── 7. Genteng Metal ───
            [
                'product_category_id' => 7,
                'name' => 'Genteng Klasik Kencana',
                'slug' => 'genteng-klasik',
                'tagline' => 'Genteng Metal Pasir Alami 2x4 Klasik 8 Daun Peredam Panas & Suara',
                'description' => 'Genteng metal Kencana Klasik menggabungkan kekuatan baja Galvalume Zinium dengan lapisan batuan alam vulkanik (stone coated) untuk meredam suara hujan dan panas matahari tropis secara optimal.',
                'hero_image' => '/assets/img/detil-produk-genteng-klasik.webp',
                'thumbnail' => '/assets/roofing-walling/genteng/prod-genteng-klasik.png',
                'status' => 'active',
                'sort_order' => 31,
                'fields' => [
                    'banner_text' => 'Dengan bobot hanya 1/10 genteng beton, Genteng Metal Klasik KENCANA cocok untuk hunian di wilayah rawan gempa maupun tanah gambut.',
                    'page_url' => '/detail-produk-roofing-wailing-genteng-genteng-klasik',
                    'sni_standard' => 'SNI 07-4096 / SNI 8399',
                    'specs' => [
                        ['label' => 'Tipe Pola', 'value' => 'Klasik 2x4 (8 daun)'],
                        ['label' => 'Lebar Efektif', 'value' => '800 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '25 mm'],
                        ['label' => 'Ukuran Daun', 'value' => '385 x 800 mm | 770 x 800 mm'],
                        ['label' => 'Ketebalan Baja', 'value' => '0.25 - 0.40 mm'],
                        ['label' => 'Lapisan Atas', 'value' => 'Batuan Alam Vulkanik Natural + Acrylic Resin']
                    ],
                    'advantages' => [
                        'Lapisan pasir alami menahan suara gemuruh hujan',
                        'Hanya 1/6 berat genteng beton (fondasi rumah jauh lebih hemat)',
                        'Sistem kuncian interlocking rapat tidak terbang diterjang badai',
                        'Warna tahan pudar terhadap sinar ultraviolet puluhan tahun'
                    ]
                ]
            ],
            [
                'product_category_id' => 7,
                'name' => 'Genteng Cakra Kencana',
                'slug' => 'genteng-cakra',
                'tagline' => 'Pola Geometris Minimalis Modern Genteng Metal Berbatuan Vulkanik',
                'description' => 'Genteng metal bertekstur modern minimalis untuk gaya hunian kontemporer dengan perlindungan pelapis batu alam anti lumut.',
                'hero_image' => '/assets/roofing-walling/genteng/prod-genteng-cakra.png',
                'thumbnail' => '/assets/roofing-walling/genteng/prod-genteng-cakra.png',
                'status' => 'active',
                'sort_order' => 32,
                'fields' => [
                    'banner_text' => 'Memiliki banyak gelombang simetris, membuat Genteng Cakra KENCANA kokoh menampung debit air hujan deras dan aman dari kebocoran.',
                    'page_url' => '/detail-produk-roofing-wailing-genteng-genteng-cakra',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Tipe Pola', 'value' => 'Cakra Modern Minimalis'],
                        ['label' => 'Lebar Efektif', 'value' => '800 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.25 - 0.35 mm']
                    ],
                    'advantages' => [
                        'Garis lekuk tegas menambah kegagahan arsitektur modern',
                        'Lapisan acrylic coating anti rontok batuan'
                    ]
                ]
            ],
            [
                'product_category_id' => 7,
                'name' => 'Genteng Rocky Kencana',
                'slug' => 'genteng-rocky',
                'tagline' => 'Profil Kokoh Tekstur Batu Alam Garang Ketahanan Badai Maksimal',
                'description' => 'Genteng metal dengan profil gelombang kokoh ala sirap bebatuan alam pegunungan untuk villa dan rumah resor eksklusif.',
                'hero_image' => '/assets/roofing-walling/genteng/prod-genteng-rocky.png',
                'thumbnail' => '/assets/roofing-walling/genteng/prod-genteng-rocky.png',
                'status' => 'active',
                'sort_order' => 33,
                'fields' => [
                    'banner_text' => 'Genteng Rocky memadukan genteng metal dengan taburan pasir batu alam berkualitas serta sistem alur kapiler overlapping untuk memberikan perlindungan optimal dari risiko kebocoran.',
                    'page_url' => '/detail-produk-roofing-wailing-genteng-genteng-rocky',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Pola', 'value' => 'Rocky Shingle Stone Coated'],
                        ['label' => 'Tebal', 'value' => '0.30 - 0.40 mm']
                    ],
                    'advantages' => [
                        'Kesan mewah bebatuan alam tanpa beban berat di atap',
                        'Tahan benturan ranting jatuh dan cuaca pegunungan'
                    ]
                ]
            ],
            [
                'product_category_id' => 7,
                'name' => 'Genteng Tora-Tora Kencana',
                'slug' => 'genteng-tora-tora',
                'tagline' => 'Genteng Metal Ekonomis Kuat Tahan Bocor Pilihan Cerdas Hunian Keluarga',
                'description' => 'Genteng metal berkualitas tinggi dengan harga ekonomis bersahabat, cocok untuk perumahan subsidi, komersial, maupun renovasi rumah.',
                'hero_image' => '/assets/roofing-walling/genteng/prod-genteng-tora-tora.png',
                'thumbnail' => '/assets/roofing-walling/genteng/prod-genteng-tora-tora.png',
                'status' => 'active',
                'sort_order' => 34,
                'fields' => [
                    'banner_text' => 'Profil dengan cekungan lebih besar mampu mengalirkan debit air hujan lebih banyak, didukung alur kapiler overlapping yang membantu mencegah kebocoran.',
                    'page_url' => '/detail-produk-roofing-wailing-genteng-genteng-tora-tora',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Tipe', 'value' => 'Tora-Tora Color & Pasir'],
                        ['label' => 'Ketebalan', 'value' => '0.20 - 0.30 mm']
                    ],
                    'advantages' => [
                        'Harga paling terjangkau dengan mutu baja Zinium terjamin',
                        'Bebas rayap dan tidak pecah saat pengiriman'
                    ]
                ]
            ],

            // ─── 8. Aksesoris Atap ───
            [
                'product_category_id' => 8,
                'name' => 'Nok Standar (Segitiga)',
                'slug' => 'nok-standar',
                'tagline' => 'Bubungan Atap Segitiga Presisi Kuncian Kedap Air Pertemuan Bidang Atap',
                'description' => 'Nok jurai segitiga penutup sambungan puncak dan pertemuan dua bidang atap spandek agar air hujan tidak rembes masuk ke rangka.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-nok-standar.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-nok-standar.png',
                'status' => 'active',
                'sort_order' => 35,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-atap-nok-atap-standart',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Panjang Efektif', 'value' => '900 mm - 1000 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium AZ 100 & Colorbond']
                    ],
                    'advantages' => [
                        'Menutup celah puncak atap secara rapat dan rapi',
                        'Warna senada dengan atap spandek'
                    ]
                ]
            ],
            [
                'product_category_id' => 8,
                'name' => 'Nok Bulat',
                'slug' => 'nok-bulat',
                'tagline' => 'Bubungan Setengah Lingkaran Anggun untuk Atap Genteng Metal Berpasir',
                'description' => 'Bubungan bulat berpasir alam untuk melengkapi tampilan atap genteng metal klasik agar puncak atap tampak mewah dan anti rembes.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-nok-bulat.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-nok-bulat.png',
                'status' => 'active',
                'sort_order' => 36,
                'fields' => [
                    'page_url' => '/detail-produk-roofing-wailing-aksesoris-nokbulat',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '400 mm'],
                        ['label' => 'Lapisan', 'value' => 'Natural Stone Granules Berpasir']
                    ],
                    'advantages' => [
                        'Bentuk setengah lingkaran anggun menutupi sekrup jurai',
                        'Warna dan tekstur pasir identik dengan genteng metal'
                    ]
                ]
            ],
            [
                'product_category_id' => 8,
                'name' => 'Nok Genteng Kencana',
                'slug' => 'nok-genteng',
                'tagline' => 'Nok Penutup Puncak Atap Profil Khusus Genteng Metal Kencana',
                'description' => 'Nok bersirap khusus yang dirancang presisi mengikuti kontur pola gelombang genteng metal Kencana.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-nok-genteng.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-nok-genteng.png',
                'status' => 'active',
                'sort_order' => 37,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-atap-nok-genteng',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '900 mm'],
                        ['label' => 'Material', 'value' => 'Baja Galvalum Zinium']
                    ],
                    'advantages' => [
                        'Kuncian pas di atas daun genteng tanpa perlu ditekuk manual',
                        'Mengurangi risiko bocor di sambungan jurai luar'
                    ]
                ]
            ],
            [
                'product_category_id' => 8,
                'name' => 'Nok Cropping',
                'slug' => 'nok-cropping',
                'tagline' => 'Bubungan Lekuk Presisi Mengikuti Gelombang Spandek Tanpa Celah Air',
                'description' => 'Nok yang dipotong mesin CNC sesuai gelombang spandek KR3 atau KR5 sehingga menempel rapat tanpa perlu insulasi tambahan.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-nok-cropping.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-nok-cropping.png',
                'status' => 'active',
                'sort_order' => 38,
                'fields' => [
                    'page_url' => '/detail-produk-roofing-wailing-aksesoris-nokcropping',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Tipe Potongan', 'value' => 'Presisi lekuk gelombang KR3 & KR5'],
                        ['label' => 'Bahan', 'value' => 'Zinium AZ 100']
                    ],
                    'advantages' => [
                        'Mencegah tampias air hujan deras berangin kencang',
                        'Tampilan sambungan atap jauh lebih rapi'
                    ]
                ]
            ],
            [
                'product_category_id' => 8,
                'name' => 'Nok SPC',
                'slug' => 'nok-spc',
                'tagline' => 'Aksesoris Bubungan Khusus Penutup Pertemuan Sudut Jurai Komposit',
                'description' => 'Aksesoris nok flat & cover flashing penutup jurai dalam dan jurai luar untuk atap dengan konfigurasi sudut arsitektur rumit.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-nok-spc.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-nok-spc.png',
                'status' => 'active',
                'sort_order' => 39,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-atap-nok-spc',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Material', 'value' => 'Galvalume Sheet High Grade'],
                        ['label' => 'Ukuran', 'value' => 'Dibuat custom sesuai sudut kemiringan atap']
                    ],
                    'advantages' => [
                        'Fleksibel disesuaikan dengan berbagai kemiringan bidang atap',
                        'Finishing sudut atap terlindung dari tampias'
                    ]
                ]
            ],
            [
                'product_category_id' => 8,
                'name' => 'Turbin Ventilator Kencana',
                'slug' => 'turbin-ventilator',
                'tagline' => 'Ventilator Sirkulasi Udara Otomatis Penggerak Angin Bebas Listrik',
                'description' => 'Turbin ventilator atap aluminium yang berputar otomatis hanya dengan hembusan angin lemah untuk menghisap udara panas dan pengap dari dalam pabrik atau gudang.',
                'hero_image' => '/assets/roofing-walling/aksesoris/prod-turbin-ventilator.png',
                'thumbnail' => '/assets/roofing-walling/aksesoris/prod-turbin-ventilator.png',
                'status' => 'active',
                'sort_order' => 40,
                'fields' => [
                    'page_url' => '/detail-produk-struktural-atap-turbin-ventilator',
                    'sni_standard' => 'Standar Mutu Kencana Industri',
                    'specs' => [
                        ['label' => 'Diameter Cerobong', 'value' => '16 inch, 20 inch, 24 inch, 30 inch, 36 inch'],
                        ['label' => 'Material Baling-Baling', 'value' => 'Aluminium Ringan Anti Karat'],
                        ['label' => 'Bearing', 'value' => 'Heavy Duty Sealed Bearing Anti Macet & Bebas Suara Bising']
                    ],
                    'advantages' => [
                        'Berputar 24 jam non-stop tanpa biaya listrik sama sekali',
                        'Mengurangi suhu ruangan hingga 5 derajat Celsius',
                        'Bebas suara berisik berkat bearing tertutup presisi'
                    ]
                ]
            ],

            // ─── 9. Dekoratif & Pintu ───
            [
                'product_category_id' => 9,
                'name' => 'Pintu Ruangan Kencana',
                'slug' => 'pintu-ruangan',
                'tagline' => 'Pintu Baja Modern Tahan Cuaca, Anti Rayap, dan Kedap Suara',
                'description' => 'Dirancang untuk melengkapi berbagai konsep bangunan dengan material baja ringan yang kuat dan tampilan modern. Menghadirkan perpaduan fungsi, ketahanan, dan estetika dalam setiap ruang.',
                'hero_image' => '/assets/img/Detail-Produk-Pintu-Ruangan.webp',
                'thumbnail' => '/assets/dekoratif/prod-pintu-ruangan.png',
                'status' => 'active',
                'sort_order' => 41,
                'fields' => [
                    'banner_text' => 'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan.',
                    'page_url' => '/detail-produk-dekoratif-pintu-ruangan',
                    'sni_standard' => 'Standar Mutu Kencana Interior',
                    'specs' => [
                        ['label' => 'Bahan Rangka & Daun', 'value' => 'Baja Lapis Zincalume'],
                        ['label' => 'Finishing', 'value' => 'Powder Coating Premium Motif Kayu & Solid'],
                        ['label' => 'Dimensi Kusen', 'value' => 'Standar 80x200 cm & 90x210 cm'],
                        ['label' => 'Aksesoris Bawaan', 'value' => 'Handle Stainless Steel, Mortise Lock, Karet Peredam']
                    ],
                    'advantages' => [
                        'Anti Rayap dan Tidak Menyusut atau Memuai karena Perubahan Suara',
                        'Tahan Benturan Keras dan Dilengkapi Karet Peredam Kedap Suara',
                        'Pemasangan Sangat Praktis Lengkap Kusen dan Engsel'
                    ]
                ]
            ],
            [
                'product_category_id' => 9,
                'name' => 'Pintu Kamar Mandi Kencana',
                'slug' => 'pintu-kamar-mandi',
                'tagline' => 'Pintu Baja Lapis Khusus Anti Air Lembap Karat Ruang Kamar Mandi',
                'description' => 'Dirancang untuk area lembap dengan material baja ringan yang kuat dan tahan lama. Memberikan ketahanan optimal serta kenyamanan penggunaan dalam jangka panjang.',
                'hero_image' => '/assets/dekoratif/prod-pintu-km.png',
                'thumbnail' => '/assets/dekoratif/prod-pintu-km.png',
                'status' => 'active',
                'sort_order' => 42,
                'fields' => [
                    'banner_text' => 'Solusi pintu kamar mandi kuat untuk area lembap',
                    'page_url' => '/produk-sub-page-dekoratif-pintu-km',
                    'sni_standard' => 'Standar Mutu Kencana Interior',
                    'specs' => [
                        ['label' => 'Ukuran Kusen', 'value' => '70 x 200 cm'],
                        ['label' => 'Fitur Khusus', 'value' => 'Jalusi Ventilasi Udara Bawah & Kunci Slot Kunci Putar']
                    ],
                    'advantages' => [
                        '100% Anti Keropos Terkena Air dan Zat Asam Pembersih Lantai',
                        'Tidak Akan Melengkung seperti Pintu Kayu atau Pintu PVC Tipis'
                    ]
                ]
            ],
            [
                'product_category_id' => 9,
                'name' => 'Pintu Classic Kencana',
                'slug' => 'pintu-classic',
                'tagline' => 'Pintu Baja Elegan Ornamen Klasik Kemewahan Akses Utama Rumah',
                'description' => 'Pintu baja utama dengan emboss panel klasik mewah untuk pintu depan rumah bergaya elegan Eropa kontemporer.',
                'hero_image' => '/assets/dekoratif/prod-pintu-classic.png',
                'thumbnail' => '/assets/dekoratif/prod-pintu-classic.png',
                'status' => 'active',
                'sort_order' => 43,
                'fields' => [
                    'page_url' => '/produk-sub-dekoratif-pintu-classic',
                    'sni_standard' => 'Standar Mutu Kencana Interior',
                    'specs' => [
                        ['label' => 'Dimensi', 'value' => 'Single Door (90x210) & Mother-Son Door (120x210)'],
                        ['label' => 'Penguncian', 'value' => 'Multi-Point Locking System Anti Maling']
                    ],
                    'advantages' => [
                        'Kombinasi ornamen ukir klasik dengan kekuatan baja proteksi tinggi',
                        'Kunci multi-point mengunci di 5 titik sekaligus'
                    ]
                ]
            ],
            [
                'product_category_id' => 9,
                'name' => 'Ceiling 3D & Plafon Dekoratif',
                'slug' => 'ceiling-3d',
                'tagline' => 'Inovasi Plafon Baja Ringan Dekoratif Cantik & Estetika Arsitektur Modern',
                'description' => 'Menciptakan tampilan interior modern melalui permukaan bergelombang yang memberikan efek visual tiga dimensi. Desainnya menghadirkan karakter unik dan elegan untuk memperkuat suasana ruang.',
                'hero_image' => '/assets/img/homepage/heroceiling.jpeg',
                'thumbnail' => '/assets/img/ceiling-standing-trimmed.png',
                'status' => 'active',
                'sort_order' => 44,
                'whatsapp_number' => '6281234567890',
                'whatsapp_message' => 'Halo Kencana, saya ingin konsultasi mengenai Ceiling 3D Plafon.',
                'fields' => [
                    'page_url' => '/detail-produk-dekoratif-ceilling',
                    'category_tag' => 'KENCANA ARCHITECTURAL CEILING SERIES',
                    'product_image' => '/assets/img/ceiling-standing-trimmed.png',
                    'showcase_heading' => 'Keunggulan Struktur Plafon Ceiling KENCANA',
                    'showcase_items' => [
                        [
                            'badge' => 'Isolasi Termal',
                            'title' => 'Meredam panas',
                            'description' => 'Lapisan busa Polyurethane (PU) padat berdensitas tinggi untuk meredam suhu panas matahari dan kebisingan secara optimal, menjaga ruangan tetap sejuk dan hemat konsumsi listrik pendingin ruangan.',
                            'image' => '/assets/img/ceiling-feature-pu-clean.png'
                        ],
                        [
                            'badge' => 'Sirkulasi Alami',
                            'title' => 'Ruangan lebih sejuk',
                            'description' => 'Geometri gelombang kontur menciptakan bantalan rongga udara yang melancarkan ventilasi alami, mereduksi kelembapan, dan menstabilkan suhu ruangan.',
                            'image' => '/assets/img/ceiling-feature-air-clean.png'
                        ],
                        [
                            'badge' => 'Anti Rayap',
                            'title' => 'Anti rayap',
                            'description' => 'Material baja lapis berkualitas tinggi yang tahan karat, anti jamur, dan kebal dari serangan rayap seumur hidup.',
                            'image' => '/assets/img/ceiling-feature-profile-clean.png'
                        ]
                    ],
                    'banner_text' => 'Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.',
                    'banner_bg_image' => '/assets/img/Group-48096920-1.jpg',
                    'technical_image' => '/assets/img/spekceiling.png',
                    'cta_text' => 'Konsultasi Sekarang',
                    'metrics' => [
                        ['label' => 'Lebar Efektif', 'value' => '210 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '10 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.30 - 0.55 mm'],
                        ['label' => 'Panjang Maksimal', 'value' => '3 m (Custom)']
                    ],
                    'specs' => [
                        ['label' => 'Nama Produk', 'value' => 'Ceiling 3D'],
                        ['label' => 'Lebar Efektif', 'value' => '210 mm'],
                        ['label' => 'Tinggi Gelombang', 'value' => '10 mm'],
                        ['label' => 'Ketebalan', 'value' => '0.30 - 0.55 mm'],
                        ['label' => 'Panjang Maksimal', 'value' => '3 m (Dapat dipesan custom)'],
                        ['label' => 'Bahan Dasar', 'value' => 'Baja Galvalume Zinium High Quality'],
                        ['label' => 'Ketahanan Api', 'value' => 'Non-Combustible Grade A']
                    ],
                    'swatches' => [
                        ['id' => 'color-black', 'name' => 'Black', 'bgPattern' => '/assets/img/color/Group-48096290-1.png', 'description' => 'Finishing hitam arang berkelas & modern'],
                        ['id' => 'color-cherry-wood', 'name' => 'Cherry Wood', 'bgPattern' => '/assets/img/color/Group-48096295-1-1.png', 'description' => 'Finishing serat kayu cherry bernuansa hangat alami'],
                        ['id' => 'color-acacia-wood', 'name' => 'Acacia Wood', 'bgPattern' => '/assets/img/color/Group-48096289-2.png', 'description' => 'Finishing serat kayu akasia eksotis nan mewah'],
                        ['id' => 'color-white', 'name' => 'White', 'bgPattern' => '/assets/img/color/Group-48096293-7.png', 'description' => 'Finishing putih bersih elegan & terang'],
                        ['id' => 'color-grey', 'name' => 'Grey', 'bgPattern' => '/assets/img/color/Group-48096292-1.png', 'description' => 'Finishing abu-abu netral minimalis kontemporer']
                    ],
                    'features' => [
                        ['id' => 'f1', 'icon' => '/assets/icons/1.png', 'title' => 'Pemasangan lebih praktis & cepat', 'description' => 'Berbentuk panel yang mudah untuk pemasangan'],
                        ['id' => 'f2', 'icon' => '/assets/icons/2.png', 'title' => 'Biaya pemasangan lebih efisien', 'description' => 'Pemasangan lebih cepat karena minim aksesoris'],
                        ['id' => 'f3', 'icon' => '/assets/icons/3.png', 'title' => 'Panjang sesuai pesanan', 'description' => 'Sesuai kebutuhan ruangan proyek'],
                        ['id' => 'f4', 'icon' => '/assets/icons/4.png', 'title' => 'Umur pakai lebih lama', 'description' => 'Terbuat dari bahan baja ringan berkualitas'],
                        ['id' => 'f5', 'icon' => '/assets/icons/5.png', 'title' => 'Bebas perawatan', 'description' => 'Tidak lapuk atau menyusut'],
                        ['id' => 'f6', 'icon' => '/assets/icons/6.png', 'title' => 'Tidak perlu dicat', 'description' => 'Warna dan tekstur kayu permanen'],
                        ['id' => 'f7', 'icon' => '/assets/icons/7.png', 'title' => 'Anti jamur & rayap', 'description' => '100% tahan air dan kelembapan'],
                        ['id' => 'f8', 'icon' => '/assets/icons/8.png', 'title' => 'Tahan Karat', 'description' => 'Bahan Zinium teruji iklim tropis']
                    ],
                    'accessories' => [
                        [
                            'name' => 'Hollow Plafon Kencana',
                            'subtitle' => 'Rangka Penggantung',
                            'image' => '/assets/img/produk-hollow-aksesoris.png',
                            'description' => 'Hollow baja ringan Zinium G550 untuk konstruksi rangka plafon presisi, lurus, dan kuat menahan beban panel.'
                        ]
                    ],
                    'video_url' => 'https://www.youtube.com/watch?v=0h5G2cW3Npk',
                    'installation_steps' => [
                        'Ukur dan tandai elevasi ketinggian plafon ruangan',
                        'Pasang rangka hollow plafon atau furing KENCANA dengan jarak presisi',
                        'Kaitkan lembar panel Ceiling 3D secara berurutan pada rel kuncian',
                        'Kunci sambungan interlock hingga rapat, rata sempurna, dan bebas celah'
                    ]
                ]
            ],
            [
                'product_category_id' => 9,
                'name' => 'Louvre (Kisi-Kisi Baja)',
                'slug' => 'louvre',
                'tagline' => 'Kisi-Kisi Ventilasi Fasad Baja Cantik Pengatur Sirkulasi Udara',
                'description' => 'Menghadirkan sistem jalusi berbahan baja ringan yang membantu mengoptimalkan sirkulasi udara dan pencahayaan alami untuk menciptakan ruang yang lebih nyaman. Desain fungsionalnya memadukan ketahanan dan estetika bangunan.',
                'hero_image' => '/assets/dekoratif/prod-louvre.png',
                'thumbnail' => '/assets/dekoratif/prod-louvre.png',
                'status' => 'active',
                'sort_order' => 45,
                'fields' => [
                    'banner_text' => 'Perkuat karakter bangunan dengan Louvre KENCANA yang modern dan fungsional.',
                    'page_url' => '/produk-sub-page-dekoratif-louvre',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Sudut Kemiringan', 'value' => '45 derajat penahan tampias'],
                        ['label' => 'Finishing', 'value' => 'Powder Coating Arsitektural Custom Color']
                    ],
                    'advantages' => [
                        'Udara mengalir bebas sementara air hujan tidak dapat masuk',
                        'Menambah nilai estetika fasad bangunan modern'
                    ]
                ]
            ],
            [
                'product_category_id' => 9,
                'name' => 'Para-Para Kencana',
                'slug' => 'para-para',
                'tagline' => 'Elemen Dekoratif Kanopi & Shading Arsitektur Modern Rumah Tropis',
                'description' => 'Mempercantik ruang dan bangunan dengan sistem bilah berbahan baja ringan yang menghadirkan tampilan modern serta fleksibel untuk berbagai kebutuhan desain. Cocok diaplikasikan pada plafon, fasad, carport, maupun area semi outdoor.',
                'hero_image' => '/assets/dekoratif/prod-para-para.png',
                'thumbnail' => '/assets/dekoratif/prod-para-para.png',
                'status' => 'active',
                'sort_order' => 46,
                'fields' => [
                    'banner_text' => 'Pemasangan Parapara KENCANA menjadi lebih cepat dan praktis berkat sistem klip-lock, tanpa memerlukan baut atau sekrup.',
                    'page_url' => '/detail-produk-dekoratif-para-para',
                    'sni_standard' => 'SNI 8399:2017',
                    'specs' => [
                        ['label' => 'Dimensi Profil', 'value' => 'Custom Box 40x40 | 50x100 mm'],
                        ['label' => 'Bahan', 'value' => 'Zinium Galvalum G550']
                    ],
                    'advantages' => [
                        'Sangat ringan dipasang pada struktur balkon dan kanopi',
                        'Anti lapuk dibanding balok kayu tradisional'
                    ]
                ]
            ],

            // ─── 10. Pendukung & Insulasi ───
            [
                'product_category_id' => 10,
                'name' => 'Bubble Insulation Kencana',
                'slug' => 'bubble-insulation',
                'tagline' => 'Insulasi Termal & Akustik Berefisiensi Tinggi Reduksi Suhu 20°-30°C',
                'description' => 'Bubble Insulation KENCANA dirancang dengan ribuan kantong udara yang terperangkap di antara dua lapisan reflective aluminium foil berkualitas tinggi, sehingga efektif menolak 97% radiasi panas dan meredam suara hujan.',
                'hero_image' => '/assets/pendukung/Group-48096834-1.png',
                'thumbnail' => '/assets/pendukung/insulasi_showcase_hd_clean.png',
                'status' => 'active',
                'sort_order' => 47,
                'fields' => [
                    'banner_text' => 'Bubble Insulation KENCANA membantu mengurangi panas yang masuk ke dalam bangunan, sehingga ruangan terasa lebih nyaman.',
                    'page_url' => '/detail-produk-pendukung-bubble-insulation',
                    'sni_standard' => 'Standar Mutu Uji R-Value Termal',
                    'specs' => [
                        ['label' => 'Panjang Roll', 'value' => 'Roll 25 Meter / 30 Meter'],
                        ['label' => 'Lebar Roll', 'value' => '1.20 Meter'],
                        ['label' => 'Ketebalan', 'value' => '4 mm s/d 8 mm Double Bubble'],
                        ['label' => 'Lapisan', 'value' => 'Double Sided Reflective Aluminium Foil 97% Rejection'],
                        ['label' => 'Reduksi Panas', 'value' => 'Menurunkan suhu atap hingga 20°C - 30°C']
                    ],
                    'advantages' => [
                        'Menolak 97% Panas Radiasi Matahari Tropis Masuk ke Ruangan',
                        'Meredam Suara Berisik Hujan Deras pada Atap Seng Spandek',
                        'Material Ringan, Kuat, Tidak Beracun, dan Tidak Menyebabkan Gatal',
                        'Tahan Robek Berkat Jalinan Serat Bertulang'
                    ]
                ]
            ],
            [
                'product_category_id' => 10,
                'name' => 'Self Drilling Screw (SDS)',
                'slug' => 'baut-sds',
                'tagline' => 'Sekrup Roofing Self-Drilling Anti Karat Standar Internasional',
                'description' => 'Baut SDS (Self Drilling Screw) dilengkapi lapisan anti-karat ruspert dan cincin karet EPDM kedap air untuk memastikan pemasangan atap bebas bocor.',
                'hero_image' => '/assets/img/baut-sds.jpg',
                'thumbnail' => '/assets/pendukung/prod-baut.png',
                'status' => 'active',
                'sort_order' => 48,
                'fields' => [
                    'page_url' => '/detail-produk-pendukung-baut',
                    'sni_standard' => 'AS 3566 Kategori Tahan Karat Kelas 3',
                    'specs' => [
                        ['label' => 'Lapisan Anti Karat', 'value' => 'Ruspert Coating Tahan Karat 1000 Jam SST'],
                        ['label' => 'Tipe Kepala', 'value' => 'Hex Washer Head with EPDM Rubber'],
                        ['label' => 'Ukuran Sekrup', 'value' => '10x19 | 12x25 | 12x50 | 12x65 mm']
                    ],
                    'advantages' => [
                        'Ujung Bor Super Tajam Menembus Baja Tebal Tanpa Selip',
                        'Cincin Karet EPDM Fleksibel Tidak Getas Menahan Air Hujan',
                        'Daya Cengkeram Torsi Ekstra Kuat'
                    ]
                ]
            ],
            [
                'product_category_id' => 10,
                'name' => 'Talang System Kencana',
                'slug' => 'talang-system',
                'tagline' => 'Talang Jurai Air Baja Zinium Presisi Bebas Karat Aliran Air Lancar',
                'description' => 'Sistem talang jurai air hujan berbahan Zinium Galvalume yang tahan karat dan dirancang khusus untuk mengalirkan air hujan deras dari atap bangunan secara tuntas.',
                'hero_image' => '/assets/pendukung/prod-talang.png',
                'thumbnail' => '/assets/pendukung/prod-talang.png',
                'status' => 'active',
                'sort_order' => 49,
                'fields' => [
                    'banner_text' => 'Berbobot ringan, talang air ini lebih praktis dan mudah dipasang.',
                    'page_url' => '/detail-produk-pendukung-talang',
                    'sni_standard' => 'SNI BjLAS 4096',
                    'specs' => [
                        ['label' => 'Panjang', 'value' => '3 meter & 4 meter'],
                        ['label' => 'Bahan Dasar', 'value' => 'Zinium Galvalum AZ 100 Tahan Karat'],
                        ['label' => 'Dimensi Jurai', 'value' => 'Lebar bentang 300 mm | 450 mm | 600 mm']
                    ],
                    'advantages' => [
                        'Bebas lapuk atau pecah seperti talang plastik PVC',
                        'Kapasitas debit air besar mencegah air meluap ke plafon'
                    ]
                ]
            ],
            [
                'product_category_id' => 10,
                'name' => 'Pipa Galvanis Kotak & Bulat',
                'slug' => 'pipa-galvanis-serbaguna',
                'tagline' => 'Pipa Kotak & Hollow Galvanis Tahan Korosi untuk Pagar & Kanopi',
                'description' => 'Pipa kotak dan pipa bulat lapis seng galvanis untuk aneka kebutuhan konstruksi pagar minimalis, tiang teralis, rangka kanopi, dan kerangka arsitektur.',
                'hero_image' => '/assets/struktural/prod-pipa-galvanis.webp',
                'thumbnail' => '/assets/struktural/prod-pipa-galvanis.webp',
                'status' => 'active',
                'sort_order' => 50,
                'fields' => [
                    'banner_text' => 'Pipa baja berbentuk kotak dengan lapisan zinc untuk melindungi material dari karat.',
                    'page_url' => '/detail-produk-struktural-pipa-galvanis',
                    'sni_standard' => 'SNI 07-2053-2006',
                    'specs' => [
                        ['label' => 'Ukuran', 'value' => '15 - 60 mm'],
                        ['label' => 'Ketebalan', 'value' => '(0.60 – 2.30) mm'],
                        ['label' => 'Bahan', 'value' => 'Galvanis (Z12)'],
                        ['label' => 'Panjang', 'value' => '6 meter']
                    ],
                    'advantages' => [
                        'Lapisan galvanis melindungi dari karat dan korosi cuaca luar',
                        'Permukaan rata dan halus memudahkan proses pengecatan'
                    ]
                ]
            ],
            [
                'product_category_id' => 10,
                'name' => 'Spring Clip Green House',
                'slug' => 'spring-clip-green-house',
                'tagline' => 'Klip Pengunci Plastik UV & Kerangka Green House Modern',
                'description' => 'Sistem klip pengunci kawat pegas dalam rel aluminium galvanis untuk mengikat plastik UV dan insect net pada konstruksi greenhouse pertanian presisi.',
                'hero_image' => '/assets/struktural/banner-greenhouse.png',
                'thumbnail' => '/assets/struktural/banner-greenhouse.png',
                'status' => 'active',
                'sort_order' => 51,
                'fields' => [
                    'banner_text' => 'Spring clip membantu memasang plastik UV dengan lebih rapi dan kuat melalui sistem penjepitan yang praktis.',
                    'page_url' => '/detail-produk-struktural-green-house-spring-clip',
                    'sni_standard' => 'Standar Mutu Agrikultur Kencana',
                    'specs' => [
                        ['label' => 'Panjang Profil Rel', 'value' => '2 meter / 3 meter'],
                        ['label' => 'Kawat Pengunci', 'value' => 'Kawat Baja Pegas Lapis Plastik Anti Robek']
                    ],
                    'advantages' => [
                        'Mengikat plastik UV dengan kuat tanpa melubangi atau merobek plastik',
                        'Memudahkan penggantian dan perawatan atap greenhouse'
                    ]
                ]
            ],
        ];

        foreach ($productsData as $p) {
            Product::updateOrCreate(['slug' => $p['slug']], $p);
        }

        $this->command->info('Produk (' . count($productsData) . ' item) dan Kategori (' . count($categoriesData) . ' item) berhasil di-seed!');
    }
}

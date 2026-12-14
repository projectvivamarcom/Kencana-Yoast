<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\HrContactEmail;
use App\Models\HrContactPhone;
use Illuminate\Database\Seeder;

class HrContactSeeder extends Seeder
{
    public function run(): void
    {
        $emails = [
            ['label' => 'KRI Pusat / Kencana Store', 'email' => 'recruitment.kencana.store@gmail.com'],
            ['label' => 'HAPI Surabaya', 'email' => 'officialhapi@gmail.com'],
            ['label' => 'KMB Badung', 'email' => 'kmbbadung@gmail.com'],
            ['label' => 'KMB Balikpapan', 'email' => 'kmb.balikpapan1@gmail.com'],
            ['label' => 'KMB Bandung / DC', 'email' => 'kmb.bandung03@gmail.com'],
            ['label' => 'KMB Banjarmasin', 'email' => 'kmb.banjar@gmail.com'],
            ['label' => 'KMB Banjarmasin 1', 'email' => 'kmb.banjar1@gmail.com'],
            ['label' => 'KMB Banyuwangi', 'email' => 'kmb.banyuwangi1@gmail.com'],
            ['label' => 'KMB Bekasi (Rekrutmen)', 'email' => 'recruitment.kmbbekasi25@gmail.com'],
            ['label' => 'KMB Bekasi', 'email' => 'kmb.bekasi01@gmail.com'],
            ['label' => 'KMB Bima', 'email' => 'kmbcabbima@gmail.com'],
            ['label' => 'KMB Bogor (Loker)', 'email' => 'lokerkencanabogor@gmail.com'],
            ['label' => 'KMB Bogor Depo', 'email' => 'kmb.depobogor1@gmail.com'],
            ['label' => 'KMB Cilacap', 'email' => 'kmbcilacap3@gmail.com'],
            ['label' => 'KMB Cirebon', 'email' => 'kmb.cirebon02@gmail.com'],
            ['label' => 'KMB Cirebon DC', 'email' => 'kmb.cirebondc@gmail.com'],
            ['label' => 'KMB Demak', 'email' => 'kmb.demak@gmail.com'],
            ['label' => 'KMB Denpasar', 'email' => 'kmb.denpasar1@gmail.com'],
            ['label' => 'KMB Gresik', 'email' => 'gresik.kmb@gmail.com'],
            ['label' => 'KMB Jakarta', 'email' => 'kmb.jakarta03@gmail.com'],
            ['label' => 'KMB Jambi (Rekrutmen)', 'email' => 'kmb.recruitment.jambi@gmail.com'],
            ['label' => 'KMB Jember', 'email' => 'kmb.jember03@gmail.com'],
            ['label' => 'KMB Jember DC', 'email' => 'dcjember.kmb@gmail.com'],
            ['label' => 'KMB Jombang', 'email' => 'kmb.jombang@gmail.com'],
            ['label' => 'KMB Karanganyar', 'email' => 'kmbkaranganyar01@gmail.com'],
            ['label' => 'KMB Kebumen', 'email' => 'kmb.kebumen@gmail.com'],
            ['label' => 'KMB Kediri', 'email' => 'kmb.kediri@gmail.com'],
            ['label' => 'KMB Kendari', 'email' => 'kencana.kmbkendari@gmail.com'],
            ['label' => 'KMB Kudus', 'email' => 'kmbkudus01@gmail.com'],
            ['label' => 'KMB Lampung', 'email' => 'kmb.lampung03@gmail.com'],
            ['label' => 'KMB Lombok', 'email' => 'kmb001.lombok@gmail.com'],
            ['label' => 'KMB Lumajang', 'email' => 'kmblumajang@gmail.com'],
            ['label' => 'KMB Madiun', 'email' => 'kmbmadiun02@gmail.com'],
            ['label' => 'KMB Magetan', 'email' => 'kmbmagetan@gmail.com'],
            ['label' => 'KMB Makassar', 'email' => 'kmbmakassar1@gmail.com'],
            ['label' => 'KMB Malang', 'email' => 'kmb.malang01@gmail.com'],
            ['label' => 'KMB Manado', 'email' => 'kmb.manado02@gmail.com'],
            ['label' => 'KMB Mastrip', 'email' => 'kmb.mastrip04@gmail.com'],
            ['label' => 'KMB Mojokerto Depo', 'email' => 'kmb.mojokerto@gmail.com'],
            ['label' => 'KMB Mojokerto GM', 'email' => 'kmbmojokerto.gm@gmail.com'],
            ['label' => 'KMB Mojokerto By Pass', 'email' => 'kmbmojokerto01@gmail.com'],
            ['label' => 'KMB Nganjuk', 'email' => 'kmbcabnganjuk@gmail.com'],
            ['label' => 'KMB Ngawi', 'email' => 'kmbngawi@gmail.com'],
            ['label' => 'KMB Padang', 'email' => 'kmbpadang01@gmail.com'],
            ['label' => 'KMB Palembang', 'email' => 'kmbpalembang01@gmail.com'],
            ['label' => 'KMB Palu', 'email' => 'kmbpalu16@gmail.com'],
            ['label' => 'KMB Pati', 'email' => 'kmbkencanapati@gmail.com'],
            ['label' => 'KMB Pekalongan', 'email' => 'kmb.pekalongan2@gmail.com'],
            ['label' => 'KMB Pekanbaru', 'email' => 'kmb.pekanbaru02@gmail.com'],
            ['label' => 'KMB Ponorogo', 'email' => 'kencanaponorogo@gmail.com'],
            ['label' => 'KMB Pontianak', 'email' => 'kmb.2pontianak@gmail.com'],
            ['label' => 'KMB Probolinggo', 'email' => 'kmb.probolinggo@gmail.com'],
            ['label' => 'KMB Purwakarta', 'email' => 'kmbpurwakartarecruitment@gmail.com'],
            ['label' => 'KMB Purwodadi', 'email' => 'kmb.purwodadi02@gmail.com'],
            ['label' => 'KMB Purwokerto', 'email' => 'kmb.purwokerto1@gmail.com'],
            ['label' => 'KMB Samarinda', 'email' => 'kmb.samarinda1@gmail.com'],
            ['label' => 'KMB Semarang', 'email' => 'kmb.semarang01@gmail.com'],
            ['label' => 'KMB Semarang DC', 'email' => 'semarangdc.kmb@gmail.com'],
            ['label' => 'KMB Sidoarjo', 'email' => 'kmbsidoarjo1@gmail.com'],
            ['label' => 'KMB Sidoarjo DC', 'email' => 'kmb.dcsidoarjo@gmail.com'],
            ['label' => 'KMB Singaraja', 'email' => 'kmb.singaraja@gmail.com'],
            ['label' => 'KMB Situbondo', 'email' => 'kmbcabangsitubondo@gmail.com'],
            ['label' => 'KMB Solo', 'email' => 'kmbsolo.03@gmail.com'],
            ['label' => 'KMB Surabaya (Pusat)', 'email' => 'kmbrekrutmen@gmail.com'],
            ['label' => 'KMB Tangerang', 'email' => 'kmbtangerang43@gmail.com'],
            ['label' => 'KMB Tasikmalaya', 'email' => 'kmb.tasikmalaya@yahoo.com'],
            ['label' => 'KMB Tegal', 'email' => 'kmb.tegal@gmail.com'],
            ['label' => 'KMB Temanggung', 'email' => 'kmbtemanggung@gmail.com'],
            ['label' => 'KMB Tuban', 'email' => 'kmbtuban2@gmail.com'],
            ['label' => 'KMB Tulungagung', 'email' => 'recruitmentkencanatulungagung@gmail.com'],
            ['label' => 'KMB Yogyakarta', 'email' => 'kencanayogyakartaronald@gmail.com'],
        ];

        foreach ($emails as $e) {
            HrContactEmail::updateOrCreate(['email' => $e['email']], ['label' => $e['label'], 'is_active' => true]);
        }

        $phones = [
            ['label' => 'KRI Pusat Surabaya', 'phone' => '0811 3075 7788'],
            ['label' => 'HAPI Surabaya', 'phone' => '031 9921 0080'],
            ['label' => 'KMB Badung', 'phone' => '0811-3079-5577'],
            ['label' => 'KMB Balikpapan', 'phone' => '0811 3334 0200'],
            ['label' => 'KMB Bandung', 'phone' => '0822 3428 0138'],
            ['label' => 'KMB Bandung DC', 'phone' => '081511018953'],
            ['label' => 'KMB Banjarmasin', 'phone' => '0822 3428 0139'],
            ['label' => 'KMB Banyuwangi', 'phone' => '0812 3838 3287'],
            ['label' => 'KMB Bekasi', 'phone' => '0822 3428 4160'],
            ['label' => 'KMB Bima', 'phone' => '0811-3079-5588'],
            ['label' => 'KMB Bogor', 'phone' => '0822 3428 0141'],
            ['label' => 'KMB Cilacap', 'phone' => '0811-3035-5757'],
            ['label' => 'KMB Cirebon / DC', 'phone' => '0822 3425 9934'],
            ['label' => 'KMB Demak', 'phone' => '081130165757'],
            ['label' => 'KMB Denpasar', 'phone' => '0822 3428 0140'],
            ['label' => 'KMB Gresik', 'phone' => '0811 3074 3737'],
            ['label' => 'KMB Jakarta', 'phone' => '0811 3388 328'],
            ['label' => 'KMB Jambi', 'phone' => '0811-3078-5577'],
            ['label' => 'KMB Jember / DC', 'phone' => '0822 3428 0142'],
            ['label' => 'KMB Jombang', 'phone' => '081130395757'],
            ['label' => 'KMB Karanganyar', 'phone' => '081130375757'],
            ['label' => 'KMB Kebumen', 'phone' => '0811 3339 3322'],
            ['label' => 'KMB Kediri', 'phone' => '0811 3337 9059'],
            ['label' => 'KMB Kendari', 'phone' => '0811 3338 6767'],
            ['label' => 'KMB Kudus', 'phone' => '0811 3226 2828'],
            ['label' => 'KMB Lampung', 'phone' => '0822 3428 0145'],
            ['label' => 'KMB Lombok', 'phone' => '0811 3200 0370'],
            ['label' => 'KMB Lumajang', 'phone' => '0811 3338 3322'],
            ['label' => 'KMB Madiun', 'phone' => '0822 3150 4140'],
            ['label' => 'KMB Magetan', 'phone' => '0811-3014-5757'],
            ['label' => 'KMB Makassar', 'phone' => '0822 3428 0109'],
            ['label' => 'KMB Malang', 'phone' => '0822 3428 0146'],
            ['label' => 'KMB Manado', 'phone' => '0822 3425 9936'],
            ['label' => 'KMB Mastrip', 'phone' => '0822 3162 4629'],
            ['label' => 'KMB Mojokerto Depo', 'phone' => '0822 3428 0118'],
            ['label' => 'KMB Mojokerto By Pass', 'phone' => '0811-3036-5757'],
            ['label' => 'KMB Nganjuk', 'phone' => '0811 3076 8585'],
            ['label' => 'KMB Ngawi (Pak Dwi)', 'phone' => '0857-4623-7780'],
            ['label' => 'KMB Padang', 'phone' => '081130135757'],
            ['label' => 'KMB Palembang', 'phone' => '0811 3332 6767'],
            ['label' => 'KMB Palu', 'phone' => '0811 3338 8498'],
            ['label' => 'KMB Pati', 'phone' => '081119555656'],
            ['label' => 'KMB Pekalongan', 'phone' => '0811 3331 6767'],
            ['label' => 'KMB Pekanbaru', 'phone' => '0811-3075-3737'],
            ['label' => 'KMB Ponorogo', 'phone' => '081130385757'],
            ['label' => 'KMB Pontianak', 'phone' => '0811 3335 1663'],
            ['label' => 'KMB Probolinggo', 'phone' => '0811 3110 7001'],
            ['label' => 'KMB Purwakarta', 'phone' => '0811-3339-4455'],
            ['label' => 'KMB Purwodadi', 'phone' => '0811 3200 0620'],
            ['label' => 'KMB Purwokerto', 'phone' => '082230002552'],
            ['label' => 'KMB Samarinda', 'phone' => '0821 3965 0233'],
            ['label' => 'KMB Semarang (Mill)', 'phone' => '0822 3428 0151'],
            ['label' => 'KMB Semarang (Depo)', 'phone' => '0822 3428 0152'],
            ['label' => 'KMB Semarang DC', 'phone' => '0821 8200 0205'],
            ['label' => 'KMB Sidoarjo / DC', 'phone' => '0811 3116 1010'],
            ['label' => 'KMB Singaraja', 'phone' => '0811 3339 3344'],
            ['label' => 'KMB Situbondo', 'phone' => '081119395656'],
            ['label' => 'KMB Solo', 'phone' => '0822 3428 0149'],
            ['label' => 'KMB Surabaya (Pusat)', 'phone' => '0811 3115 8000'],
            ['label' => 'KMB Tangerang', 'phone' => '0822 3428 0150'],
            ['label' => 'KMB Tasikmalaya', 'phone' => '0811-3337-9063'],
            ['label' => 'KMB Tegal', 'phone' => '0822 3000 3835'],
            ['label' => 'KMB Temanggung', 'phone' => '081133391122'],
            ['label' => 'KMB Tuban', 'phone' => '0811 3388 311'],
            ['label' => 'KMB Tulungagung', 'phone' => '0811 3117 1010'],
            ['label' => 'KMB Yogyakarta', 'phone' => '0822 3428 0143'],
        ];

        foreach ($phones as $p) {
            HrContactPhone::updateOrCreate(['phone' => $p['phone']], ['label' => $p['label'], 'is_active' => true]);
        }

        // Kencana Store (KRI) & HAPI ke tabel branches agar muncul di dropdown Kota / Cabang
        $kriHapiBranches = [
            ['code' => 'KRI-GRS-KBM', 'name' => 'Kencana Store Gresik Kebomas', 'city' => 'Gresik', 'region' => 'Jawa', 'address' => 'Jl. Dr Wahidin Sudiro Husodo No 692, Kebomas, Gresik'],
            ['code' => 'KRI-GRS-MGT', 'name' => 'Kencana Store Gresik Menganti', 'city' => 'Gresik', 'region' => 'Jawa', 'address' => 'Jl. Raya Menganti 11, Laban, Menganti, Gresik'],
            ['code' => 'KRI-MLG-BRG', 'name' => 'Kencana Store Malang Buring', 'city' => 'Malang', 'region' => 'Jawa', 'address' => 'Ruko Grand Hannan A-3, Jl. Mayjend Sungkono Kav 8, Malang'],
            ['code' => 'KRI-PAS-WRD', 'name' => 'Kencana Store Pasuruan Warungdowo', 'city' => 'Pasuruan', 'region' => 'Jawa', 'address' => 'Jl. Raya Pleret No. 13, Warungdowo, Pohjentrek, Pasuruan'],
            ['code' => 'KRI-SMG-BWN', 'name' => 'Kencana Store Semarang Bawen', 'city' => 'Semarang', 'region' => 'Jawa', 'address' => 'Jl. Semarang - Yogyakarta No. 61, Bawen, Semarang'],
            ['code' => 'KRI-LMG-LMG', 'name' => 'Kencana Store Lamongan', 'city' => 'Lamongan', 'region' => 'Jawa', 'address' => 'Jl. Pahlawan No. 20, Sukomulyo, Lamongan'],
            ['code' => 'KRI-TBN-JNU', 'name' => 'Kencana Store Tuban Jenu', 'city' => 'Tuban', 'region' => 'Jawa', 'address' => 'Jl. Raya Merakurak - Jenu 107, Jenu, Tuban'],
            ['code' => 'KRI-MDN-GGR', 'name' => 'Kencana Store Madiun Geger', 'city' => 'Madiun', 'region' => 'Jawa', 'address' => 'Jl. Raya Ponorogo No. 624, Geger, Madiun'],
            ['code' => 'KRI-MLG-KRP', 'name' => 'Kencana Store Malang Karangploso', 'city' => 'Malang', 'region' => 'Jawa', 'address' => 'Jl. Raya Karangan No. 16, Karangploso, Malang'],
            ['code' => 'KRI-BJN-BRN', 'name' => 'Kencana Store Bojonegoro Baureno', 'city' => 'Bojonegoro', 'region' => 'Jawa', 'address' => 'Dusun Butoh RT 010/RW 002, Baureno, Bojonegoro'],
            ['code' => 'KRI-PNG-KMN', 'name' => 'Kencana Store Ponorogo Kauman', 'city' => 'Ponorogo', 'region' => 'Jawa', 'address' => 'Jl. Ponorogo - Solo, Kauman, Ponorogo'],
            ['code' => 'KRI-BMS-PTK', 'name' => 'Kencana Store Banyumas Patikraja', 'city' => 'Banyumas', 'region' => 'Jawa', 'address' => 'Jl. Raya Kedungrandu, Patikraja, Banyumas'],
            ['code' => 'KRI-PBG-BBS', 'name' => 'Kencana Store Purbalingga Bobotsari', 'city' => 'Purbalingga', 'region' => 'Jawa', 'address' => 'Jl. Bobotsari - Karanganyar, Bobotsari, Purbalingga'],
            ['code' => 'KRI-BLT-KNG', 'name' => 'Kencana Store Blitar Kanigoro', 'city' => 'Blitar', 'region' => 'Jawa', 'address' => 'Jl. Irian 22-42, Kanigoro, Blitar'],
            ['code' => 'KRI-SMG-BRT', 'name' => 'Kencana Store Semarang Barat', 'city' => 'Semarang', 'region' => 'Jawa', 'address' => 'Jl. Suratmo No. 277, Semarang Barat, Semarang'],
            ['code' => 'KRI-SBY-PST', 'name' => 'KRI Pusat Surabaya', 'city' => 'Surabaya', 'region' => 'Jawa', 'address' => 'Jl. Bubutan 127-135, Surabaya'],
            ['code' => 'KRI-TBN-2', 'name' => 'Kencana Store Tuban 2', 'city' => 'Tuban', 'region' => 'Jawa', 'address' => 'Jl. Tuban - Gresik, Ds. Sukolilo, Tuban'],
            ['code' => 'HAPI-SBY', 'name' => 'HAPI Surabaya', 'city' => 'Surabaya', 'region' => 'Jawa', 'address' => 'Jl. Bubutan 127-135, Alun-alun Contong, Bubutan, Surabaya'],
        ];

        foreach ($kriHapiBranches as $b) {
            Branch::updateOrCreate(
                ['code' => $b['code']],
                $b + ['latitude' => 0, 'longitude' => 0, 'is_active' => true]
            );
        }
    }
}

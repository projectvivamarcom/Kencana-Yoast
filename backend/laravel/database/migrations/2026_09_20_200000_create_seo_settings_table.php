<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('seo_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('type')->default('string'); // string, boolean, json
            $table->string('group')->default('general'); // general, social, schema, advanced
            $table->string('label')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Seed default values
        $defaults = [
            // General
            ['key' => 'site_name',              'value' => 'Kencana Ahlinya Baja Ringan', 'type' => 'string', 'group' => 'general', 'label' => 'Nama Website',        'description' => 'Nama website yang muncul di judul halaman'],
            ['key' => 'title_separator',        'value' => ' | ',                          'type' => 'string', 'group' => 'general', 'label' => 'Separator Judul',    'description' => 'Pemisah antara judul halaman dan nama website'],
            ['key' => 'default_og_image',       'value' => 'https://kencanaindonesia.co.id/wp-content/uploads/2022/07/logo-kencana.png', 'type' => 'string', 'group' => 'general', 'label' => 'Default OG Image', 'description' => 'Gambar fallback untuk Open Graph jika artikel tidak punya gambar'],
            ['key' => 'robots_global',          'value' => 'index, follow',                'type' => 'string', 'group' => 'general', 'label' => 'Robots Default',     'description' => 'Direktif robots default untuk semua halaman'],

            // Social
            ['key' => 'twitter_card_default',   'value' => 'summary_large_image',         'type' => 'string', 'group' => 'social', 'label' => 'Twitter Card Default', 'description' => 'Tipe card Twitter/X default'],
            ['key' => 'og_locale',              'value' => 'id_ID',                        'type' => 'string', 'group' => 'social', 'label' => 'OG Locale',           'description' => 'Locale Open Graph (contoh: id_ID, en_US)'],
            ['key' => 'facebook_app_id',        'value' => '',                             'type' => 'string', 'group' => 'social', 'label' => 'Facebook App ID',     'description' => 'Facebook App ID untuk Open Graph'],

            // Schema Organization
            ['key' => 'schema_org_type',        'value' => 'Organization',                 'type' => 'string', 'group' => 'schema', 'label' => 'Tipe Organisasi',      'description' => 'Tipe Schema.org (Organization atau LocalBusiness)'],
            ['key' => 'schema_org_name',        'value' => 'PT Kencana Maju Bersama',      'type' => 'string', 'group' => 'schema', 'label' => 'Nama Perusahaan',      'description' => 'Nama resmi perusahaan untuk Schema.org'],
            ['key' => 'schema_org_url',         'value' => 'https://kencanaindonesia.co.id','type' => 'string', 'group' => 'schema', 'label' => 'URL Website',          'description' => 'URL utama website perusahaan'],
            ['key' => 'schema_org_logo',        'value' => 'https://kencanaindonesia.co.id/wp-content/uploads/2022/07/logo-kencana.png', 'type' => 'string', 'group' => 'schema', 'label' => 'URL Logo',     'description' => 'URL logo perusahaan untuk Schema.org'],
            ['key' => 'schema_org_description', 'value' => 'Distributor baja ringan terpercaya di Indonesia dengan produk berkualitas SNI.',  'type' => 'string', 'group' => 'schema', 'label' => 'Deskripsi',  'description' => 'Deskripsi singkat perusahaan untuk Schema.org'],
            ['key' => 'schema_org_phone',       'value' => '',                             'type' => 'string', 'group' => 'schema', 'label' => 'No. Telepon',          'description' => 'Nomor telepon perusahaan'],
            ['key' => 'schema_org_address',     'value' => '',                             'type' => 'string', 'group' => 'schema', 'label' => 'Alamat',               'description' => 'Alamat kantor perusahaan'],

            // Advanced
            ['key' => 'max_image_preview',      'value' => 'large',                        'type' => 'string', 'group' => 'advanced', 'label' => 'Max Image Preview',  'description' => 'Ukuran preview gambar di Google (none, standard, large)'],
            ['key' => 'max_snippet',            'value' => '-1',                           'type' => 'string', 'group' => 'advanced', 'label' => 'Max Snippet',         'description' => 'Panjang snippet Google (-1 = tidak terbatas)'],
            ['key' => 'max_video_preview',      'value' => '-1',                           'type' => 'string', 'group' => 'advanced', 'label' => 'Max Video Preview',   'description' => 'Durasi preview video Google (-1 = tidak terbatas)'],
            ['key' => 'google_site_verification','value' => '',                            'type' => 'string', 'group' => 'google',   'label' => 'Google Verification', 'description' => 'Kode verifikasi Google Search Console (meta tag content)'],
            ['key' => 'enable_breadcrumbs',     'value' => '1',                            'type' => 'boolean','group' => 'advanced', 'label' => 'Aktifkan Breadcrumb', 'description' => 'Tampilkan breadcrumb Schema.org di halaman artikel'],
        ];

        foreach ($defaults as $setting) {
            DB::table('seo_settings')->insert(array_merge($setting, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_settings');
    }
};


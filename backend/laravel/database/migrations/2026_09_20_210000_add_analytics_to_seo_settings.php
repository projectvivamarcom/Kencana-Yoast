<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $newSettings = [
            [
                'key' => 'google_analytics_id',
                'value' => '',
                'type' => 'string',
                'group' => 'google',
                'label' => 'Google Analytics 4 (Measurement ID)',
                'description' => 'ID Pengukuran GA4 (contoh: G-XXXXXXXXXX) untuk melacak kunjungan dan performa website',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'key' => 'google_tag_manager_id',
                'value' => '',
                'type' => 'string',
                'group' => 'google',
                'label' => 'Google Tag Manager ID',
                'description' => 'ID Kontainer GTM (contoh: GTM-XXXXXXX) untuk integrasi tag pelacakan tingkat lanjut',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($newSettings as $s) {
            if (!DB::table('seo_settings')->where('key', $s['key'])->exists()) {
                DB::table('seo_settings')->insert($s);
            }
        }
    }

    public function down(): void
    {
        DB::table('seo_settings')->whereIn('key', ['google_analytics_id', 'google_tag_manager_id'])->delete();
    }
};

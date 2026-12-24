<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('department_budget_sub_posts', function (Blueprint $table) {
            $table->id();
            $table->string('department', 64)->index();
            $table->string('key', 64);
            $table->string('label', 120);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['department', 'key']);
        });

        $now = now();
        $defaults = [
            'digital_marketing' => [
                'collaboration' => 'Collaboration (Endorsement)',
                'social_media_ads' => 'Social Media Ads',
                'google_ads' => 'Google Ads',
                'hadiah_kuis' => 'Hadiah Kuis',
                'produksi_konten' => 'Produksi Konten/Iklan Digital',
                'subscription' => 'Subscription',
                'workshop' => 'Workshop Digital Marketing',
            ],
            'media_nmcc' => [
                'tv' => 'TV',
                'radio' => 'Radio',
                'ooh' => 'OOH (Billboard / Baliho)',
                'pr' => 'PR & Press Release',
                'portal' => 'Portal Berita / Media Online',
                'pnt' => 'PNT / Print',
            ],
        ];

        $rows = [];
        foreach ($defaults as $dept => $items) {
            foreach ($items as $key => $label) {
                $rows[] = [
                    'department' => $dept,
                    'key' => $key,
                    'label' => $label,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }
        DB::table('department_budget_sub_posts')->insert($rows);
    }

    public function down(): void
    {
        Schema::dropIfExists('department_budget_sub_posts');
    }
};

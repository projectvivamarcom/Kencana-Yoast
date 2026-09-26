<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('career_health_screenings', function (Blueprint $table) {
            $table->boolean('stroke')->default(false)->after('blood_pressure');
            $table->boolean('liver_gallbladder')->default(false)->after('lung_disease');
            $table->boolean('hemorrhoid_prostate')->default(false)->after('skin_disease');
            $table->boolean('blood_disorder')->default(false)->after('substance_abuse');
            $table->boolean('vertigo_headache')->default(false)->after('blood_disorder');
            $table->boolean('epilepsy_nerve')->default(false)->after('digestive_disorder');
            $table->boolean('tumor_growth')->default(false)->after('epilepsy_nerve');
            $table->boolean('severe_injury')->default(false)->after('tumor_growth');
            $table->boolean('reproductive_disorder')->default(false)->after('severe_injury');
        });

        Schema::table('career_additional_info', function (Blueprint $table) {
            $table->boolean('interviewed_at_kmb_before')->default(false)->after('worked_at_kmb_before');
            $table->boolean('subscribe_job_alert')->default(false)->after('info_source');
        });

        Schema::table('career_experiences', function (Blueprint $table) {
            $table->string('salary_type', 30)->nullable()->after('last_salary');
        });
    }

    public function down(): void
    {
        Schema::table('career_health_screenings', function (Blueprint $table) {
            $table->dropColumn([
                'stroke', 'liver_gallbladder', 'hemorrhoid_prostate', 'blood_disorder',
                'vertigo_headache', 'epilepsy_nerve', 'tumor_growth', 'severe_injury',
                'reproductive_disorder'
            ]);
        });

        Schema::table('career_additional_info', function (Blueprint $table) {
            $table->dropColumn(['interviewed_at_kmb_before', 'subscribe_job_alert']);
        });

        Schema::table('career_experiences', function (Blueprint $table) {
            $table->dropColumn('salary_type');
        });
    }
};


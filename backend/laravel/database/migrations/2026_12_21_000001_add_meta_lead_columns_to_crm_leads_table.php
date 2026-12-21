<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('crm_leads', function (Blueprint $table) {
            if (!Schema::hasColumn('crm_leads', 'email')) {
                $table->string('email', 150)->nullable()->after('phone_normalized');
            }
            if (!Schema::hasColumn('crm_leads', 'leadgen_id')) {
                $table->string('leadgen_id', 100)->nullable()->unique()->after('lead_code');
            }
            if (!Schema::hasColumn('crm_leads', 'page_id')) {
                $table->string('page_id', 64)->nullable()->after('leadgen_id');
            }
            if (!Schema::hasColumn('crm_leads', 'form_id')) {
                $table->string('form_id', 64)->nullable()->index()->after('page_id');
            }
            if (!Schema::hasColumn('crm_leads', 'ad_id')) {
                $table->string('ad_id', 64)->nullable()->after('form_id');
            }
            if (!Schema::hasColumn('crm_leads', 'integration_source')) {
                $table->string('integration_source', 50)->nullable()->index()->after('source_id');
            }
            if (!Schema::hasColumn('crm_leads', 'external_hash')) {
                $table->string('external_hash', 64)->nullable()->unique()->after('integration_source');
            }
            if (!Schema::hasColumn('crm_leads', 'raw_payload')) {
                $table->json('raw_payload')->nullable()->after('notes');
            }
            if (!Schema::hasColumn('crm_leads', 'external_created_at')) {
                $table->timestamp('external_created_at')->nullable()->after('entry_date');
            }
            if (!Schema::hasColumn('crm_leads', 'synced_at')) {
                $table->timestamp('synced_at')->nullable()->after('external_created_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('crm_leads', function (Blueprint $table) {
            $columns = [
                'email',
                'leadgen_id',
                'page_id',
                'form_id',
                'ad_id',
                'integration_source',
                'external_hash',
                'raw_payload',
                'external_created_at',
                'synced_at',
            ];
            foreach ($columns as $col) {
                if (Schema::hasColumn('crm_leads', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};

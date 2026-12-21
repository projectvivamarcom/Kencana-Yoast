<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['crm_sources', 'lead_sources'] as $table) {
            if (!Schema::hasTable($table)) {
                continue;
            }

            $penawaran = DB::table($table)->where('name', 'Penawaran')->first();
            if (!$penawaran) {
                continue;
            }

            $googleAds = DB::table($table)->where('name', 'Google Ads')->first();

            if ($googleAds) {
                if (Schema::hasTable('crm_leads')) {
                    DB::table('crm_leads')
                        ->where('source_id', $penawaran->id)
                        ->update(['source_id' => $googleAds->id]);
                }
                if (Schema::hasTable('crm_orders')) {
                    DB::table('crm_orders')
                        ->where('source_id', $penawaran->id)
                        ->update(['source_id' => $googleAds->id]);
                }
                DB::table($table)->where('id', $penawaran->id)->delete();
            } else {
                DB::table($table)
                    ->where('id', $penawaran->id)
                    ->update(['name' => 'Google Ads', 'updated_at' => now()]);
            }
        }
    }

    public function down(): void
    {
        // Irreversible merge if Google Ads already existed
    }
};

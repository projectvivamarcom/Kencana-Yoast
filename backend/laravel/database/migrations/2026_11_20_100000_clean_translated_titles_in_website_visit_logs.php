<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Replaces any foreign/machine-translated titles in website_visit_logs with canonical titles.
     */
    public function up(): void
    {
        if (!Schema::hasTable('website_visit_logs')) {
            return;
        }

        // Clean home page translated titles
        DB::table('website_visit_logs')
            ->where('path', '/')
            ->where(function ($query) {
                $query->where('title', 'like', '%专家%')
                      ->orWhere('title', 'like', '%轻钢%')
                      ->orWhere('title', 'like', '%无花%')
                      ->orWhere('title', 'like', '%发行商%');
            })
            ->update(['title' => 'KENCANA Ahlinya Baja Ringan | Tidak Tipu-Tipu | Distributor']);

        // Clean products page translated titles
        DB::table('website_visit_logs')
            ->where(function ($query) {
                $query->where('path', '/produk')
                      ->orWhere('path', '/produk/');
            })
            ->where(function ($query) {
                $query->where('title', 'like', '%产品%')
                      ->orWhere('title', 'like', '%低碳钢%')
                      ->orWhere('title', 'like', '%轻钢%');
            })
            ->update(['title' => 'Produk - Kencana Ahlinya Baja Ringan']);

        // For any other records that still contain CJK characters in title, reset them to null
        // so VisitorTrackerService automatically uses the canonical title mapping
        $logs = DB::table('website_visit_logs')
            ->select('id', 'path', 'title')
            ->whereNotNull('title')
            ->get();

        $cjkPattern = '/[\x{4e00}-\x{9fa5}\x{3040}-\x{30ff}\x{ac00}-\x{d7af}]/u';
        $idsToReset = [];

        foreach ($logs as $log) {
            if ($log->title && preg_match($cjkPattern, $log->title)) {
                $idsToReset[] = $log->id;
            }
        }

        if (!empty($idsToReset)) {
            DB::table('website_visit_logs')
                ->whereIn('id', $idsToReset)
                ->update(['title' => null]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No-op
    }
};

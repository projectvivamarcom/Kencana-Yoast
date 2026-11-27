<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('content_requests') && !Schema::hasColumn('content_requests', 'source')) {
            Schema::table('content_requests', function (Blueprint $table) {
                $table->string('source', 40)->default('planning_internal')->index()->after('content_type');
            });

            DB::table('content_requests')
                ->whereNotNull('division')
                ->where('division', '!=', '')
                ->update(['source' => 'request_divisi']);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('content_requests') && Schema::hasColumn('content_requests', 'source')) {
            Schema::table('content_requests', function (Blueprint $table) {
                $table->dropColumn('source');
            });
        }
    }
};

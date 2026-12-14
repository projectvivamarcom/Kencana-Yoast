<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchase_design_requests', function (Blueprint $table) {
            $table->json('details')->nullable()->after('description');
            $table->string('title', 191)->nullable()->change();
            $table->longText('description')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('purchase_design_requests', function (Blueprint $table) {
            $table->dropColumn('details');
        });
    }
};

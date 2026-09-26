<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('estimation_histories', function (Blueprint $table) {
            $table->string('contact_status', 20)->default('pending')->after('notes')->index();
            $table->timestamp('contacted_at')->nullable()->after('contact_status');
            $table->foreignId('contacted_by')->nullable()->after('contacted_at')->constrained('users')->nullOnDelete();
            $table->text('admin_notes')->nullable()->after('contacted_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('estimation_histories', function (Blueprint $table) {
            $table->dropForeign(['contacted_by']);
            $table->dropColumn(['contact_status', 'contacted_at', 'contacted_by', 'admin_notes']);
        });
    }
};

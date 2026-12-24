<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('content_requests', function (Blueprint $table) {
            $table->unsignedBigInteger('delegated_to')->nullable()->after('assigned_to')->index();
        });

        Schema::create('content_request_delegations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('content_request_id')->index();
            $table->unsignedBigInteger('from_user_id');
            $table->unsignedBigInteger('to_user_id')->nullable();
            $table->string('reason', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('content_request_delegations');

        Schema::table('content_requests', function (Blueprint $table) {
            $table->dropColumn('delegated_to');
        });
    }
};

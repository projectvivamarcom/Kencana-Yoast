<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_families', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();
            // relation: father, mother, spouse, child_1..5, emergency_contact
            $table->string('relation', 30);
            $table->string('name', 150);
            $table->date('birth_date')->nullable();
            $table->string('occupation', 100)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('address', 255)->nullable();
            // Emergency contact specific
            $table->boolean('is_emergency_contact')->default(false);
            // KMB relation specific
            $table->boolean('works_at_kmb')->default(false);
            $table->string('kmb_position', 150)->nullable();
            $table->timestamps();

            $table->index('career_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_families');
    }
};

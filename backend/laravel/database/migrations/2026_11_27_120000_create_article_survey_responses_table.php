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
        if (!Schema::hasTable('article_survey_responses')) {
            Schema::create('article_survey_responses', function (Blueprint $table) {
                $table->id();
                $table->foreignId('article_id')->nullable()->constrained('articles')->nullOnDelete();
                $table->string('article_slug')->index();
                $table->string('article_title')->nullable();
                $table->string('question');
                $table->string('selected_option')->index();
                $table->string('device_id', 64)->nullable()->index();
                $table->string('ip_hash', 64)->nullable()->index();
                $table->timestamp('submitted_at')->useCurrent()->index();
                $table->timestamps();

                $table->index(['article_slug', 'device_id']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('article_survey_responses');
    }
};

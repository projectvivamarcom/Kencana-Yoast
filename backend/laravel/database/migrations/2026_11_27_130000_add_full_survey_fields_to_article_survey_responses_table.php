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
        if (Schema::hasTable('article_survey_responses')) {
            Schema::table('article_survey_responses', function (Blueprint $table) {
                if (!Schema::hasColumn('article_survey_responses', 'reading_purpose')) {
                    $table->string('reading_purpose')->nullable()->index()->after('question');
                }
                if (!Schema::hasColumn('article_survey_responses', 'article_relevance')) {
                    $table->string('article_relevance')->nullable()->index()->after('reading_purpose');
                }
                if (!Schema::hasColumn('article_survey_responses', 'suggestion')) {
                    $table->text('suggestion')->nullable()->after('selected_option');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('article_survey_responses')) {
            Schema::table('article_survey_responses', function (Blueprint $table) {
                $cols = array_filter([
                    Schema::hasColumn('article_survey_responses', 'reading_purpose') ? 'reading_purpose' : null,
                    Schema::hasColumn('article_survey_responses', 'article_relevance') ? 'article_relevance' : null,
                    Schema::hasColumn('article_survey_responses', 'suggestion') ? 'suggestion' : null,
                ]);
                if (!empty($cols)) {
                    $table->dropColumn($cols);
                }
            });
        }
    }
};

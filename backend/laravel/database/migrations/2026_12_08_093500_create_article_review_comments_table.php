<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('article_review_comments')) {
            Schema::create('article_review_comments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('article_id')->constrained('articles')->cascadeOnDelete();
                $table->foreignId('parent_id')->nullable()->constrained('article_review_comments')->cascadeOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('author_name', 120);
                $table->string('locale', 5)->default('id'); // id | en
                $table->text('quote_text')->nullable();
                $table->string('marker_id', 64)->nullable()->index();
                $table->text('body');
                $table->string('status', 20)->default('open')->index(); // open | resolved
                $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('resolved_at')->nullable();
                $table->timestamps();

                $table->index(['article_id', 'status']);
                $table->index(['article_id', 'parent_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('article_review_comments');
    }
};

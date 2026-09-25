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
        if (!Schema::hasTable('media')) {
            Schema::create('media', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->string('filename');
                $table->string('path')->nullable();
                $table->text('url');
                $table->string('mime_type')->nullable();
                $table->string('file_type')->default('image'); // image, document, audio, video
                $table->string('size')->default('0 KB');
                $table->unsignedBigInteger('file_size')->default(0); // size in bytes
                $table->string('dimensions')->nullable();
                $table->integer('width')->nullable();
                $table->integer('height')->nullable();
                $table->text('alt_text')->nullable();
                $table->text('caption')->nullable();
                $table->text('description')->nullable();
                $table->unsignedBigInteger('user_id')->nullable()->index();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};

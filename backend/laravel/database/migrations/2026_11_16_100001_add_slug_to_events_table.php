<?php

use App\Models\Event;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasColumn('events', 'slug')) {
            Schema::table('events', function (Blueprint $table) {
                $table->string('slug')->nullable()->unique()->after('name');
            });
        }

        // Backfill existing events with a clean unique slug
        $events = Event::whereNull('slug')->orWhere('slug', '')->get();
        foreach ($events as $event) {
            $base = Str::slug($event->name);
            if (empty($base)) {
                $base = Str::slug($event->code);
            }
            if (empty($base)) {
                $base = 'event-' . $event->id;
            }

            $slug = $base;
            $counter = 1;
            while (Event::where('slug', $slug)->where('id', '!=', $event->id)->exists()) {
                $slug = "{$base}-{$counter}";
                $counter++;
            }

            $event->slug = $slug;
            $event->saveQuietly();
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('events', 'slug')) {
            Schema::table('events', function (Blueprint $table) {
                $table->dropUnique(['slug']);
                $table->dropColumn('slug');
            });
        }
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            if (!Schema::hasColumn('events', 'event_category')) {
                $table->string('event_category')->nullable()->after('type');
            }
            if (!Schema::hasColumn('events', 'custom_event_type')) {
                $table->string('custom_event_type')->nullable()->after('event_category');
            }
            if (!Schema::hasColumn('events', 'start_date')) {
                $table->date('start_date')->nullable()->after('event_date');
            }
            if (!Schema::hasColumn('events', 'end_date')) {
                $table->date('end_date')->nullable()->after('start_date');
            }
            if (!Schema::hasColumn('events', 'benefit')) {
                $table->text('benefit')->nullable()->after('proposal_cost');
            }
            if (!Schema::hasColumn('events', 'supporting_doc_path')) {
                $table->string('supporting_doc_path')->nullable()->after('proposal_doc_path');
            }
            if (!Schema::hasColumn('events', 'area')) {
                $table->string('area')->nullable()->after('branch_id');
            }
            if (!Schema::hasColumn('events', 'pic_staff_code')) {
                $table->string('pic_staff_code')->nullable()->after('area');
            }
        });

        // Make team_budget nullable with default 0 if it exists
        if (Schema::hasColumn('events', 'team_budget')) {
            Schema::table('events', function (Blueprint $table) {
                $table->decimal('team_budget', 15, 2)->default(0)->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $cols = [
                'event_category',
                'custom_event_type',
                'start_date',
                'end_date',
                'benefit',
                'supporting_doc_path',
                'area',
                'pic_staff_code',
            ];
            foreach ($cols as $col) {
                if (Schema::hasColumn('events', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};

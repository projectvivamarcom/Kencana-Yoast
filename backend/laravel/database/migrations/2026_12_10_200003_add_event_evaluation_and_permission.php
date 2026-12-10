<?php

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('nmcc_event_submissions', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_event_submissions', 'actual_cost')) {
                $table->decimal('actual_cost', 16, 2)->nullable()->after('proposal_cost');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'attendance_count')) {
                $table->integer('attendance_count')->nullable()->after('actual_cost');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'leads_count')) {
                $table->integer('leads_count')->nullable()->after('attendance_count');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'evaluation_summary')) {
                $table->text('evaluation_summary')->nullable()->after('leads_count');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'evaluation_notes')) {
                $table->text('evaluation_notes')->nullable()->after('evaluation_summary');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'evaluated_by')) {
                $table->foreignId('evaluated_by')->nullable()->constrained('users')->nullOnDelete()->after('evaluation_notes');
            }
            if (!Schema::hasColumn('nmcc_event_submissions', 'evaluated_at')) {
                $table->timestamp('evaluated_at')->nullable()->after('evaluated_by');
            }
        });

        $perm = Permission::updateOrCreate(
            ['name' => 'nmcc.branch.event.evaluate'],
            ['group' => 'nmcc', 'description' => 'Mengisi data evaluasi event cabang']
        );

        foreach (['nmcc_pic_cabang', 'nmcc_manager_marketing', 'nmcc_supervisor_marketing', 'nmcc_marketing_pic', 'super_admin'] as $roleName) {
            $role = Role::where('name', $roleName)->first();
            if ($role) {
                $role->permissions()->syncWithoutDetaching([$perm->id]);
            }
        }
    }

    public function down(): void
    {
        //
    }
};

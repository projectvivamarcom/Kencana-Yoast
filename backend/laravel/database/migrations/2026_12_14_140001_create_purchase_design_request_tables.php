<?php

use App\Models\Permission;
use App\Models\Role;
use App\Support\HrRequestPermissions;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_design_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_code', 30)->unique(); // PR-YYYYMM-0001
            $table->string('request_type', 50)->index();  // packaging | katalog | spanduk_booth | lainnya
            $table->string('division', 100)->default('Purchase');
            $table->string('title', 191);
            $table->longText('description');
            $table->text('reference_link')->nullable();
            $table->date('deadline_at')->nullable();
            $table->string('priority', 20)->default('normal');

            $table->string('status', 20)->default('pending')->index();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->text('result_link')->nullable();
            $table->text('revision_note')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('purchase_request_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('purchase_design_requests')->cascadeOnDelete();
            $table->string('action', 30)->default('status');
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20)->nullable();
            $table->text('note')->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('changed_at')->useCurrent();
        });

        $pCreate = Permission::updateOrCreate(
            ['name' => 'purchase_request.create'],
            ['group' => 'purchase_request', 'description' => 'Mengajukan Purchase Request desain']
        )->id;
        $pView = Permission::updateOrCreate(
            ['name' => 'purchase_request.view'],
            ['group' => 'purchase_request', 'description' => 'Melihat riwayat Purchase Request']
        )->id;
        $pProd = Permission::where('name', HrRequestPermissions::PRODUCTION)->value('id');

        $purchaseRole = Role::updateOrCreate(
            ['name' => 'purchase'],
            ['label' => 'Purchase', 'description' => 'Mengajukan kebutuhan desain divisi Purchase']
        );
        $purchaseRole->permissions()->syncWithoutDetaching([$pCreate, $pView]);

        foreach (['super_admin', 'admin'] as $rName) {
            Role::where('name', $rName)->first()?->permissions()->syncWithoutDetaching([$pCreate, $pView]);
        }
        foreach (['production_team', 'social_media_analyst'] as $rName) {
            $ids = array_filter([$pView, $pProd]);
            if ($ids) Role::where('name', $rName)->first()?->permissions()->syncWithoutDetaching($ids);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_request_logs');
        Schema::dropIfExists('purchase_design_requests');
    }
};

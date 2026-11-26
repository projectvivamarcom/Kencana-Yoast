<?php

use App\Models\Permission;
use App\Models\Role;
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
        // 1. Tambahkan kolom division ke tabel content_requests jika belum ada
        if (Schema::hasTable('content_requests') && !Schema::hasColumn('content_requests', 'division')) {
            Schema::table('content_requests', function (Blueprint $table) {
                $table->string('division', 100)->nullable()->after('content_type');
            });
        }

        // 2. Tambahkan kolom division ke tabel users jika belum ada
        if (Schema::hasTable('users') && !Schema::hasColumn('users', 'division')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('division', 100)->nullable()->after('branch_id');
            });
        }

        // 3. Register permissions untuk pemohon konten
        $permRequest = Permission::updateOrCreate(
            ['name' => 'socmed.request_create'],
            [
                'group' => 'socmed',
                'description' => 'Mengajukan request kebutuhan konten media sosial dari divisi terkait',
            ]
        );

        $permView = Permission::where('name', 'socmed.view')->first();

        // 4. Register role content_requester
        $requesterRole = Role::updateOrCreate(
            ['name' => 'content_requester'],
            [
                'label' => 'Pemohon Konten (Lintas Divisi)',
                'description' => 'Mengajukan kebutuhan konten media sosial dari divisi terkait, memantau progres produksi, dan memberikan feedback draft',
            ]
        );

        // Berikan izin socmed.view dan socmed.request_create ke content_requester
        $permIdsToSync = array_filter([$permView?->id, $permRequest->id]);
        $requesterRole->permissions()->syncWithoutDetaching($permIdsToSync);

        // Pastikan super_admin dan social_media_analyst juga punya izin socmed.request_create
        $superAdmin = Role::where('name', 'super_admin')->first();
        if ($superAdmin) {
            $superAdmin->permissions()->syncWithoutDetaching([$permRequest->id]);
        }

        $analyst = Role::where('name', 'social_media_analyst')->first();
        if ($analyst) {
            $analyst->permissions()->syncWithoutDetaching([$permRequest->id]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('content_requests') && Schema::hasColumn('content_requests', 'division')) {
            Schema::table('content_requests', function (Blueprint $table) {
                $table->dropColumn('division');
            });
        }

        if (Schema::hasTable('users') && Schema::hasColumn('users', 'division')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('division');
            });
        }
    }
};

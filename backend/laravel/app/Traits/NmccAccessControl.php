<?php

namespace App\Traits;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait NmccAccessControl
{
    /**
     * Check if user is read-only Management / Direksi.
     */
    protected function isNmccReadOnlyUser(?User $user): bool
    {
        if (!$user) return true;
        return $user->hasRole(['nmcc_management', 'event_direksi', 'nmcc_super_admin']);
    }

    /**
     * Enforce BRD v1.3 operational write rule:
     * - Management / Direksi = read-only
     * - Super Admin IT (nmcc_super_admin) = config/accounts/roles only, does NOT edit operational media data
     * - Branch = no account, no input
     * - Marketing = single operational data owner
     */
    protected function guardOperationalWrite(Request $request, ?string $actionType = null): ?JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['status' => 'error', 'message' => 'Unauthenticated.'], 401);
        }

        if ($user->hasRole(['nmcc_management', 'event_direksi'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses ditolak: Role Management / Direksi hanya memiliki hak akses baca (read-only) sesuai BRD v1.3.',
            ], 403);
        }

        if ($user->hasRole('nmcc_super_admin') && !$user->hasRole(['nmcc_manager', 'nmcc_supervisor', 'nmcc_pic', 'nmcc_marketing'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses ditolak: Super Admin IT hanya mengelola konfigurasi, akun, dan role, tidak mengubah data operasional media sesuai BRD v1.3.',
            ], 403);
        }

        $allowedRoles = ['nmcc_manager', 'nmcc_supervisor', 'nmcc_pic', 'nmcc_marketing', 'super_admin', 'admin', 'marketing', 'branding', 'budget_admin'];
        if (!$user->hasRole($allowedRoles)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses ditolak: Hanya personel Marketing yang ditunjuk yang dapat menginput atau memperbarui data NMCC.',
            ], 403);
        }

        if ($actionType === 'approve' || $actionType === 'lock') {
            if (!$user->hasRole(['nmcc_manager', 'nmcc_marketing', 'super_admin', 'admin'])) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Akses ditolak: Approval internal & penguncian periode hanya dilakukan oleh Manager Marketing.',
                ], 403);
            }
        }

        if ($actionType === 'verify') {
            if (!$user->hasRole(['nmcc_supervisor', 'nmcc_manager', 'nmcc_marketing', 'super_admin', 'admin'])) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Akses ditolak: Verifikasi bukti dilakukan oleh Supervisor Marketing atau Manager Marketing.',
                ], 403);
            }
        }

        return null;
    }
}

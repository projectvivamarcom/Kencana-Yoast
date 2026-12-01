<?php

namespace App\Traits;

use App\Models\User;

trait NmccPdpProtection
{
    /**
     * Check if the current user can view unmasked sensitive personal data (UU No. 27/2022 PDP).
     * Marketing staff, marketing managers, and super_admins have full access.
     * Management, Direksi, Finance, and external exports receive masked data.
     */
    protected function canViewUnmaskedPdp(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        // Marketing roles & Admin can view unmasked; Management / Direksi / IT-only receive masked data (UU 27/2022 PDP)
        if ($user->hasRole(['nmcc_management', 'event_direksi'])) {
            return false;
        }

        if (
            $user->hasRole('super_admin') ||
            $user->hasRole('admin') ||
            $user->hasRole('nmcc_manager') ||
            $user->hasRole('nmcc_supervisor') ||
            $user->hasRole('nmcc_pic') ||
            $user->hasRole('nmcc_marketing') ||
            $user->hasRole('marketing') ||
            $user->hasRole('branding') ||
            $user->hasRole('budget_admin') ||
            $user->hasRole('social_media_analyst')
        ) {
            return true;
        }

        return false;
    }

    /**
     * Mask phone number according to PDP principles: 081234567890 -> 0812****7890
     */
    protected function maskPhone(?string $phone): ?string
    {
        if (!$phone || strlen($phone) < 7) {
            return $phone ? '******' : null;
        }

        $prefix = substr($phone, 0, 4);
        $suffix = substr($phone, -4);
        return $prefix . '****' . $suffix;
    }

    /**
     * Mask email according to PDP principles: john.doe@example.com -> j***e@example.com
     */
    protected function maskEmail(?string $email): ?string
    {
        if (!$email || !str_contains($email, '@')) {
            return $email;
        }

        [$name, $domain] = explode('@', $email, 2);
        if (strlen($name) <= 2) {
            $maskedName = substr($name, 0, 1) . '*';
        } else {
            $maskedName = substr($name, 0, 1) . str_repeat('*', min(4, strlen($name) - 2)) . substr($name, -1);
        }

        return $maskedName . '@' . $domain;
    }
}

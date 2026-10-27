<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetMail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Authenticate user and issue Sanctum token with role and permissions.
     */
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $identifier = trim($validated['email']);

        // Support login by email OR username (e.g. admin.kmb or vivakencana.marcom@gmail.com)
        $user = User::where('email', $identifier)
            ->orWhere('username', $identifier)
            ->first();

        if (!$user || !$this->checkPassword($validated['password'], $user->password)) {
            return response()->json([
                'error' => 'Unauthorized',
                'message' => 'Username/Email atau password yang Anda masukkan salah.',
            ], 401);
        }

        // Only allow staff/admin roles (non-member) to access the admin panel
        $hasStaffRole = $user->roles()->where('name', '!=', 'member')->exists();
        if (!$hasStaffRole) {
            return response()->json([
                'error' => 'Forbidden',
                'message' => 'Akun Anda tidak memiliki hak akses administrator.',
            ], 403);
        }

        // Transparently upgrade legacy WordPress hash to Laravel standard bcrypt
        if (str_starts_with($user->password, '$wp$') || str_starts_with($user->password, '$P$') || !Hash::info($user->password)['algo']) {
            $user->password = Hash::make($validated['password']);
            $user->save();
        }

        // Delete previous tokens for clean session (optional for SPA single session)
        $user->tokens()->delete();

        // Create new Sanctum personal access token
        $token = $user->createToken('kencana-admin-auth')->plainTextToken;

        $primaryRole = $user->roles()->first();
        $permissions = $user->getAllPermissions();

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $primaryRole?->name ?? 'user',
                'role_label' => $primaryRole?->label ?? 'User',
                'permissions' => $permissions,
            ],
            'message' => 'Login berhasil. Selamat datang di Kencana Admin CMS.',
        ]);
    }

    /**
     * Verify password supporting both standard bcrypt and WordPress 6.8+ HMAC-SHA384 / legacy hashes.
     */
    private function checkPassword(string $password, string $storedHash): bool
    {
        if (str_starts_with($storedHash, '$wp$')) {
            $bcryptHash = substr($storedHash, 3);
            $wpPreHashed = base64_encode(hash_hmac('sha384', $password, 'wp-sha384', true));
            $wpPreHashedTrimmed = base64_encode(hash_hmac('sha384', trim($password), 'wp-sha384', true));

            if (password_verify($wpPreHashed, $bcryptHash) || password_verify($wpPreHashedTrimmed, $bcryptHash)) {
                return true;
            } elseif (password_verify($password, $bcryptHash)) {
                return true;
            }
            return false;
        }

        // Standard Laravel / PHP bcrypt
        if (password_verify($password, $storedHash)) {
            return true;
        }

        try {
            return Hash::check($password, $storedHash);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Get authenticated user profile and permissions.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $primaryRole = $user->roles()->first();
        $permissions = $user->getAllPermissions();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $primaryRole?->name ?? 'user',
            'role_label' => $primaryRole?->label ?? 'User',
            'permissions' => $permissions,
        ]);
    }

    /**
     * Revoke current user's token (Logout).
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil. Sesi autentikasi telah diakhiri.',
        ]);
    }

    /**
     * Send password reset link to admin user's registered email.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email'],
        ], [
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = strtolower(trim($request->input('email')));
        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Alamat email tidak terdaftar di sistem KENCANA. Silakan periksa kembali email Anda.',
            ], 404);
        }

        // Generate a cryptographically secure reset token
        $plainToken = Str::random(64);

        // Store hashed token in password_reset_tokens
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            [
                'token' => Hash::make($plainToken),
                'created_at' => now(),
            ]
        );

        // Build reset link pointing to Admin frontend
        $adminFrontendUrl = env('ADMIN_FRONTEND_URL', rtrim(config('app.url', 'https://kencanaindonesia.co.id'), '/') . '/admin');
        $resetUrl = rtrim($adminFrontendUrl, '/') . '/reset-password?token=' . $plainToken . '&email=' . urlencode($user->email);

        try {
            Mail::to($user->email)->send(new PasswordResetMail($user->name, $resetUrl, 60, 'KENCANA Admin Portal'));
        } catch (\Throwable $e) {
            Log::error('Failed to send admin password reset email: ' . $e->getMessage());
            Log::info("Admin Password Reset Link for {$user->email}: {$resetUrl}");

            // In local/debug environment, return debug link if mail delivery fails so testing is never blocked
            if (config('app.env') === 'local' || config('app.debug')) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Tautan untuk mengatur ulang kata sandi berhasil dibuat (Simulasi Pengiriman). Silakan periksa kotak masuk atau gunakan tautan yang diberikan.',
                    'reset_url' => $resetUrl,
                ]);
            }

            return response()->json([
                'status' => 'error',
                'message' => 'Terjadi kendala saat mengirim email. Silakan coba beberapa saat lagi atau hubungi administrator KENCANA.',
            ], 500);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Tautan untuk mengatur ulang kata sandi telah dikirim ke ' . $user->email . '. Silakan periksa kotak masuk (inbox) atau folder spam Anda.',
            'reset_url' => (config('app.env') === 'local' || config('app.debug')) ? $resetUrl : null,
        ]);
    }

    /**
     * Reset admin password using token from email.
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'token.required' => 'Token reset tidak valid atau tidak ditemukan.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi baru minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = strtolower(trim($request->input('email')));
        $token = $request->input('token');

        $record = DB::table('password_reset_tokens')
            ->whereRaw('LOWER(email) = ?', [$email])
            ->first();

        if (!$record || !Hash::check($token, $record->token)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tautan atau token reset kata sandi tidak valid atau telah kadaluarsa.',
            ], 400);
        }

        // Check expiration (60 minutes)
        if (Carbon::parse($record->created_at)->addMinutes(60)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $record->email)->delete();
            return response()->json([
                'status' => 'error',
                'message' => 'Tautan reset kata sandi telah kadaluarsa (lebih dari 60 menit). Silakan minta tautan baru.',
            ], 400);
        }

        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengguna tidak ditemukan.',
            ], 404);
        }

        // Update password with Laravel bcrypt
        $user->password = Hash::make($request->input('password'));
        $user->save();

        // Delete all Sanctum tokens to ensure clean re-authentication
        $user->tokens()->delete();

        // Delete used token
        DB::table('password_reset_tokens')->where('email', $record->email)->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Kata sandi akun Anda berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.',
        ]);
    }
}

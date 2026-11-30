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
use OpenApi\Attributes as OA;

class AuthController extends Controller
{
    private const MAX_ADMIN_SESSIONS = 3;
    private const ADMIN_TOKEN_NAME = 'kencana-admin-auth';

    /**
     * Authenticate user and issue Sanctum token with role and permissions.
     */
    #[OA\Post(
        path: "/v1/auth/login",
        summary: "Login staff & administrator",
        description: "Mengautentikasi akun admin/staff dan mengembalikan personal access token Sanctum.",
        tags: ["Authentication"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["email", "password"],
                properties: [
                    new OA\Property(property: "email", type: "string", example: "admin.kmb", description: "Email atau Username terdaftar"),
                    new OA\Property(property: "password", type: "string", format: "password", example: "password123")
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: "Login berhasil",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "token", type: "string", example: "1|abcdef123456..."),
                        new OA\Property(property: "token_type", type: "string", example: "Bearer"),
                        new OA\Property(property: "user", type: "object"),
                        new OA\Property(property: "message", type: "string", example: "Login berhasil. Selamat datang di Kencana Admin CMS.")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Username/Email atau password salah"),
            new OA\Response(response: 403, description: "Akun tidak memiliki hak akses administrator"),
            new OA\Response(response: 422, description: "Validasi input gagal")
        ]
    )]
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

        // Enforce maximum concurrent admin sessions (keep newest/most active up to limit)
        $this->pruneExcessAdminTokens($user);

        // Create new Sanctum personal access token
        $token = $user->createToken(self::ADMIN_TOKEN_NAME)->plainTextToken;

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
                'division' => $user->division,
                'permissions' => $permissions,
            ],
            'message' => 'Login berhasil. Selamat datang di Kencana Admin CMS.',
        ]);
    }

    /**
     * Keep at most (MAX_ADMIN_SESSIONS - 1) existing admin tokens so the new login stays within the limit.
     * Evicts the least recently active (or oldest) sessions first.
     */
    private function pruneExcessAdminTokens(User $user): void
    {
        $maxExistingTokens = max(0, self::MAX_ADMIN_SESSIONS - 1);

        $existingTokens = $user->tokens()
            ->where('name', self::ADMIN_TOKEN_NAME)
            ->get(['id', 'last_used_at', 'created_at']);

        if ($existingTokens->count() <= $maxExistingTokens) {
            return;
        }

        $excessTokenIds = $existingTokens
            ->sort(function ($a, $b) {
                $aActivity = ($a->last_used_at ?? $a->created_at)?->getTimestamp() ?? 0;
                $bActivity = ($b->last_used_at ?? $b->created_at)?->getTimestamp() ?? 0;

                if ($aActivity !== $bActivity) {
                    return $bActivity <=> $aActivity;
                }

                return $b->id <=> $a->id;
            })
            ->values()
            ->slice($maxExistingTokens)
            ->pluck('id');

        if ($excessTokenIds->isNotEmpty()) {
            $user->tokens()->whereIn('id', $excessTokenIds)->delete();
        }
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
    #[OA\Get(
        path: "/v1/auth/me",
        summary: "Profil user saat ini",
        description: "Mengambil profil pengguna yang terautentikasi dan daftar permissions.",
        tags: ["Authentication"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Profil user berhasil diambil",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "id", type: "integer", example: 1),
                        new OA\Property(property: "name", type: "string", example: "Administrator"),
                        new OA\Property(property: "email", type: "string", example: "admin@kencanaindonesia.co.id"),
                        new OA\Property(property: "role", type: "string", example: "super-admin"),
                        new OA\Property(property: "role_label", type: "string", example: "Super Administrator"),
                        new OA\Property(property: "permissions", type: "array", items: new OA\Items(type: "string"))
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Unauthenticated (token invalid atau tidak disertakan)")
        ]
    )]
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
            'division' => $user->division,
            'permissions' => $permissions,
        ]);
    }

    /**
     * Revoke current user's token (Logout).
     */
    #[OA\Post(
        path: "/v1/auth/logout",
        summary: "Logout user",
        description: "Mencabut/menghapus token akses Sanctum saat ini.",
        tags: ["Authentication"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Logout berhasil",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "message", type: "string", example: "Logout berhasil. Sesi autentikasi telah diakhiri.")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Unauthenticated")
        ]
    )]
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
    #[OA\Post(
        path: "/v1/auth/forgot-password",
        summary: "Kirim email reset password",
        description: "Mengirim tautan token reset password ke email terdaftar.",
        tags: ["Authentication"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["email"],
                properties: [
                    new OA\Property(property: "email", type: "string", format: "email", example: "admin@kencanaindonesia.co.id")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Tautan reset kata sandi berhasil dikirim"),
            new OA\Response(response: 404, description: "Alamat email tidak terdaftar"),
            new OA\Response(response: 422, description: "Format email tidak valid")
        ]
    )]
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
    #[OA\Post(
        path: "/v1/auth/reset-password",
        summary: "Reset kata sandi dengan token",
        description: "Memperbarui password akun admin dengan menyertakan token reset yang valid.",
        tags: ["Authentication"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["email", "token", "password", "password_confirmation"],
                properties: [
                    new OA\Property(property: "email", type: "string", format: "email", example: "admin@kencanaindonesia.co.id"),
                    new OA\Property(property: "token", type: "string", example: "45a8e2..."),
                    new OA\Property(property: "password", type: "string", format: "password", example: "PasswordBaru123!"),
                    new OA\Property(property: "password_confirmation", type: "string", format: "password", example: "PasswordBaru123!")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Kata sandi berhasil diperbarui"),
            new OA\Response(response: 400, description: "Token tidak valid atau kadaluarsa"),
            new OA\Response(response: 404, description: "Pengguna tidak ditemukan"),
            new OA\Response(response: 422, description: "Validasi form gagal")
        ]
    )]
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

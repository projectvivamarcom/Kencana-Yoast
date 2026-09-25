<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class MemberAuthController extends Controller
{
    /**
     * Register a new member account.
     * Required fields from user request: Username, email, No. Telepon, Password, Konfirmasi Password.
     */
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'username' => [
                'required',
                'string',
                'min:3',
                'max:60',
                Rule::unique('users', 'username'),
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:100',
                Rule::unique('users', 'email'),
            ],
            'phone' => [
                'required',
                'string',
                'min:8',
                'max:25',
            ],
            'password' => [
                'required',
                'string',
                'min:6',
                'confirmed',
            ],
            'name' => [
                'required',
                'string',
                'min:2',
                'max:150',
            ],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.min' => 'Nama lengkap minimal 2 karakter.',
            'username.required' => 'Username wajib diisi.',
            'username.unique' => 'Username ini sudah terdaftar. Silakan gunakan username lain.',
            'username.min' => 'Username minimal terdiri dari 3 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.',
            'phone.required' => 'Nomor telepon / WhatsApp wajib diisi.',
            'phone.min' => 'Nomor telepon minimal 8 digit.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $displayName = !empty($validated['name']) ? trim($validated['name']) : trim($validated['username']);

        $user = User::create([
            'name' => $displayName,
            'username' => trim($validated['username']),
            'email' => strtolower(trim($validated['email'])),
            'phone' => trim($validated['phone']),
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
        ]);

        // Assign 'member' role
        $memberRole = Role::firstOrCreate(
            ['name' => 'member'],
            ['label' => 'Member User', 'description' => 'Pengguna terdaftar Member Area Kencana']
        );
        $user->roles()->sync([$memberRole->id]);

        $token = $user->createToken('kencana-member-token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Selamat datang! Pendaftaran akun Kencana berhasil.',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => 'member',
                'role_label' => 'Member User',
            ],
        ], 201);
    }

    /**
     * Authenticate member using email or username, with full backward compatibility for WordPress bcrypt ($wp$2y$).
     */
    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'Email atau username wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $login = trim($request->input('login'));
        $password = $request->input('password');

        // Search user by email or username (case-insensitive)
        $user = User::whereRaw('LOWER(email) = ?', [strtolower($login)])
            ->orWhereRaw('LOWER(username) = ?', [strtolower($login)])
            ->first();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Akun tidak ditemukan. Periksa kembali email atau username Anda.',
            ], 401);
        }

        $isValid = $this->checkPassword($password, $user->password);

        if (!$isValid) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kata sandi yang Anda masukkan salah. Silakan coba lagi.',
            ], 401);
        }

        // Seamless upgrade: Rehash to clean standard Laravel bcrypt if from WordPress
        if (str_starts_with($user->password, '$wp') || strlen($user->password) <= 32) {
            $user->password = Hash::make($password);
            $user->save();
        }

        $token = $user->createToken('kencana-member-token')->plainTextToken;
        $primaryRole = $user->roles()->first();

        return response()->json([
            'status' => 'success',
            'message' => 'Login berhasil. Selamat datang kembali, ' . $user->name . '!',
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $primaryRole?->name ?? 'member',
                'role_label' => $primaryRole?->label ?? 'Member User',
            ],
        ]);
    }

    /**
     * Get member profile information.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $primaryRole = $user->roles()->first();

        return response()->json([
            'status' => 'success',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $primaryRole?->name ?? 'member',
                'role_label' => $primaryRole?->label ?? 'Member User',
                'estimations_count' => $user->estimationHistories()->count(),
                'applications_count' => $user->careerApplications()->count(),
            ],
        ]);
    }

    /**
     * Update member profile.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'min:8', 'max:25'],
            'current_password' => ['nullable', 'required_with:new_password', 'string'],
            'new_password' => ['nullable', 'string', 'min:6', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'phone.required' => 'Nomor telepon wajib diisi.',
            'new_password.min' => 'Kata sandi baru minimal 6 karakter.',
            'new_password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
            'current_password.required_with' => 'Kata sandi saat ini wajib diisi untuk mengubah kata sandi.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        if (!empty($validated['new_password'])) {
            $currentPass = $validated['current_password'];
            $hash = $user->password;

            if (!$this->checkPassword($currentPass, $hash)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Kata sandi saat ini tidak cocok.',
                ], 422);
            }

            $user->password = Hash::make($validated['new_password']);
        }

        $user->name = trim($validated['name']);
        $user->phone = trim($validated['phone']);
        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Profil berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
            ],
        ]);
    }

    /**
     * Terminate member authentication session.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Logout berhasil. Sesi telah diakhiri.',
        ]);
    }

    /**
     * Verify password against stored hash, supporting WordPress 6.8+ HMAC-SHA384 and standard bcrypt.
     */
    private function checkPassword(string $password, string $storedHash): bool
    {
        if (str_starts_with($storedHash, '$wp$')) {
            $bcryptHash = substr($storedHash, 3);
            // WordPress 6.8+ hashes: base64_encode(hash_hmac('sha384', $password, 'wp-sha384', true))
            $wpPreHashed = base64_encode(hash_hmac('sha384', $password, 'wp-sha384', true));
            $wpPreHashedTrimmed = base64_encode(hash_hmac('sha384', trim($password), 'wp-sha384', true));

            if (password_verify($wpPreHashed, $bcryptHash) || password_verify($wpPreHashedTrimmed, $bcryptHash)) {
                return true;
            } elseif (password_verify($password, $bcryptHash) || Hash::check($password, $bcryptHash)) {
                return true;
            }
            return false;
        }

        // Standard Laravel / PHP bcrypt
        return Hash::check($password, $storedHash) || password_verify($password, $storedHash);
    }
}

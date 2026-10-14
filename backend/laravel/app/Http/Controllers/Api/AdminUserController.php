<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AdminUserController extends Controller
{
    /**
     * Get summary KPI statistics of users.
     */
    public function stats(): JsonResponse
    {
        $totalStaff = User::whereHas('roles', function ($q) {
            $q->where('name', '!=', 'member');
        })->count();

        $totalMembers = User::whereHas('roles', function ($q) {
            $q->where('name', 'member');
        })->orDoesntHave('roles')->count();

        $newMembersThisMonth = User::whereHas('roles', function ($q) {
            $q->where('name', 'member');
        })
        ->where('created_at', '>=', now()->startOfMonth())
        ->count();

        $totalEstimations = DB::table('estimation_histories')->count();
        $totalApplications = DB::table('career_applications')->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_staff' => $totalStaff,
                'total_members' => $totalMembers,
                'new_members_this_month' => $newMembersThisMonth,
                'total_estimations' => $totalEstimations,
                'total_applications' => $totalApplications,
            ]
        ]);
    }

    /**
     * Get all roles and their assigned permissions count.
     */
    public function roles(): JsonResponse
    {
        $roles = Role::with(['permissions' => function ($q) {
            $q->select('permissions.id', 'permissions.name', 'permissions.group', 'permissions.description');
        }])
        ->withCount('users')
        ->get();

        return response()->json([
            'status' => 'success',
            'data' => $roles
        ]);
    }

    /**
     * Get paginated users list with search and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $type = $request->query('type', 'all'); // 'staff' | 'member' | 'all'
        $role = $request->query('role');
        $search = $request->query('search');
        $perPage = (int) $request->query('per_page', 15);
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('sort_order', 'desc');

        $query = User::with(['roles']);

        // Type filter
        if ($type === 'staff') {
            $query->whereHas('roles', function ($q) {
                $q->where('name', '!=', 'member');
            });
        } elseif ($type === 'member') {
            $query->where(function ($sub) {
                $sub->whereHas('roles', function ($q) {
                    $q->where('name', 'member');
                })->orDoesntHave('roles');
            });
        }

        // Specific role filter
        if ($role && $role !== 'all') {
            $query->whereHas('roles', function ($q) use ($role) {
                $q->where('name', $role);
            });
        }

        // Search filter
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Append counts for member users
        $query->withCount(['estimationHistories', 'careerApplications']);

        // Sorting
        $allowedSorts = ['id', 'name', 'email', 'created_at'];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, strtolower($sortOrder) === 'asc' ? 'asc' : 'desc');
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $users = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $users->items(),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ]
        ]);
    }

    /**
     * Get specific user detail with activity history.
     */
    public function show($id): JsonResponse
    {
        $user = User::with([
            'roles',
            'estimationHistories' => function ($q) {
                $q->orderBy('created_at', 'desc')->limit(10);
            },
            'careerApplications' => function ($q) {
                $q->with('jobPosting:id,title,department,location')
                  ->orderBy('created_at', 'desc')
                  ->limit(10);
            }
        ])
        ->withCount(['estimationHistories', 'careerApplications'])
        ->find($id);

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengguna tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $user
        ]);
    }

    /**
     * Create a new user (Staff / Admin / Member).
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'username' => ['nullable', 'string', 'max:60', 'unique:users,username'],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', 'string', 'exists:roles,name'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar di sistem.',
            'username.unique' => 'Username sudah digunakan.',
            'role.required' => 'Peran / Role wajib dipilih.',
            'role.exists' => 'Role yang dipilih tidak valid.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();

        // Auto-generate username from email if not provided
        $username = !empty($validated['username'])
            ? Str::slug($validated['username'], '_')
            : explode('@', $validated['email'])[0] . '_' . rand(100, 999);

        // Ensure username uniqueness
        $baseUsername = $username;
        $counter = 1;
        while (User::where('username', $username)->exists()) {
            $username = $baseUsername . '_' . $counter++;
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'username' => $username,
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($validated['password']),
        ]);

        // Assign Role
        $role = Role::where('name', $validated['role'])->first();
        if ($role) {
            $user->roles()->sync([$role->id]);
        }

        $user->load('roles');

        return response()->json([
            'status' => 'success',
            'message' => "Pengguna {$user->name} berhasil ditambahkan dengan peran {$role->label}.",
            'data' => $user
        ], 201);
    }

    /**
     * Update user profile & role.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengguna tidak ditemukan.'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email,' . $user->id],
            'username' => ['nullable', 'string', 'max:60', 'unique:users,username,' . $user->id],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['sometimes', 'required', 'string', 'exists:roles,name'],
            'password' => ['nullable', 'string', 'min:6', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.unique' => 'Email sudah digunakan pengguna lain.',
            'username.unique' => 'Username sudah digunakan.',
            'role.exists' => 'Role yang dipilih tidak valid.',
            'password.min' => 'Kata sandi minimal 6 karakter jika ingin diubah.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();

        $user->name = $validated['name'];
        $user->email = strtolower(trim($validated['email']));
        if (isset($validated['username'])) {
            $user->username = $validated['username'];
        }
        if (isset($validated['phone'])) {
            $user->phone = $validated['phone'];
        }

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
            // Invalidate existing sessions if password was updated
            $user->tokens()->delete();
        }

        $user->save();

        // Sync Role if provided
        if (!empty($validated['role'])) {
            $role = Role::where('name', $validated['role'])->first();
            if ($role) {
                $user->roles()->sync([$role->id]);
            }
        }

        $user->load('roles');

        return response()->json([
            'status' => 'success',
            'message' => "Data pengguna {$user->name} berhasil diperbarui.",
            'data' => $user
        ]);
    }

    /**
     * Delete user account.
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        $currentUser = $request->user();
        if ($currentUser && $currentUser->id == $id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda tidak dapat menghapus akun Anda sendiri saat sedang login.'
            ], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengguna tidak ditemukan.'
            ], 404);
        }

        // Prevent deleting the primary Super Admin (ID 1)
        if ($user->id === 1 || ($user->hasRole('super_admin') && User::whereHas('roles', fn($q) => $q->where('name', 'super_admin'))->count() <= 1)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Akun Super Admin utama tidak dapat dihapus untuk menjaga keamanan sistem.'
            ], 403);
        }

        $name = $user->name;
        $user->roles()->detach();
        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Pengguna {$name} telah berhasil dihapus dari sistem."
        ]);
    }
}


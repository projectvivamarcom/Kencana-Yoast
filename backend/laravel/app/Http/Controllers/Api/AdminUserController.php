<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PicCredentialsMail;
use App\Models\Branch;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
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
        $totalMicanChats = DB::table('mican_chat_sessions')->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_staff' => $totalStaff,
                'total_members' => $totalMembers,
                'new_members_this_month' => $newMembersThisMonth,
                'total_estimations' => $totalEstimations,
                'total_applications' => $totalApplications,
                'total_mican_chats' => $totalMicanChats,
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
        $query->withCount(['estimationHistories', 'careerApplications', 'micanChatSessions']);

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
            },
            'micanChatSessions' => function ($q) {
                $q->orderBy('updated_at', 'desc')->limit(15);
            }
        ])
        ->withCount(['estimationHistories', 'careerApplications', 'micanChatSessions'])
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
            'division' => ['nullable', 'string', 'max:100'],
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
            'division' => $validated['division'] ?? null,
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
            'division' => ['nullable', 'string', 'max:100'],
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
        if (array_key_exists('division', $validated)) {
            $user->division = $validated['division'];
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

    /**
     * Get all available permissions grouped by module.
     */
    public function permissions(): JsonResponse
    {
        $permissions = Permission::all(['id', 'name', 'group', 'description']);

        return response()->json([
            'status' => 'success',
            'data' => $permissions
        ]);
    }

    /**
     * Store a newly created role with selected permissions.
     */
    public function storeRole(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:50', 'unique:roles,name', 'regex:/^[a-z0-9_]+$/'],
            'label' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'permission_ids' => ['nullable', 'array'],
            'permissions' => ['nullable', 'array'],
        ], [
            'name.required' => 'Kode peran (identifier) wajib diisi.',
            'name.unique' => 'Kode peran sudah digunakan.',
            'name.regex' => 'Kode peran hanya boleh berupa huruf kecil, angka, dan underscore (_).',
            'label.required' => 'Nama label peran wajib diisi.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $role = Role::create([
            'name' => strtolower(trim($validated['name'])),
            'label' => trim($validated['label']),
            'description' => $validated['description'] ?? null,
        ]);

        // Resolve permission IDs by either ID or string name
        $rawPerms = $request->input('permission_ids', []);
        $rawNames = $request->input('permissions', []);
        $ids = [];
        $names = is_array($rawNames) ? $rawNames : [];
        if (is_array($rawPerms)) {
            foreach ($rawPerms as $p) {
                if (is_numeric($p)) {
                    $ids[] = (int) $p;
                } elseif (is_string($p)) {
                    $names[] = $p;
                }
            }
        }
        $fromIds = !empty($ids) ? Permission::whereIn('id', $ids)->pluck('id')->toArray() : [];
        $fromNames = !empty($names) ? Permission::whereIn('name', $names)->pluck('id')->toArray() : [];
        $validPermIds = array_values(array_unique(array_merge($fromIds, $fromNames)));

        if (!empty($validPermIds)) {
            $role->permissions()->sync($validPermIds);
        }

        $role->load(['permissions:id,name,group,description'])->loadCount('users');

        return response()->json([
            'status' => 'success',
            'message' => "Peran '{$role->label}' berhasil dibuat.",
            'data' => $role,
        ], 201);
    }

    /**
     * Update an existing role and its permissions.
     */
    public function updateRole(Request $request, $id): JsonResponse
    {
        $role = Role::find($id);
        if (!$role) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peran tidak ditemukan.',
            ], 404);
        }

        // Prevent modifying system role name
        $isCoreRole = in_array($role->name, ['super_admin', 'member']);

        $rules = [
            'label' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'permission_ids' => ['nullable', 'array'],
            'permissions' => ['nullable', 'array'],
        ];

        if (!$isCoreRole && $request->has('name') && $request->input('name') !== $role->name) {
            $rules['name'] = ['required', 'string', 'max:50', 'unique:roles,name,' . $role->id, 'regex:/^[a-z0-9_]+$/'];
        }

        $validator = Validator::make($request->all(), $rules, [
            'label.required' => 'Nama label peran wajib diisi.',
            'name.unique' => 'Kode peran sudah digunakan.',
            'name.regex' => 'Kode peran hanya boleh berupa huruf kecil, angka, dan underscore (_).',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $updateData = [
            'label' => trim($validated['label']),
            'description' => $validated['description'] ?? null,
        ];

        if (isset($validated['name']) && !$isCoreRole) {
            $updateData['name'] = strtolower(trim($validated['name']));
        }

        $role->update($updateData);

        if ($role->name === 'super_admin') {
            $allPermIds = Permission::pluck('id')->toArray();
            $role->permissions()->sync($allPermIds);
        } else {
            // Resolve permissions from permission_ids or permissions array
            $rawPerms = $request->input('permission_ids', []);
            $rawNames = $request->input('permissions', []);
            $ids = [];
            $names = is_array($rawNames) ? $rawNames : [];
            if (is_array($rawPerms)) {
                foreach ($rawPerms as $p) {
                    if (is_numeric($p)) {
                        $ids[] = (int) $p;
                    } elseif (is_string($p)) {
                        $names[] = $p;
                    }
                }
            }
            $fromIds = !empty($ids) ? Permission::whereIn('id', $ids)->pluck('id')->toArray() : [];
            $fromNames = !empty($names) ? Permission::whereIn('name', $names)->pluck('id')->toArray() : [];
            $validPermIds = array_values(array_unique(array_merge($fromIds, $fromNames)));

            if ($request->has('permission_ids') || $request->has('permissions')) {
                $role->permissions()->sync($validPermIds);
            }
        }

        $role->load(['permissions:id,name,group,description'])->loadCount('users');

        return response()->json([
            'status' => 'success',
            'message' => "Peran '{$role->label}' berhasil diperbarui.",
            'data' => $role,
        ]);
    }

    // ==========================================
    // PIC (Person In Charge) Management
    // ==========================================

    /**
     * List all users with role event_pic, with search & branch_id filter.
     * GET /v1/admin/users/pic
     */
    public function listPic(Request $request): JsonResponse
    {
        $search   = $request->query('search');
        $branchId = $request->query('branch_id');

        $query = User::with(['roles', 'branch'])
            ->whereHas('roles', fn($q) => $q->where('name', 'event_pic'));

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($branchId) {
            $query->where('branch_id', (int) $branchId);
        }

        $users = $query->orderBy('name')->paginate(50);

        return response()->json([
            'status' => 'success',
            'data'   => $users->items(),
            'meta'   => [
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'per_page'     => $users->perPage(),
                'total'        => $users->total(),
            ],
        ]);
    }

    /**
     * Bulk import PIC accounts from a CSV file.
     * POST /v1/admin/users/pic/bulk-import
     */
    public function bulkImportPic(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ], [
            'file.required' => 'File CSV wajib diunggah.',
            'file.mimes'    => 'File harus berformat CSV.',
            'file.max'      => 'Ukuran file maksimal 2MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => $validator->errors()->first(),
                'errors'  => $validator->errors(),
            ], 422);
        }

        $picRole = Role::where('name', 'event_pic')->first();
        if (!$picRole) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Role event_pic tidak ditemukan di sistem.',
            ], 500);
        }

        $file    = $request->file('file');
        $handle  = fopen($file->getRealPath(), 'r');

        $success  = [];
        $skipped  = [];
        $errors   = [];
        $rowIndex = 0;

        while (($row = fgetcsv($handle)) !== false) {
            $rowIndex++;

            // Skip header row
            if ($rowIndex === 1) {
                continue;
            }

            // Trim all columns
            $row = array_map('trim', $row);

            // Map columns flexible:
            // Format 1 (Standard): [nama, email, password, branch_id/branch_name]
            // Format 2 (Template with prefilled branch): [branch_id, nama_cabang, nama, email, password]
            $name = '';
            $email = '';
            $password = '';
            $branchIdentifier = '';

            // Check if column 0 looks like branch ID (numeric or 'KMB-...')
            if (isset($row[0]) && is_numeric($row[0]) && isset($row[2]) && isset($row[3])) {
                // Format: branch_id, nama_cabang, nama_pic, email_pic, password
                $branchIdentifier = $row[0];
                $name             = $row[2] ?? '';
                $email            = strtolower($row[3] ?? '');
                $password         = $row[4] ?? '';
            } else {
                // Format: nama_pic, email_pic, password, branch_id_or_name
                $name             = $row[0] ?? '';
                $email            = strtolower($row[1] ?? '');
                $password         = $row[2] ?? '';
                $branchIdentifier = $row[3] ?? ($row[4] ?? '');
            }

            // Skip empty rows (e.g. if user downloaded 65 branches template but only filled a few)
            if (empty($name) && empty($email) && empty($password)) {
                continue;
            }

            // --- Basic validation ---
            if (empty($name) || empty($email) || empty($password)) {
                $errors[] = [
                    'row'     => $rowIndex,
                    'email'   => $email ?: '(kosong)',
                    'message' => 'Kolom nama, email, dan password wajib diisi.',
                ];
                continue;
            }

            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors[] = [
                    'row'     => $rowIndex,
                    'email'   => $email,
                    'message' => 'Format email tidak valid.',
                ];
                continue;
            }

            // --- Resolve branch (support ID, Code like KMB-001, Branch Name, or City Name) ---
            $branch = null;
            if (is_numeric($branchIdentifier)) {
                $branch = Branch::find((int) $branchIdentifier);
            }
            
            if (!$branch && !empty($branchIdentifier)) {
                $searchStr = trim($branchIdentifier);
                $branch = Branch::where('code', $searchStr)
                    ->orWhere('name', 'like', "%{$searchStr}%")
                    ->orWhere('city', 'like', "%{$searchStr}%")
                    ->first();
            }

            if (!$branch) {
                $errors[] = [
                    'row'     => $rowIndex,
                    'email'   => $email,
                    'message' => "Cabang tidak ditemukan ('{$branchIdentifier}').",
                ];
                continue;
            }

            // --- Check if email already exists ---
            if (User::where('email', $email)->exists()) {
                $skipped[] = [
                    'row'     => $rowIndex,
                    'email'   => $email,
                    'message' => 'Email sudah terdaftar, dilewati.',
                ];
                continue;
            }

            // --- Auto-generate unique username ---
            $baseUsername = explode('@', $email)[0] . '_' . rand(100, 999);
            $username     = $baseUsername;
            $counter      = 1;
            while (User::where('username', $username)->exists()) {
                $username = $baseUsername . '_' . $counter++;
            }

            // --- Create user ---
            try {
                $user = User::create([
                    'name'      => $name,
                    'email'     => $email,
                    'username'  => $username,
                    'password'  => Hash::make($password),
                    'branch_id' => $branch->id,
                ]);

                // Assign role
                $user->roles()->syncWithoutDetaching([$picRole->id]);

                // Send credentials email
                try {
                    Mail::to($email)->send(new PicCredentialsMail($name, $email, $password, $branch->name));
                } catch (\Throwable $mailEx) {
                    // Email failure should not block import; note it in success entry
                    $success[] = [
                        'row'    => $rowIndex,
                        'email'  => $email,
                        'name'   => $name,
                        'branch' => $branch->name,
                        'note'   => 'Akun dibuat, namun email gagal dikirim: ' . $mailEx->getMessage(),
                    ];
                    continue;
                }

                $success[] = [
                    'row'    => $rowIndex,
                    'email'  => $email,
                    'name'   => $name,
                    'branch' => $branch->name,
                ];
            } catch (\Throwable $e) {
                $errors[] = [
                    'row'     => $rowIndex,
                    'email'   => $email,
                    'message' => 'Gagal membuat akun: ' . $e->getMessage(),
                ];
            }
        }

        fclose($handle);

        return response()->json([
            'status'  => 'success',
            'message' => sprintf(
                'Import selesai: %d berhasil, %d dilewati, %d error.',
                count($success),
                count($skipped),
                count($errors)
            ),
            'data' => [
                'success' => $success,
                'skipped' => $skipped,
                'errors'  => $errors,
            ],
        ]);
    }

    /**
     * Delete / detach a PIC user.
     * DELETE /v1/admin/users/pic/{id}
     */
    public function deletePic(Request $request, $id): JsonResponse
    {
        $user = User::with('roles')->find($id);

        if (!$user) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Pengguna tidak ditemukan.',
            ], 404);
        }

        $picRole = Role::where('name', 'event_pic')->first();
        if ($picRole) {
            $user->roles()->detach($picRole->id);
        }

        // Reload roles after detach
        $user->load('roles');

        // If no remaining roles, fully delete the user
        if ($user->roles->isEmpty()) {
            $name = $user->name;
            $user->branch_id = null;
            $user->save();
            $user->tokens()->delete();
            $user->delete();

            return response()->json([
                'status'  => 'success',
                'message' => "PIC {$name} telah dihapus dari sistem karena tidak memiliki peran lain.",
            ]);
        }

        return response()->json([
            'status'  => 'success',
            'message' => "Role event_pic berhasil dilepas dari pengguna {$user->name}. Akun dipertahankan karena masih memiliki peran lain.",
            'data'    => $user,
        ]);
    }

    /**
     * Delete a role.
     */
    public function destroyRole(Request $request, $id): JsonResponse
    {
        $role = Role::withCount('users')->find($id);
        if (!$role) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peran tidak ditemukan.',
            ], 404);
        }

        // Protect fundamental system roles
        $protectedRoles = ['super_admin', 'admin', 'member'];
        if (in_array($role->name, $protectedRoles)) {
            return response()->json([
                'status' => 'error',
                'message' => "Peran sistem bawaan '{$role->label}' tidak dapat dihapus.",
            ], 403);
        }

        // Check if users are assigned to this role
        if ($role->users_count > 0) {
            return response()->json([
                'status' => 'error',
                'message' => "Tidak dapat menghapus peran '{$role->label}' karena masih digunakan oleh {$role->users_count} pengguna. Pindahkan pengguna ke peran lain terlebih dahulu.",
            ], 422);
        }

        $roleLabel = $role->label;
        $role->permissions()->detach();
        $role->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Peran '{$roleLabel}' berhasil dihapus.",
        ]);
    }
}


<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Database\Seeders\BranchSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Validator;

class AdminBranchController extends Controller
{
    /**
     * Get paginated list of branches for Admin panel.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Branch::query();

        // 1. Search Query
        if ($request->filled('search')) {
            $query->search($request->search);
        }

        // 2. Region / Pulau Filter
        if ($request->filled('region') && $request->region !== 'Semua') {
            $query->where('region', $request->region);
        }

        // 3. Type Filter
        if ($request->filled('type') && $request->type !== 'Semua') {
            $query->where('type', $request->type);
        }

        // 4. Status Filter (active / inactive / all)
        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        // 5. Sorting
        $sortBy = $request->input('sort_by', 'sort_order');
        $sortDir = strtolower($request->input('sort_dir', 'asc')) === 'desc' ? 'desc' : 'asc';
        $allowedSorts = ['id', 'name', 'code', 'city', 'region', 'type', 'is_active', 'sort_order', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir);
        } else {
            $query->orderBy('sort_order', 'asc')->orderBy('id', 'asc');
        }

        // If requesting all (e.g. for map view or export)
        if ($request->input('per_page') === 'all' || $request->boolean('all')) {
            $branches = $query->get();
            return response()->json([
                'status' => 'success',
                'total' => $branches->count(),
                'data' => $branches
            ]);
        }

        $perPage = max(1, min(100, (int) $request->input('per_page', 15)));
        $paginated = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
                'from' => $paginated->firstItem(),
                'to' => $paginated->lastItem(),
            ]
        ]);
    }

    /**
     * Get overview KPI statistics for branches dashboard.
     */
    public function stats(): JsonResponse
    {
        $total = Branch::count();
        $active = Branch::where('is_active', true)->count();
        $inactive = Branch::where('is_active', false)->count();
        $headquarters = Branch::where('is_headquarters', true)->count();

        // Regions breakdown
        $regionStats = Branch::selectRaw('region, count(*) as count')
            ->groupBy('region')
            ->orderByDesc('count')
            ->get();

        // Types breakdown
        $typeStats = Branch::selectRaw('type, count(*) as count')
            ->groupBy('type')
            ->orderByDesc('count')
            ->get();

        // Unique provinces count
        $provincesCount = Branch::whereNotNull('province')->distinct('province')->count('province');

        return response()->json([
            'status' => 'success',
            'data' => [
                'total' => $total,
                'active' => $active,
                'inactive' => $inactive,
                'headquarters' => $headquarters,
                'provinces_count' => $provincesCount,
                'regions' => $regionStats,
                'types' => $typeStats,
            ]
        ]);
    }

    /**
     * Store a newly created branch.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:branches,code',
            'type' => 'required|string|max:100',
            'region' => 'required|string|max:100',
            'province' => 'nullable|string|max:100',
            'city' => 'required|string|max:100',
            'district' => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'address' => 'required|string',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'phone' => 'nullable|string|max:150',
            'whatsapp' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:150',
            'google_maps_url' => 'nullable|string|max:1000',
            'operating_hours' => 'nullable|string|max:255',
            'pic_name' => 'nullable|string|max:150',
            'pic_phone' => 'nullable|string|max:50',
            'facilities' => 'nullable|array',
            'is_active' => 'boolean',
            'is_headquarters' => 'boolean',
            'sort_order' => 'nullable|integer',
            'notes' => 'nullable|string',
        ], [
            'name.required' => 'Nama cabang wajib diisi.',
            'city.required' => 'Kota / Kabupaten wajib diisi.',
            'region.required' => 'Wilayah pulau wajib dipilih.',
            'address.required' => 'Alamat lengkap wajib diisi.',
            'latitude.required' => 'Titik koordinat Latitude (Lintang) wajib diisi.',
            'longitude.required' => 'Titik koordinat Longitude (Bujur) wajib diisi.',
            'code.unique' => 'Kode cabang ini sudah digunakan oleh cabang lain.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validasi gagal. Silakan periksa kolom yang ditandai.',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $validator->validated();

        // Auto-generate code if empty
        if (empty($data['code'])) {
            $nextId = (Branch::max('id') ?? 0) + 1;
            $data['code'] = sprintf('KMB-%03d', $nextId);
        }

        // Auto-generate Google Maps URL if empty
        if (empty($data['google_maps_url'])) {
            $lat = $data['latitude'];
            $lng = $data['longitude'];
            $data['google_maps_url'] = "https://www.google.com/maps?q={$lat},{$lng}";
        }

        // Default sort order to next
        if (!isset($data['sort_order'])) {
            $data['sort_order'] = (Branch::max('sort_order') ?? 0) + 1;
        }

        $branch = Branch::create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Cabang baru berhasil ditambahkan.',
            'data' => $branch
        ], 201);
    }

    /**
     * Show single branch details.
     */
    public function show(int $id): JsonResponse
    {
        $branch = Branch::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $branch
        ]);
    }

    /**
     * Update an existing branch.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $branch = Branch::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'code' => "nullable|string|max:50|unique:branches,code,{$id}",
            'type' => 'required|string|max:100',
            'region' => 'required|string|max:100',
            'province' => 'nullable|string|max:100',
            'city' => 'required|string|max:100',
            'district' => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'address' => 'required|string',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'phone' => 'nullable|string|max:150',
            'whatsapp' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:150',
            'google_maps_url' => 'nullable|string|max:1000',
            'operating_hours' => 'nullable|string|max:255',
            'pic_name' => 'nullable|string|max:150',
            'pic_phone' => 'nullable|string|max:50',
            'facilities' => 'nullable|array',
            'is_active' => 'boolean',
            'is_headquarters' => 'boolean',
            'sort_order' => 'nullable|integer',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validasi gagal. Silakan periksa kolom yang ditandai.',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $validator->validated();

        // Auto-generate Google Maps URL if empty
        if (empty($data['google_maps_url'])) {
            $lat = $data['latitude'];
            $lng = $data['longitude'];
            $data['google_maps_url'] = "https://www.google.com/maps?q={$lat},{$lng}";
        }

        $branch->update($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Data cabang berhasil diperbarui.',
            'data' => $branch
        ]);
    }

    /**
     * Delete a branch.
     */
    public function destroy(int $id): JsonResponse
    {
        $branch = Branch::findOrFail($id);
        $name = $branch->name;
        $branch->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Cabang {$name} berhasil dihapus dari sistem."
        ]);
    }

    /**
     * Quick toggle active status.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $branch = Branch::findOrFail($id);
        $branch->is_active = !$branch->is_active;
        $branch->save();

        $statusLabel = $branch->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return response()->json([
            'status' => 'success',
            'message' => "Status cabang {$branch->name} berhasil {$statusLabel}.",
            'data' => [
                'id' => $branch->id,
                'is_active' => $branch->is_active
            ]
        ]);
    }

    /**
     * Reset / Seed initial 65 branches from source.
     */
    public function seedDefault(): JsonResponse
    {
        Artisan::call('db:seed', ['--class' => 'BranchSeeder', '--force' => true]);

        $count = Branch::count();

        return response()->json([
            'status' => 'success',
            'message' => "Sinkronisasi data berhasil! Total {$count} cabang Kencana tersimpan di database.",
            'total' => $count
        ]);
    }

    /**
     * =========================================================================
     * Public API for Nuxt Website
     * =========================================================================
     */
    public function publicIndex(Request $request): JsonResponse
    {
        $query = Branch::where('is_active', true)->orderBy('sort_order', 'asc')->orderBy('id', 'asc');

        if ($request->filled('region') && $request->region !== 'Semua') {
            $query->where('region', $request->region);
        }

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        $allActive = Branch::where('is_active', true)->get();

        // Calculate region counts for all active branches
        $standardRegions = ['Semua', 'Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi', 'Bali', 'Nusa Tenggara Barat'];
        $regionCounts = ['Semua' => $allActive->count()];
        foreach ($standardRegions as $reg) {
            if ($reg === 'Semua') continue;
            $regionCounts[$reg] = $allActive->where('region', $reg)->count();
        }

        // Add any other dynamic regions in database
        foreach ($allActive->pluck('region')->unique() as $reg) {
            if (!isset($regionCounts[$reg])) {
                $regionCounts[$reg] = $allActive->where('region', $reg)->count();
            }
        }

        $branches = $query->get()->map(function ($b) {
            return [
                'id' => $b->id,
                'code' => $b->code,
                'name' => $b->name,
                'city' => $b->city,
                'address' => $b->address,
                'phone' => $b->phone ?: '081-1311-5777',
                'whatsapp' => $b->whatsapp,
                'type' => $b->type,
                'region' => $b->region,
                'state' => $b->province,
                'province' => $b->province,
                'lat' => $b->latitude,
                'lng' => $b->longitude,
                'postalCode' => $b->postal_code,
                'googleMapsUrl' => $b->google_maps_url ?: "https://www.google.com/maps?q={$b->latitude},{$b->longitude}",
                'operatingHours' => $b->operating_hours,
                'facilities' => $b->facilities,
                'isHeadquarters' => $b->is_headquarters,
            ];
        });

        return response()->json([
            'status' => 'success',
            'total' => $branches->count(),
            'regionCounts' => $regionCounts,
            'data' => $branches
        ]);
    }

    /**
     * Public show single branch.
     */
    public function publicShow(int $id): JsonResponse
    {
        $branch = Branch::where('is_active', true)->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $branch->id,
                'code' => $branch->code,
                'name' => $branch->name,
                'city' => $branch->city,
                'address' => $branch->address,
                'phone' => $branch->phone,
                'whatsapp' => $branch->whatsapp,
                'type' => $branch->type,
                'region' => $branch->region,
                'state' => $branch->province,
                'lat' => $branch->latitude,
                'lng' => $branch->longitude,
                'postalCode' => $branch->postal_code,
                'googleMapsUrl' => $branch->google_maps_url,
                'operatingHours' => $branch->operating_hours,
                'facilities' => $branch->facilities,
                'isHeadquarters' => $branch->is_headquarters,
            ]
        ]);
    }
}


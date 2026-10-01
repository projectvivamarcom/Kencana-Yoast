<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminProductController extends Controller
{
    // ─────────────────────────────────────────────
    // PRODUCT CATEGORIES
    // ─────────────────────────────────────────────

    /** GET /api/v1/admin/product-categories */
    public function indexCategories(Request $request): JsonResponse
    {
        $categories = ProductCategory::withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    /** POST /api/v1/admin/product-categories */
    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'slug'          => 'nullable|string|max:255|unique:product_categories,slug',
            'template_type' => 'required|in:structural-spec,roofing-visual,insulation-tech,decorative-door,general-page',
            'description'   => 'nullable|string',
            'icon'          => 'nullable|string|max:100',
            'sort_order'    => 'nullable|integer',
            'is_active'     => 'nullable|boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $category = ProductCategory::create($validated);

        return response()->json(['data' => $category->loadCount('products'), 'message' => 'Kategori berhasil dibuat'], 201);
    }

    /** GET /api/v1/admin/product-categories/{id} */
    public function showCategory(int $id): JsonResponse
    {
        $category = ProductCategory::withCount('products')->findOrFail($id);
        return response()->json(['data' => $category]);
    }

    /** PUT /api/v1/admin/product-categories/{id} */
    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = ProductCategory::findOrFail($id);

        $validated = $request->validate([
            'name'          => 'sometimes|required|string|max:255',
            'slug'          => 'sometimes|nullable|string|max:255|unique:product_categories,slug,' . $id,
            'template_type' => 'sometimes|required|in:structural-spec,roofing-visual,insulation-tech,decorative-door,general-page',
            'description'   => 'nullable|string',
            'icon'          => 'nullable|string|max:100',
            'sort_order'    => 'nullable|integer',
            'is_active'     => 'nullable|boolean',
        ]);

        $category->update($validated);

        return response()->json(['data' => $category->loadCount('products'), 'message' => 'Kategori berhasil diperbarui']);
    }

    /** DELETE /api/v1/admin/product-categories/{id} */
    public function destroyCategory(int $id): JsonResponse
    {
        $category = ProductCategory::withCount('products')->findOrFail($id);

        if ($category->products_count > 0) {
            return response()->json(['message' => 'Kategori tidak bisa dihapus karena masih memiliki produk.'], 422);
        }

        $category->delete();
        return response()->json(['message' => 'Kategori berhasil dihapus']);
    }

    // ─────────────────────────────────────────────
    // PRODUCTS
    // ─────────────────────────────────────────────

    /** GET /api/v1/admin/products */
    public function index(Request $request): JsonResponse
    {
        $query = Product::with('category');

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('tagline', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->filled('category_id')) {
            $query->where('product_category_id', $request->category_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $products = $query->orderBy('sort_order')->orderBy('name')->get();

        return response()->json(['data' => $products]);
    }

    /** POST /api/v1/admin/products */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_category_id' => 'required|exists:product_categories,id',
            'name'                => 'required|string|max:255',
            'slug'                => 'nullable|string|max:255|unique:products,slug',
            'tagline'             => 'nullable|string|max:500',
            'description'         => 'nullable|string',
            'hero_image'          => 'nullable|string',
            'thumbnail'           => 'nullable|string',
            'fields'              => 'nullable|array',
            'brochure_pdf'        => 'nullable|string',
            'spec_sheet_pdf'      => 'nullable|string',
            'seo_title'           => 'nullable|string|max:255',
            'meta_description'    => 'nullable|string|max:500',
            'og_image'            => 'nullable|string',
            'whatsapp_number'     => 'nullable|string|max:30',
            'whatsapp_message'    => 'nullable|string|max:500',
            'status'              => 'required|in:active,coming_soon,discontinued',
            'sort_order'          => 'nullable|integer',
        ]);

        $product = Product::create($validated);
        $product->load('category');

        return response()->json(['data' => $product, 'message' => 'Produk berhasil dibuat'], 201);
    }

    /** GET /api/v1/admin/products/{id} */
    public function show(int $id): JsonResponse
    {
        $product = Product::with('category')->findOrFail($id);
        return response()->json(['data' => $product]);
    }

    /** PUT /api/v1/admin/products/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'product_category_id' => 'sometimes|required|exists:product_categories,id',
            'name'                => 'sometimes|required|string|max:255',
            'slug'                => 'sometimes|nullable|string|max:255|unique:products,slug,' . $id,
            'tagline'             => 'nullable|string|max:500',
            'description'         => 'nullable|string',
            'hero_image'          => 'nullable|string',
            'thumbnail'           => 'nullable|string',
            'fields'              => 'nullable|array',
            'brochure_pdf'        => 'nullable|string',
            'spec_sheet_pdf'      => 'nullable|string',
            'seo_title'           => 'nullable|string|max:255',
            'meta_description'    => 'nullable|string|max:500',
            'og_image'            => 'nullable|string',
            'whatsapp_number'     => 'nullable|string|max:30',
            'whatsapp_message'    => 'nullable|string|max:500',
            'status'              => 'sometimes|required|in:active,coming_soon,discontinued',
            'sort_order'          => 'nullable|integer',
        ]);

        $product->update($validated);
        $product->load('category');

        return response()->json(['data' => $product, 'message' => 'Produk berhasil diperbarui']);
    }

    /** DELETE /api/v1/admin/products/{id} */
    public function destroy(int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();
        return response()->json(['message' => 'Produk berhasil dihapus']);
    }

    /** PATCH /api/v1/admin/products/{id}/toggle-status */
    public function toggleStatus(int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $statuses = ['active', 'coming_soon', 'discontinued'];
        $current  = array_search($product->status, $statuses);
        $product->status = $statuses[($current + 1) % count($statuses)];
        $product->save();

        return response()->json(['data' => $product, 'message' => 'Status diperbarui']);
    }

    // ─────────────────────────────────────────────
    // PUBLIC ENDPOINTS (for Nuxt frontend)
    // ─────────────────────────────────────────────

    /** GET /api/v1/public/product-categories */
    public function publicCategories(): JsonResponse
    {
        $categories = ProductCategory::where('is_active', true)
            ->withCount(['products' => fn($q) => $q->where('status', 'active')])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    /** GET /api/v1/public/products */
    public function publicIndex(Request $request): JsonResponse
    {
        $query = Product::with('category')
            ->where('status', 'active');

        if ($request->filled('category_slug')) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category_slug));
        }

        $products = $query->orderBy('sort_order')->orderBy('name')->get();

        return response()->json(['data' => $products]);
    }

    /** GET /api/v1/public/products/{slug} */
    public function publicShow(string $slug): JsonResponse
    {
        $product = Product::with('category')
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json(['data' => $product]);
    }
}

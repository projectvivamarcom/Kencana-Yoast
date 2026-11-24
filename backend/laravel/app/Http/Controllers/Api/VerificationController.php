<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    public function getProducts(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: data produk Kencana berhasil diambil.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
            'data' => [
                ['id' => 1, 'name' => 'Kencana Truss C75.75', 'category' => 'Rangka Atap'],
                ['id' => 2, 'name' => 'Genteng Metal Kencana', 'category' => 'Penutup Atap'],
            ]
        ]);
    }

    public function createProduct(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: produk baru berhasil dibuat.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
        ], 201);
    }

    public function getArticles(Request $request): JsonResponse
    {
        $articles = \App\Models\Article::latest('published_at')->get();
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: daftar artikel edukasi Kencana berhasil diambil.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
            'total' => $articles->count(),
            'data' => $articles
        ]);
    }

    public function createArticle(Request $request): JsonResponse
    {
        $data = $request->all();

        if (empty($data['title'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Judul artikel wajib diisi.'
            ], 422);
        }

        if (empty($data['slug'])) {
            $data['slug'] = \Illuminate\Support\Str::slug($data['title']);
        }

        // Ensure unique slug
        $baseSlug = $data['slug'];
        $count = 1;
        while (\App\Models\Article::where('slug', $data['slug'])->exists()) {
            $data['slug'] = "{$baseSlug}-{$count}";
            $count++;
        }

        $status = strtolower($data['status'] ?? 'published');
        $data['status'] = $status;

        if (empty($data['published_at']) && in_array($status, ['published', 'scheduled'])) {
            $data['published_at'] = now();
        }
        if (empty($data['date_published']) && !empty($data['published_at'])) {
            try {
                $dt = $data['published_at'] instanceof \DateTimeInterface 
                    ? $data['published_at'] 
                    : \Carbon\Carbon::parse($data['published_at']);
                $data['date_published'] = $dt->translatedFormat('d F Y');
            } catch (\Throwable $e) {
                $data['date_published'] = now()->translatedFormat('d F Y');
            }
        }
        if (empty($data['author'])) {
            $data['author'] = $request->user()?->name ?? 'Redaksi Kencana';
        }
        if (empty($data['read_time']) && !empty($data['content'])) {
            $wordCount = str_word_count(strip_tags($data['content']));
            $minutes = max(1, (int) ceil($wordCount / 200));
            $data['read_time'] = "{$minutes} menit";
        }

        if (empty($data['excerpt']) && !empty($data['content'])) {
            $clean = trim(preg_replace('/\s+/', ' ', strip_tags($data['content'])));
            $data['excerpt'] = \Illuminate\Support\Str::limit($clean, 160);
        }

        if (empty($data['image']) && !empty($data['og_image'])) {
            $data['image'] = $data['og_image'];
        }
        if (empty($data['og_image']) && !empty($data['image'])) {
            $data['og_image'] = $data['image'];
        }

        if (!empty($data['title_en']) && empty($data['translated_at'])) {
            $data['translated_at'] = now();
        }

        $article = \App\Models\Article::create($data);

        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: artikel baru berhasil dibuat dan disimpan ke database.',
            'user' => $request->user()?->name ?? 'Admin',
            'role' => ($request->user() && method_exists($request->user(), 'getRoleName')) ? $request->user()->getRoleName() : 'admin',
            'data' => $article
        ], 201);
    }

    public function getCareers(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: daftar lowongan karir Kencana berhasil diambil.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
            'data' => [
                ['id' => 1, 'title' => 'Structural Engineer - Steel Fabrication', 'status' => 'active'],
                ['id' => 2, 'title' => 'Digital Marketing & SEO Specialist', 'status' => 'active'],
            ]
        ]);
    }

    public function createCareer(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: lowongan karir baru berhasil dibuat.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
        ], 201);
    }

    public function getSettings(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Akses diizinkan: pengaturan sistem berhasil diambil.',
            'user' => $request->user()->name,
            'role' => $request->user()->getRoleName(),
        ]);
    }
}

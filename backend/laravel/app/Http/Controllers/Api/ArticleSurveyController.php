<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleSurveyResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ArticleSurveyController extends Controller
{
    /**
     * Store a public reader questionnaire submission for a published article.
     */
    public function store(Request $request, string $slug): JsonResponse
    {
        $validated = $request->validate([
            'reading_purpose' => ['required', 'string', Rule::in(ArticleSurveyResponse::Q1_OPTIONS)],
            'article_relevance' => ['required', 'string', Rule::in(ArticleSurveyResponse::Q2_OPTIONS)],
            'selected_option' => ['required', 'string', Rule::in(ArticleSurveyResponse::OPTIONS)],
            'suggestion' => ['nullable', 'string', 'max:500'],
            'device_id' => ['nullable', 'string', 'max:64'],
            'article_title' => ['nullable', 'string', 'max:255'],
        ]);

        $aliases = [
            'sni-bmt-tct' => 'cara-mengukur-ketebalan-baja-ringan-yang-benar',
        ];
        $targetSlug = $aliases[$slug] ?? $slug;

        $article = Article::where('slug', $targetSlug)
            ->orWhere('slug', $slug)
            ->orWhere('canonical_url', $slug)
            ->orWhere('canonical_url', '/' . $slug)
            ->orWhere('canonical_url', '/articles/' . $slug)
            ->orWhere('canonical_url', '/berita/' . $slug)
            ->first();

        if ($article && in_array(strtolower((string) $article->status), ['draft', 'archived'], true)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kuisioner hanya tersedia untuk artikel yang sudah terbit.',
            ], 422);
        }

        $resolvedSlug = $article?->slug ?: $targetSlug;
        $resolvedTitle = $article?->title ?: trim((string) ($validated['article_title'] ?? '')) ?: $resolvedSlug;
        $cleanSuggestion = trim((string) ($validated['suggestion'] ?? ''));

        $ipHash = hash('sha256', ($request->ip() ?: '') . config('app.key', 'kencana-salt'));
        $deviceId = trim((string) ($validated['device_id'] ?? ''));
        if ($deviceId === '' || strlen($deviceId) < 8) {
            $deviceId = 'kcn_ip_' . substr($ipHash, 0, 16);
        }

        // Prevent accidental duplicate double-submit within 10 seconds
        $recentDuplicate = ArticleSurveyResponse::where('article_slug', $resolvedSlug)
            ->where('device_id', $deviceId)
            ->where('reading_purpose', $validated['reading_purpose'])
            ->where('article_relevance', $validated['article_relevance'])
            ->where('selected_option', $validated['selected_option'])
            ->where('submitted_at', '>=', now()->subSeconds(10))
            ->first();

        if ($recentDuplicate) {
            return response()->json([
                'status' => 'success',
                'message' => 'Terima kasih atas masukan Anda!',
                'data' => $this->serializeResponse($recentDuplicate),
            ]);
        }

        $response = ArticleSurveyResponse::create([
            'article_id' => $article?->id,
            'article_slug' => $resolvedSlug,
            'article_title' => $resolvedTitle,
            'question' => ArticleSurveyResponse::QUESTION,
            'reading_purpose' => $validated['reading_purpose'],
            'article_relevance' => $validated['article_relevance'],
            'selected_option' => $validated['selected_option'],
            'suggestion' => $cleanSuggestion !== '' ? $cleanSuggestion : null,
            'device_id' => $deviceId,
            'ip_hash' => $ipHash,
            'submitted_at' => now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Terima kasih atas masukan Anda!',
            'data' => $this->serializeResponse($response),
        ], 201);
    }

    /**
     * Get aggregated questionnaire summary and responses for Admin Articles section.
     */
    public function index(Request $request): JsonResponse
    {
        $baseQuery = ArticleSurveyResponse::query();

        if ($request->filled('article_id')) {
            $articleId = (int) $request->input('article_id');
            $article = Article::find($articleId);
            $baseQuery->where(function ($q) use ($articleId, $article) {
                $q->where('article_id', $articleId);
                if ($article) {
                    $q->orWhere('article_slug', $article->slug);
                }
            });
        }

        if ($request->filled('article_slug')) {
            $baseQuery->where('article_slug', $request->input('article_slug'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $baseQuery->where(function ($q) use ($search) {
                $q->where('article_title', 'like', "%{$search}%")
                  ->orWhere('article_slug', 'like', "%{$search}%")
                  ->orWhere('reading_purpose', 'like', "%{$search}%")
                  ->orWhere('article_relevance', 'like', "%{$search}%")
                  ->orWhere('selected_option', 'like', "%{$search}%")
                  ->orWhere('suggestion', 'like', "%{$search}%");
            });
        }

        $totalInScope = (clone $baseQuery)->count();
        $breakdown = $this->buildBreakdown(clone $baseQuery, 'selected_option', ArticleSurveyResponse::OPTIONS, $totalInScope);
        $purposeBreakdown = $this->buildBreakdown(clone $baseQuery, 'reading_purpose', ArticleSurveyResponse::Q1_OPTIONS, $totalInScope);
        $relevanceBreakdown = $this->buildBreakdown(clone $baseQuery, 'article_relevance', ArticleSurveyResponse::Q2_OPTIONS, $totalInScope);

        $listQuery = (clone $baseQuery)->with('article:id,title,slug');
        if ($request->filled('option') && $request->input('option') !== 'all') {
            $listQuery->where('selected_option', $request->input('option'));
        }
        if ($request->filled('reading_purpose') && $request->input('reading_purpose') !== 'all') {
            $listQuery->where('reading_purpose', $request->input('reading_purpose'));
        }
        if ($request->filled('article_relevance') && $request->input('article_relevance') !== 'all') {
            $listQuery->where('article_relevance', $request->input('article_relevance'));
        }

        $perPage = max(5, min(100, (int) $request->input('per_page', 20)));
        $paginated = $listQuery->orderByDesc('submitted_at')->orderByDesc('id')->paginate($perPage);

        $responses = collect($paginated->items())->map(fn (ArticleSurveyResponse $item) => $this->serializeResponse($item))->values();

        // Top articles summary
        $topArticlesRaw = (clone $baseQuery)
            ->select(
                'article_id',
                'article_slug',
                DB::raw('MAX(article_title) as article_title'),
                DB::raw('COUNT(*) as total_responses')
            )
            ->groupBy('article_id', 'article_slug')
            ->orderByDesc('total_responses')
            ->limit(10)
            ->get();

        $topArticles = $topArticlesRaw->map(function ($row) {
            $topOptionRow = ArticleSurveyResponse::where('article_slug', $row->article_slug)
                ->select('selected_option', DB::raw('COUNT(*) as cnt'))
                ->groupBy('selected_option')
                ->orderByDesc('cnt')
                ->first();

            return [
                'article_id' => $row->article_id,
                'article_slug' => $row->article_slug,
                'article_title' => $row->article_title ?: $row->article_slug,
                'total_responses' => (int) $row->total_responses,
                'top_option' => $topOptionRow?->selected_option,
            ];
        })->values();

        return response()->json([
            'status' => 'success',
            'data' => [
                'question' => ArticleSurveyResponse::QUESTION,
                'options' => ArticleSurveyResponse::OPTIONS,
                'questions' => [
                    'q1' => ArticleSurveyResponse::Q1_QUESTION,
                    'q2' => ArticleSurveyResponse::Q2_QUESTION,
                    'q3' => ArticleSurveyResponse::QUESTION,
                    'q4' => ArticleSurveyResponse::Q4_QUESTION,
                ],
                'q1_options' => ArticleSurveyResponse::Q1_OPTIONS,
                'q2_options' => ArticleSurveyResponse::Q2_OPTIONS,
                'total_responses' => $totalInScope,
                'purpose_breakdown' => $purposeBreakdown,
                'relevance_breakdown' => $relevanceBreakdown,
                'breakdown' => $breakdown,
                'top_articles' => $topArticles,
                'responses' => $responses,
                'pagination' => [
                    'current_page' => $paginated->currentPage(),
                    'last_page' => $paginated->lastPage(),
                    'per_page' => $paginated->perPage(),
                    'total' => $paginated->total(),
                ],
            ],
        ]);
    }

    /**
     * Get questionnaire results for a single article.
     */
    public function showByArticle(int $id): JsonResponse
    {
        $article = Article::findOrFail($id);

        $query = ArticleSurveyResponse::where(function ($q) use ($article) {
            $q->where('article_id', $article->id)
              ->orWhere('article_slug', $article->slug);
        });

        $total = (clone $query)->count();
        $purposeBreakdown = $this->buildBreakdown(clone $query, 'reading_purpose', ArticleSurveyResponse::Q1_OPTIONS, $total);
        $relevanceBreakdown = $this->buildBreakdown(clone $query, 'article_relevance', ArticleSurveyResponse::Q2_OPTIONS, $total);
        $breakdown = $this->buildBreakdown(clone $query, 'selected_option', ArticleSurveyResponse::OPTIONS, $total);

        $recent = (clone $query)
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->limit(50)
            ->get()
            ->map(function (ArticleSurveyResponse $item) use ($article) {
                $serialized = $this->serializeResponse($item);
                $serialized['article_id'] = $item->article_id ?? $article->id;
                $serialized['article_title'] = $article->title;
                return $serialized;
            })->values();

        return response()->json([
            'status' => 'success',
            'data' => [
                'question' => ArticleSurveyResponse::QUESTION,
                'options' => ArticleSurveyResponse::OPTIONS,
                'questions' => [
                    'q1' => ArticleSurveyResponse::Q1_QUESTION,
                    'q2' => ArticleSurveyResponse::Q2_QUESTION,
                    'q3' => ArticleSurveyResponse::QUESTION,
                    'q4' => ArticleSurveyResponse::Q4_QUESTION,
                ],
                'article' => [
                    'id' => $article->id,
                    'title' => $article->title,
                    'slug' => $article->slug,
                ],
                'total_responses' => $total,
                'purpose_breakdown' => $purposeBreakdown,
                'relevance_breakdown' => $relevanceBreakdown,
                'breakdown' => $breakdown,
                'responses' => $recent,
            ],
        ]);
    }

    private function serializeResponse(ArticleSurveyResponse $item): array
    {
        return [
            'id' => $item->id,
            'article_id' => $item->article_id,
            'article_slug' => $item->article_slug,
            'article_title' => $item->relationLoaded('article') && $item->article
                ? $item->article->title
                : ($item->article_title ?: $item->article_slug),
            'reading_purpose' => $item->reading_purpose,
            'article_relevance' => $item->article_relevance,
            'selected_option' => $item->selected_option,
            'suggestion' => $item->suggestion,
            'submitted_at' => $item->submitted_at?->toIso8601String(),
        ];
    }

    /**
     * Build ordered breakdown counts and percentages for a given column and option list.
     */
    private function buildBreakdown($query, string $column, array $options, int $total): array
    {
        $counts = $query
            ->whereNotNull($column)
            ->select($column, DB::raw('COUNT(*) as total'))
            ->groupBy($column)
            ->pluck('total', $column);

        $result = [];
        foreach ($options as $option) {
            $count = (int) ($counts[$option] ?? 0);
            $percentage = $total > 0 ? round(($count / $total) * 100, 1) : 0.0;
            $result[] = [
                'option' => $option,
                'count' => $count,
                'percentage' => $percentage,
            ];
        }

        return $result;
    }
}

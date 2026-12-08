<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleReviewComment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ArticleReviewCommentController extends Controller
{
    /**
     * List review comment threads for an article (Admin Portal only).
     */
    public function index(int $articleId): JsonResponse
    {
        Article::findOrFail($articleId);

        $threads = ArticleReviewComment::with([
            'user:id,name,email',
            'resolver:id,name',
            'replies.user:id,name,email',
        ])
            ->where('article_id', $articleId)
            ->whereNull('parent_id')
            ->orderByRaw("CASE WHEN status = 'open' THEN 0 ELSE 1 END ASC")
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $openCount = $threads->where('status', 'open')->count();
        $resolvedCount = $threads->where('status', 'resolved')->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'threads' => $threads->map(fn (ArticleReviewComment $c) => $this->serializeThread($c))->values(),
                'open_count' => $openCount,
                'resolved_count' => $resolvedCount,
                'total_count' => $threads->count(),
            ],
        ]);
    }

    /**
     * Create a new root review comment or reply inside a thread.
     */
    public function store(Request $request, int $articleId): JsonResponse
    {
        Article::findOrFail($articleId);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
            'parent_id' => ['nullable', 'integer'],
            'locale' => ['nullable', 'string', Rule::in(['id', 'en'])],
            'quote_text' => ['nullable', 'string', 'max:1000'],
            'marker_id' => ['nullable', 'string', 'max:64'],
        ]);

        $parentId = $validated['parent_id'] ?? null;
        if ($parentId) {
            $parent = ArticleReviewComment::where('article_id', $articleId)
                ->whereNull('parent_id')
                ->findOrFail($parentId);
            $parentId = $parent->id;
        }

        $user = $request->user();
        $comment = ArticleReviewComment::create([
            'article_id' => $articleId,
            'parent_id' => $parentId,
            'user_id' => $user?->id,
            'author_name' => $user?->name ?: 'Admin',
            'locale' => $parentId ? ($parent->locale ?? 'id') : ($validated['locale'] ?? 'id'),
            'quote_text' => $parentId ? null : (isset($validated['quote_text']) ? trim($validated['quote_text']) ?: null : null),
            'marker_id' => $parentId ? null : (isset($validated['marker_id']) ? trim($validated['marker_id']) ?: null : null),
            'body' => trim($validated['body']),
            'status' => 'open',
        ]);

        $target = $parentId
            ? ArticleReviewComment::with(['user:id,name,email', 'resolver:id,name', 'replies.user:id,name,email'])->findOrFail($parentId)
            : $comment->load(['user:id,name,email', 'resolver:id,name', 'replies.user:id,name,email']);

        return response()->json([
            'status' => 'success',
            'message' => $parentId ? 'Balasan komentar ditambahkan.' : 'Komentar review berhasil ditambahkan.',
            'data' => $this->serializeThread($target),
        ], 201);
    }

    /**
     * Update a comment body or resolve/reopen a review thread.
     */
    public function update(Request $request, int $articleId, int $commentId): JsonResponse
    {
        $comment = ArticleReviewComment::where('article_id', $articleId)->findOrFail($commentId);

        $validated = $request->validate([
            'body' => ['sometimes', 'required', 'string', 'max:5000'],
            'status' => ['sometimes', 'string', Rule::in(['open', 'resolved'])],
        ]);

        if (array_key_exists('body', $validated)) {
            $comment->body = trim($validated['body']);
        }

        if (array_key_exists('status', $validated)) {
            $comment->status = $validated['status'];
            if ($validated['status'] === 'resolved') {
                $comment->resolved_by = $request->user()?->id;
                $comment->resolved_at = now();
            } else {
                $comment->resolved_by = null;
                $comment->resolved_at = null;
            }
        }

        $comment->save();
        $comment->load(['user:id,name,email', 'resolver:id,name', 'replies.user:id,name,email']);

        return response()->json([
            'status' => 'success',
            'message' => 'Komentar review diperbarui.',
            'data' => $this->serializeThread($comment),
        ]);
    }

    /**
     * Delete a comment (or entire thread if root).
     */
    public function destroy(int $articleId, int $commentId): JsonResponse
    {
        $comment = ArticleReviewComment::where('article_id', $articleId)->findOrFail($commentId);
        $markerId = $comment->marker_id;
        $comment->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Komentar berhasil dihapus.',
            'data' => [
                'deleted_id' => $commentId,
                'marker_id' => $markerId,
            ],
        ]);
    }

    private function serializeThread(ArticleReviewComment $comment): array
    {
        return [
            'id' => $comment->id,
            'article_id' => $comment->article_id,
            'parent_id' => $comment->parent_id,
            'user_id' => $comment->user_id,
            'author_name' => $comment->user?->name ?: $comment->author_name,
            'locale' => $comment->locale,
            'quote_text' => $comment->quote_text,
            'marker_id' => $comment->marker_id,
            'body' => $comment->body,
            'status' => $comment->status,
            'resolved_by_name' => $comment->resolver?->name,
            'resolved_at' => $comment->resolved_at?->toIso8601String(),
            'created_at' => $comment->created_at?->toIso8601String(),
            'updated_at' => $comment->updated_at?->toIso8601String(),
            'replies' => $comment->relationLoaded('replies')
                ? $comment->replies->map(fn (ArticleReviewComment $r) => [
                    'id' => $r->id,
                    'parent_id' => $r->parent_id,
                    'user_id' => $r->user_id,
                    'author_name' => $r->user?->name ?: $r->author_name,
                    'body' => $r->body,
                    'created_at' => $r->created_at?->toIso8601String(),
                ])->values()->all()
                : [],
        ];
    }
}

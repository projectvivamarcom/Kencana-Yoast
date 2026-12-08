<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ArticleReviewComment extends Model
{
    use HasFactory;

    protected $fillable = [
        'article_id',
        'parent_id',
        'user_id',
        'author_name',
        'locale',
        'quote_text',
        'marker_id',
        'body',
        'status',
        'resolved_by',
        'resolved_at',
    ];

    protected $casts = [
        'article_id' => 'integer',
        'parent_id' => 'integer',
        'user_id' => 'integer',
        'resolved_by' => 'integer',
        'resolved_at' => 'datetime',
    ];

    public function article(): BelongsTo
    {
        return $this->belongsTo(Article::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(ArticleReviewComment::class, 'parent_id');
    }

    public function replies(): HasMany
    {
        return $this->hasMany(ArticleReviewComment::class, 'parent_id')
            ->orderBy('created_at', 'asc')
            ->orderBy('id', 'asc');
    }
}

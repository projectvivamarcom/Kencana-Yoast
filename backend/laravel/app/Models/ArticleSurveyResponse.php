<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ArticleSurveyResponse extends Model
{
    use HasFactory;

    public const Q1_QUESTION = 'Apa tujuan utama Anda membaca artikel KENCANA?';

    public const Q1_OPTIONS = [
        'Menambah wawasan dan pengetahuan',
        'Mencari solusi untuk kebutuhan konstruksi',
        'Membandingkan material bangunan',
        'Mencari inspirasi desain dan arsitektur',
        'Mencari informasi produk KENCANA',
    ];

    public const Q2_QUESTION = 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?';

    public const Q2_OPTIONS = [
        'Sangat relevan',
        'Cukup relevan',
        'Kurang relevan',
        'Tidak relevan',
    ];

    public const QUESTION = 'Informasi apa yang ingin Anda temukan lebih banyak di website KENCANA?';

    public const OPTIONS = [
        'Informasi teknis dan spesifikasi material',
        'Tips konstruksi dan renovasi',
        'Inspirasi arsitektur dan desain bangunan',
        'Perbandingan material bangunan',
        'Studi kasus dan proyek konstruksi',
        'Informasi produk dan aplikasinya',
    ];

    public const Q4_QUESTION = 'Apa saran atau topik yang ingin Anda lihat dalam artikel KENCANA berikutnya?';

    protected $fillable = [
        'article_id',
        'article_slug',
        'article_title',
        'question',
        'reading_purpose',
        'article_relevance',
        'selected_option',
        'suggestion',
        'device_id',
        'ip_hash',
        'submitted_at',
    ];

    protected $hidden = [
        'ip_hash',
        'device_id',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
        ];
    }

    public function article(): BelongsTo
    {
        return $this->belongsTo(Article::class);
    }
}

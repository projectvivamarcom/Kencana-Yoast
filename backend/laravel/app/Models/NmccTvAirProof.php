<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccTvAirProof extends Model
{
    protected $table = 'nmcc_tv_air_proofs';
    protected $fillable = ['tv_record_id', 'air_date', 'air_time', 'duration_seconds', 'proof_file', 'notes', 'uploaded_by'];
    protected $casts = ['air_date' => 'date', 'duration_seconds' => 'integer'];

    public function tvRecord(): BelongsTo { return $this->belongsTo(NmccTvRecord::class, 'tv_record_id'); }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}

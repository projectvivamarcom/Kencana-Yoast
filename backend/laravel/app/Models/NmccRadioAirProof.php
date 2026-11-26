<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccRadioAirProof extends Model
{
    protected $table = 'nmcc_radio_air_proofs';
    protected $fillable = ['radio_record_id', 'air_date', 'air_time', 'duration_seconds', 'proof_file', 'notes', 'uploaded_by'];
    protected $casts = ['air_date' => 'date', 'duration_seconds' => 'integer'];

    public function radioRecord(): BelongsTo { return $this->belongsTo(NmccRadioRecord::class, 'radio_record_id'); }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}

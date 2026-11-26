<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccBranchBusinessMetric extends Model
{
    protected $table = 'nmcc_branch_business_metrics';

    protected $fillable = [
        'branch_id',
        'period',
        'year',
        'month',
        'revenue_amount',
        'transaction_count',
        'new_customers_count',
        'baseline_revenue',
        'growth_rate_pct',
        'benchmark_branch_id',
        'program_uplift_pct',
        'media_investment_amount',
        'quadrant_recommendation',
        'created_by',
    ];

    protected $casts = [
        'revenue_amount'          => 'decimal:2',
        'baseline_revenue'        => 'decimal:2',
        'growth_rate_pct'         => 'decimal:2',
        'program_uplift_pct'      => 'decimal:2',
        'media_investment_amount' => 'decimal:2',
        'transaction_count'       => 'integer',
        'new_customers_count'     => 'integer',
        'year'                    => 'integer',
        'month'                   => 'integer',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id');
    }

    public function benchmarkBranch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'benchmark_branch_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Tentukan kuadran rekomendasi matriks 2x2:
     * - Expand: Growth tinggi, Biaya rendah
     * - Maintain / Optimize: Investasi sejalan growth
     * - Cek Gap: Investasi & growth sama-sama rendah
     * - Rotate / Renegotiate / Stop: Biaya tinggi, growth rendah
     */
    public static function determineQuadrant(float $growth, float $investment, float $medianGrowth, float $medianInvestment): string
    {
        if ($growth >= $medianGrowth && $investment < $medianInvestment) {
            return 'Expand';
        } elseif ($growth >= $medianGrowth && $investment >= $medianInvestment) {
            return 'Maintain';
        } elseif ($growth < $medianGrowth && $investment < $medianInvestment) {
            return 'Optimize';
        } else {
            return 'Evaluate'; // Biaya tinggi, growth rendah (Rotate / Renegotiate / Stop)
        }
    }
}

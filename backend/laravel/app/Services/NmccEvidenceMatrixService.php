<?php

namespace App\Services;

use App\Models\NmccContract;
use App\Models\NmccMediaDocument;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvRecord;

class NmccEvidenceMatrixService
{
    /**
     * Matriks Bukti Wajib per Jenis Media (BRD v1.3 Bagian 4.9).
     */
    public const MATRIX = [
        'ooh_billboard' => [
            'label'    => 'OOH - Billboard',
            'required' => [
                'contract_or_po' => 'Kontrak / PO',
                'foto_pasang'    => 'Foto Pemasangan',
                'izin_reklame'   => 'Izin Reklame',
            ],
        ],
        'ooh_shop_sign' => [
            'label'    => 'OOH - Shop Sign',
            'required' => [
                'contract_sewa'    => 'Kontrak Sewa',
                'bukti_bayar_toko' => 'Bukti Pembayaran ke Toko',
                'foto_pasang'      => 'Foto Pemasangan',
            ],
        ],
        'ooh_pnt' => [
            'label'    => 'OOH - PNT',
            'required' => [
                'persetujuan_toko'  => 'Persetujuan Pemilik Toko',
                'foto_before_after' => 'Foto Before-After',
                'hasil_qc'          => 'Hasil QC',
            ],
        ],
        'tv' => [
            'label'    => 'TV',
            'required' => [
                'contract_or_po' => 'Kontrak / PO',
                'log_tayang'     => 'Log Tayang',
            ],
        ],
        'radio' => [
            'label'    => 'Radio',
            'required' => [
                'contract_or_po' => 'Kontrak / PO',
                'log_siaran'     => 'Log Siaran',
            ],
        ],
        'portal' => [
            'label'    => 'Portal Online',
            'required' => [
                'url_publikasi'        => 'URL Publikasi',
                'screenshot_publikasi' => 'Screenshot Publikasi',
            ],
        ],
        'budget_contract' => [
            'label'    => 'Budget & Contract',
            'required' => [
                'po'      => 'Dokumen PO',
                'invoice' => 'Invoice Actual',
            ],
        ],
    ];

    /**
     * Evaluate completeness across all active/finished P0 records according to Matriks Bukti Wajib 4.9.
     */
    public function evaluateAll(?int $branchId = null, ?int $campaignId = null): array
    {
        $centralDocs = NmccMediaDocument::all()->groupBy(fn($d) => $d->module . ':' . $d->record_id);
        $records = [];

        // 1. OOH (Billboard & Shop Sign)
        $oohItems = NmccOohPlacement::with(['branch', 'documents'])
            ->whereIn('status', ['active', 'expired'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($oohItems as $ooh) {
            $isShopSign = $ooh->ooh_sub_type === 'shop_sign';
            $matrixKey = $isShopSign ? 'ooh_shop_sign' : 'ooh_billboard';
            $legacyTypes = $ooh->documents->pluck('type')->all();
            $cDocs = $centralDocs->get('ooh:' . $ooh->id, collect());
            $centralTypes = $cDocs->pluck('doc_type')->all();
            $allTypes = array_unique(array_merge($legacyTypes, $centralTypes));

            if ($isShopSign) {
                $present = [
                    'contract_sewa'    => in_array('contract', $allTypes) || in_array('contract_sewa', $allTypes),
                    'bukti_bayar_toko' => in_array('invoice', $allTypes) || in_array('bukti_bayar', $allTypes) || in_array('bukti_bayar_toko', $allTypes),
                    'foto_pasang'      => !empty($ooh->installation_photo) || in_array('foto_pasang', $allTypes),
                ];
            } else {
                $present = [
                    'contract_or_po' => in_array('contract', $allTypes) || in_array('po', $allTypes) || !empty($ooh->po_number),
                    'foto_pasang'    => !empty($ooh->installation_photo) || in_array('foto_pasang', $allTypes),
                    'izin_reklame'   => in_array('izin_reklame', $allTypes) || !empty($ooh->permit_number),
                ];
            }

            $records[] = $this->buildRecordEvaluation(
                'ooh',
                $ooh->id,
                $ooh->ooh_code,
                $ooh->location_name,
                $matrixKey,
                $ooh->branch?->name ?? 'Nasional',
                $ooh->status,
                $present,
                $ooh->updated_at
            );
        }

        // 2. OOH - PNT
        $pntItems = NmccPntItem::with(['branch', 'documents'])
            ->whereIn('status', ['installed', 'qc_check', 'qc_passed', 'active', 'warranty'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($pntItems as $pnt) {
            $legacyTypes = $pnt->documents->pluck('type')->all();
            $cDocs = $centralDocs->get('pnt:' . $pnt->id, collect());
            $allTypes = array_unique(array_merge($legacyTypes, $cDocs->pluck('doc_type')->all()));

            $present = [
                'persetujuan_toko'  => !empty($pnt->store_owner_agreement_proof) || in_array('agreement_toko', $allTypes),
                'foto_before_after' => in_array('foto_instalasi', $allTypes) || in_array('foto_before_after', $allTypes),
                'hasil_qc'          => in_array('qc_foto', $allTypes) || in_array('hasil_qc', $allTypes) || !empty($pnt->qc_date),
            ];

            $records[] = $this->buildRecordEvaluation(
                'pnt',
                $pnt->id,
                $pnt->pnt_code,
                $pnt->store_name,
                'ooh_pnt',
                $pnt->branch?->name ?? '-',
                $pnt->status,
                $present,
                $pnt->updated_at
            );
        }

        // 3. TV
        $tvItems = NmccTvRecord::with(['branch', 'airProofs'])
            ->whereIn('status', ['active', 'completed'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($tvItems as $tv) {
            $cDocs = $centralDocs->get('tv:' . $tv->id, collect())->pluck('doc_type')->all();
            $present = [
                'contract_or_po' => !empty($tv->contract_file) || in_array('contract', $cDocs) || in_array('po', $cDocs),
                'log_tayang'     => $tv->airProofs->count() > 0 || in_array('log_tayang', $cDocs),
            ];

            $records[] = $this->buildRecordEvaluation(
                'tv',
                $tv->id,
                $tv->tv_code,
                $tv->station_name . ($tv->program_name ? " ({$tv->program_name})" : ''),
                'tv',
                $tv->branch?->name ?? 'Nasional',
                $tv->status,
                $present,
                $tv->updated_at
            );
        }

        // 4. Radio
        $radioItems = NmccRadioRecord::with(['branch', 'airProofs'])
            ->whereIn('status', ['active', 'completed'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($radioItems as $radio) {
            $cDocs = $centralDocs->get('radio:' . $radio->id, collect())->pluck('doc_type')->all();
            $present = [
                'contract_or_po' => !empty($radio->contract_file) || in_array('contract', $cDocs) || in_array('po', $cDocs),
                'log_siaran'     => $radio->airProofs->count() > 0 || in_array('log_siaran', $cDocs),
            ];

            $records[] = $this->buildRecordEvaluation(
                'radio',
                $radio->id,
                $radio->radio_code,
                $radio->station_name . ($radio->program_name ? " ({$radio->program_name})" : ''),
                'radio',
                $radio->branch?->name ?? 'Nasional',
                $radio->status,
                $present,
                $radio->updated_at
            );
        }

        // 5. Portal Online (Berbayar)
        $portalItems = NmccPortalPublication::with(['branch'])
            ->where('status', 'published')
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($portalItems as $portal) {
            $cDocs = $centralDocs->get('portal:' . $portal->id, collect())->pluck('doc_type')->all();
            $present = [
                'url_publikasi'        => !empty($portal->article_url),
                'screenshot_publikasi' => !empty($portal->proof_screenshot) || in_array('screenshot', $cDocs),
            ];

            $records[] = $this->buildRecordEvaluation(
                'portal',
                $portal->id,
                $portal->portal_code,
                $portal->portal_name . ($portal->article_title ? " - {$portal->article_title}" : ''),
                'portal',
                $portal->branch?->name ?? 'Nasional',
                $portal->status,
                $present,
                $portal->updated_at
            );
        }

        // 6. Budget & Contract (PO & Invoice untuk nilai actual)
        $contracts = NmccContract::with(['branch', 'documents'])
            ->whereIn('status', ['active', 'expired'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->get();

        foreach ($contracts as $c) {
            $legacyTypes = $c->documents->pluck('type')->all();
            $cDocs = $centralDocs->get('contract:' . $c->id, collect())->pluck('doc_type')->all();
            $allTypes = array_unique(array_merge($legacyTypes, $cDocs));

            $present = [
                'po'      => !empty($c->po_number) || !empty($c->po_file) || in_array('po', $allTypes),
                'invoice' => in_array('invoice', $allTypes),
            ];

            $records[] = $this->buildRecordEvaluation(
                'contract',
                $c->id,
                $c->contract_code,
                $c->contract_title ?: $c->contract_code,
                'budget_contract',
                $c->branch?->name ?? 'Nasional',
                $c->status,
                $present,
                $c->updated_at
            );
        }

        $total = count($records);
        $complete = count(array_filter($records, fn($r) => $r['is_complete']));
        $incomplete = $total - $complete;
        $pct = $total > 0 ? round(($complete / $total) * 100, 1) : 100.0;

        return [
            'matrix_definition'         => self::MATRIX,
            'total_records'             => $total,
            'complete_records'          => $complete,
            'incomplete_records'        => $incomplete,
            'evidence_completeness_pct' => $pct,
            'records'                   => $records,
        ];
    }

    private function buildRecordEvaluation(
        string $module,
        int $recordId,
        string $code,
        string $title,
        string $matrixKey,
        string $branchName,
        string $status,
        array $presentMap,
        $updatedAt
    ): array {
        $matrixDef = self::MATRIX[$matrixKey];
        $requiredItems = $matrixDef['required'];
        $missing = [];
        $fulfilled = [];

        foreach ($requiredItems as $key => $label) {
            if (!empty($presentMap[$key])) {
                $fulfilled[] = ['key' => $key, 'label' => $label];
            } else {
                $missing[] = ['key' => $key, 'label' => $label];
            }
        }

        $isComplete = count($missing) === 0;

        return [
            'module'          => $module,
            'record_id'       => $recordId,
            'code'            => $code,
            'title'           => $title,
            'matrix_type'     => $matrixKey,
            'matrix_label'    => $matrixDef['label'],
            'branch_name'     => $branchName,
            'status'          => $status,
            'is_complete'     => $isComplete,
            'badge_label'     => $isComplete ? 'Bukti Lengkap' : 'Bukti Belum Lengkap',
            'required_count'  => count($requiredItems),
            'fulfilled_count' => count($fulfilled),
            'fulfilled'       => $fulfilled,
            'missing'         => $missing,
            'updated_at'      => $updatedAt?->toISOString(),
        ];
    }
}

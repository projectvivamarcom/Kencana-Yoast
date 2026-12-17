<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EstimationHistory;
use App\Models\Subscriber;
use App\Mail\EstimationQuotationMail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminEstimationController extends Controller
{
    /**
     * Build base query with all common filters (search, type, status, source, date range, selected ids).
     */
    protected function buildFilteredQuery(Request $request)
    {
        $query = EstimationHistory::with([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ]);

        // Specific IDs (e.g. from checkbox selection)
        if ($ids = $request->input('ids')) {
            $idList = is_array($ids) ? $ids : explode(',', (string) $ids);
            $cleanIds = array_filter(array_map('intval', $idList));
            if (!empty($cleanIds)) {
                $query->whereIn('id', $cleanIds);
            }
        }

        // Search query (search across name, phone, email, title, notes, and ticket ID)
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('notes', 'like', "%{$search}%")
                  ->orWhere('calculation_type', 'like', "%{$search}%")
                  ->orWhere('contact_status', 'like', "%{$search}%")
                  ->orWhere('sp_number', 'like', "%{$search}%");

                // Search by Ticket Code (e.g. EST-00024 or 24)
                if (preg_match('/(?:EST-)?(\d+)/i', $search, $matches)) {
                    $q->orWhere('id', (int) $matches[1]);
                }

                $q->orWhereHas('user', function ($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                       ->orWhere('username', 'like', "%{$search}%")
                       ->orWhere('email', 'like', "%{$search}%")
                       ->orWhere('phone', 'like', "%{$search}%");
                });
            });
        }

        // Filter by calculation type
        if ($type = $request->input('calculation_type')) {
            if ($type !== 'all') {
                $query->where('calculation_type', $type);
            }
        }

        // Filter by contact status
        if ($contactStatus = $request->input('contact_status')) {
            if ($contactStatus !== 'all') {
                if ($contactStatus === 'pending') {
                    $query->where(function ($q) {
                        $q->where('contact_status', 'pending')
                          ->orWhereNull('contact_status');
                    });
                } else {
                    $query->where('contact_status', $contactStatus);
                }
            }
        }

        // Filter by source (e.g. Website, Billboard, Instagram, TikTok, etc.)
        if ($source = $request->input('source')) {
            if ($source !== 'all') {
                $query->where(function ($q) use ($source) {
                    $q->where('inputs->source', 'like', "%{$source}%")
                      ->orWhere('notes', 'like', "%{$source}%");
                });
            }
        }

        // Filter by Date (Presets or custom Date Range)
        $preset = $request->input('date_preset');
        if ($preset === 'today') {
            $query->whereDate('created_at', now()->toDateString());
        } elseif ($preset === 'yesterday') {
            $query->whereDate('created_at', now()->subDay()->toDateString());
        } elseif ($preset === 'this_week') {
            $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($preset === 'this_month') {
            $query->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()]);
        } elseif ($preset === 'last_30_days') {
            $query->whereDate('created_at', '>=', now()->subDays(30)->toDateString());
        } else {
            if ($dateFrom = $request->input('date_from')) {
                $query->whereDate('created_at', '>=', $dateFrom);
            }
            if ($dateTo = $request->input('date_to')) {
                $query->whereDate('created_at', '<=', $dateTo);
            }
        }

        return $query;
    }

    /**
     * Export estimations/leads to CSV stream or JSON for Excel (.xlsx) generator.
     */
    public function export(Request $request)
    {
        $query = $this->buildFilteredQuery($request);

        if ($request->input('format') === 'csv') {
            return $this->exportCsvStream($query);
        }

        // Return all records for client-side Excel (.xlsx) generation
        $items = $query->latest()->limit(5000)->get();

        return response()->json([
            'status' => 'success',
            'count' => $items->count(),
            'data' => $items,
        ]);
    }

    /**
     * Stream CSV formatted for Microsoft Excel with UTF-8 BOM and sep=,.
     */
    protected function exportCsvStream($query): StreamedResponse
    {
        $filename = 'kencana-estimasi-leads-' . date('Y-m-d_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($query) {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM for Excel
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));
            fwrite($handle, "sep=,\r\n");

            // Header Row
            fputcsv($handle, [
                'No',
                'No. Tiket',
                'Tanggal Pengajuan',
                'Nama Pemohon',
                'No. WhatsApp / HP',
                'Email',
                'Status Penanganan',
                'Nomor SP',
                'Nilai Order (Rp)',
                'Kategori Kalkulasi',
                'Judul Penawaran',
                'Sumber Leads',
                'Ringkasan Material',
                'Estimasi Biaya (Rp)',
                'Waktu Update Status',
                'Admin Penanggung Jawab',
                'Catatan Admin',
                'Detail Parameter Input',
                'Catatan Sistem'
            ], ',', '"', "\\", "\r\n");

            $no = 1;
            $query->latest()->chunk(200, function ($estimations) use ($handle, &$no) {
                foreach ($estimations as $item) {
                    $phone = $item->inputs['client_phone'] ?? $item->user?->phone ?? '-';
                    if ($phone !== '-' && strpos((string)$phone, "'") !== 0) {
                        $phone = "'" . $phone;
                    }

                    $name = $item->inputs['client_name'] ?? $item->user?->name ?? $item->user?->username ?? '-';
                    $email = $item->user?->email ?? '-';
                    $status = $this->getStatusLabel($item->contact_status);
                    $category = $this->getCategoryLabel($item->calculation_type);
                    $source = $item->inputs['source'] ?? $item->notes ?? 'Website';
                    $material = $this->formatMaterialSummary($item->calculation_type, $item->results ?? []);

                    $cost = $item->results['totalSemua'] ?? $item->total_cost ?? '-';
                    if (is_numeric($cost)) {
                        $cost = number_format((float) $cost, 0, ',', '.');
                    }

                    $orderAmount = $item->order_amount ?? '-';
                    $inputDetails = $this->formatInputsSummary($item->inputs ?? []);

                    fputcsv($handle, [
                        $no++,
                        $item->ticket_code ?? ('EST-' . str_pad((string)$item->id, 5, '0', STR_PAD_LEFT)),
                        $item->created_at ? $item->created_at->format('Y-m-d H:i:s') : '-',
                        $name,
                        $phone,
                        $email,
                        $status,
                        $item->sp_number ?? '-',
                        $orderAmount,
                        $category,
                        $item->title ?? '-',
                        $source,
                        $material,
                        $cost,
                        $item->contacted_at ? $item->contacted_at->format('Y-m-d H:i:s') : '-',
                        $item->contactedByUser?->name ?? '-',
                        $item->admin_notes ?? '-',
                        $inputDetails,
                        $item->notes ?? '-'
                    ], ',', '"', "\\", "\r\n");
                }
            });

            fclose($handle);
        }, 200, $headers);
    }

    protected function getStatusLabel(?string $status): string
    {
        $statusLabels = [
            'inbound_cs' => 'Dialihkan ke Halo KENCANA',
            'completed' => 'Selesai Ditangani Halo KENCANA',
            'escalated' => 'Eskalasi ke Sales / Cabang',
            'follow_up' => 'Perlu Follow-up Tambahan',
            'order' => 'Order',
            'pending' => 'Belum Dihubungi',
            'contacted' => 'Selesai Ditangani Halo KENCANA',
        ];
        return $statusLabels[$status ?? 'inbound_cs'] ?? ($status ?: 'Dialihkan ke Halo KENCANA');
    }

    protected function getCategoryLabel(?string $type): string
    {
        $typeLabels = [
            'rangkaAtap' => 'Rangka Atap',
            'kebutuhanAtap' => 'Penutup Atap',
            'paraPara' => 'Plafon Para-Para',
            'furing' => 'Furing Plafon',
        ];
        return $typeLabels[$type ?? ''] ?? ($type ?: '-');
    }

    protected function formatMaterialSummary(?string $type, array $results): string
    {
        if (empty($results)) return '-';

        switch ($type) {
            case 'rangkaAtap':
                $vol = $results['volumeAtap'] ?? '-';
                $kanal = $results['jumlahKanalCRounded'] ?? $results['totalKanalC'] ?? '-';
                $reng = $results['jumlahRengRounded'] ?? $results['totalReng'] ?? '-';
                $sekrup = $results['jumlahSekrup'] ?? null;
                $text = "Volume: {$vol} m² | Kanal C: {$kanal} btg | Reng: {$reng} btg";
                if ($sekrup) $text .= " | Sekrup: {$sekrup} pcs";
                return $text;

            case 'kebutuhanAtap':
                $lembar = $results['totalLembarOrder'] ?? $results['totalLembar'] ?? '-';
                $meter = $results['totalMeterOrder'] ?? '-';
                return "Total: {$lembar} Lembar | Panjang: {$meter} m'";

            case 'paraPara':
                $hollow = $results['jumlahParaPara'] ?? $results['totalHollow'] ?? '-';
                $panjang = $results['totalPanjangParaPara'] ?? '-';
                $hanger = $results['jumlahHanger'] ?? '-';
                $area = $results['area'] ?? '-';
                return "Total: {$hollow} Hollow ({$panjang} m) | {$hanger} Hanger | Luas: {$area} m²";

            case 'furing':
                $furing = $results['jumlahBatangFuring'] ?? '-';
                $panjangFuring = $results['totalPanjangFuringM'] ?? '-';
                $hanger = $results['jumlahBatangHanger'] ?? '-';
                $statusIzin = $results['statusIzin'] ?? '-';
                return "{$furing} Batang Furing ({$panjangFuring} m) | {$hanger} Hanger | Status: {$statusIzin}";

            default:
                return json_encode($results, JSON_UNESCAPED_UNICODE);
        }
    }

    protected function formatInputsSummary(array $inputs): string
    {
        if (empty($inputs)) return '-';
        $exclude = ['client_name', 'client_phone', 'source'];
        $parts = [];
        foreach ($inputs as $key => $val) {
            if (in_array($key, $exclude)) continue;
            if (is_array($val) || is_object($val)) {
                $valStr = json_encode($val);
            } else {
                $valStr = (string)$val;
            }
            $parts[] = "{$key}: {$valStr}";
        }
        return empty($parts) ? '-' : implode('; ', $parts);
    }

    /**
     * Display a paginated listing of estimations / quotation leads.
     */
    public function index(Request $request): JsonResponse
    {
        $query = $this->buildFilteredQuery($request);

        $perPage = (int) $request->input('per_page', 15);
        $estimations = $query->latest()->paginate($perPage);

        // Sources list definition
        $referralSources = [
            'Website',
            'Billboard',
            'Instagram',
            'TikTok',
            'Pameran Konstruksi',
            'Rekomendasi Kontraktor / Tukang',
            'Televisi / Radio'
        ];

        // Helper to apply base context filters (Date Range & Search query)
        $applyBaseFilters = function ($q) use ($request) {
            if ($search = $request->input('search')) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%")
                        ->orWhere('calculation_type', 'like', "%{$search}%")
                        ->orWhere('contact_status', 'like', "%{$search}%")
                        ->orWhere('sp_number', 'like', "%{$search}%");

                    if (preg_match('/(?:EST-)?(\d+)/i', $search, $matches)) {
                        $sub->orWhere('id', (int) $matches[1]);
                    }

                    $sub->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                           ->orWhere('username', 'like', "%{$search}%")
                           ->orWhere('email', 'like', "%{$search}%")
                           ->orWhere('phone', 'like', "%{$search}%");
                    });
                });
            }

            $preset = $request->input('date_preset');
            if ($preset === 'today') {
                $q->whereDate('created_at', now()->toDateString());
            } elseif ($preset === 'yesterday') {
                $q->whereDate('created_at', now()->subDay()->toDateString());
            } elseif ($preset === 'this_week') {
                $q->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
            } elseif ($preset === 'this_month') {
                $q->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()]);
            } elseif ($preset === 'last_30_days') {
                $q->whereDate('created_at', '>=', now()->subDays(30)->toDateString());
            } else {
                if ($dateFrom = $request->input('date_from')) {
                    $q->whereDate('created_at', '>=', $dateFrom);
                }
                if ($dateTo = $request->input('date_to')) {
                    $q->whereDate('created_at', '<=', $dateTo);
                }
            }
        };

        // 1. Calculation types count (scoped to active date, search, and contact status)
        $typeCounts = [];
        foreach (['rangkaAtap', 'kebutuhanAtap', 'paraPara', 'furing'] as $ctype) {
            $cQuery = EstimationHistory::where('calculation_type', $ctype);
            $applyBaseFilters($cQuery);

            if ($contactStatus = $request->input('contact_status')) {
                if ($contactStatus !== 'all') {
                    if ($contactStatus === 'pending') {
                        $cQuery->where(function ($sub) {
                            $sub->where('contact_status', 'pending')->orWhereNull('contact_status');
                        });
                    } else {
                        $cQuery->where('contact_status', $contactStatus);
                    }
                }
            }
            if ($source = $request->input('source')) {
                if ($source !== 'all') {
                    $cQuery->where(function ($sub) use ($source) {
                        $sub->where('inputs->source', 'like', "%{$source}%")
                            ->orWhere('notes', 'like', "%{$source}%");
                    });
                }
            }
            $typeCounts[$ctype] = $cQuery->count();
        }

        // 2. Sources count breakdown (scoped to active date, search, category, and status)
        $sourceCounts = [];
        foreach ($referralSources as $src) {
            $sQuery = EstimationHistory::where(function ($q) use ($src) {
                $q->where('inputs->source', 'like', "%{$src}%")
                  ->orWhere('notes', 'like', "%{$src}%");
            });
            $applyBaseFilters($sQuery);

            if ($type = $request->input('calculation_type')) {
                if ($type !== 'all') {
                    $sQuery->where('calculation_type', $type);
                }
            }
            if ($contactStatus = $request->input('contact_status')) {
                if ($contactStatus !== 'all') {
                    if ($contactStatus === 'pending') {
                        $sQuery->where(function ($sub) {
                            $sub->where('contact_status', 'pending')->orWhereNull('contact_status');
                        });
                    } else {
                        $sQuery->where('contact_status', $contactStatus);
                    }
                }
            }
            $sourceCounts[$src] = $sQuery->count();
        }

        // 3. Status breakdown (scoped to active date, search, category, and source)
        $statusCounts = [];
        foreach (['inbound_cs', 'completed', 'escalated', 'follow_up', 'order', 'pending'] as $st) {
            $stQuery = EstimationHistory::query();
            $applyBaseFilters($stQuery);

            if ($type = $request->input('calculation_type')) {
                if ($type !== 'all') {
                    $stQuery->where('calculation_type', $type);
                }
            }
            if ($source = $request->input('source')) {
                if ($source !== 'all') {
                    $stQuery->where(function ($sub) use ($source) {
                        $sub->where('inputs->source', 'like', "%{$source}%")
                            ->orWhere('notes', 'like', "%{$source}%");
                    });
                }
            }

            if ($st === 'pending') {
                $stQuery->where(function ($sub) {
                    $sub->where('contact_status', 'pending')->orWhereNull('contact_status');
                });
            } else {
                $stQuery->where('contact_status', $st);
            }
            $statusCounts[$st] = $stQuery->count();
        }

        // Base scoped total matching date & search
        $baseTotalQuery = EstimationHistory::query();
        $applyBaseFilters($baseTotalQuery);
        $scopedTotal = $baseTotalQuery->count();

        // Stats summary for admin dashboard header and filter labels
        $stats = [
            'total' => $scopedTotal,
            'all_time_total' => EstimationHistory::count(),
            'rangkaAtap' => $typeCounts['rangkaAtap'],
            'kebutuhanAtap' => $typeCounts['kebutuhanAtap'],
            'paraPara' => $typeCounts['paraPara'],
            'furing' => $typeCounts['furing'],
            'inbound_cs' => $statusCounts['inbound_cs'],
            'completed' => $statusCounts['completed'],
            'escalated' => $statusCounts['escalated'],
            'follow_up' => $statusCounts['follow_up'],
            'order' => $statusCounts['order'],
            'pending' => $statusCounts['pending'],
            'sources' => $sourceCounts,
        ];

        return response()->json([
            'status' => 'success',
            'data' => $estimations->items(),
            'pagination' => [
                'current_page' => $estimations->currentPage(),
                'last_page' => $estimations->lastPage(),
                'per_page' => $estimations->perPage(),
                'total' => $estimations->total(),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Display the specified estimation record.
     */
    public function show(int $id): JsonResponse
    {
        $estimation = EstimationHistory::with([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $estimation,
        ]);
    }

    /**
     * Update contact/follow-up status of an estimation lead.
     */
    public function updateContactStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:inbound_cs,completed,escalated,follow_up,pending,order',
            'admin_notes' => 'nullable|string|max:1000',
            'sp_number' => 'nullable|string|max:100',
            'order_amount' => 'nullable|string|max:100',
        ]);

        $estimation = EstimationHistory::findOrFail($id);
        $status = $request->input('status');

        $statusLabels = [
            'inbound_cs' => 'Dialihkan ke Halo KENCANA',
            'completed' => 'Selesai Ditangani Halo KENCANA',
            'escalated' => 'Eskalasi ke Sales / Cabang',
            'follow_up' => 'Perlu Follow-up Tambahan',
            'order' => 'Order',
            'pending' => 'Belum Dihubungi',
        ];
        $label = $statusLabels[$status] ?? $status;

        $estimation->contact_status = $status;
        if (in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up', 'order'])) {
            $estimation->contacted_at = now();
            $estimation->contacted_by = $request->user()?->id;
        } else {
            $estimation->contacted_at = null;
            $estimation->contacted_by = null;
        }

        if ($request->has('admin_notes')) {
            $estimation->admin_notes = $request->input('admin_notes');
        }

        if ($request->has('sp_number')) {
            $estimation->sp_number = $request->input('sp_number');
        }

        if ($request->has('order_amount')) {
            $estimation->order_amount = $request->input('order_amount');
        }

        $estimation->save();

        $estimation->load([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Status penawaran berhasil diubah menjadi: {$label}.",
            'data' => $estimation,
        ]);
    }

    /**
     * Bulk delete estimation records.
     */
    public function bulkDelete(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:estimation_histories,id',
        ]);

        $count = EstimationHistory::whereIn('id', $request->input('ids'))->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Sebanyak {$count} data penawaran estimasi berhasil dihapus.",
        ]);
    }

    /**
     * Bulk update contact status.
     */
    public function bulkContactStatus(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:estimation_histories,id',
            'status' => 'required|in:inbound_cs,completed,escalated,follow_up,pending,order',
        ]);

        $status = $request->input('status');
        $statusLabels = [
            'inbound_cs' => 'Dialihkan ke Halo KENCANA',
            'completed' => 'Selesai Ditangani Halo KENCANA',
            'escalated' => 'Eskalasi ke Sales / Cabang',
            'follow_up' => 'Perlu Follow-up Tambahan',
            'order' => 'Order',
            'pending' => 'Belum Dihubungi',
        ];
        $label = $statusLabels[$status] ?? $status;

        $updateData = [
            'contact_status' => $status,
            'contacted_at' => in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up', 'order']) ? now() : null,
            'contacted_by' => in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up', 'order']) ? $request->user()?->id : null,
        ];

        $count = EstimationHistory::whereIn('id', $request->input('ids'))->update($updateData);

        return response()->json([
            'status' => 'success',
            'message' => "Sebanyak {$count} data penawaran berhasil diubah menjadi: {$label}.",
        ]);
    }

    /**
     * Send personalized quotation & material estimation email to the client.
     */
    public function sendQuotationEmail(Request $request, int $id): JsonResponse
    {
        $estimation = EstimationHistory::with(['user'])->findOrFail($id);

        $recipientEmail = $request->input('recipient_email') ?: $estimation->user?->email;
        if (empty($recipientEmail) || !filter_var($recipientEmail, FILTER_VALIDATE_EMAIL)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Alamat email penerima tidak valid atau belum terdaftar pada akun pengguna ini.',
            ], 422);
        }

        $recipientName = $request->input('recipient_name') ?: ($estimation->user?->name ?: 'Pelanggan Kencana');
        $subject = $request->input('subject') ?: ('[KENCANA] Rangkuman Estimasi & Penawaran Kebutuhan Material - ' . ($estimation->title ?: 'Proyek Anda'));
        $customNote = $request->input('custom_note');

        try {
            Mail::to($recipientEmail)->send(new EstimationQuotationMail(
                $estimation,
                $recipientName,
                $subject,
                $customNote
            ));

            // Auto-sync into newsletter subscribers if not already present
            try {
                Subscriber::firstOrCreate(
                    ['email' => $recipientEmail],
                    [
                        'status' => 'subscribed',
                        'source_url' => '/kalkulator-kencana',
                        'ip_address' => $request->ip(),
                        'user_agent' => $request->userAgent(),
                    ]
                );
            } catch (\Throwable $subErr) {
                Log::warning("Gagal auto-sync subscriber dari estimasi #{$id}: " . $subErr->getMessage());
            }

            // Update contact status if still pending
            if (empty($estimation->contact_status) || $estimation->contact_status === 'pending') {
                $estimation->update([
                    'contact_status' => 'follow_up',
                    'contacted_at' => now(),
                    'contacted_by' => $request->user()?->id,
                ]);
            }

            return response()->json([
                'status' => 'success',
                'message' => "Email penawaran berhasil dikirim ke {$recipientEmail}.",
                'data' => $estimation->fresh(['user', 'contactedByUser']),
            ]);
        } catch (\Throwable $e) {
            Log::error("Gagal mengirim email penawaran estimasi #{$id}: " . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengirim email: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function claim(Request $request, $id)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized'], 401);
        }

        $estimation = EstimationHistory::find($id);
        if (!$estimation) {
            return response()->json(['status' => 'error', 'message' => 'Data kalkulator tidak ditemukan'], 404);
        }

        if (!empty($estimation->contacted_by)) {
            return response()->json(['status' => 'error', 'message' => 'Pekerjaan ini sudah diambil PIC lain.'], 409);
        }

        $affected = EstimationHistory::where('id', $id)
            ->whereNull('contacted_by')
            ->update([
                'contacted_by' => $user->id,
                'contacted_at' => now(),
            ]);

        if (!$affected) {
            return response()->json(['status' => 'error', 'message' => 'Pekerjaan ini sudah diambil PIC lain.'], 409);
        }

        return response()->json([
            'status' => 'success',
            'data' => $estimation->fresh(['user', 'contactedByUser']),
        ]);
    }

    /**
     * Remove the specified estimation record from storage.
     */
    public function destroy(int $id): JsonResponse
    {
        $estimation = EstimationHistory::findOrFail($id);
        $estimation->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data estimasi / penawaran berhasil dihapus.',
        ]);
    }
}

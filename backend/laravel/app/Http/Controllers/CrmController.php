<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CrmController extends Controller
{
    public function queue(Request $request)
    {
        $now = Carbon::now();
        $startOfToday = $now->copy()->startOfDay();
        $endOfToday = $now->copy()->endOfDay();

        $leads = DB::table('crm_leads as l')
            ->leftJoin('crm_sources as s', 's.id', '=', 'l.source_id')
            ->leftJoin('users as u', 'u.id', '=', 'l.pic_id')
            ->select('l.*', 's.name as source_name', 'u.name as pic_name')
            ->where('l.needs_completion', false)
            ->where('l.is_finished', false)
            ->where('l.is_invalid', false)
            ->orderBy('l.next_follow_up_at', 'asc')
            ->get()
            ->map(function ($l) {
                $l->source = $l->source_name ? ['name' => $l->source_name] : null;
                $l->pic = $l->pic_id ? ['id' => $l->pic_id, 'name' => ($l->pic_name ?? null) ?: ('PIC #' . $l->pic_id)] : null;
                $l->leadCode = $l->lead_code;
                $l->phoneNormalized = $l->phone_normalized;
                $l->orderCount = $l->order_count;
                return $l;
            });

        $terlambat = $leads->filter(fn($l) => $l->next_follow_up_at && Carbon::parse($l->next_follow_up_at)->lt($startOfToday))->values();
        $hariIni = $leads->filter(fn($l) => !$l->next_follow_up_at || Carbon::parse($l->next_follow_up_at)->between($startOfToday, $endOfToday))->values();
        $terjadwal = $leads->filter(fn($l) => $l->next_follow_up_at && Carbon::parse($l->next_follow_up_at)->gt($endOfToday))->values();

        $callsToday = DB::table('crm_daily_call_activities')
            ->where('date', $startOfToday->toDateString())
            ->sum('call_count');

        $ordersToday = DB::table('crm_orders')
            ->whereBetween('order_date', [$startOfToday, $endOfToday])
            ->count();

        return response()->json([
            'terlambat' => $terlambat,
            'hariIni' => $hariIni,
            'terjadwal' => $terjadwal,
            'summary' => [
                'callsToday' => (int) $callsToday,
                'dailyCallTarget' => 100,
                'ordersToday' => $ordersToday,
            ],
        ]);
    }

    public function leads(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $page = max(1, (int) $request->query('page', 1));
        $pageSize = min(100, max(1, (int) $request->query('pageSize', 25)));

        $query = DB::table('crm_leads as l')
            ->leftJoin('crm_sources as s', 's.id', '=', 'l.source_id')
            ->leftJoin('users as u', 'u.id', '=', 'l.pic_id')
            ->select('l.*', 's.name as source_name', 'u.name as pic_name');

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('l.name', 'ilike', "%{$q}%")
                    ->orWhere('l.phone_normalized', 'ilike', "%{$q}%")
                    ->orWhere('l.lead_code', 'ilike', "%{$q}%");
            });
        }

        $dateFrom = trim((string) $request->query('date_from', ''));
        $dateTo = trim((string) $request->query('date_to', ''));
        if ($dateFrom !== '') {
            $query->whereRaw('COALESCE(l.entry_date, DATE(l.created_at)) >= ?', [$dateFrom]);
        }
        if ($dateTo !== '') {
            $query->whereRaw('COALESCE(l.entry_date, DATE(l.created_at)) <= ?', [$dateTo]);
        }

        $total = (clone $query)->count();
        $leads = $query->orderBy('l.created_at', 'desc')
            ->offset(($page - 1) * $pageSize)
            ->limit($pageSize)
            ->get()
            ->map(function ($l) {
                $l->source = $l->source_name ? ['name' => $l->source_name] : null;
                $l->pic = $l->pic_id ? ['id' => $l->pic_id, 'name' => $l->pic_name ?: ('PIC #' . $l->pic_id)] : null;
                $l->leadCode = $l->lead_code;
                $l->phoneNormalized = $l->phone_normalized;
                $l->orderCount = $l->order_count;
                $l->isFinished = (bool) $l->is_finished;
                return $l;
            });

        $penawaranLeads = collect();
        if (\Illuminate\Support\Facades\Schema::hasTable('penawaran_leads')) {
            $pQuery = DB::table('penawaran_leads');

            // Lead penawaran yang sudah diproses (Call/Order) otomatis dibuatkan baris di crm_leads
            // dengan lead_code PNW-xxxxxx. Sembunyikan versi penawaran-nya agar tidak tampil ganda.
            $convertedPnwIds = DB::table('crm_leads')
                ->where('lead_code', 'like', 'PNW-%')
                ->pluck('lead_code')
                ->map(fn ($code) => (int) substr($code, 4))
                ->filter()
                ->values()
                ->all();
            if (!empty($convertedPnwIds)) {
                $pQuery->whereNotIn('id', $convertedPnwIds);
            }

            if ($q !== '') {
                $pQuery->where(function ($sub) use ($q) {
                    $sub->where('name', 'ilike', "%{$q}%")
                        ->orWhere('phone', 'ilike', "%{$q}%")
                        ->orWhere('city', 'ilike', "%{$q}%");
                });
            }
            $penawaranLeads = $pQuery->orderBy('created_at', 'desc')
                ->limit(50)
                ->get()
                ->map(function ($p) {
                    return (object) [
                        'id' => 'pnw-' . $p->id,
                        'leadCode' => 'PNW-' . str_pad((string) $p->id, 6, '0', STR_PAD_LEFT),
                        'name' => $p->name,
                        'phoneNormalized' => $p->phone,
                        'location' => $p->city ?? '-',
                        'need' => $p->product ?? '-',
                        'source' => ['name' => 'Penawaran'],
                        'pic' => $p->pic_name ? ['name' => $p->pic_name] : null,
                        'status' => $p->status ?? 'Baru',
                        'entryDate' => !empty($p->created_at) ? substr((string) $p->created_at, 0, 10) : null,
                        'createdAt' => $p->created_at ?? null,
                        'orderCount' => ($p->status ?? '') === 'Order' ? 1 : 0,
                        'isFinished' => false,
                        'isPenawaran' => true,
                    ];
                });
        }

        $merged = $leads->concat($penawaranLeads)->values();

        $pics = [];
        try {
            $pics = \App\Models\User::whereHas('roles', function ($q) {
                $q->whereIn('name', ['telemarketing', 'supervisor_tele']);
            })
                ->select('id', 'name')
                ->orderBy('name')
                ->get();
        } catch (\Throwable $e) {
            $pics = DB::table('users')->select('id', 'name')->orderBy('name')->get();
        }

        return response()->json([
            'total' => $total + $penawaranLeads->count(),
            'page' => $page,
            'pageSize' => $pageSize,
            'leads' => $merged,
            'pics' => $pics,
        ]);
    }

    public function updateLeadPic(Request $request, $id)
    {
        $validated = $request->validate([
            'pic_id' => 'nullable|integer|exists:users,id',
        ]);

        $picId = $validated['pic_id'] ?? null;
        $pic = $picId ? DB::table('users')->select('id', 'name')->where('id', $picId)->first() : null;

        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $lead = DB::table('penawaran_leads')->where('id', $pnwId)->first();
            if (!$lead) {
                return response()->json(['error' => 'Lead tidak ditemukan'], 404);
            }

            DB::table('penawaran_leads')
                ->where('id', $pnwId)
                ->update([
                    'pic_name' => $pic ? $pic->name : null,
                    'updated_at' => now(),
                ]);

            return response()->json([
                'id' => $id,
                'pic' => $pic ? ['id' => $pic->id, 'name' => $pic->name] : null,
            ]);
        }

        $updated = DB::table('crm_leads')
            ->where('id', $id)
            ->update([
                'pic_id' => $picId,
                'updated_at' => now(),
            ]);

        if (!$updated) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        return response()->json([
            'id' => (int) $id,
            'pic' => $pic ? ['id' => $pic->id, 'name' => $pic->name] : null,
        ]);
    }

    public function claimLead(Request $request, $id)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $lead = DB::table('penawaran_leads')->where('id', $pnwId)->first();
            if (!$lead) {
                return response()->json(['error' => 'Lead tidak ditemukan'], 404);
            }
            if (!empty($lead->pic_name)) {
                return response()->json(['error' => 'Lead ini sudah diambil PIC lain dan tidak dapat diambil ulang.'], 409);
            }

            $affected = DB::table('penawaran_leads')
                ->where('id', $pnwId)
                ->where(function ($q) {
                    $q->whereNull('pic_name')->orWhere('pic_name', '');
                })
                ->update([
                    'pic_name' => $user->name,
                    'updated_at' => now(),
                ]);

            if (!$affected) {
                return response()->json(['error' => 'Lead ini sudah diambil PIC lain dan tidak dapat diambil ulang.'], 409);
            }

            return response()->json([
                'id' => $id,
                'pic' => ['id' => $user->id, 'name' => $user->name],
            ]);
        }

        $lead = $this->resolveCrmLeadForAction($id, $request->user()?->id);
        if (!$lead) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }
        if (!empty($lead->pic_id)) {
            return response()->json(['error' => 'Lead ini sudah diambil PIC lain dan tidak dapat diambil ulang.'], 409);
        }

        $affected = DB::table('crm_leads')
            ->where('id', $id)
            ->whereNull('pic_id')
            ->update([
                'pic_id' => $user->id,
                'updated_at' => now(),
            ]);

        if (!$affected) {
            return response()->json(['error' => 'Lead ini sudah diambil PIC lain dan tidak dapat diambil ulang.'], 409);
        }

        return response()->json([
            'id' => (int) $id,
            'pic' => ['id' => $user->id, 'name' => $user->name],
        ]);
    }

    public function digitalDashboard()
    {
        $sources = DB::table('crm_sources')
            ->whereIn('name', ['Digital Marketing', 'Facebook', 'Facebook Ads', 'Instagram', 'Instagram Ads', 'Google Ads', 'Website', 'Organic', 'Sosmed'])
            ->get();

        $bySource = $sources->map(function ($src) {
            $totalLeads = DB::table('crm_leads')->where('source_id', $src->id)->count();
            $orders = DB::table('crm_orders')->where('source_id', $src->id);
            return [
                'sourceId' => $src->id,
                'sourceName' => $src->name,
                'totalLeads' => $totalLeads,
                'totalOrders' => (clone $orders)->count(),
                'omset' => (float) (clone $orders)->sum('amount'),
            ];
        })->values();

        if (Schema::hasTable('penawaran_leads')) {
            $penawaranCount = DB::table('penawaran_leads')->count();
            if ($penawaranCount > 0) {
                $existingGoogleAds = $bySource->firstWhere('sourceName', 'Google Ads');
                if ($existingGoogleAds) {
                    $bySource = $bySource->map(function ($item) use ($penawaranCount) {
                        if ($item['sourceName'] === 'Google Ads') {
                            $item['totalLeads'] += $penawaranCount;
                        }
                        return $item;
                    });
                } else {
                    $bySource->push([
                        'sourceId' => 'google-ads-penawaran',
                        'sourceName' => 'Google Ads',
                        'totalLeads' => $penawaranCount,
                        'totalOrders' => 0,
                        'omset' => 0.0,
                    ]);
                }
            }
        }

        return response()->json(['bySource' => $bySource]);
    }

    public function eventDashboard()
    {
        $events = DB::table('crm_events')->orderBy('name')->get()->map(function ($ev) {
            $totalLeads = DB::table('crm_leads')->where('event_id', $ev->id)->count();
            $orderedLeads = DB::table('crm_leads')->where('event_id', $ev->id)->where('order_count', '>', 0)->count();
            $orders = DB::table('crm_orders')->where('event_id', $ev->id);
            $totalOrders = (clone $orders)->count();
            $omset = (float) (clone $orders)->sum('amount');
            return [
                'eventId' => $ev->id,
                'eventName' => $ev->name,
                'totalLeads' => $totalLeads,
                'orderedLeads' => $orderedLeads,
                'totalOrders' => $totalOrders,
                'omset' => $omset,
                'conversionRate' => $totalLeads > 0 ? round(($orderedLeads / $totalLeads) * 100, 2) : 0,
            ];
        });

        return response()->json(['events' => $events]);
    }

    public function kpi(Request $request)
    {
        $salesTarget = 150000000;
        $callTarget = 2500;
        $weightSales = 50;
        $weightCall = 50;
        $minAr = 85;
        $zeroBelow = 70;
        $incentiveIndex = 0.10;

        $user = $request->user();
        $canViewAll = false;
        if ($user) {
            try {
                $canViewAll = method_exists($user, 'hasAnyRole')
                    ? $user->hasAnyRole(['super_admin', 'admin', 'supervisor_tele'])
                    : in_array($user->role ?? '', ['super_admin', 'admin', 'supervisor_tele'], true);
            } catch (\Throwable $e) {
                $canViewAll = false;
            }
        }

        if ($user && !$canViewAll) {
            $pics = DB::table('users')
                ->where('id', $user->id)
                ->select('id', 'name')
                ->get();
        } else {
            $pics = DB::table('users')
                ->whereIn('id', function ($q) {
                    $q->select('pic_id')->from('crm_leads')->whereNotNull('pic_id');
                })
                ->orWhereIn('id', function ($q) {
                    $q->select('pic_id')->from('crm_orders')->whereNotNull('pic_id');
                })
                ->select('id', 'name')
                ->get();
        }

        $rows = $pics->map(function ($pic) use ($salesTarget, $callTarget, $weightSales, $weightCall, $minAr, $zeroBelow, $incentiveIndex) {
            $salesRealization = (float) DB::table('crm_orders')
                ->where('pic_id', $pic->id)
                ->sum('amount');

            $callRealization = (int) DB::table('crm_daily_call_activities')
                ->where('pic_id', $pic->id)
                ->sum('call_count');

            $arSales = $salesTarget > 0 ? round(($salesRealization / $salesTarget) * 100, 1) : 0;
            $arCall = $callTarget > 0 ? round(($callRealization / $callTarget) * 100, 1) : 0;

            $poin = round(
                min(100, ($arSales * ($weightSales / 100)) + ($arCall * ($weightCall / 100))),
                1
            );

            $incentiveAmount = 0;
            if ($arSales >= $zeroBelow && $poin >= $minAr) {
                $incentiveAmount = round($salesRealization * ($incentiveIndex / 100));
            }

            return [
                'picId' => $pic->id,
                'picName' => $pic->name,
                'salesRealization' => $salesRealization,
                'salesTarget' => $salesTarget,
                'arSales' => $arSales,
                'callRealization' => $callRealization,
                'callTarget' => $callTarget,
                'arCall' => $arCall,
                'poin' => $poin,
                'incentiveAmount' => $incentiveAmount,
            ];
        })->values();

        $importedBuilder = DB::table('crm_kpi_imports')
            ->where('year', (int) ($request->query('year', 2026)));

        if ($user && !$canViewAll && !empty($user->name)) {
            $uname = strtolower(trim((string) $user->name));
            $aliases = [$uname];
            if ($uname === 'wawa') {
                $aliases[] = 'salwa';
            }
            $importedBuilder->where(function ($q) use ($aliases) {
                foreach ($aliases as $alias) {
                    $q->orWhereRaw('LOWER(pic_name) LIKE ?', ['%' . $alias . '%']);
                }
            });
        }

        $importedQuery = $importedBuilder
            ->orderBy('month')
            ->orderBy('pic_name')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'year' => (int) $item->year,
                    'month' => (int) $item->month,
                    'monthLabel' => $item->month_label,
                    'picName' => $item->pic_name,
                    'salesRealization' => (float) $item->sales_realization,
                    'salesTarget' => 150000000,
                    'arSales' => (float) $item->ar_sales,
                    'callRealization' => (int) $item->call_realization,
                    'callTarget' => 2500,
                    'arCall' => (float) $item->ar_call,
                    'poin' => (float) $item->poin,
                    'incentiveAmount' => (float) $item->incentive_amount,
                ];
            })
            ->values();

        return response()->json([
            'rows' => $rows,
            'importedRows' => $importedQuery,
        ]);
    }

    public function importKpi(Request $request)
    {
        $validated = $request->validate([
            'year' => ['nullable', 'integer', 'min:2020', 'max:2100'],
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.month' => ['required', 'integer', 'min:1', 'max:12'],
            'rows.*.monthLabel' => ['required', 'string', 'max:50'],
            'rows.*.picName' => ['required', 'string', 'max:120'],
            'rows.*.salesRealization' => ['required', 'numeric', 'min:0'],
            'rows.*.arSales' => ['required', 'numeric', 'min:0'],
            'rows.*.callRealization' => ['required', 'integer', 'min:0'],
            'rows.*.arCall' => ['required', 'numeric', 'min:0'],
            'rows.*.poin' => ['required', 'numeric', 'min:0'],
        ]);

        $year = (int) ($validated['year'] ?? 2026);
        $userId = $request->user()?->id;
        $now = now();
        $zeroBelow = 70;
        $minAr = 85;
        $incentiveIndex = 0.10;
        $count = 0;

        foreach ($validated['rows'] as $row) {
            $salesRealization = (float) $row['salesRealization'];
            $arSales = round((float) $row['arSales'], 2);
            $poin = round((float) $row['poin'], 2);

            $incentiveAmount = 0;
            if ($arSales >= $zeroBelow && $poin >= $minAr) {
                $incentiveAmount = round($salesRealization * ($incentiveIndex / 100));
            }

            DB::table('crm_kpi_imports')->updateOrInsert(
                [
                    'year' => $year,
                    'month' => (int) $row['month'],
                    'pic_name' => trim($row['picName']),
                ],
                [
                    'month_label' => trim($row['monthLabel']),
                    'sales_realization' => $salesRealization,
                    'ar_sales' => $arSales,
                    'call_realization' => (int) $row['callRealization'],
                    'ar_call' => round((float) $row['arCall'], 2),
                    'poin' => $poin,
                    'incentive_amount' => $incentiveAmount,
                    'imported_by' => $userId,
                    'updated_at' => $now,
                    'created_at' => $now,
                ]
            );
            $count++;
        }

        return response()->json([
            'ok' => true,
            'importedCount' => $count,
        ]);
    }

    public function leadDetail(Request $request, $id)
    {
        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $lead = DB::table('penawaran_leads')->where('id', $pnwId)->first();
            if (!$lead) {
                return response()->json(['error' => 'Lead tidak ditemukan'], 404);
            }

            return response()->json([
                'lead' => $lead,
                'isPenawaran' => true,
                'contactLogs' => [],
                'orders' => [],
            ]);
        }

        $lead = $this->resolveCrmLeadForAction($id, $request->user()?->id);
        if (!$lead) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        $contactLogs = DB::table('crm_contact_logs as cl')
            ->leftJoin('users as u', 'cl.pic_id', '=', 'u.id')
            ->where('cl.lead_id', $id)
            ->orderByDesc('cl.call_date')
            ->orderByDesc('cl.id')
            ->select('cl.*', 'u.name as pic_name')
            ->get();

        $orders = DB::table('crm_orders as o')
            ->leftJoin('users as u', 'o.pic_id', '=', 'u.id')
            ->where(function ($q) use ($lead) {
                $q->where('o.lead_id', $lead->id);
                if (!empty($lead->phone_normalized)) {
                    $q->orWhereIn('o.lead_id', function ($sub) use ($lead) {
                        $sub->select('id')->from('crm_leads')->where('phone_normalized', $lead->phone_normalized);
                    });
                }
            })
            ->orderByDesc('o.order_date')
            ->orderByDesc('o.id')
            ->select('o.*', 'u.name as pic_name')
            ->get();

        return response()->json([
            'lead' => $lead,
            'contactLogs' => $contactLogs,
            'orders' => $orders,
        ]);
    }

    private function resolveCrmLeadForAction($id, $userId)
    {
        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $pnw = DB::table('penawaran_leads')->where('id', $pnwId)->first();
            if (!$pnw) {
                return null;
            }

            $leadCode = 'PNW-' . str_pad((string) $pnwId, 6, '0', STR_PAD_LEFT);
            $crmLead = DB::table('crm_leads')->where('lead_code', $leadCode)->first();
            if ($crmLead) {
                return $crmLead;
            }

            $sourceId = DB::table('crm_sources')->where('name', 'Penawaran')->value('id');
            if (!$sourceId) {
                $sourceId = DB::table('crm_sources')->insertGetId([
                    'name' => 'Penawaran',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $picId = $userId;
            if (!empty($pnw->pic_name)) {
                $foundPicId = DB::table('users')->where('name', $pnw->pic_name)->value('id');
                if ($foundPicId) {
                    $picId = $foundPicId;
                }
            }

            $newId = DB::table('crm_leads')->insertGetId([
                'lead_code' => $leadCode,
                'name' => $pnw->name ?? 'Lead Penawaran',
                'phone_normalized' => $pnw->phone ?? '',
                'location' => $pnw->city ?? null,
                'need' => $pnw->product ?? $pnw->custom_product ?? null,
                'source_id' => $sourceId,
                'pic_id' => $picId,
                'status' => $pnw->status ?: 'Follow Up',
                'created_at' => $pnw->created_at ?? now(),
                'updated_at' => now(),
            ]);

            return DB::table('crm_leads')->where('id', $newId)->first();
        }

        return DB::table('crm_leads')->where('id', $id)->first();
    }

    public function recordCall(Request $request, $id)
    {
        $validated = $request->validate([
            'result' => 'required|string|in:ORDER,NO ORDER,VISIT,WAITING,INVALID,BADDEBT,Follow Up,Order,No Order,Visit,Waiting,Invalid,Tanya Harga',
            'note' => 'nullable|string|max:1000',
            'callDate' => 'nullable|date',
        ]);

        $lead = $this->resolveCrmLeadForAction($id, $request->user()?->id);
        if (!$lead) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        $callDate = !empty($validated['callDate'])
            ? \Carbon\Carbon::parse($validated['callDate'])
            : now();

        $picId = $lead->pic_id ?? $request->user()?->id ?? 1;

        DB::table('crm_contact_logs')->insert([
            'lead_id' => $lead->id,
            'pic_id' => $picId,
            'call_date' => $callDate->toDateString(),
            'result' => $validated['result'],
            'note' => $validated['note'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $existingActivity = DB::table('crm_daily_call_activities')
            ->where('pic_id', $picId)
            ->whereDate('date', $callDate->toDateString())
            ->first();

        if ($existingActivity) {
            DB::table('crm_daily_call_activities')
                ->where('id', $existingActivity->id)
                ->increment('call_count');
        } else {
            DB::table('crm_daily_call_activities')->insert([
                'pic_id' => $picId,
                'date' => $callDate->toDateString(),
                'call_count' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $updateData = [
            'status' => $validated['result'],
            'is_invalid' => strtoupper($validated['result']) === 'INVALID',
            'updated_at' => now(),
        ];

        if (strtoupper($validated['result']) !== 'ORDER') {
            $updateData['last_follow_up_at'] = $callDate->toDateString();
            $updateData['next_follow_up_at'] = $callDate->copy()->addMonthsNoOverflow(3)->toDateString();
        }

        DB::table('crm_leads')->where('id', $lead->id)->update($updateData);

        return response()->json(['ok' => true, 'status' => $validated['result']]);
    }

    public function recordOrder(Request $request, $id)
    {
        $validated = $request->validate([
            'spNumber' => 'required|string|max:100',
            'amount' => 'required|numeric|min:1',
            'orderDate' => 'nullable|date',
            'need' => 'nullable|string|max:255',
            'customerIdText' => 'nullable|string|max:100',
        ]);

        if ((float) $validated['amount'] >= 1000000000000) {
            return response()->json([
                'error' => 'Nilai omset terlalu besar (menyerupai No. SP). Masukkan nominal Rupiah yang valid.',
            ], 422);
        }

        $lead = $this->resolveCrmLeadForAction($id, $request->user()?->id);
        if (!$lead) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        $duplicateSp = DB::table('crm_orders')->where('sp_number', $validated['spNumber'])->exists();
        if ($duplicateSp) {
            return response()->json(['error' => 'No. SP sudah terdaftar.'], 422);
        }

        $orderDate = !empty($validated['orderDate'])
            ? \Carbon\Carbon::parse($validated['orderDate'])
            : now();

        $picId = $lead->pic_id ?? $request->user()?->id ?? 1;

        DB::table('crm_orders')->insert([
            'lead_id' => $lead->id,
            'pic_id' => $picId,
            'source_id' => $lead->source_id,
            'event_id' => $lead->event_id,
            'sp_number' => $validated['spNumber'],
            'customer_id_text' => $validated['customerIdText'] ?? null,
            'amount' => $validated['amount'],
            'need' => $validated['need'] ?? $lead->need,
            'order_date' => $orderDate->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $orderCount = DB::table('crm_orders')
            ->whereIn('lead_id', function ($q) use ($lead) {
                $q->select('id')->from('crm_leads');
                if (!empty($lead->phone_normalized)) {
                    $q->where('phone_normalized', $lead->phone_normalized);
                } else {
                    $q->where('id', $lead->id);
                }
            })
            ->count();

        $isFinished = $orderCount >= 3;

        DB::table('crm_leads')->where('id', $lead->id)->update([
            'status' => 'Order',
            'order_count' => $orderCount,
            'is_finished' => $isFinished,
            'last_follow_up_at' => $orderDate->toDateString(),
            'next_follow_up_at' => $isFinished ? null : $orderDate->copy()->addMonthsNoOverflow(3)->toDateString(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'ok' => true,
            'orderCount' => $orderCount,
            'isFinished' => $isFinished,
        ]);
    }

    public function updateLeadStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:ORDER,NO ORDER,VISIT,WAITING,INVALID,BADDEBT,Follow Up,Order,No Order,Visit,Waiting,Invalid,Tanya Harga,Selesai',
        ]);

        $status = $validated['status'];
        $statusUpper = strtoupper($status);
        $isFinished = $status === 'Selesai' || $statusUpper === 'ORDER';
        $isInvalid = $statusUpper === 'INVALID';
        $shouldScheduleFollowUp = in_array($statusUpper, ['FOLLOW UP', 'TANYA HARGA', 'INVALID'], true);
        $today = now()->toDateString();
        $nextFollowUp = now()->addMonthsNoOverflow(3)->toDateString();

        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $pnwUpdate = [
                'status' => $isFinished ? 'Order' : $status,
                'updated_at' => now(),
            ];
            if ($shouldScheduleFollowUp) {
                $pnwUpdate['last_follow_up_at'] = $today;
                $pnwUpdate['next_follow_up_at'] = $nextFollowUp;
            }
            $updated = DB::table('penawaran_leads')
                ->where('id', $pnwId)
                ->update($pnwUpdate);

            if (!$updated) {
                return response()->json(['error' => 'Lead tidak ditemukan'], 404);
            }

            return response()->json([
                'id' => $id,
                'status' => $isFinished ? 'Order' : $status,
                'isFinished' => $isFinished,
                'isInvalid' => $isInvalid,
            ]);
        }

        $crmUpdate = [
            'status' => $isFinished ? 'Order' : $status,
            'is_finished' => $isFinished,
            'is_invalid' => $isInvalid,
            'updated_at' => now(),
        ];
        if ($shouldScheduleFollowUp) {
            $crmUpdate['last_follow_up_at'] = $today;
            $crmUpdate['next_follow_up_at'] = $nextFollowUp;
        }

        $updated = DB::table('crm_leads')
            ->where('id', $id)
            ->update($crmUpdate);

        if (!$updated) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        return response()->json([
            'id' => (int) $id,
            'status' => $isFinished ? 'Order' : $status,
            'isFinished' => $isFinished,
            'isInvalid' => $isInvalid,
        ]);
    }

    private function defaultSettings(): array
    {
        return [
            'follow_up_interval_months' => 3,
            'max_orders_before_stop' => 3,
            'daily_call_target' => 100,
            'monthly_call_target' => 2500,
            'monthly_sales_target' => 150000000,
            'kpi_weight_sales' => 50,
            'kpi_weight_call' => 50,
            'incentive_min_ar' => 85,
            'incentive_zero_below' => 70,
            'incentive_index' => 0.10,
            'max_reasonable_order_amount' => 5000000000,
        ];
    }

    public function getSettings()
    {
        $defaults = $this->defaultSettings();
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('crm_settings')) {
                $rows = DB::table('crm_settings')->pluck('value', 'key')->toArray();
                foreach ($defaults as $k => $v) {
                    if (isset($rows[$k])) {
                        $defaults[$k] = is_float($v) ? (float) $rows[$k] : (int) $rows[$k];
                    }
                }
            }
        } catch (\Throwable $e) {
            // fallback to defaults
        }

        return response()->json(['settings' => $defaults]);
    }

    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'follow_up_interval_months' => 'required|integer|min:1|max:24',
            'max_orders_before_stop' => 'required|integer|min:1|max:20',
            'daily_call_target' => 'required|integer|min:1',
            'monthly_call_target' => 'required|integer|min:1',
            'monthly_sales_target' => 'required|numeric|min:1',
            'kpi_weight_sales' => 'required|integer|min:0|max:100',
            'kpi_weight_call' => 'required|integer|min:0|max:100',
            'incentive_min_ar' => 'required|numeric|min:0|max:100',
            'incentive_zero_below' => 'required|numeric|min:0|max:100',
            'incentive_index' => 'required|numeric|min:0|max:10',
            'max_reasonable_order_amount' => 'required|numeric|min:1000',
        ]);

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('crm_settings')) {
                foreach ($validated as $k => $v) {
                    DB::table('crm_settings')->updateOrInsert(
                        ['key' => $k],
                        ['value' => (string) $v, 'updated_at' => now()]
                    );
                }
            }
        } catch (\Throwable $e) {
            // ignore if table not migrated yet
        }

        return response()->json(['ok' => true, 'settings' => $validated]);
    }

    private function normalizePhone(?string $raw): string
    {
        $digits = preg_replace('/\D+/', '', (string) $raw);
        if ($digits === '') {
            return '';
        }
        if (str_starts_with($digits, '0062')) {
            $digits = '0' . substr($digits, 4);
        } elseif (str_starts_with($digits, '62')) {
            $digits = '0' . substr($digits, 2);
        } elseif (str_starts_with($digits, '8')) {
            $digits = '0' . $digits;
        }
        return $digits;
    }

    public function importPreview(Request $request)
    {
        $rows = $request->input('rows', []);
        if (!is_array($rows)) {
            return response()->json(['error' => 'Format rows tidak valid'], 422);
        }

        $existingPhones = DB::table('crm_leads')
            ->whereNotNull('phone_normalized')
            ->pluck('id', 'phone_normalized')
            ->toArray();

        $seenInBatch = [];
        $valid = [];
        $duplicates = [];
        $invalid = [];

        foreach ($rows as $idx => $row) {
            $name = trim((string) ($row['name'] ?? $row['nama'] ?? ''));
            $phoneRaw = trim((string) ($row['phone'] ?? $row['no_hp'] ?? $row['telepon'] ?? ''));
            $normalized = $this->normalizePhone($phoneRaw);

            if ($normalized === '') {
                $invalid[] = [
                    'row' => $idx + 1,
                    'name' => $name ?: '-',
                    'phone' => $phoneRaw,
                    'reason' => 'Nomor telepon kosong atau tidak valid',
                ];
                continue;
            }

            $statusStr = trim((string) ($row['status'] ?? ''));
            $statusLower = strtolower($statusStr);
            $isOrderRow = str_contains($statusLower, 'order') || str_contains($statusLower, 'selesai');
            $needStr = trim((string) ($row['need'] ?? $row['kebutuhan'] ?? ''));

            if ((isset($existingPhones[$normalized]) || isset($seenInBatch[$normalized])) && !$isOrderRow && $needStr === '') {
                $duplicates[] = [
                    'row' => $idx + 1,
                    'name' => $name ?: '-',
                    'phone' => $normalized,
                    'reason' => isset($existingPhones[$normalized]) ? 'Sudah ada di database' : 'Duplikat di file import',
                ];
                continue;
            }

            $seenInBatch[$normalized] = true;
            $valid[] = [
                'row' => $idx + 1,
                'name' => $name ?: 'Tanpa Nama',
                'phone' => $normalized,
                'location' => trim((string) ($row['location'] ?? $row['kota'] ?? '')),
                'need' => trim((string) ($row['need'] ?? $row['kebutuhan'] ?? '')),
                'customer_type' => trim((string) ($row['customer_type'] ?? '')),
                'prospek_type' => trim((string) ($row['prospek_type'] ?? $row['source'] ?? '')),
                'tanggal' => trim((string) ($row['tanggal'] ?? '')),
                'bulan' => trim((string) ($row['bulan'] ?? '')),
                'sales' => trim((string) ($row['sales'] ?? '')),
                'status' => trim((string) ($row['status'] ?? '')),
                'jenis_event' => trim((string) ($row['jenis_event'] ?? '')),
                'next_follow_up_at' => trim((string) ($row['next_follow_up_at'] ?? '')),
                'omset' => trim((string) ($row['omset'] ?? $row['amount'] ?? '')),
                'sp_number' => trim((string) ($row['sp_number'] ?? $row['no_sp'] ?? $row['spNumber'] ?? '')),
                'customer_id_text' => trim((string) ($row['customer_id_text'] ?? $row['id_customer'] ?? $row['customerIdText'] ?? '')),
            ];
        }

        return response()->json([
            'summary' => [
                'total' => count($rows),
                'valid' => count($valid),
                'duplicates' => count($duplicates),
                'invalid' => count($invalid),
            ],
            'valid' => $valid,
            'duplicates' => $duplicates,
            'invalid' => $invalid,
        ]);
    }

    public function importCommit(Request $request)
    {
        $rows = $request->input('rows', []);
        if (!is_array($rows) || count($rows) === 0) {
            return response()->json(['error' => 'Tidak ada baris valid untuk disimpan'], 422);
        }

        $inserted = 0;
        $maxId = (int) DB::table('crm_leads')->max('id');
        $sourceCache = [];
        $eventCache = [];
        $userCache = [];

        $parseDate = static function ($raw, string $fallback): string {
            $val = trim((string) $raw);
            if ($val === '') {
                return $fallback;
            }
            if (is_numeric($val)) {
                $num = (float) $val;
                if ($num > 20000 && $num < 80000) {
                    $unix = (int) round(($num - 25569) * 86400);
                    return gmdate('Y-m-d', $unix);
                }
            }
            $indoMonths = [
                'januari' => 'January', 'februari' => 'February', 'maret' => 'March',
                'april' => 'April', 'mei' => 'May', 'juni' => 'June',
                'juli' => 'July', 'agustus' => 'August', 'september' => 'September',
                'oktober' => 'October', 'november' => 'November', 'desember' => 'December',
            ];
            $lower = strtolower($val);
            foreach ($indoMonths as $id => $en) {
                if (str_contains($lower, $id)) {
                    $lower = str_replace($id, $en, $lower);
                    break;
                }
            }
            $ts = strtotime($lower);
            return $ts !== false ? date('Y-m-d', $ts) : $fallback;
        };

        foreach ($rows as $row) {
            $normalized = $this->normalizePhone($row['phone'] ?? '');
            if ($normalized === '') {
                continue;
            }
            $existingLead = DB::table('crm_leads')->where('phone_normalized', $normalized)->first();
            $needVal = mb_substr(trim((string) ($row['need'] ?? $row['kebutuhan'] ?? '')), 0, 255);
            $spNumber = mb_substr(trim((string) ($row['sp_number'] ?? $row['no_sp'] ?? $row['spNumber'] ?? '')), 0, 100);
            $customerIdText = mb_substr(trim((string) ($row['customer_id_text'] ?? $row['id_customer'] ?? $row['customerIdText'] ?? '')), 0, 100);
            $amount = (float) ($row['amount'] ?? $row['omset'] ?? 0);

            $sourceName = trim((string) ($row['source'] ?? $row['sourceName'] ?? $row['prospek_type'] ?? $row['customer_type'] ?? ''));
            $sourceId = null;
            if ($sourceName !== '') {
                if (!isset($sourceCache[$sourceName])) {
                    $existingSource = DB::table('crm_sources')->where('name', $sourceName)->first();
                    $sourceCache[$sourceName] = $existingSource
                        ? (int) $existingSource->id
                        : (int) DB::table('crm_sources')->insertGetId([
                            'name' => $sourceName,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                }
                $sourceId = $sourceCache[$sourceName];
            }

            $eventName = trim((string) ($row['jenis_event'] ?? ''));
            $eventId = null;
            if ($eventName !== '') {
                if (!isset($eventCache[$eventName])) {
                    $existingEvent = DB::table('crm_events')->where('name', $eventName)->first();
                    $eventCache[$eventName] = $existingEvent
                        ? (int) $existingEvent->id
                        : (int) DB::table('crm_events')->insertGetId([
                            'name' => $eventName,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                }
                $eventId = $eventCache[$eventName];
            }

            $salesName = trim((string) ($row['sales'] ?? ''));
            $picId = null;
            if ($salesName !== '') {
                $salesKey = strtolower($salesName);
                if (!array_key_exists($salesKey, $userCache)) {
                    $user = DB::table('users')
                        ->whereRaw('LOWER(name) LIKE ?', ['%' . $salesKey . '%'])
                        ->first();
                    $userCache[$salesKey] = $user ? (int) $user->id : null;
                }
                $picId = $userCache[$salesKey];
            }

            $statusVal = trim((string) ($row['status'] ?? '')) ?: 'Follow Up';
            $statusLower = strtolower($statusVal);
            $isInvalid = str_contains($statusLower, 'invalid');
            $isFinished = !$isInvalid && (str_contains($statusLower, 'order') || str_contains($statusLower, 'selesai'));

            $entryDate = $parseDate($row['tanggal'] ?? '', now()->toDateString());
            $nextFollowUp = $parseDate($row['next_follow_up_at'] ?? '', $entryDate);

            if ($existingLead) {
                $updates = ['updated_at' => now()];
                if ($needVal !== '' && empty($existingLead->need)) {
                    $updates['need'] = $needVal;
                }
                if ($isFinished) {
                    $updates['status'] = $statusVal;
                    $updates['is_finished'] = true;
                    $updates['is_invalid'] = false;
                    $updates['order_count'] = max((int) $existingLead->order_count, 1);
                }
                DB::table('crm_leads')->where('id', $existingLead->id)->update($updates);
                $leadId = (int) $existingLead->id;
                $leadSourceId = $existingLead->source_id ?? $sourceId;
                $leadEventId = $existingLead->event_id ?? $eventId;
                $leadPicId = $existingLead->pic_id ?? $picId ?? $request->user()?->id ?? 1;
            } else {
                $maxId++;
                $leadId = (int) DB::table('crm_leads')->insertGetId([
                    'lead_code' => 'LEAD-' . str_pad((string) $maxId, 6, '0', STR_PAD_LEFT),
                    'phone_normalized' => $normalized,
                    'name' => mb_substr((string) ($row['name'] ?? 'Tanpa Nama'), 0, 150),
                    'location' => !empty($row['location']) ? mb_substr((string) $row['location'], 0, 150) : null,
                    'need' => $needVal !== '' ? $needVal : null,
                    'source_id' => $sourceId,
                    'event_id' => $eventId,
                    'pic_id' => $picId,
                    'status' => $statusVal,
                    'entry_date' => $entryDate,
                    'next_follow_up_at' => $nextFollowUp,
                    'order_count' => $isFinished ? 1 : 0,
                    'is_finished' => $isFinished,
                    'is_invalid' => $isInvalid,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $leadSourceId = $sourceId;
                $leadEventId = $eventId;
                $leadPicId = $picId ?? $request->user()?->id ?? 1;
                $inserted++;
            }

            if ($isFinished && ($spNumber !== '' || $amount > 0)) {
                $finalSpNumber = $spNumber !== ''
                    ? $spNumber
                    : ('IMP-' . $leadId . '-' . substr(md5($entryDate . $amount), 0, 6));
                $spExists = DB::table('crm_orders')->where('sp_number', $finalSpNumber)->exists();
                if (!$spExists) {
                    DB::table('crm_orders')->insert([
                        'lead_id' => $leadId,
                        'pic_id' => $leadPicId,
                        'source_id' => $leadSourceId,
                        'event_id' => $leadEventId,
                        'sp_number' => $finalSpNumber,
                        'customer_id_text' => $customerIdText !== '' ? $customerIdText : null,
                        'amount' => $amount,
                        'need' => $needVal !== '' ? $needVal : null,
                        'order_date' => $entryDate,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        return response()->json(['ok' => true, 'inserted' => $inserted]);
    }

    public function auditLogs()
    {
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('crm_audit_logs')) {
                $logs = DB::table('crm_audit_logs')
                    ->orderByDesc('created_at')
                    ->limit(100)
                    ->get();
                return response()->json(['logs' => $logs]);
            }
        } catch (\Throwable $e) {
            // fallback
        }

        return response()->json(['logs' => []]);
    }

    public function storeLead(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'phone' => 'required|string|max:50',
            'location' => 'nullable|string|max:150',
            'sourceName' => 'nullable|string|max:100',
            'customerIdText' => 'nullable|string|max:100',
            'status' => 'nullable|string|in:Follow Up,Tanya Harga,Order,Invalid,ORDER,NO ORDER,VISIT,WAITING,INVALID,BADDEBT',
            'claimSelf' => 'nullable|boolean',
        ]);

        $phoneNorm = preg_replace('/\D+/', '', $validated['phone']) ?: $validated['phone'];
        $sourceName = trim((string) ($validated['sourceName'] ?? 'Database Kencana')) ?: 'Database Kencana';

        $source = DB::table('crm_sources')->where('name', $sourceName)->first();
        $sourceId = $source ? (int) $source->id : (int) DB::table('crm_sources')->insertGetId([
            'name' => $sourceName,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $status = $validated['status'] ?? 'Follow Up';
        $picId = !empty($validated['claimSelf']) ? $request->user()?->id : null;
        $leadCode = 'LEAD-' . str_pad((string) ((DB::table('crm_leads')->max('id') ?? 0) + 1), 6, '0', STR_PAD_LEFT);

        $id = DB::table('crm_leads')->insertGetId([
            'lead_code' => $leadCode,
            'name' => trim($validated['name']),
            'phone_raw' => trim($validated['phone']),
            'phone_normalized' => $phoneNorm,
            'location' => trim((string) ($validated['location'] ?? '')) ?: null,
            'source_id' => $sourceId,
            'pic_id' => $picId,
            'status' => $status,
            'needs_completion' => false,
            'is_finished' => strtoupper($status) === 'ORDER',
            'is_invalid' => strtoupper($status) === 'INVALID',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['ok' => true, 'id' => $id, 'leadCode' => $leadCode], 201);
    }

    public function updateLead(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'phone' => 'required|string|max:50',
            'location' => 'nullable|string|max:150',
            'sourceName' => 'nullable|string|max:100',
            'customerIdText' => 'nullable|string|max:100',
        ]);

        $phoneNorm = preg_replace('/\D+/', '', $validated['phone']) ?: $validated['phone'];
        $sourceName = trim((string) ($validated['sourceName'] ?? ''));
        $updateData = [
            'name' => trim($validated['name']),
            'phone_raw' => trim($validated['phone']),
            'phone_normalized' => $phoneNorm,
            'location' => trim((string) ($validated['location'] ?? '')) ?: null,
            'updated_at' => now(),
        ];

        if ($sourceName !== '') {
            $source = DB::table('crm_sources')->where('name', $sourceName)->first();
            $updateData['source_id'] = $source ? (int) $source->id : (int) DB::table('crm_sources')->insertGetId([
                'name' => $sourceName,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $updated = DB::table('crm_leads')->where('id', $id)->update($updateData);
        if (!$updated) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        return response()->json(['ok' => true]);
    }

    public function deleteLead($id)
    {
        if (is_string($id) && str_starts_with($id, 'pnw-')) {
            $pnwId = (int) substr($id, 4);
            $deleted = DB::table('penawaran_leads')->where('id', $pnwId)->delete();
            if (!$deleted) {
                return response()->json(['error' => 'Lead tidak ditemukan'], 404);
            }
            return response()->json(['ok' => true]);
        }

        $deleted = DB::table('crm_leads')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['error' => 'Lead tidak ditemukan'], 404);
        }

        return response()->json(['ok' => true]);
    }

    /**
     * Export leads to CSV (Excel-compatible UTF-8 BOM) with optional kota/lokasi, source, pic, status, search filters.
     */
    public function exportLeads(Request $request)
    {
        $response = $this->leads($request);
        $payload = json_decode($response->getContent(), true);
        $leads = $payload['leads'] ?? [];

        $lokasi = trim((string) $request->query('lokasi', ''));
        $source = trim((string) $request->query('source', ''));
        $pic = trim((string) $request->query('pic', ''));
        $status = trim((string) $request->query('status', ''));
        $search = strtolower(trim((string) $request->query('search', '')));

        $filtered = array_filter($leads, function ($l) use ($lokasi, $source, $pic, $status, $search) {
            if ($lokasi !== '' && $lokasi !== 'ALL') {
                if (strcasecmp(trim((string) ($l['location'] ?? '')), $lokasi) !== 0) {
                    return false;
                }
            }
            if ($source !== '' && $source !== 'ALL') {
                if (($l['source']['name'] ?? '-') !== $source) {
                    return false;
                }
            }
            if ($pic !== '' && $pic !== 'ALL') {
                if (($l['pic']['name'] ?? '-') !== $pic) {
                    return false;
                }
            }
            if ($status !== '' && $status !== 'ALL') {
                $statusText = !empty($l['isFinished']) ? 'Selesai' : ($l['status'] ?? '');
                if ($statusText !== $status) {
                    return false;
                }
            }
            if ($search !== '') {
                $haystack = strtolower(
                    ($l['leadCode'] ?? '') . ' ' .
                    ($l['name'] ?? '') . ' ' .
                    ($l['phoneNormalized'] ?? '') . ' ' .
                    ($l['location'] ?? '') . ' ' .
                    ($l['source']['name'] ?? '')
                );
                if (strpos($haystack, $search) === false) {
                    return false;
                }
            }
            return true;
        });

        $slug = $lokasi !== '' && $lokasi !== 'ALL'
            ? preg_replace('/[^a-z0-9]+/i', '_', strtolower($lokasi))
            : 'semua_kota';
        $filename = 'leads_' . trim($slug, '_') . '_' . date('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($filtered) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Kode', 'Tanggal', 'Nama', 'No. HP', 'Lokasi / Kota', 'Source', 'PIC', 'Status', 'Total Order']);
            foreach ($filtered as $l) {
                fputcsv($out, [
                    $l['leadCode'] ?? '',
                    $l['createdAt'] ?? '',
                    $l['name'] ?? '',
                    $l['phoneNormalized'] ?? '',
                    $l['location'] ?? '',
                    $l['source']['name'] ?? '',
                    $l['pic']['name'] ?? '',
                    !empty($l['isFinished']) ? 'Selesai' : ($l['status'] ?? ''),
                    $l['orderCount'] ?? 0,
                ]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}

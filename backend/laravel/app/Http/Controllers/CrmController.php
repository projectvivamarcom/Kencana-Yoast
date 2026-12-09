<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CrmController extends Controller
{
    public function queue(Request $request)
    {
        $now = Carbon::now();
        $startOfToday = $now->copy()->startOfDay();
        $endOfToday = $now->copy()->endOfDay();

        $leads = DB::table('crm_leads as l')
            ->leftJoin('crm_sources as s', 's.id', '=', 'l.source_id')
            ->select('l.*', 's.name as source_name')
            ->where('l.needs_completion', false)
            ->where('l.is_finished', false)
            ->where('l.is_invalid', false)
            ->orderBy('l.next_follow_up_at', 'asc')
            ->get()
            ->map(function ($l) {
                $l->source = $l->source_name ? ['name' => $l->source_name] : null;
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
            ->select('l.*', 's.name as source_name');

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('l.name', 'ilike', "%{$q}%")
                    ->orWhere('l.phone_normalized', 'ilike', "%{$q}%")
                    ->orWhere('l.lead_code', 'ilike', "%{$q}%");
            });
        }

        $total = (clone $query)->count();
        $leads = $query->orderBy('l.created_at', 'desc')
            ->offset(($page - 1) * $pageSize)
            ->limit($pageSize)
            ->get()
            ->map(function ($l) {
                $l->source = $l->source_name ? ['name' => $l->source_name] : null;
                $l->leadCode = $l->lead_code;
                $l->phoneNormalized = $l->phone_normalized;
                $l->orderCount = $l->order_count;
                $l->isFinished = (bool) $l->is_finished;
                return $l;
            });

        $penawaranLeads = collect();
        if (\Illuminate\Support\Facades\Schema::hasTable('penawaran_leads')) {
            $pQuery = DB::table('penawaran_leads');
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
                        'orderCount' => ($p->status ?? '') === 'Order' ? 1 : 0,
                        'isFinished' => false,
                        'isPenawaran' => true,
                    ];
                });
        }

        $merged = $leads->concat($penawaranLeads)->values();

        return response()->json([
            'total' => $total + $penawaranLeads->count(),
            'page' => $page,
            'pageSize' => $pageSize,
            'leads' => $merged,
        ]);
    }

    public function digitalDashboard()
    {
        $sources = DB::table('crm_sources')
            ->whereIn('name', ['Digital Marketing', 'Website', 'Organic', 'Sosmed'])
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
        });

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

    public function kpi()
    {
        $salesTarget = 150000000;
        $callTarget = 2500;
        $weightSales = 50;
        $weightCall = 50;
        $minAr = 85;
        $zeroBelow = 70;
        $incentiveIndex = 0.10;

        $pics = DB::table('users')
            ->whereIn('id', function ($q) {
                $q->select('pic_id')->from('crm_leads')->whereNotNull('pic_id');
            })
            ->orWhereIn('id', function ($q) {
                $q->select('pic_id')->from('crm_orders')->whereNotNull('pic_id');
            })
            ->select('id', 'name')
            ->get();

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

        return response()->json(['rows' => $rows]);
    }

    public function leadDetail($id)
    {
        $lead = DB::table('crm_leads')->where('id', $id)->first();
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

    public function recordCall(Request $request, $id)
    {
        $validated = $request->validate([
            'result' => 'required|string|in:Follow Up,Order,No Order,Visit,Waiting,Invalid,Tanya Harga',
            'note' => 'nullable|string|max:1000',
            'callDate' => 'nullable|date',
        ]);

        $lead = DB::table('crm_leads')->where('id', $id)->first();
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
            ->whereDate('activity_date', $callDate->toDateString())
            ->first();

        if ($existingActivity) {
            DB::table('crm_daily_call_activities')
                ->where('id', $existingActivity->id)
                ->increment('call_count');
        } else {
            DB::table('crm_daily_call_activities')->insert([
                'pic_id' => $picId,
                'activity_date' => $callDate->toDateString(),
                'call_count' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $updateData = [
            'status' => $validated['result'],
            'is_invalid' => $validated['result'] === 'Invalid',
            'updated_at' => now(),
        ];

        if ($validated['result'] !== 'Order') {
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

        $lead = DB::table('crm_leads')->where('id', $id)->first();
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
            'status' => 'required|string|in:Follow Up,Order,No Order,Visit,Waiting,Invalid,Tanya Harga,Selesai',
        ]);

        $status = $validated['status'];
        $isFinished = $status === 'Selesai';
        $isInvalid = $status === 'Invalid';

        $updated = DB::table('crm_leads')
            ->where('id', $id)
            ->update([
                'status' => $isFinished ? 'Order' : $status,
                'is_finished' => $isFinished,
                'is_invalid' => $isInvalid,
                'updated_at' => now(),
            ]);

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
}

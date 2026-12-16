<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Lembar Region — daftar customer lama per cabang/region untuk di-call ulang.
 * Pembagian region ke PIC tidak tetap (digilir/dirundingkan), jadi siapa pun
 * yang punya akses telemarketing boleh mengambil/melepas region, dan satu region
 * boleh dipegang lebih dari satu PIC.
 */
class CrmRegionController extends Controller
{
    private const CALL_STATUSES = ['Follow Up', 'Tanya Harga', 'Order', 'Invalid'];

    private function picCandidates()
    {
        try {
            return \App\Models\User::whereHas('roles', function ($q) {
                $q->whereIn('name', ['telemarketing', 'supervisor_tele']);
            })->select('id', 'name')->orderBy('name')->get();
        } catch (\Throwable $e) {
            return DB::table('users')->select('id', 'name')->orderBy('name')->get();
        }
    }

    private function picsByRegion(array $regionIds): array
    {
        if (empty($regionIds)) {
            return [];
        }

        $rows = DB::table('crm_region_pics as rp')
            ->join('users as u', 'u.id', '=', 'rp.user_id')
            ->whereIn('rp.region_id', $regionIds)
            ->orderBy('rp.created_at')
            ->get(['rp.region_id', 'u.id', 'u.name']);

        $map = [];
        foreach ($rows as $r) {
            $map[$r->region_id][] = ['id' => $r->id, 'name' => $r->name];
        }
        return $map;
    }

    public function regions()
    {
        $regions = DB::table('crm_regions as r')
            ->leftJoin('crm_region_customers as c', 'c.region_id', '=', 'r.id')
            ->groupBy('r.id', 'r.name', 'r.sort_order')
            ->orderBy('r.sort_order')
            ->orderBy('r.name')
            ->get([
                'r.id',
                'r.name',
                DB::raw('COUNT(c.id) as total'),
                DB::raw('COUNT(c.call_status) as called'),
                DB::raw("SUM(CASE WHEN c.call_status = 'Order' THEN 1 ELSE 0 END) as ordered"),
            ]);

        $pics = $this->picsByRegion($regions->pluck('id')->all());

        return response()->json([
            'regions' => $regions->map(fn ($r) => [
                'id' => (int) $r->id,
                'name' => $r->name,
                'total' => (int) $r->total,
                'called' => (int) $r->called,
                'ordered' => (int) $r->ordered,
                'pics' => $pics[$r->id] ?? [],
            ])->values(),
            'users' => $this->picCandidates(),
            'statuses' => self::CALL_STATUSES,
        ]);
    }

    private function customerQuery(int $regionId, Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $status = trim((string) $request->query('status', ''));

        $query = DB::table('crm_region_customers as c')
            ->leftJoin('users as u', 'u.id', '=', 'c.last_called_by')
            ->where('c.region_id', $regionId);

        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('c.name', 'ilike', "%{$q}%")
                    ->orWhere('c.phone', 'ilike', "%{$q}%")
                    ->orWhere('c.customer_code', 'ilike', "%{$q}%");
            });
        }

        if ($status === '__belum') {
            $query->whereNull('c.call_status');
        } elseif ($status !== '' && $status !== 'all') {
            $query->where('c.call_status', $status);
        }

        return $query;
    }

    private function mapCustomer($c): array
    {
        return [
            'id' => (int) $c->id,
            'no' => (int) $c->row_no,
            'customerCode' => $c->customer_code,
            'name' => $c->name,
            'phone' => $c->phone,
            'callStatus' => $c->call_status,
            'note' => $c->note,
            'lastCalledAt' => $c->last_called_at,
            'lastCalledBy' => $c->last_called_by_name ?? null,
        ];
    }

    public function customers(Request $request, $regionId)
    {
        $region = DB::table('crm_regions')->where('id', $regionId)->first();
        if (!$region) {
            return response()->json(['error' => 'Region tidak ditemukan'], 404);
        }

        $page = max(1, (int) $request->query('page', 1));
        $pageSize = min(200, max(1, (int) $request->query('pageSize', 50)));

        $query = $this->customerQuery((int) $regionId, $request);
        $total = (clone $query)->count();

        $rows = $query->orderBy('c.row_no')
            ->offset(($page - 1) * $pageSize)
            ->limit($pageSize)
            ->get(['c.*', 'u.name as last_called_by_name']);

        $pics = $this->picsByRegion([(int) $regionId]);

        return response()->json([
            'region' => ['id' => (int) $region->id, 'name' => $region->name, 'pics' => $pics[$region->id] ?? []],
            'total' => $total,
            'page' => $page,
            'pageSize' => $pageSize,
            'customers' => $rows->map(fn ($c) => $this->mapCustomer($c))->values(),
        ]);
    }

    /** Simpan hasil call + keterangan untuk satu customer. */
    public function updateCustomer(Request $request, $id)
    {
        $validated = $request->validate([
            'callStatus' => 'nullable|string|in:' . implode(',', self::CALL_STATUSES),
            'note' => 'nullable|string|max:2000',
        ]);

        $customer = DB::table('crm_region_customers')->where('id', $id)->first();
        if (!$customer) {
            return response()->json(['error' => 'Customer tidak ditemukan'], 404);
        }

        $userId = $request->user()?->id;
        $status = $validated['callStatus'] ?? null;
        $note = isset($validated['note']) && trim($validated['note']) !== '' ? trim($validated['note']) : null;

        DB::transaction(function () use ($id, $userId, $status, $note) {
            DB::table('crm_region_customers')->where('id', $id)->update([
                'call_status' => $status,
                'note' => $note,
                'last_called_at' => now(),
                'last_called_by' => $userId,
                'updated_at' => now(),
            ]);

            DB::table('crm_region_customer_logs')->insert([
                'customer_id' => $id,
                'user_id' => $userId,
                'call_status' => $status,
                'note' => $note,
                'called_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        $row = DB::table('crm_region_customers as c')
            ->leftJoin('users as u', 'u.id', '=', 'c.last_called_by')
            ->where('c.id', $id)
            ->first(['c.*', 'u.name as last_called_by_name']);

        return response()->json(['ok' => true, 'customer' => $this->mapCustomer($row)]);
    }

    public function customerHistory($id)
    {
        $logs = DB::table('crm_region_customer_logs as l')
            ->leftJoin('users as u', 'u.id', '=', 'l.user_id')
            ->where('l.customer_id', $id)
            ->orderByDesc('l.called_at')
            ->orderByDesc('l.id')
            ->get(['l.id', 'l.call_status', 'l.note', 'l.called_at', 'u.name as pic_name']);

        return response()->json(['logs' => $logs]);
    }

    /** Pegang region: diri sendiri, atau PIC lain bila hasil rundingan (userId). */
    public function addPic(Request $request, $regionId)
    {
        $validated = $request->validate(['userId' => 'nullable|integer|exists:users,id']);

        if (!DB::table('crm_regions')->where('id', $regionId)->exists()) {
            return response()->json(['error' => 'Region tidak ditemukan'], 404);
        }

        $userId = $validated['userId'] ?? $request->user()?->id;
        DB::table('crm_region_pics')->updateOrInsert(
            ['region_id' => $regionId, 'user_id' => $userId],
            ['created_at' => now(), 'updated_at' => now()]
        );

        return response()->json(['ok' => true, 'pics' => $this->picsByRegion([(int) $regionId])[$regionId] ?? []]);
    }

    /** Lepas region (diri sendiri, atau PIC lain lewat userId). */
    public function removePic(Request $request, $regionId)
    {
        $userId = $request->query('userId') ?: $request->user()?->id;

        DB::table('crm_region_pics')
            ->where('region_id', $regionId)
            ->where('user_id', $userId)
            ->delete();

        return response()->json(['ok' => true, 'pics' => $this->picsByRegion([(int) $regionId])[$regionId] ?? []]);
    }

    /** Ekspor satu region ke CSV (dibuka di Excel), format sama dengan lembaran aslinya. */
    public function export(Request $request, $regionId)
    {
        $region = DB::table('crm_regions')->where('id', $regionId)->first();
        if (!$region) {
            return response()->json(['error' => 'Region tidak ditemukan'], 404);
        }

        $rows = $this->customerQuery((int) $regionId, $request)
            ->orderBy('c.row_no')
            ->get(['c.*', 'u.name as last_called_by_name']);

        $out = fopen('php://temp', 'r+');
        fwrite($out, "\xEF\xBB\xBF"); // BOM supaya Excel membaca UTF-8
        fputcsv($out, ['No', 'Customer ID', 'Nama Customer', 'Telepon', 'Status Call', 'Keterangan', 'Terakhir Di-call', 'Oleh']);
        foreach ($rows as $c) {
            fputcsv($out, [
                $c->row_no,
                $c->customer_code,
                $c->name,
                $c->phone,
                $c->call_status,
                $c->note,
                $c->last_called_at,
                $c->last_called_by_name,
            ]);
        }
        rewind($out);
        $csv = stream_get_contents($out);
        fclose($out);

        $filename = 'REGION_' . preg_replace('/[^A-Za-z0-9_-]+/', '_', $region->name) . '_' . now()->format('Ymd') . '.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }
}

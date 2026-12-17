<?php

namespace App\Http\Controllers;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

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

    private function ensureSchemaAndSeed(): void
    {
        if (!Schema::hasTable('crm_regions')) {
            Schema::create('crm_regions', function (Blueprint $table) {
                $table->id();
                $table->string('name', 100)->unique();
                $table->unsignedInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('crm_region_customers')) {
            Schema::create('crm_region_customers', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('region_id');
                $table->unsignedInteger('row_no')->default(0);
                $table->string('customer_code', 50)->nullable();
                $table->string('name', 255);
                $table->string('address', 500)->nullable();
                $table->string('phone', 100)->nullable();
                $table->string('call_status', 32)->nullable();
                $table->text('note')->nullable();
                $table->text('notes')->nullable();
                $table->unsignedBigInteger('last_called_by')->nullable();
                $table->string('last_called_by_name', 150)->nullable();
                $table->timestamp('last_called_at')->nullable();
                $table->date('next_follow_up_at')->nullable();
                $table->timestamps();

                $table->index(['region_id', 'call_status']);
                $table->index('name');
                $table->index('phone');
            });
        }

        if (!Schema::hasColumn('crm_region_customers', 'row_no')) {
            Schema::table('crm_region_customers', function (Blueprint $table) {
                $table->unsignedInteger('row_no')->default(0)->after('region_id');
            });
        }

        if (!Schema::hasColumn('crm_region_customers', 'customer_code')) {
            Schema::table('crm_region_customers', function (Blueprint $table) {
                $table->string('customer_code', 50)->nullable()->after('row_no');
            });
        }

        if (!Schema::hasColumn('crm_region_customers', 'note')) {
            Schema::table('crm_region_customers', function (Blueprint $table) {
                $table->text('note')->nullable()->after('call_status');
            });
        }

        if (!Schema::hasTable('crm_region_pics')) {
            Schema::create('crm_region_pics', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('region_id');
                $table->unsignedBigInteger('user_id');
                $table->string('user_name', 150);
                $table->unsignedBigInteger('assigned_by')->nullable();
                $table->timestamp('assigned_at')->nullable();
                $table->timestamps();

                $table->unique(['region_id', 'user_id']);
                $table->index('user_id');
            });
        }

        if (!Schema::hasTable('crm_region_customer_logs')) {
            Schema::create('crm_region_customer_logs', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('customer_id');
                $table->unsignedBigInteger('region_id');
                $table->unsignedBigInteger('pic_user_id')->nullable();
                $table->string('pic_name', 150)->nullable();
                $table->string('call_status', 32)->nullable();
                $table->text('note')->nullable();
                $table->text('notes')->nullable();
                $table->date('next_follow_up_at')->nullable();
                $table->timestamp('created_at')->useCurrent();

                $table->index(['customer_id', 'created_at']);
            });
        }

        if (Schema::hasTable('crm_region_customers') && !Schema::hasColumn('crm_region_customers', 'address')) {
            Schema::table('crm_region_customers', function (Blueprint $table) {
                $table->string('address', 500)->nullable()->after('name');
            });
        }

        if (DB::table('crm_regions')->count() === 0) {
            $seedPath = database_path('data/region_customers_seed.json');
            if (is_file($seedPath)) {
                $data = json_decode((string) file_get_contents($seedPath), true);
                if (is_array($data)) {
                    DB::transaction(function () use ($data) {
                        $now = now();
                        $order = 1;
                        foreach ($data as $regionName => $rows) {
                            $regionId = DB::table('crm_regions')->insertGetId([
                                'name' => $regionName,
                                'sort_order' => $order++,
                                'created_at' => $now,
                                'updated_at' => $now,
                            ]);
                            $batch = [];
                            foreach ($rows as $row) {
                                $batch[] = [
                                    'region_id' => $regionId,
                                    'name' => mb_substr((string) ($row['name'] ?? ''), 0, 255),
                                    'address' => mb_substr((string) ($row['address'] ?? ''), 0, 500),
                                    'phone' => mb_substr((string) ($row['phone'] ?? ''), 0, 100),
                                    'created_at' => $now,
                                    'updated_at' => $now,
                                ];
                                if (count($batch) >= 500) {
                                    DB::table('crm_region_customers')->insert($batch);
                                    $batch = [];
                                }
                            }
                            if (!empty($batch)) {
                                DB::table('crm_region_customers')->insert($batch);
                            }
                        }
                    });
                }
            }
        }
    }

    private function syncLeadsToRegions(): void
    {
        try {
            if (!Schema::hasTable('crm_leads')) {
                return;
            }
            $leads = DB::table('crm_leads')
                ->whereNotNull('location')
                ->where('location', '!=', '')
                ->where('location', '!=', '-')
                ->get(['lead_code', 'name', 'phone_normalized', 'location', 'status']);

            if ($leads->isEmpty()) {
                return;
            }

            $existingRegions = DB::table('crm_regions')->pluck('id', 'name')->all();
            $existingCodes = DB::table('crm_region_customers')
                ->whereNotNull('customer_code')
                ->pluck('customer_code')
                ->flip()
                ->all();

            $now = now();
            $maxOrder = (int) DB::table('crm_regions')->max('sort_order');
            $toInsert = [];

            foreach ($leads as $lead) {
                $loc = trim((string) $lead->location);
                if ($loc === '' || $loc === '-') {
                    continue;
                }
                $regionName = mb_strtoupper($loc);
                if (!isset($existingRegions[$regionName])) {
                    $maxOrder++;
                    $regionId = DB::table('crm_regions')->insertGetId([
                        'name' => mb_substr($regionName, 0, 100),
                        'sort_order' => $maxOrder,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                    $existingRegions[$regionName] = $regionId;
                } else {
                    $regionId = $existingRegions[$regionName];
                }

                $code = (string) ($lead->lead_code ?? '');
                if ($code !== '' && isset($existingCodes[$code])) {
                    continue;
                }
                if ($code !== '') {
                    $existingCodes[$code] = true;
                }

                $toInsert[] = [
                    'region_id' => $regionId,
                    'customer_code' => $code !== '' ? $code : null,
                    'name' => mb_substr((string) ($lead->name ?? '-'), 0, 255),
                    'address' => mb_substr($loc, 0, 500),
                    'phone' => mb_substr((string) ($lead->phone_normalized ?? ''), 0, 100),
                    'call_status' => $lead->status ?: null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            if (!empty($toInsert)) {
                foreach (array_chunk($toInsert, 500) as $chunk) {
                    DB::table('crm_region_customers')->insert($chunk);
                }
            }
        } catch (\Throwable $e) {
            // Keep regions endpoint resilient even if crm_leads schema differs
        }
    }

    public function regions()
    {
        $this->ensureSchemaAndSeed();
        $this->syncLeadsToRegions();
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

    public function storeRegion(Request $request)
    {
        $this->ensureSchemaAndSeed();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
        ]);

        $name = trim($validated['name']);
        $exists = DB::table('crm_regions')
            ->whereRaw('LOWER(name) = ?', [strtolower($name)])
            ->exists();

        if ($exists) {
            return response()->json(['error' => 'Region/cabang sudah ada.'], 422);
        }

        $maxOrder = (int) DB::table('crm_regions')->max('sort_order');
        $id = DB::table('crm_regions')->insertGetId([
            'name' => $name,
            'sort_order' => $maxOrder + 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'ok' => true,
            'region' => [
                'id' => $id,
                'name' => $name,
            ],
        ], 201);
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
        $userName = DB::table('users')->where('id', $userId)->value('name') ?? $request->user()?->name ?? 'PIC';
        DB::table('crm_region_pics')->updateOrInsert(
            ['region_id' => (int) $regionId, 'user_id' => (int) $userId],
            [
                'user_name' => $userName,
                'assigned_by' => $request->user()?->id,
                'assigned_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]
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

    /**
     * Import Excel (.xlsx) multi-sheet langsung ke tabel crm_regions & crm_region_customers.
     */
    public function importExcel(Request $request)
    {
        $this->ensureSchemaAndSeed();

        if (!$request->hasFile('file')) {
            return response()->json(['error' => 'File Excel (.xlsx) wajib dipilih.'], 422);
        }

        $file = $request->file('file');
        $zip = new \ZipArchive();
        if ($zip->open($file->getRealPath()) !== true) {
            return response()->json(['error' => 'Gagal membuka file .xlsx. Pastikan formatnya valid.'], 422);
        }

        $strings = [];
        if (($sharedXml = $zip->getFromName('xl/sharedStrings.xml')) !== false) {
            $sxml = @simplexml_load_string($sharedXml);
            if ($sxml && isset($sxml->si)) {
                foreach ($sxml->si as $si) {
                    $t = '';
                    if (isset($si->t)) {
                        $t = (string) $si->t;
                    } elseif (isset($si->r)) {
                        foreach ($si->r as $r) {
                            $t .= (string) $r->t;
                        }
                    }
                    $strings[] = $t;
                }
            }
        }

        $wbXml = @simplexml_load_string((string) $zip->getFromName('xl/workbook.xml'));
        $relsXml = @simplexml_load_string((string) $zip->getFromName('xl/_rels/workbook.xml.rels'));
        if (!$wbXml || !$relsXml) {
            $zip->close();
            return response()->json(['error' => 'Struktur workbook Excel tidak valid.'], 422);
        }

        $relMap = [];
        foreach ($relsXml->Relationship as $rel) {
            $relMap[(string) $rel['Id']] = (string) $rel['Target'];
        }

        $existingRegions = DB::table('crm_regions')->pluck('id', 'name')->all();
        $maxOrder = (int) DB::table('crm_regions')->max('sort_order');
        $now = now();
        $inserted = 0;
        $skipped = 0;
        $regionCount = 0;

        foreach ($wbXml->sheets->sheet as $sheet) {
            $regionName = mb_strtoupper(trim((string) $sheet['name']));
            if ($regionName === '') {
                continue;
            }
            $rid = (string) $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
            if (!isset($relMap[$rid])) {
                continue;
            }
            $target = 'xl/' . ltrim($relMap[$rid], '/');
            $sheetXml = @simplexml_load_string((string) $zip->getFromName($target));
            if (!$sheetXml || !isset($sheetXml->sheetData->row)) {
                continue;
            }

            if (!isset($existingRegions[$regionName])) {
                $maxOrder++;
                $regionId = DB::table('crm_regions')->insertGetId([
                    'name' => mb_substr($regionName, 0, 100),
                    'sort_order' => $maxOrder,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
                $existingRegions[$regionName] = $regionId;
            } else {
                $regionId = $existingRegions[$regionName];
            }
            $regionCount++;

            $existingKeys = DB::table('crm_region_customers')
                ->where('region_id', $regionId)
                ->get(['name', 'phone'])
                ->mapWithKeys(fn ($c) => [strtolower(trim($c->name) . '|' . trim((string) $c->phone)) => true])
                ->all();

            $batch = [];
            $rowNo = 0;
            $first = true;
            foreach ($sheetXml->sheetData->row as $row) {
                if ($first) {
                    $first = false;
                    continue;
                }
                $vals = ['', '', ''];
                foreach ($row->c as $c) {
                    $col = preg_replace('/[0-9]+/', '', (string) $c['r']);
                    $idx = $col === 'A' ? 0 : ($col === 'B' ? 1 : ($col === 'C' ? 2 : -1));
                    if ($idx < 0) continue;
                    $v = isset($c->v) ? (string) $c->v : '';
                    if ((string) $c['t'] === 's' && $v !== '') {
                        $v = $strings[(int) $v] ?? '';
                    }
                    $vals[$idx] = trim($v);
                }
                if ($vals[0] === '' && $vals[1] === '' && $vals[2] === '') continue;
                if (strcasecmp($vals[0], 'Nama Customer') === 0) continue;

                $key = strtolower($vals[0] . '|' . $vals[2]);
                if (isset($existingKeys[$key])) {
                    $skipped++;
                    continue;
                }
                $existingKeys[$key] = true;
                $rowNo++;
                $batch[] = [
                    'region_id' => $regionId,
                    'row_no' => $rowNo,
                    'name' => mb_substr($vals[0], 0, 255),
                    'address' => mb_substr($vals[1], 0, 500),
                    'phone' => mb_substr($vals[2], 0, 100),
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
                $inserted++;

                if (count($batch) >= 500) {
                    DB::table('crm_region_customers')->insert($batch);
                    $batch = [];
                }
            }
            if (!empty($batch)) {
                DB::table('crm_region_customers')->insert($batch);
            }
        }

        $zip->close();

        return response()->json([
            'ok' => true,
            'regions' => $regionCount,
            'inserted' => $inserted,
            'skipped' => $skipped,
        ]);
    }
}

<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use ZipArchive;

class ImportTelemarketingExcel extends Command
{
    protected $signature = 'crm:import-excel
        {path? : Path to the .xlsx file}
        {--dry-run : Preview counts without writing to database}';

    protected $description = 'Import telemarketing leads & orders from Excel (.xlsx) into CRM tables';

    public function handle(): int
    {
        $path = $this->argument('path')
            ?: base_path('../../LAPORAN_DETAIL_PERFORMANCE_TELEMARKETING_2026_(1).xlsx');

        if (!file_exists($path)) {
            $this->error("File tidak ditemukan: {$path}");
            return self::FAILURE;
        }

        $dryRun = (bool) $this->option('dry-run');
        $this->info(($dryRun ? '[DRY-RUN] ' : '') . "Membaca file: {$path}");

        $sheets = $this->readXlsxSheets($path, [
            'DATABASE CALL & ORDER',
            'DATABASE DIGITAL MARKETING',
            'DATABASE EVENT',
        ]);

        if (empty($sheets)) {
            $this->error('Tidak ada sheet database yang ditemukan di file Excel.');
            return self::FAILURE;
        }

        // Map PIC users (wawa, acha, adel - lowercase)
        $picMap = [];
        $users = DB::table('users')->select('id', 'name', 'email')->get();
        foreach ($users as $u) {
            $n = strtolower(trim((string) $u->name));
            $e = strtolower(trim((string) $u->email));
            $picMap[$n] = $u->id;
            $picMap[$e] = $u->id;
            foreach (['wawa', 'acha', 'adel'] as $alias) {
                if (str_contains($n, $alias) || str_contains($e, $alias)) {
                    $picMap[$alias] = $u->id;
                }
            }
        }

        $sourceMap = [
            'DATABASE CALL & ORDER' => 'Database Kencana',
            'DATABASE DIGITAL MARKETING' => 'Digital Marketing',
            'DATABASE EVENT' => 'Event Marketing',
        ];

        $totalLeads = 0;
        $totalOrders = 0;

        foreach ($sheets as $sheetName => $rows) {
            $sourceName = $sourceMap[$sheetName] ?? 'Database Kencana';
            $sourceId = $dryRun ? 0 : $this->ensureSource($sourceName);

            $parsed = $this->parseSheetRows($rows);
            $this->line("Sheet [{$sheetName}]: " . count($parsed) . ' baris valid ditemukan.');

            foreach ($parsed as $row) {
                $name = trim((string) ($row['nama'] ?? $row['nama customer'] ?? $row['customer'] ?? ''));
                $phone = preg_replace('/\D+/', '', (string) ($row['no hp'] ?? $row['no. hp'] ?? $row['hp'] ?? $row['telepon'] ?? ''));
                if ($name === '' && $phone === '') {
                    continue;
                }

                $picRaw = strtolower(trim((string) ($row['pic'] ?? $row['sales'] ?? '')));
                $picId = $picMap[$picRaw] ?? null;

                $statusRaw = strtoupper(trim((string) ($row['status'] ?? 'WAITING')));
                $status = in_array($statusRaw, ['ORDER', 'NO ORDER', 'VISIT', 'WAITING', 'INVALID', 'BADDEBT'], true)
                    ? $statusRaw
                    : 'WAITING';

                $noSp = trim((string) ($row['no sp'] ?? $row['no. sp'] ?? ''));
                $omsetRaw = preg_replace('/[^\d.]/', '', (string) ($row['omset'] ?? $row['nominal'] ?? '0'));
                $omset = (float) ($omsetRaw ?: 0);

                $totalLeads++;
                if ($noSp !== '' || $omset > 0) {
                    $totalOrders++;
                }

                if ($dryRun) {
                    continue;
                }

                $existing = $phone !== ''
                    ? DB::table('crm_leads')->where('phone_normalized', $phone)->first()
                    : null;

                $leadData = [
                    'name' => $name ?: 'Tanpa Nama',
                    'phone_raw' => $phone ?: '-',
                    'phone_normalized' => $phone ?: ('excel-' . Str::random(8)),
                    'location' => trim((string) ($row['lokasi'] ?? $row['kota'] ?? $row['area'] ?? '')) ?: null,
                    'source_id' => $sourceId,
                    'pic_user_id' => $picId,
                    'status' => $status,
                    'is_finished' => $status === 'ORDER',
                    'is_invalid' => $status === 'INVALID',
                    'updated_at' => now(),
                ];

                if ($existing) {
                    DB::table('crm_leads')->where('id', $existing->id)->update($leadData);
                    $leadId = $existing->id;
                } else {
                    $leadData['code'] = 'XLS-' . strtoupper(Str::random(6));
                    $leadData['created_at'] = now();
                    $leadId = DB::table('crm_leads')->insertGetId($leadData);
                }

                if ($noSp !== '' || $omset > 0) {
                    $spCode = $noSp !== '' ? $noSp : ('SP-XLS-' . $leadId);
                    $existsOrder = DB::table('crm_lead_orders')->where('no_sp', $spCode)->exists();
                    if (!$existsOrder) {
                        DB::table('crm_lead_orders')->insert([
                            'lead_id' => $leadId,
                            'pic_user_id' => $picId,
                            'no_sp' => $spCode,
                            'omset' => $omset,
                            'product_note' => trim((string) ($row['kebutuhan'] ?? $row['produk'] ?? '')) ?: null,
                            'ordered_at' => now(),
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                }
            }
        }

        $this->info(($dryRun ? '[DRY-RUN] ' : '') . "Selesai. Total Lead: {$totalLeads}, Total Order: {$totalOrders}");
        return self::SUCCESS;
    }

    private function ensureSource(string $name): int
    {
        $existing = DB::table('crm_sources')->where('name', $name)->first();
        if ($existing) {
            return (int) $existing->id;
        }
        return (int) DB::table('crm_sources')->insertGetId([
            'name' => $name,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function readXlsxSheets(string $path, array $targetNames): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            return [];
        }

        $sharedStrings = [];
        if (($ssXml = $zip->getFromName('xl/sharedStrings.xml')) !== false) {
            $ss = @simplexml_load_string($ssXml);
            if ($ss) {
                foreach ($ss->si as $si) {
                    $text = '';
                    if (isset($si->t)) {
                        $text = (string) $si->t;
                    } elseif (isset($si->r)) {
                        foreach ($si->r as $r) {
                            $text .= (string) ($r->t ?? '');
                        }
                    }
                    $sharedStrings[] = $text;
                }
            }
        }

        $rels = [];
        if (($relsXml = $zip->getFromName('xl/_rels/workbook.xml.rels')) !== false) {
            $rx = @simplexml_load_string($relsXml);
            if ($rx) {
                foreach ($rx->Relationship as $rel) {
                    $rels[(string) $rel['Id']] = 'xl/' . ltrim((string) $rel['Target'], '/');
                }
            }
        }

        $result = [];
        if (($wbXml = $zip->getFromName('xl/workbook.xml')) !== false) {
            $wb = @simplexml_load_string($wbXml);
            if ($wb) {
                foreach ($wb->sheets->sheet as $sheet) {
                    $name = (string) $sheet['name'];
                    if (!in_array($name, $targetNames, true)) {
                        continue;
                    }
                    $rId = (string) $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
                    $sheetPath = $rels[$rId] ?? null;
                    if ($sheetPath && ($xmlStr = $zip->getFromName($sheetPath)) !== false) {
                        $result[$name] = $this->extractRowsFromSheetXml($xmlStr, $sharedStrings);
                    }
                }
            }
        }

        $zip->close();
        return $result;
    }

    private function extractRowsFromSheetXml(string $xmlStr, array $sharedStrings): array
    {
        $xml = @simplexml_load_string($xmlStr);
        if (!$xml || !isset($xml->sheetData->row)) {
            return [];
        }

        $rows = [];
        foreach ($xml->sheetData->row as $row) {
            $cells = [];
            foreach ($row->c as $c) {
                $ref = (string) $c['r'];
                $colLetters = preg_replace('/\d+/', '', $ref);
                $colIdx = $this->colToIndex($colLetters);
                $type = (string) $c['t'];
                $val = isset($c->v) ? (string) $c->v : '';
                if ($type === 's' && isset($sharedStrings[(int) $val])) {
                    $val = $sharedStrings[(int) $val];
                }
                $cells[$colIdx] = trim($val);
            }
            if (!empty($cells)) {
                ksort($cells);
                $rows[] = $cells;
            }
        }

        return $rows;
    }

    private function colToIndex(string $letters): int
    {
        $idx = 0;
        $len = strlen($letters);
        for ($i = 0; $i < $len; $i++) {
            $idx = $idx * 26 + (ord($letters[$i]) - ord('A') + 1);
        }
        return max(0, $idx - 1);
    }

    private function parseSheetRows(array $rows): array
    {
        $headerIdx = null;
        $headers = [];

        foreach ($rows as $i => $r) {
            $joined = strtolower(implode(' ', $r));
            if (str_contains($joined, 'nama') && (str_contains($joined, 'hp') || str_contains($joined, 'status') || str_contains($joined, 'pic'))) {
                $headerIdx = $i;
                foreach ($r as $col => $h) {
                    $headers[$col] = strtolower(trim(preg_replace('/\s+/', ' ', $h)));
                }
                break;
            }
        }

        if ($headerIdx === null) {
            return [];
        }

        $out = [];
        for ($i = $headerIdx + 1; $i < count($rows); $i++) {
            $assoc = [];
            foreach ($headers as $col => $key) {
                if ($key !== '') {
                    $assoc[$key] = $rows[$i][$col] ?? '';
                }
            }
            $out[] = $assoc;
        }

        return $out;
    }
}

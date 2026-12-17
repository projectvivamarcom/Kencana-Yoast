<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use ZipArchive;

class ImportRegionCustomers extends Command
{
    protected $signature = 'crm:import-region-customers
        {path : Path ke file .xlsx (satu sheet = satu region/cabang)}
        {--dry-run : Hanya tampilkan jumlah, tanpa menulis ke database}';

    protected $description = 'Import daftar customer per region (Lembar Region) dari Excel. Aman dijalankan ulang: catatan & status call tidak ditimpa.';

    public function handle(): int
    {
        $path = (string) $this->argument('path');
        if (!is_file($path)) {
            $this->error("File tidak ditemukan: {$path}");
            return self::FAILURE;
        }

        $dryRun = (bool) $this->option('dry-run');
        $sheets = $this->readAllSheets($path);
        if (empty($sheets)) {
            $this->error('Tidak ada sheet yang terbaca.');
            return self::FAILURE;
        }

        $totalNew = 0;
        $totalExisting = 0;
        $totalSkipped = 0;

        foreach (array_values($sheets) as $i => [$regionName, $rows]) {
            // Baris 1 = judul, baris 2 = header, data mulai baris 3. Kolom: No | Customer ID | Nama | Telepon | Keterangan
            $customers = [];
            $seen = [];
            foreach ($rows as $rowNum => $cells) {
                if ($rowNum <= 2) {
                    continue;
                }
                $name = trim((string) ($cells['C'] ?? ''));
                if ($name === '') {
                    continue;
                }
                $code = trim((string) ($cells['B'] ?? ''));
                $phone = trim((string) ($cells['D'] ?? ''));
                $key = $code . '|' . mb_strtolower($name) . '|' . $phone;
                if (isset($seen[$key])) {
                    $totalSkipped++; // baris persis sama (duplikat di file sumber)
                    continue;
                }
                $seen[$key] = true;
                $customers[] = [
                    'row_no' => count($customers) + 1,
                    'customer_code' => $code !== '' ? $code : null,
                    'name' => $name,
                    'phone' => $phone !== '' ? $phone : null,
                    'note' => trim((string) ($cells['E'] ?? '')) ?: null,
                ];
            }

            $this->line(sprintf('%-14s %d customer', $regionName, count($customers)));
            if ($dryRun) {
                $totalNew += count($customers);
                continue;
            }

            DB::transaction(function () use ($regionName, $i, $customers, &$totalNew, &$totalExisting) {
                $region = DB::table('crm_regions')->where('name', $regionName)->first();
                $regionId = $region
                    ? $region->id
                    : DB::table('crm_regions')->insertGetId([
                        'name' => $regionName,
                        'sort_order' => $i + 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                foreach ($customers as $c) {
                    $existing = DB::table('crm_region_customers')
                        ->where('region_id', $regionId)
                        ->where('customer_code', $c['customer_code'])
                        ->where('name', $c['name'])
                        ->where('phone', $c['phone'])
                        ->first();

                    if ($existing) {
                        DB::table('crm_region_customers')->where('id', $existing->id)->update([
                            'row_no' => $c['row_no'],
                            'updated_at' => now(),
                        ]);
                        $totalExisting++;
                    } else {
                        DB::table('crm_region_customers')->insert($c + [
                            'region_id' => $regionId,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $totalNew++;
                    }
                }
            });
        }

        $this->info(($dryRun ? '[DRY-RUN] ' : '') . "Baru: {$totalNew}, sudah ada: {$totalExisting}, duplikat persis dilewati: {$totalSkipped}");
        return self::SUCCESS;
    }

    /** @return array<int, array{0: string, 1: array<int, array<string, string>>}> */
    private function readAllSheets(string $path): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            return [];
        }

        $shared = [];
        if (($ssXml = $zip->getFromName('xl/sharedStrings.xml')) !== false) {
            $ss = @simplexml_load_string($ssXml);
            if ($ss) {
                foreach ($ss->si as $si) {
                    $text = '';
                    if (isset($si->t)) {
                        $text = (string) $si->t;
                    } else {
                        foreach ($si->r as $r) {
                            $text .= (string) ($r->t ?? '');
                        }
                    }
                    $shared[] = $text;
                }
            }
        }

        $rels = [];
        if (($relsXml = $zip->getFromName('xl/_rels/workbook.xml.rels')) !== false) {
            $rx = @simplexml_load_string($relsXml);
            if ($rx) {
                foreach ($rx->Relationship as $rel) {
                    $rels[(string) $rel['Id']] = 'xl/' . ltrim(preg_replace('#^/?xl/#', '', (string) $rel['Target']), '/');
                }
            }
        }

        $result = [];
        if (($wbXml = $zip->getFromName('xl/workbook.xml')) !== false) {
            $wb = @simplexml_load_string($wbXml);
            if ($wb) {
                foreach ($wb->sheets->sheet as $sheet) {
                    $name = trim((string) $sheet['name']);
                    $rId = (string) $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
                    $sheetPath = $rels[$rId] ?? null;
                    if ($sheetPath && ($xml = $zip->getFromName($sheetPath)) !== false) {
                        $result[] = [$name, $this->parseSheet($xml, $shared)];
                    }
                }
            }
        }

        $zip->close();
        return $result;
    }

    /** @return array<int, array<string, string>> baris (nomor baris Excel) => [kolom => nilai] */
    private function parseSheet(string $xmlStr, array $shared): array
    {
        $xml = @simplexml_load_string($xmlStr);
        if (!$xml || !isset($xml->sheetData->row)) {
            return [];
        }

        $rows = [];
        foreach ($xml->sheetData->row as $row) {
            $cells = [];
            foreach ($row->c as $c) {
                $col = preg_replace('/\d+/', '', (string) $c['r']);
                $type = (string) $c['t'];
                if ($type === 'inlineStr') {
                    $val = (string) ($c->is->t ?? '');
                } else {
                    $val = isset($c->v) ? (string) $c->v : '';
                    if ($type === 's') {
                        $val = $shared[(int) $val] ?? '';
                    }
                }
                $cells[$col] = trim($val);
            }
            $rows[(int) $row['r']] = $cells;
        }

        return $rows;
    }
}

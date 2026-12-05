<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class FigmaNewsletterImportService
{
    private const FIGMA_API_BASE = 'https://api.figma.com/v1';

    /**
     * Parse a Figma design/file URL into file_key and normalized colon-delimited node_id.
     *
     * @return array{file_key: string, node_id: string}
     */
    public function parseFigmaUrl(string $url): array
    {
        $url = trim($url);
        $parsed = parse_url($url);

        if (!$parsed || empty($parsed['host']) || !str_contains(strtolower($parsed['host']), 'figma.com')) {
            throw new RuntimeException('URL harus berasal dari figma.com (contoh: https://www.figma.com/design/...?node-id=...).');
        }

        $path = (string) ($parsed['path'] ?? '');
        if (!preg_match('#/(?:design|file|board|proto)/([A-Za-z0-9]+)#', $path, $matches)) {
            throw new RuntimeException('Format link Figma tidak dikenali. Pastikan link berasal dari file/design Figma.');
        }

        $fileKey = $matches[1];
        $queryParams = [];
        parse_str((string) ($parsed['query'] ?? ''), $queryParams);

        $rawNodeId = trim((string) ($queryParams['node-id'] ?? ''));
        if ($rawNodeId === '') {
            throw new RuntimeException('Link Figma belum memilih Frame (tidak ada parameter node-id). Di Figma, klik Frame desain email lalu klik kanan -> Copy link to selection.');
        }

        $nodeId = str_replace('-', ':', urldecode($rawNodeId));

        return [
            'file_key' => $fileKey,
            'node_id' => $nodeId,
        ];
    }

    /**
     * Import a Figma frame into newsletter image blocks (1-column and multi-column rows) with auto-detected links.
     *
     * @return array{frame_name: string, blocks: array<int, array<string, mixed>>, exported_count: int, notice: ?string}
     */
    public function importFromUrl(string $figmaUrl, bool $singleImage = false): array
    {
        $token = trim((string) config('services.figma.token'));
        if ($token === '') {
            throw new RuntimeException('FIGMA_ACCESS_TOKEN belum dikonfigurasi di file .env server.');
        }

        ['file_key' => $fileKey, 'node_id' => $nodeId] = $this->parseFigmaUrl($figmaUrl);

        $cacheKey = 'figma_node_doc_' . md5("{$fileKey}|{$nodeId}");
        $document = Cache::get($cacheKey);

        if (!$singleImage || !is_array($document)) {
            if (!$singleImage && !is_array($document)) {
                $document = $this->fetchFrameDocument($token, $fileKey, $nodeId);
                Cache::put($cacheKey, $document, now()->addMinutes(10));
            }
        }

        if ($singleImage && !is_array($document)) {
            $frameName = 'Desain Figma';
            $notice = null;
            $rawRows = [['node' => ['id' => $nodeId, 'name' => 'Desain Figma', 'type' => 'FRAME']]];
        } else {
            $frameName = trim((string) ($document['name'] ?? 'Desain Figma'));
            $notice = null;

            if ($singleImage) {
                $rawRows = [['node' => $document]];
            } elseif ($this->frameHasOverlappingLayers($document)) {
                $rawRows = [['node' => $document]];
                $notice = 'Frame ini memiliki layer teks/elemen yang menumpuk di atas gambar latar tanpa di-group per section, sehingga diimpor sebagai 1 gambar utuh agar layout tetap rapi. Jika ingin dipecah menjadi beberapa tombol/link terpisah, bungkus tiap bagian menjadi Group/Frame yang tidak saling bertumpuk di Figma.';
            } else {
                $rawRows = array_slice($this->extractRowsFromFrame($document), 0, 12);
            }
        }

        if (count($rawRows) === 0) {
            throw new RuntimeException('Tidak ditemukan layer/section yang terlihat di dalam Frame Figma tersebut.');
        }

        // Collect all node IDs to render via Figma Images API
        $nodeIdsToExport = [];
        foreach ($rawRows as $row) {
            if (isset($row['columns'])) {
                foreach ($row['columns'] as $colNode) {
                    $nodeIdsToExport[] = $colNode['id'];
                }
            } else {
                $nodeIdsToExport[] = $row['node']['id'];
            }
        }
        $nodeIdsToExport = array_values(array_unique($nodeIdsToExport));

        $renderedImageUrls = $this->renderNodeImages($token, $fileKey, $nodeIdsToExport);
        $downloadedPaths = $this->downloadRenderedImages($renderedImageUrls);

        $blocks = [];
        $exportedCount = 0;

        foreach ($rawRows as $row) {
            if (isset($row['columns'])) {
                $totalColWidth = 0.0;
                foreach ($row['columns'] as $colNode) {
                    $totalColWidth += max(1.0, (float) ($colNode['absoluteBoundingBox']['width'] ?? 100.0));
                }

                $columns = [];
                foreach ($row['columns'] as $colNode) {
                    $localUrl = $downloadedPaths[$colNode['id']] ?? null;
                    if (!$localUrl) {
                        continue;
                    }
                    $meta = $this->analyzeNodeForLink($colNode);
                    $colW = max(1.0, (float) ($colNode['absoluteBoundingBox']['width'] ?? 100.0));
                    $columns[] = [
                        'image' => $localUrl,
                        'url' => $meta['url'],
                        'alt' => $meta['alt'],
                        'detected_text' => $meta['detected_text'],
                        'width_pct' => round(($colW / max(1.0, $totalColWidth)) * 100, 2),
                    ];
                    $exportedCount++;
                }

                if (count($columns) === 1) {
                    unset($columns[0]['width_pct']);
                    $blocks[] = $columns[0];
                } elseif (count($columns) > 1) {
                    $blocks[] = ['columns' => $columns];
                }
            } else {
                $node = $row['node'];
                $localUrl = $downloadedPaths[$node['id']] ?? null;
                if (!$localUrl) {
                    continue;
                }
                $meta = $this->analyzeNodeForLink($node);
                $blocks[] = [
                    'image' => $localUrl,
                    'url' => $meta['url'],
                    'alt' => $meta['alt'],
                    'detected_text' => $meta['detected_text'],
                ];
                $exportedCount++;
            }

            if (count($blocks) >= 12) {
                break;
            }
        }

        if (count($blocks) === 0) {
            throw new RuntimeException('Figma gagal merender gambar untuk layer di dalam Frame ini.');
        }

        return [
            'frame_name' => $frameName,
            'blocks' => $blocks,
            'exported_count' => $exportedCount,
            'notice' => $notice,
        ];
    }

    /**
     * Detect whether top-level visible children of a frame overlap in 2D (e.g., ungrouped text over a background photo).
     * Splitting overlapping layers into separate email <img> tags would tear backgrounds away from foreground text.
     */
    private function frameHasOverlappingLayers(array $frameNode): bool
    {
        $children = array_values(array_filter(
            (array) ($frameNode['children'] ?? []),
            fn ($child) => is_array($child) && $this->isRenderableNode($child) && is_array($child['absoluteBoundingBox'] ?? null)
        ));

        $count = count($children);
        if ($count < 2) {
            return false;
        }

        for ($i = 0; $i < $count; $i++) {
            $a = $children[$i]['absoluteBoundingBox'];
            $aLeft = (float) $a['x'];
            $aTop = (float) $a['y'];
            $aRight = $aLeft + (float) $a['width'];
            $aBottom = $aTop + (float) $a['height'];

            for ($j = $i + 1; $j < $count; $j++) {
                $b = $children[$j]['absoluteBoundingBox'];
                $bLeft = (float) $b['x'];
                $bTop = (float) $b['y'];
                $bRight = $bLeft + (float) $b['width'];
                $bBottom = $bTop + (float) $b['height'];

                $overlapX = min($aRight, $bRight) - max($aLeft, $bLeft);
                $overlapY = min($aBottom, $bBottom) - max($aTop, $bTop);

                if ($overlapX > 8.0 && $overlapY > 8.0) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Fetch a Figma frame document from Figma REST API with clear error handling.
     *
     * @return array<string, mixed>
     */
    private function fetchFrameDocument(string $token, string $fileKey, string $nodeId): array
    {
        $nodeResponse = $this->figmaClient($token)
            ->timeout(25)
            ->get(self::FIGMA_API_BASE . "/files/{$fileKey}/nodes", [
                'ids' => $nodeId,
            ]);

        $this->throwIfFigmaError($nodeResponse, 'membaca struktur layer Figma');

        $nodesMap = $nodeResponse->json('nodes', []);
        $frameWrapper = $nodesMap[$nodeId] ?? reset($nodesMap);
        $document = is_array($frameWrapper) ? ($frameWrapper['document'] ?? null) : null;

        if (!is_array($document)) {
            throw new RuntimeException('Frame Figma yang dipilih tidak memiliki struktur layer yang dapat dibaca.');
        }

        return $document;
    }

    private function throwIfFigmaError(\Illuminate\Http\Client\Response $response, string $action): void
    {
        if ($response->successful()) {
            return;
        }

        $status = $response->status();
        $figmaErr = (string) ($response->json('err') ?? $response->json('message') ?? '');

        if ($status === 403 || $status === 401) {
            if (stripos($figmaErr, 'scope') !== false) {
                throw new RuntimeException('Token Figma belum memiliki izin "File content (Read)". Buat ulang token di Figma Settings -> Security dan pastikan bagian "File content" dipilih Read-only.');
            }
            $detail = $figmaErr !== '' ? " ({$figmaErr})" : '';
            throw new RuntimeException("Token Figma tidak memiliki akses ke file ini{$detail}. Pastikan akun pemilik token sudah di-invite ke file Figma ini (minimal Can view).");
        }

        if ($status === 404) {
            throw new RuntimeException('File atau Frame Figma tidak ditemukan. Periksa kembali link yang dimasukkan.');
        }

        if ($status === 429) {
            $retryAfter = (int) $response->header('Retry-After');
            if ($retryAfter >= 86400) {
                $waitHint = ceil($retryAfter / 86400) . ' hari';
            } elseif ($retryAfter >= 3600) {
                $waitHint = ceil($retryAfter / 3600) . ' jam';
            } elseif ($retryAfter >= 60) {
                $waitHint = ceil($retryAfter / 60) . ' menit';
            } elseif ($retryAfter > 0) {
                $waitHint = $retryAfter . ' detik';
            } else {
                $waitHint = 'beberapa menit';
            }
            throw new RuntimeException("Batas kuota Figma API akun ini tercapai (HTTP 429, reset dalam ~{$waitHint}). Gunakan fitur \"Potong 1 Gambar Utuh\" atau upload gambar di bawah agar bisa langsung dipakai kapan saja tanpa batas.");
        }

        throw new RuntimeException("Gagal {$action} (HTTP {$status}).");
    }

    private function figmaClient(string $token): PendingRequest
    {
        $client = Http::withHeaders([
            'X-Figma-Token' => $token,
        ]);

        // Local Windows PHP often lacks curl.cainfo; keep strict TLS verification in production.
        if (!app()->environment('production')) {
            $client = $client->withOptions(['verify' => false]);
        }

        return $client;
    }

    /**
     * Extract ordered vertical rows (1-column or multi-column) from the selected Figma frame.
     *
     * @return array<int, array<string, mixed>>
     */
    private function extractRowsFromFrame(array $frameNode): array
    {
        $children = array_values(array_filter(
            (array) ($frameNode['children'] ?? []),
            fn ($child) => is_array($child) && $this->isRenderableNode($child)
        ));

        if (count($children) === 0) {
            // Selected node itself is a leaf/single component
            return [['node' => $frameNode]];
        }

        // Group sibling top-level children that sit on the same horizontal band
        usort($children, function ($a, $b) {
            $ay = $a['absoluteBoundingBox']['y'] ?? 0;
            $by = $b['absoluteBoundingBox']['y'] ?? 0;
            if (abs($ay - $by) < 8) {
                return ($a['absoluteBoundingBox']['x'] ?? 0) <=> ($b['absoluteBoundingBox']['x'] ?? 0);
            }
            return $ay <=> $by;
        });

        $bands = [];
        foreach ($children as $child) {
            $box = $child['absoluteBoundingBox'] ?? null;
            if (!$box) {
                $bands[] = [$child];
                continue;
            }

            $placed = false;
            foreach ($bands as &$band) {
                if ($this->belongsToHorizontalBand($band, $child)) {
                    $band[] = $child;
                    $placed = true;
                    break;
                }
            }
            unset($band);

            if (!$placed) {
                $bands[] = [$child];
            }
        }

        $rows = [];
        foreach ($bands as $band) {
            if (count($band) === 1) {
                $node = $band[0];
                if ($this->shouldSplitContainerIntoColumns($node)) {
                    $subCols = $this->getSortedVisibleChildren($node);
                    $rows[] = ['columns' => array_slice($subCols, 0, 5)];
                } else {
                    $rows[] = ['node' => $node];
                }
            } else {
                usort($band, fn ($a, $b) => ($a['absoluteBoundingBox']['x'] ?? 0) <=> ($b['absoluteBoundingBox']['x'] ?? 0));
                if (count($band) <= 5) {
                    $rows[] = ['columns' => $band];
                } else {
                    foreach (array_chunk($band, 5) as $chunk) {
                        $rows[] = count($chunk) === 1 ? ['node' => $chunk[0]] : ['columns' => $chunk];
                    }
                }
            }
        }

        return $rows;
    }

    private function isRenderableNode(array $node): bool
    {
        if (($node['visible'] ?? true) === false) {
            return false;
        }
        $box = $node['absoluteBoundingBox'] ?? null;
        if (!is_array($box)) {
            return true;
        }
        return ($box['width'] ?? 0) >= 2 && ($box['height'] ?? 0) >= 2;
    }

    /**
     * Check whether a sibling node sits side-by-side on the same vertical band without horizontal overlap.
     */
    private function belongsToHorizontalBand(array $band, array $candidate): bool
    {
        $candBox = $candidate['absoluteBoundingBox'] ?? null;
        if (!is_array($candBox)) {
            return false;
        }

        $candTop = (float) $candBox['y'];
        $candBottom = $candTop + (float) $candBox['height'];
        $candLeft = (float) $candBox['x'];
        $candRight = $candLeft + (float) $candBox['width'];

        foreach ($band as $existing) {
            $exBox = $existing['absoluteBoundingBox'] ?? null;
            if (!is_array($exBox)) {
                return false;
            }
            $exTop = (float) $exBox['y'];
            $exBottom = $exTop + (float) $exBox['height'];
            $exLeft = (float) $exBox['x'];
            $exRight = $exLeft + (float) $exBox['width'];

            // Must overlap vertically by at least 55% of the shorter node
            $overlapY = min($candBottom, $exBottom) - max($candTop, $exTop);
            $minHeight = max(1.0, min((float) $candBox['height'], (float) $exBox['height']));
            if (($overlapY / $minHeight) < 0.55) {
                return false;
            }

            // Must NOT overlap horizontally (allow tiny 4px touch tolerance)
            $overlapX = min($candRight, $exRight) - max($candLeft, $exLeft);
            if ($overlapX > 4.0) {
                return false;
            }
        }

        return true;
    }

    /**
     * Determine whether a single container node represents a horizontal row of 2-5 distinct items (e.g., product grid or social icons).
     */
    private function shouldSplitContainerIntoColumns(array $node): bool
    {
        $type = $node['type'] ?? '';
        if (!in_array($type, ['FRAME', 'GROUP', 'COMPONENT', 'INSTANCE'], true)) {
            return false;
        }

        $name = strtolower((string) ($node['name'] ?? ''));
        if (preg_match('/\b(hero|banner|header|cabang|peta|map|closing|quote|voucher|badge)\b/i', $name)) {
            return false;
        }

        // Do not split cards that have a distinct colored/gradient/image background (e.g. pink branch card or red CTA button)
        if ($this->hasDistinctBackgroundFill($node)) {
            return false;
        }

        $children = $this->getSortedVisibleChildren($node);
        if (count($children) < 2 || count($children) > 5) {
            return false;
        }

        // Verify children are arranged horizontally with minimal X overlap and overlapping Y
        for ($i = 0; $i < count($children) - 1; $i++) {
            $curr = $children[$i]['absoluteBoundingBox'] ?? null;
            $next = $children[$i + 1]['absoluteBoundingBox'] ?? null;
            if (!is_array($curr) || !is_array($next)) {
                return false;
            }

            $currRight = (float) $curr['x'] + (float) $curr['width'];
            if ((float) $next['x'] < ($currRight - 6.0)) {
                return false;
            }

            $overlapY = min((float) $curr['y'] + (float) $curr['height'], (float) $next['y'] + (float) $next['height'])
                - max((float) $curr['y'], (float) $next['y']);
            $minH = max(1.0, min((float) $curr['height'], (float) $next['height']));
            if (($overlapY / $minH) < 0.4) {
                return false;
            }
        }

        return true;
    }

    private function hasDistinctBackgroundFill(array $node): bool
    {
        foreach ((array) ($node['fills'] ?? []) as $fill) {
            if (($fill['visible'] ?? true) === false) {
                continue;
            }
            $type = $fill['type'] ?? '';
            if ($type !== 'SOLID') {
                return true;
            }
            $color = $fill['color'] ?? [];
            $alpha = (float) ($fill['opacity'] ?? $color['a'] ?? 1.0);
            if ($alpha < 0.05) {
                continue;
            }
            // Treat pure/near-white backgrounds as transparent for splitting purposes
            $r = (float) ($color['r'] ?? 1.0);
            $g = (float) ($color['g'] ?? 1.0);
            $b = (float) ($color['b'] ?? 1.0);
            if ($r < 0.96 || $g < 0.96 || $b < 0.96) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function getSortedVisibleChildren(array $node): array
    {
        $children = array_values(array_filter(
            (array) ($node['children'] ?? []),
            fn ($child) => is_array($child) && $this->isRenderableNode($child)
        ));

        usort($children, fn ($a, $b) => ($a['absoluteBoundingBox']['x'] ?? 0) <=> ($b['absoluteBoundingBox']['x'] ?? 0));

        return $children;
    }

    /**
     * Inspect node subtree for Figma hyperlinks or text keywords to auto-fill destination URLs.
     *
     * @return array{url: ?string, alt: string, detected_text: ?string}
     */
    private function analyzeNodeForLink(array $node): array
    {
        $texts = [];
        $hyperlinks = [];
        $this->collectNodeTextAndLinks($node, $texts, $hyperlinks);

        $joinedText = trim(preg_replace('/\s+/', ' ', implode(' ', $texts)) ?? '');
        $nodeName = trim((string) ($node['name'] ?? ''));

        $url = $hyperlinks[0] ?? $this->matchKeywordUrl($joinedText, $nodeName);

        $alt = $joinedText !== ''
            ? Str::limit($joinedText, 120, '')
            : ($nodeName !== '' ? Str::limit($nodeName, 120, '') : 'Gambar Newsletter');

        return [
            'url' => $url,
            'alt' => $alt,
            'detected_text' => $joinedText !== '' ? Str::limit($joinedText, 120, '...') : ($nodeName !== '' ? $nodeName : null),
        ];
    }

    private function collectNodeTextAndLinks(array $node, array &$texts, array &$hyperlinks): void
    {
        if (($node['visible'] ?? true) === false) {
            return;
        }

        $styleLink = $node['style']['hyperlink']['url'] ?? null;
        if (is_string($styleLink) && filter_var($styleLink, FILTER_VALIDATE_URL)) {
            $hyperlinks[] = $styleLink;
        }

        foreach ((array) ($node['styleOverrideTable'] ?? []) as $override) {
            $ovLink = $override['hyperlink']['url'] ?? null;
            if (is_string($ovLink) && filter_var($ovLink, FILTER_VALIDATE_URL)) {
                $hyperlinks[] = $ovLink;
            }
        }

        if (($node['type'] ?? '') === 'TEXT' && !empty($node['characters'])) {
            $texts[] = trim((string) $node['characters']);
        }

        foreach ((array) ($node['children'] ?? []) as $child) {
            if (is_array($child)) {
                $this->collectNodeTextAndLinks($child, $texts, $hyperlinks);
            }
        }
    }

    private function matchKeywordUrl(string $text, string $layerName): ?string
    {
        $haystack = strtolower(trim($text . ' ' . $layerName));
        if ($haystack === '') {
            return null;
        }

        $rules = [
            '/(kalkulator|hitung kebutuhan|estimasi)/i' => 'https://kencanaindonesia.co.id/kalkulator-kencana',
            '/(temukan cabang|cabang|depo|lokasi|hubungi|kontak)/i' => 'https://kencanaindonesia.co.id/kontak',
            '/(promo|diskon|klaim|voucher|penawaran)/i' => 'https://kencanaindonesia.co.id/promo',
            '/(artikel|berita|blog)/i' => 'https://kencanaindonesia.co.id/artikel',
            '/(lihat produk|katalog|baja ringan|truss|atap|ceiling|dinding|deck|ecodeck|wiremesh|furing|kanal|reng)/i' => 'https://kencanaindonesia.co.id/produk',
            '/(\binstagram\b|\big\b)/i' => 'https://www.instagram.com',
            '/(\byoutube\b|\byt\b)/i' => 'https://www.youtube.com',
            '/(\blinkedin\b)/i' => 'https://www.linkedin.com',
            '/(kencana\.co\.id|kencanaindonesia\.co\.id|website|beranda)/i' => 'https://kencanaindonesia.co.id',
        ];

        foreach ($rules as $pattern => $targetUrl) {
            if (preg_match($pattern, $haystack)) {
                return $targetUrl;
            }
        }

        return null;
    }

    /**
     * Request PNG 2x renders from Figma Images API for all target node IDs.
     *
     * @param  array<int, string>  $nodeIds
     * @return array<string, string>
     */
    private function renderNodeImages(string $token, string $fileKey, array $nodeIds): array
    {
        $imageUrls = [];

        foreach (array_chunk($nodeIds, 25) as $chunk) {
            $response = $this->figmaClient($token)
                ->timeout(45)
                ->get(self::FIGMA_API_BASE . "/images/{$fileKey}", [
                    'ids' => implode(',', $chunk),
                    'format' => 'png',
                    'scale' => 2,
                ]);

            $this->throwIfFigmaError($response, 'merender gambar dari Figma');

            foreach ((array) $response->json('images', []) as $id => $url) {
                if (is_string($url) && $url !== '') {
                    $imageUrls[$id] = $url;
                }
            }
        }

        return $imageUrls;
    }

    /**
     * Download rendered PNG URLs from Figma CDN concurrently into local public/uploads/newsletter/figma/.
     *
     * @param  array<string, string>  $renderedUrls
     * @return array<string, string>
     */
    private function downloadRenderedImages(array $renderedUrls): array
    {
        if (count($renderedUrls) === 0) {
            return [];
        }

        $subDir = 'uploads/newsletter/figma/' . date('Y/m');
        $targetDir = public_path($subDir);

        if (!File::isDirectory($targetDir)) {
            File::makeDirectory($targetDir, 0755, true, true);
        }

        $verifyTls = app()->environment('production');
        $responses = Http::pool(function ($pool) use ($renderedUrls, $verifyTls) {
            foreach ($renderedUrls as $nodeId => $remoteUrl) {
                $request = $pool->as((string) $nodeId)->timeout(45);
                if (!$verifyTls) {
                    $request = $request->withOptions(['verify' => false]);
                }
                $request->get($remoteUrl);
            }
        });

        $localPaths = [];
        foreach ($renderedUrls as $nodeId => $remoteUrl) {
            $imgRes = $responses[(string) $nodeId] ?? null;
            if (!$imgRes instanceof \Illuminate\Http\Client\Response || !$imgRes->successful()) {
                continue;
            }

            $safeNodeId = Str::slug(str_replace(':', '-', (string) $nodeId)) ?: 'node';
            $filename = "figma-{$safeNodeId}-" . time() . '-' . Str::random(4) . '.png';
            File::put($targetDir . DIRECTORY_SEPARATOR . $filename, $imgRes->body());

            $localPaths[$nodeId] = '/' . $subDir . '/' . $filename;
        }

        return $localPaths;
    }
}

<?php
// Fast Image Delivery & Fallback Bridge for WordPress Media
$uri = $_SERVER['REQUEST_URI'] ?? '';
$path = parse_url($uri, PHP_URL_PATH);
$filename = basename($path);

// Security: prevent directory traversal
$filename = basename($filename);
if (empty($filename)) {
    http_response_code(404);
    exit;
}

$candidates = [
    '/home/u1319885/public_html/images/articles/' . $filename,
    '/home/u1319885/public_html/images/articles/content/' . $filename,
    '/home/u1319885/public_html/assets/img/' . $filename,
    '/home/u1319885/public_html/images/products/' . $filename,
    '/home/u1319885/public_html/images/' . $filename,
];

// Cek versi tanpa akhiran resolusi (-1024x576 dll)
$cleanName = preg_replace('/-\d+x\d+(\.[a-zA-Z0-9]+)$/', '$1', $filename);
if ($cleanName && $cleanName !== $filename) {
    $candidates[] = '/home/u1319885/public_html/images/articles/' . $cleanName;
    $candidates[] = '/home/u1319885/public_html/images/articles/content/' . $cleanName;
}

$found = null;
foreach ($candidates as $cand) {
    if (file_exists($cand) && !is_dir($cand)) {
        $found = $cand;
        break;
    }
}

if (!$found) {
    $glob = glob('/home/u1319885/public_html/images/articles/content/*_' . $filename);
    if (!empty($glob) && file_exists($glob[0])) {
        $found = $glob[0];
    }
}

if (!$found && $cleanName !== $filename) {
    $glob = glob('/home/u1319885/public_html/images/articles/content/*_' . $cleanName);
    if (!empty($glob) && file_exists($glob[0])) {
        $found = $glob[0];
    }
}

// Jika gambar tidak ditemukan, kembalikan 404 (JANGAN fallback ke logo perusahaan agar artikel tidak aneh)
if (!$found) {
    http_response_code(404);
    header('Content-Type: text/plain');
    echo 'Image not found';
    exit;
}

$ext = strtolower(pathinfo($found, PATHINFO_EXTENSION));
$mimes = [
    'jpg'  => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png'  => 'image/png',
    'webp' => 'image/webp',
    'svg'  => 'image/svg+xml',
    'gif'  => 'image/gif',
    'ico'  => 'image/x-icon',
];
$mime = $mimes[$ext] ?? 'image/jpeg';

header('Content-Type: ' . $mime);
// Cloudflare-bypass: gunakan cache singkat agar CF tidak cache lama
// Setelah gambar stabil, bisa dinaikkan lagi
header('Cache-Control: public, max-age=86400'); // 1 hari
header('Surrogate-Control: max-age=86400');
header('CDN-Cache-Control: max-age=86400');
header('Content-Length: ' . filesize($found));
readfile($found);
exit;


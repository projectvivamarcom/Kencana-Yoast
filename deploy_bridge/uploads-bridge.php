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
];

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

if (!$found) {
    $found = '/home/u1319885/public_html/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp';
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
header('Cache-Control: public, max-age=2592000');
header('Content-Length: ' . filesize($found));
readfile($found);
exit;


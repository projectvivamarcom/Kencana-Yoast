<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    /**
     * Pastikan symlink folder uploads di public_html mengarah ke laravel/public/uploads (Hosting Niagahoster)
     */
    private function ensurePublicUploadsSymlink(): void
    {
        $laravelUploads = public_path('uploads');
        if (!File::isDirectory($laravelUploads)) {
            File::makeDirectory($laravelUploads, 0755, true, true);
        }

        // Pastikan file proteksi .htaccess selalu ada di folder uploads (Anti-Webshell & Script Injection)
        $htAccessPath = $laravelUploads . DIRECTORY_SEPARATOR . '.htaccess';
        if (!File::exists($htAccessPath)) {
            $htContent = "# Anti-Webshell & Script Execution Protection\n"
                . "<IfModule mod_php.c>\n    php_flag engine off\n</IfModule>\n"
                . "<IfModule mod_php7.c>\n    php_flag engine off\n</IfModule>\n"
                . "<IfModule mod_php8.c>\n    php_flag engine off\n</IfModule>\n"
                . "<FilesMatch \"(?i)\\.(php|phtml|php3|php4|php5|php7|php8|phps|phar|sh|bash|exe|bat|cmd|cgi|pl|py|asp|aspx|jsp|htm|html|js|vbs|htaccess|env)$\">\n"
                . "    Order Allow,Deny\n    Deny from all\n</FilesMatch>\n"
                . "Options -ExecCGI -Indexes\n";
            @file_put_contents($htAccessPath, $htContent);
        }

        $publicHtmlUploads = '/home/u1319885/public_html/uploads';
        if (File::isDirectory('/home/u1319885/public_html') && !file_exists($publicHtmlUploads)) {
            @symlink($laravelUploads, $publicHtmlUploads);
        }
    }

    /**
     * Display a listing of the media files.
     */
    public function index(Request $request)
    {
        $this->ensurePublicUploadsSymlink();

        $query = Media::query();

        // 1. Filter by File Type
        if ($request->has('type') && !empty($request->type) && $request->type !== 'all') {
            $type = strtolower($request->type);
            if ($type === 'images') $type = 'image';
            if ($type === 'documents') $type = 'document';
            $query->where('file_type', $type);
        }

        // 2. Filter by Date / Month (e.g. "2026-09" or "September 2026")
        if ($request->has('date') && !empty($request->date) && $request->date !== 'all') {
            $dateFilter = $request->date;
            if (preg_match('/^(\d{4})-(\d{2})$/', $dateFilter, $m)) {
                $query->whereYear('created_at', $m[1])
                      ->whereMonth('created_at', $m[2]);
            } else {
                // If text like "September 2026"
                try {
                    $parsed = \Carbon\Carbon::parse("01 " . $dateFilter);
                    $query->whereYear('created_at', $parsed->year)
                          ->whereMonth('created_at', $parsed->month);
                } catch (\Exception $e) {
                    // Ignore date parse errors
                }
            }
        }

        // 3. Search query
        if ($request->has('search') && !empty($request->search)) {
            $q = $request->search;
            $query->where(function ($sq) use ($q) {
                $sq->where('title', 'like', "%{$q}%")
                   ->orWhere('filename', 'like', "%{$q}%")
                   ->orWhere('alt_text', 'like', "%{$q}%")
                   ->orWhere('caption', 'like', "%{$q}%")
                   ->orWhere('description', 'like', "%{$q}%");
            });
        }

        // Order by latest
        $media = $query->orderBy('id', 'DESC')->get();

        return response()->json([
            'status' => 'success',
            'total' => $media->count(),
            'data' => $media,
        ]);
    }

    /**
     * Store newly uploaded file(s).
     */
    public function store(Request $request)
    {
        $this->ensurePublicUploadsSymlink();

        $files = [];
        if ($request->hasFile('files')) {
            $files = $request->file('files');
        } elseif ($request->hasFile('file')) {
            $files = [$request->file('file')];
        }

        if (empty($files)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak ada file yang diunggah',
            ], 422);
        }

        $uploadedItems = [];
        $uploadSubDir = 'uploads/media/' . date('Y/m');
        $targetDir = public_path($uploadSubDir);

        if (!File::isDirectory($targetDir)) {
            File::makeDirectory($targetDir, 0755, true, true);
        }

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf', 'mp4', 'webm', 'ogg', 'mp3', 'doc', 'docx', 'xls', 'xlsx'];
        $dangerousExtensions = ['php', 'phtml', 'php3', 'php4', 'php5', 'php7', 'phps', 'phar', 'sh', 'bash', 'exe', 'bat', 'cmd', 'cgi', 'pl', 'py', 'asp', 'aspx', 'jsp', 'htm', 'html', 'js', 'vbs', 'htaccess'];

        foreach ($files as $file) {
            if (!$file->isValid()) {
                continue;
            }

            $originalName = $file->getClientOriginalName();
            $ext = strtolower($file->getClientOriginalExtension());

            // Keamanan: Validasi ekstensi ketat & tolak file berbahaya / executable
            if (in_array($ext, $dangerousExtensions, true) || !in_array($ext, $allowedExtensions, true)) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Tipe file .{$ext} tidak diizinkan demi alasan keamanan sistem.",
                ], 422);
            }

            // Batasi ukuran file max 25MB
            if ($file->getSize() > 26214400) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Ukuran file melebihi batas maksimal 25MB.',
                ], 422);
            }

            // Keamanan: Tolak file polyglot webshell (memeriksa header & konten dari tag PHP)
            $fileSnippet = @file_get_contents($file->getRealPath(), false, null, 0, 8192);
            if ($fileSnippet && preg_match('/<\?(?:php|=)/i', $fileSnippet)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Berkas ditolak: Terdeteksi script tidak aman demi keamanan server.',
                ], 422);
            }

            // Keamanan SVG: Cegah Stored XSS via script, onload, onerror, dll.
            if ($ext === 'svg') {
                $svgFull = @file_get_contents($file->getRealPath());
                if ($svgFull && preg_match('/<script|onload|onerror|onclick|javascript:|data:text\/html/i', $svgFull)) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Berkas SVG ditolak karena mengandung tag atau script berisiko keamanan.',
                    ], 422);
                }
            }

            $nameWithoutExt = pathinfo($originalName, PATHINFO_FILENAME);
            $cleanBaseName = Str::slug($nameWithoutExt) ?: 'media';
            $uniqueFilename = $cleanBaseName . '-' . time() . '-' . Str::random(4) . '.' . $ext;

            // Move file to public/uploads/media/YYYY/MM/
            $file->move($targetDir, $uniqueFilename);

            $filePath = $targetDir . DIRECTORY_SEPARATOR . $uniqueFilename;
            $relativeUrl = '/' . $uploadSubDir . '/' . $uniqueFilename;
            $fileSize = File::size($filePath);
            $mimeType = File::mimeType($filePath);

            // Determine file type
            $fileType = 'document';
            $dimensions = null;
            $width = null;
            $height = null;

            if (str_starts_with($mimeType, 'image/')) {
                $fileType = 'image';
                $imgInfo = @getimagesize($filePath);
                if ($imgInfo) {
                    $width = $imgInfo[0];
                    $height = $imgInfo[1];
                    $dimensions = "{$width} by {$height} pixels";

                    // Auto-optimasi gambar besar (terutama screenshot PNG mentah atau foto berukuran > 350KB)
                    if (function_exists('imagewebp') && ($fileSize > 350000 || $width > 1920 || $ext === 'png')) {
                        try {
                            $srcImg = null;
                            if ($ext === 'png') {
                                $srcImg = @imagecreatefrompng($filePath);
                            } elseif (in_array($ext, ['jpg', 'jpeg'], true)) {
                                $srcImg = @imagecreatefromjpeg($filePath);
                            } elseif ($ext === 'webp') {
                                $srcImg = @imagecreatefromwebp($filePath);
                            }

                            if ($srcImg) {
                                // Skala resolusi jika terlalu lebar (> 1920px) demi efisiensi loading web
                                $newWidth = $width;
                                $newHeight = $height;
                                if ($width > 1920) {
                                    $newWidth = 1920;
                                    $newHeight = (int) round(($height / $width) * 1920);
                                    $scaled = imagecreatetruecolor($newWidth, $newHeight);
                                    imagealphablending($scaled, false);
                                    imagesavealpha($scaled, true);
                                    imagecopyresampled($scaled, $srcImg, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
                                    imagedestroy($srcImg);
                                    $srcImg = $scaled;
                                }

                                $webpFilename = $cleanBaseName . '-' . time() . '-' . Str::random(4) . '.webp';
                                $webpPath = $targetDir . DIRECTORY_SEPARATOR . $webpFilename;

                                imagewebp($srcImg, $webpPath, 85);
                                imagedestroy($srcImg);

                                if (File::exists($webpPath) && File::size($webpPath) < $fileSize) {
                                    @unlink($filePath);
                                    $uniqueFilename = $webpFilename;
                                    $filePath = $webpPath;
                                    $relativeUrl = '/' . $uploadSubDir . '/' . $uniqueFilename;
                                    $fileSize = File::size($filePath);
                                    $mimeType = 'image/webp';
                                    $width = $newWidth;
                                    $height = $newHeight;
                                    $dimensions = "{$width} by {$height} pixels";
                                }
                            }
                        } catch (\Throwable $e) {
                            // Abaikan jika optimasi gagal, gunakan file asli dengan aman
                        }
                    }
                }
            } elseif (str_starts_with($mimeType, 'video/')) {
                $fileType = 'video';
            } elseif (str_starts_with($mimeType, 'audio/')) {
                $fileType = 'audio';
            }

            // Human readable size
            if ($fileSize >= 1048576) {
                $sizeStr = round($fileSize / 1048576, 1) . ' MB';
            } else {
                $sizeStr = round($fileSize / 1024) . ' KB';
            }

            $humanTitle = ucwords(str_replace(['-', '_'], ' ', $nameWithoutExt));

            $media = Media::create([
                'title' => $humanTitle,
                'filename' => $uniqueFilename,
                'path' => $uploadSubDir . '/' . $uniqueFilename,
                'url' => $relativeUrl,
                'mime_type' => $mimeType,
                'file_type' => $fileType,
                'size' => $sizeStr,
                'file_size' => $fileSize,
                'dimensions' => $dimensions,
                'width' => $width,
                'height' => $height,
                'alt_text' => $humanTitle,
                'caption' => '',
                'description' => '',
                'user_id' => $request->user()?->id,
            ]);

            $uploadedItems[] = $media;
        }

        return response()->json([
            'status' => 'success',
            'message' => count($uploadedItems) . ' file berhasil diunggah ke Media Library',
            'data' => $uploadedItems,
        ], 201);
    }

    /**
     * Display the specified media file.
     */
    public function show($id)
    {
        $media = Media::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $media,
        ]);
    }

    /**
     * Update the specified media metadata.
     */
    public function update(Request $request, $id)
    {
        $media = Media::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'alt_text' => 'nullable|string',
            'caption' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $media->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Metadata media berhasil diperbarui',
            'data' => $media,
        ]);
    }

    /**
     * Remove the specified media from storage.
     */
    public function destroy($id)
    {
        $media = Media::findOrFail($id);

        // Delete physical file if present
        if ($media->path) {
            $fullPath = public_path($media->path);
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }
        }

        $media->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Media berhasil dihapus',
        ]);
    }

    /**
     * Bulk remove multiple media items.
     */
    public function bulkDestroy(Request $request)
    {
        $ids = $request->input('ids', []);
        if (empty($ids) || !is_array($ids)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pilih minimal satu media untuk dihapus',
            ], 422);
        }

        $items = Media::whereIn('id', $ids)->get();
        $deletedCount = 0;

        foreach ($items as $item) {
            if ($item->path) {
                $fullPath = public_path($item->path);
                if (File::exists($fullPath)) {
                    File::delete($fullPath);
                }
            }
            $item->delete();
            $deletedCount++;
        }

        return response()->json([
            'status' => 'success',
            'message' => "{$deletedCount} media berhasil dihapus",
            'deleted_count' => $deletedCount,
        ]);
    }

    /**
     * Edit / transform the specified media image.
     */
    public function editImage(Request $request, $id)
    {
        $this->ensurePublicUploadsSymlink();

        $media = Media::find($id);
        if (!$media) {
            $media = new Media();
            if (is_numeric($id) && $id > 0) {
                $media->id = $id;
            }
            $media->title = $request->input('title', 'Gambar Diedit');
            $media->file_type = 'image';
        }

        $imageData = null;
        $ext = 'webp';

        $allowedImageExts = ['webp', 'jpg', 'jpeg', 'png'];

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $ext = strtolower($file->getClientOriginalExtension()) ?: 'webp';
            if (!in_array($ext, $allowedImageExts, true)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Format file gambar yang diedit harus berupa webp, jpg, jpeg, atau png.',
                ], 422);
            }
            $imageData = file_get_contents($file->getRealPath());
        } elseif ($request->has('image_data')) {
            $raw = $request->input('image_data');
            if (preg_match('/^data:image\/(\w+);base64,/', $raw, $type)) {
                $ext = strtolower($type[1]);
                $raw = substr($raw, strpos($raw, ',') + 1);
            }
            if (!in_array($ext, $allowedImageExts, true)) {
                $ext = 'webp';
            }
            $imageData = base64_decode($raw);
        }

        if (!$imageData) {
            return response()->json([
                'status' => 'error',
                'message' => 'Data gambar tidak valid atau kosong',
            ], 422);
        }

        $uploadSubDir = 'uploads/media/' . date('Y/m');
        $targetDir = public_path($uploadSubDir);
        if (!File::isDirectory($targetDir)) {
            File::makeDirectory($targetDir, 0755, true, true);
        }

        // Clean filename
        $originalBase = !empty($media->filename) ? pathinfo($media->filename, PATHINFO_FILENAME) : 'image';
        $cleanBase = preg_replace('/-edited-\d+.*$/', '', $originalBase);
        $cleanBase = preg_replace('/-\d{10}-.*$/', '', $cleanBase);
        $safeBase = Str::slug($cleanBase) ?: 'image';
        $uniqueFilename = $safeBase . '-edited-' . time() . '.' . ($ext === 'jpeg' ? 'jpg' : $ext);
        $targetPath = $targetDir . DIRECTORY_SEPARATOR . $uniqueFilename;

        file_put_contents($targetPath, $imageData);

        // Delete old physical file if it was locally hosted in uploads/media
        if ($media->path && str_starts_with($media->path, 'uploads/media')) {
            $oldFullPath = public_path($media->path);
            if (File::exists($oldFullPath) && $oldFullPath !== $targetPath) {
                @File::delete($oldFullPath);
            }
        }

        $fileSize = File::size($targetPath);
        $mimeType = File::mimeType($targetPath);

        // Human readable size
        if ($fileSize >= 1048576) {
            $sizeStr = round($fileSize / 1048576, 1) . ' MB';
        } else {
            $sizeStr = round($fileSize / 1024) . ' KB';
        }

        $dimensions = null;
        $width = null;
        $height = null;
        $imgInfo = @getimagesize($targetPath);
        if ($imgInfo) {
            $width = $imgInfo[0];
            $height = $imgInfo[1];
            $dimensions = "{$width} by {$height} pixels";
        }

        $media->filename = $uniqueFilename;
        $media->path = $uploadSubDir . '/' . $uniqueFilename;
        $media->url = '/' . $uploadSubDir . '/' . $uniqueFilename;
        $media->mime_type = $mimeType ?: 'image/' . $ext;
        $media->file_type = 'image';
        $media->size = $sizeStr;
        $media->file_size = $fileSize;
        $media->dimensions = $dimensions;
        $media->width = $width;
        $media->height = $height;
        $media->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Gambar berhasil diedit dan disimpan',
            'data' => $media,
        ]);
    }
}

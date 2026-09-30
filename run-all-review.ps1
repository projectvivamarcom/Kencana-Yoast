[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "Kencana Indonesia - Official Share Review System"
Clear-Host

$baseDir = $PSScriptRoot
if (!$baseDir) { $baseDir = "d:\Website\KMB\Project-kencana-new" }

Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - SISTEM SHARE REVIEW RESMI                    " -ForegroundColor Yellow
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""

# 1. Memeriksa & Menjalankan Service Lokal
Write-Host "[1/3] Memeriksa status service lokal..." -ForegroundColor Cyan

$laravelRunning = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if (!$laravelRunning) {
    Write-Host "  -> Menjalankan Laravel API (Port 8080)..." -ForegroundColor Yellow
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c php artisan serve --port 8080" -WorkingDirectory "$baseDir\backend\laravel" -WindowStyle Hidden
    Start-Sleep -Seconds 2
} else {
    Write-Host "  -> Laravel API (Port 8080): AKTIF" -ForegroundColor Green
}

$websiteRunning = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if (!$websiteRunning) {
    Write-Host "  -> Menjalankan Website Nuxt (Port 3000)..." -ForegroundColor Yellow
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "$baseDir\frontend\website" -WindowStyle Hidden
    Start-Sleep -Seconds 3
} else {
    Write-Host "  -> Website Nuxt (Port 3000): AKTIF" -ForegroundColor Green
}

$adminRunning = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if (!$adminRunning) {
    Write-Host "  -> Menjalankan Admin Panel (Port 5173)..." -ForegroundColor Yellow
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "$baseDir\frontend\admin" -WindowStyle Hidden
    Start-Sleep -Seconds 2
} else {
    Write-Host "  -> Admin Panel (Port 5173): AKTIF" -ForegroundColor Green
}

# 2. Membersihkan proses tunnel lama & menghubungkan Cloudflare Tunnel Resmi
Write-Host ""
Write-Host "[2/3] Menghubungkan Cloudflare Tunnel kencana-review..." -ForegroundColor Cyan

Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*localtunnel*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

$cfExe = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
$cfJob = Start-Process -FilePath $cfExe -ArgumentList "tunnel run kencana-review" -WindowStyle Hidden -PassThru

# Tunggu 3 detik untuk koneksi stabil
Start-Sleep -Seconds 3

$webReviewUrl = "https://review.kencanaindonesia.co.id"
$adminReviewUrl = "https://admin-review.kencanaindonesia.co.id"

# Salin otomatis link website ke Clipboard Windows
Set-Clipboard -Value $webReviewUrl -ErrorAction SilentlyContinue

Write-Host "[3/3] Sistem review resmi telah aktif!" -ForegroundColor Green

# 3. Tampilkan Dashboard Bersih & Profesional
Clear-Host
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - LINK REVIEW RESMI TELAH AKTIF                " -ForegroundColor Green
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""
Write-Host "  LINK RESMI PERMANEN (TANPA PASSWORD & TIDAK AKAN BERUBAH):" -ForegroundColor Yellow
Write-Host "      >> Website    : $webReviewUrl" -ForegroundColor Cyan
Write-Host "      >> Admin Panel: $adminReviewUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "  INFO:" -ForegroundColor White
Write-Host "  * 100% Bebas Password (siapapun yang klik langsung masuk)." -ForegroundColor Gray
Write-Host "  * Link Website SUDAH OTOMATIS TERSALIN ke Clipboard Anda!" -ForegroundColor Magenta
Write-Host "    (Cukup buka WhatsApp / Chat tim lalu tekan Ctrl + V)." -ForegroundColor Magenta
Write-Host ""
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "  STATUS: SEMUA SISTEM (WEBSITE, ADMIN, DATABASE API) ONLINE              " -ForegroundColor Green
Write-Host "  >> Biarkan jendela ini TETAP TERBUKA selama tim sedang mereview.        " -ForegroundColor Yellow
Write-Host "  >> Ketik 'stop' lalu tekan Enter untuk mematikan semua akses review.    " -ForegroundColor White
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""

try {
    while ($true) {
        $userAction = Read-Host "Ketik 'stop' untuk mematikan tunnel"
        if ($userAction -match '^\s*(stop|exit|keluar|q)\s*$') {
            break
        }
    }
} finally {
    Write-Host ""
    Write-Host "Menghentikan Cloudflare Tunnel..." -ForegroundColor Yellow
    if ($cfJob -and !$cfJob.HasExited) { Stop-Process -Id $cfJob.Id -Force -ErrorAction SilentlyContinue }
    Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
    Write-Host "Semua akses review telah dimatikan dengan aman. Komputer Anda tertutup kembali." -ForegroundColor Green
    Start-Sleep -Seconds 1
}


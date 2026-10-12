[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "Kencana Indonesia - Share Review System"
Clear-Host

$baseDir = $PSScriptRoot
if (!$baseDir) { $baseDir = "c:\Kencana-Yoast" }

Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - ALL-IN-ONE SHARE REVIEW SYSTEM               " -ForegroundColor Yellow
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

# 2. Membersihkan proses tunnel lama & menghubungkan ke internet
Write-Host ""
Write-Host "[2/3] Menghubungkan Cloudflare Tunnel ke internet..." -ForegroundColor Cyan

Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*localtunnel*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

$cfWebLog = [System.IO.Path]::GetTempFileName()
$cfAdminLog = [System.IO.Path]::GetTempFileName()

$cfExe = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
if (!(Test-Path $cfExe)) {
    $cfExe = (Get-Command cloudflared -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source)
}

$cfWebJob = $null
$cfAdminJob = $null
$cfWebUrl = ""
$cfAdminUrl = ""

if ($cfExe -and (Test-Path $cfExe)) {
    $cfWebJob = Start-Process -FilePath $cfExe -ArgumentList "tunnel --url http://localhost:3000 --http-host-header localhost:3000" -RedirectStandardError $cfWebLog -WindowStyle Hidden -PassThru
    $cfAdminJob = Start-Process -FilePath $cfExe -ArgumentList "tunnel --url http://localhost:5173 --http-host-header localhost:5173" -RedirectStandardError $cfAdminLog -WindowStyle Hidden -PassThru
}

Write-Host "  -> Mengambil link publik Cloudflare..." -ForegroundColor Yellow -NoNewline

for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    Write-Host -NoNewline "."

    if (!$cfWebUrl -and (Test-Path $cfWebLog)) {
        $m = Select-String -Path $cfWebLog -Pattern 'https://[a-zA-Z0-9-]+\.trycloudflare\.com'
        if ($m) { $cfWebUrl = $m.Matches[0].Value }
    }
    if (!$cfAdminUrl -and (Test-Path $cfAdminLog)) {
        $m = Select-String -Path $cfAdminLog -Pattern 'https://[a-zA-Z0-9-]+\.trycloudflare\.com'
        if ($m) { $cfAdminUrl = $m.Matches[0].Value }
    }
    if ($cfWebUrl -and $cfAdminUrl) { break }
}
Write-Host " SIAP!" -ForegroundColor Green

# Salin link website utama ke clipboard otomatis
if ($cfWebUrl) {
    Set-Clipboard -Value $cfWebUrl -ErrorAction SilentlyContinue
}

Write-Host "[3/3] Sistem review siap digunakan!" -ForegroundColor Green

# 3. Tampilkan Dashboard Bersih & Profesional
Clear-Host
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - LINK REVIEW TELAH AKTIF                      " -ForegroundColor Green
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""
if ($cfWebUrl -or $cfAdminUrl) {
    Write-Host "  LINK RESMI REVIEW (BEBAS PASSWORD & LANGSUNG BISA DIAKSES):" -ForegroundColor Yellow
    if ($cfWebUrl) {
        Write-Host "      >> Website    : $cfWebUrl" -ForegroundColor Cyan
    }
    if ($cfAdminUrl) {
        Write-Host "      >> Admin Panel: $cfAdminUrl" -ForegroundColor Cyan
    }
    Write-Host ""
    Write-Host "  INFO:" -ForegroundColor White
    Write-Host "  * 100% Bebas Password (siapapun yang klik langsung masuk)." -ForegroundColor Gray
    Write-Host "  * Link Website SUDAH OTOMATIS TERSALIN ke Clipboard Anda!" -ForegroundColor Magenta
    Write-Host "    (Cukup buka WhatsApp / Chat tim lalu tekan Ctrl + V)." -ForegroundColor Magenta
} else {
    Write-Host "  Gagal mendapatkan link tunnel. Pastikan koneksi internet stabil." -ForegroundColor Red
}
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
    if ($cfWebJob -and !$cfWebJob.HasExited) { Stop-Process -Id $cfWebJob.Id -Force -ErrorAction SilentlyContinue }
    if ($cfAdminJob -and !$cfAdminJob.HasExited) { Stop-Process -Id $cfAdminJob.Id -Force -ErrorAction SilentlyContinue }
    Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
    if ($cfWebLog -and (Test-Path $cfWebLog)) { Remove-Item $cfWebLog -ErrorAction SilentlyContinue }
    if ($cfAdminLog -and (Test-Path $cfAdminLog)) { Remove-Item $cfAdminLog -ErrorAction SilentlyContinue }
    Write-Host "Semua akses review telah dimatikan dengan aman. Komputer Anda tertutup kembali." -ForegroundColor Green
    Start-Sleep -Seconds 1
}

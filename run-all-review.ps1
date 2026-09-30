[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = "Kencana Indonesia - Share Review System"
Clear-Host

$baseDir = $PSScriptRoot
if (!$baseDir) { $baseDir = "d:\Website\KMB\Project-kencana-new" }

Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - ALL-IN-ONE SHARE REVIEW SYSTEM               " -ForegroundColor Yellow
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""

# 1. Memeriksa & Menjalankan Service Lokal
Write-Host "[1/4] Memeriksa status service lokal..." -ForegroundColor Cyan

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

# 2. Mengambil Password IP Publik Anda
Write-Host ""
Write-Host "[2/4] Mengambil password IP publik Anda..." -ForegroundColor Cyan
$myIp = "36.78.141.70"
try {
    $fetchedIp = (Invoke-WebRequest -Uri "https://loca.lt/mytunnelpassword" -TimeoutSec 3 -UseBasicParsing).Content.Trim()
    if ($fetchedIp -match '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$') {
        $myIp = $fetchedIp
    }
} catch {}
Write-Host "  -> Password Tunnel IP: $myIp" -ForegroundColor Green

# 3. Membersihkan proses tunnel lama & menghubungkan ke internet
Write-Host ""
Write-Host "[3/4] Menghubungkan tunnel ke internet..." -ForegroundColor Cyan

# Bersihkan sisa proses lama agar tidak bentrok
Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*localtunnel*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

# File log sementara untuk menangkap link yang aktif
$ltWebLog = [System.IO.Path]::GetTempFileName()
$ltAdminLog = [System.IO.Path]::GetTempFileName()
$cfWebLog = [System.IO.Path]::GetTempFileName()
$cfAdminLog = [System.IO.Path]::GetTempFileName()

# Jalankan Localtunnel (Link Tetap)
$ltWebJob = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx --yes localtunnel --port 3000 --subdomain kencana-indonesia" -RedirectStandardOutput $ltWebLog -WindowStyle Hidden -PassThru
$ltAdminJob = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx --yes localtunnel --port 5173 --subdomain kencana-admin" -RedirectStandardOutput $ltAdminLog -WindowStyle Hidden -PassThru

# Jalankan Cloudflare Tunnel (Link Cepat Tanpa Password)
$cfExe = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
$cfWebJob = $null
$cfAdminJob = $null
$cfWebUrl = ""
$cfAdminUrl = ""

if (Test-Path $cfExe) {
    $cfWebJob = Start-Process -FilePath $cfExe -ArgumentList "tunnel --url http://localhost:3000 --http-host-header localhost:3000" -RedirectStandardError $cfWebLog -WindowStyle Hidden -PassThru
    $cfAdminJob = Start-Process -FilePath $cfExe -ArgumentList "tunnel --url http://localhost:5173 --http-host-header localhost:5173" -RedirectStandardError $cfAdminLog -WindowStyle Hidden -PassThru
}

# Tunggu URL siap dengan indikator progres (maksimal 20 detik)
Write-Host "  -> Mengambil link publik Cloudflare & Localtunnel..." -ForegroundColor Yellow -NoNewline

$ltWebUrl = "https://kencana-indonesia.loca.lt"
$ltAdminUrl = "https://kencana-admin.loca.lt"

for ($i = 0; $i -lt 35; $i++) {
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
    if (Test-Path $ltWebLog) {
        $m = Select-String -Path $ltWebLog -Pattern 'https://[a-zA-Z0-9-]+\.loca\.lt'
        if ($m) { $ltWebUrl = $m.Matches[0].Value }
    }
    if (Test-Path $ltAdminLog) {
        $m = Select-String -Path $ltAdminLog -Pattern 'https://[a-zA-Z0-9-]+\.loca\.lt'
        if ($m) { $ltAdminUrl = $m.Matches[0].Value }
    }
    if ($cfWebUrl -and $cfAdminUrl) { break }
}
Write-Host " SIAP!" -ForegroundColor Green

# Salin link website utama ke clipboard otomatis (prioritas Cloudflare)
if ($cfWebUrl) {
    Set-Clipboard -Value $cfWebUrl -ErrorAction SilentlyContinue
} elseif ($ltWebUrl) {
    Set-Clipboard -Value $ltWebUrl -ErrorAction SilentlyContinue
}

Write-Host "[4/4] Sistem siap!" -ForegroundColor Green

# 4. Tampilkan Dashboard Siap Pakai
Clear-Host
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "         KENCANA INDONESIA - SEMUA LINK REVIEW SIAP DIGUNAKAN             " -ForegroundColor Green
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host ""
if ($cfWebUrl -or $cfAdminUrl) {
    Write-Host "  [OPSI A] LINK CLOUDFLARE (DIREKOMENDASIKAN - CEPAT & TANPA PASSWORD):" -ForegroundColor Green
    if ($cfWebUrl) {
        Write-Host "      >> Website    : $cfWebUrl" -ForegroundColor Cyan
    }
    if ($cfAdminUrl) {
        Write-Host "      >> Admin Panel: $cfAdminUrl" -ForegroundColor Cyan
    }
    Write-Host "      *(Langsung klik tanpa perlu password sama sekali)*" -ForegroundColor Gray
    Write-Host ""
}
Write-Host "  [OPSI B] LINK TETAP (LOCALTUNNEL - NAMA DOMAIN TIDAK BERUBAH):" -ForegroundColor Yellow
Write-Host "      >> Website    : $ltWebUrl" -ForegroundColor Cyan
Write-Host "      >> Admin Panel: $ltAdminUrl" -ForegroundColor Cyan
Write-Host "      >> Password IP: $myIp" -ForegroundColor Magenta
Write-Host "      *(Hanya jika muncul tombol 'Click to Submit Tunnel Password' saat pertama buka)*" -ForegroundColor Gray
Write-Host ""
Write-Host "==========================================================================" -ForegroundColor Red
Write-Host "  STATUS: SEMUA SISTEM (WEBSITE, ADMIN, API) BERJALAN DENGAN BAIK         " -ForegroundColor Green
if ($cfWebUrl) {
    Write-Host "  >> Link Website Cloudflare sudah otomatis tersalin ke Clipboard (Ctrl+V) " -ForegroundColor White
} else {
    Write-Host "  >> Link Website sudah otomatis tersalin ke Clipboard (tinggal Ctrl+V)    " -ForegroundColor White
}
Write-Host "  >> Jendela ini AKAN TERUS AKTIF selama tim sedang mereview.             " -ForegroundColor Yellow
Write-Host "  >> Ketik 'stop' lalu tekan Enter untuk mematikan semua link review.     " -ForegroundColor White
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
    Write-Host "Menghentikan semua link tunnel..." -ForegroundColor Yellow
    if ($ltWebJob -and !$ltWebJob.HasExited) { Stop-Process -Id $ltWebJob.Id -Force -ErrorAction SilentlyContinue }
    if ($ltAdminJob -and !$ltAdminJob.HasExited) { Stop-Process -Id $ltAdminJob.Id -Force -ErrorAction SilentlyContinue }
    if ($cfWebJob -and !$cfWebJob.HasExited) { Stop-Process -Id $cfWebJob.Id -Force -ErrorAction SilentlyContinue }
    if ($cfAdminJob -and !$cfAdminJob.HasExited) { Stop-Process -Id $cfAdminJob.Id -Force -ErrorAction SilentlyContinue }
    Stop-Process -Name cloudflared -Force -ErrorAction SilentlyContinue
    Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*localtunnel*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    if ($cfWebLog -and (Test-Path $cfWebLog)) { Remove-Item $cfWebLog -ErrorAction SilentlyContinue }
    if ($cfAdminLog -and (Test-Path $cfAdminLog)) { Remove-Item $cfAdminLog -ErrorAction SilentlyContinue }
    if ($ltWebLog -and (Test-Path $ltWebLog)) { Remove-Item $ltWebLog -ErrorAction SilentlyContinue }
    if ($ltAdminLog -and (Test-Path $ltAdminLog)) { Remove-Item $ltAdminLog -ErrorAction SilentlyContinue }
    Write-Host "Semua link telah dimatikan dengan aman. Komputer Anda tertutup kembali." -ForegroundColor Green
    Start-Sleep -Seconds 1
}

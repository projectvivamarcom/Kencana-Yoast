<#
.SYNOPSIS
  Deploy darurat Kencana dari PC lokal ke Niagahoster — TANPA GitHub Actions (0 menit kuota),
  TANPA WSL/Ubuntu: murni pakai ssh, scp, dan tar bawaan Windows.

.DESCRIPTION
  Fallback kalau kuota Actions habis (2.000 menit/bulan) atau runner GitHub bermasalah.
  Build dijalankan di Windows, upload pakai tar + scp, lalu langkah di server (symlink atomic,
  migrate, purge Cloudflare) dijalankan lewat ssh — mengikuti alur .github/workflows/deploy.yml.

  Kredensial dibaca dari .env.deploy.local (tidak di-commit). Salin dari .env.deploy.example.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1
  powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -SkipWebsite
  powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -UploadOnly
  powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1 -StaticFolders assets,images

  Static media (public\assets, images, docs, models) TIDAK ikut di-upload kecuali disebut
  di -StaticFolders, karena totalnya ±837 MB dan tanpa rsync upload-nya selalu full.

.NOTES
  Kalau muncul "running scripts is disabled on this system", jalankan seperti contoh di atas
  (pakai -ExecutionPolicy Bypass) atau izinkan sekali: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

  Log: setiap run otomatis disimpan ke  logs\deploy\deploy-<timestamp>.log  (20 log terakhir disimpan,
  yang lebih lama dihapus otomatis). Kalau script gagal di tengah jalan, log tetap tersimpan.

  PENTING saat mengedit file ini: simpan sebagai UTF-8 DENGAN BOM. PowerShell 5.1 membaca file
  .ps1 tanpa BOM sebagai ANSI, sehingga karakter seperti emoji/panah bisa terbaca sebagai tanda kutip
  dan bikin script gagal di-parse.
#>
[CmdletBinding()]
param(
  [switch]$SkipWebsite,
  [switch]$SkipAdmin,
  [switch]$SkipBackend,
  [switch]$UploadOnly,
  # Folder static yang ikut di-upload, mis: -StaticFolders assets,images
  # (opsional, karena totalnya ±837 MB: assets 487 MB, images 299 MB, docs 47 MB, models 4 MB)
  [string[]]$StaticFolders = @(),
  # Daftar file static yang baru/berubah (path relatif repo, 1 per baris), diisi otomatis
  # oleh auto-deploy.ps1. Contoh isi: frontend/website/public/images/foo.jpg
  # File yang masih ada di lokal -> di-upload lewat scp; yang sudah tidak ada -> dihapus
  # di server. Ini pengganti rsync Actions tanpa perlu install rsync di Windows.
  [string]$StaticFilesFile = '',
  [switch]$NoPopup,   # jangan tampilkan popup "selesai / gagal" di akhir
  [switch]$NoOpen,    # jangan buka halaman status (latest-status.html) otomatis
  [switch]$Force      # tetap deploy walau commit ini sudah sukses di-deploy PC lain
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# ── 1. Baca .env.deploy.local ────────────────────────────────────────────────
$envFile = Join-Path $PSScriptRoot '.env.deploy.local'
if (-not (Test-Path -LiteralPath $envFile)) {
  throw ".env.deploy.local tidak ditemukan. Salin dari .env.deploy.example lalu isi kredensialnya."
}
$cfg = @{}
foreach ($line in Get-Content -LiteralPath $envFile) {
  $trim = $line.Trim()
  if ($trim -eq '' -or $trim.StartsWith('#')) { continue }
  $i = $trim.IndexOf('=')
  if ($i -lt 1) { continue }
  $cfg[$trim.Substring(0, $i).Trim()] = $trim.Substring($i + 1).Trim()
}
foreach ($required in 'SSH_HOST', 'SSH_PORT', 'SSH_USERNAME', 'SSH_KEY_PATH') {
  if (-not $cfg.ContainsKey($required) -or [string]::IsNullOrWhiteSpace($cfg[$required])) {
    throw "Variabel $required belum diisi di .env.deploy.local"
  }
}

$Target    = "$($cfg['SSH_USERNAME'])@$($cfg['SSH_HOST'])"
$HomeDir   = "/home/$($cfg['SSH_USERNAME'])"
$Timestamp = Get-Date -Format 'yyyyMMddHHmmss'

# ── Log otomatis: seluruh output run disimpan ke logs\deploy\deploy-<timestamp>.log ──
$logDir = Join-Path $PSScriptRoot 'logs\deploy'
if (-not (Test-Path -LiteralPath $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
Get-ChildItem -LiteralPath $logDir -Filter 'deploy-*.log' -File -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending | Select-Object -Skip 20 |
  ForEach-Object { Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue }
$logFile = Join-Path $logDir ("deploy-{0}.log" -f $Timestamp)
$transcriptOn = $false
try {
  Start-Transcript -LiteralPath $logFile -Force | Out-Null
  $transcriptOn = $true
} catch {
  Write-Host "(!) Transcript tidak aktif ($($_.Exception.Message)) - deploy tetap jalan tanpa log." -ForegroundColor Yellow
}

# Cegah dua deploy berjalan bersamaan: kalau ada run lain yang masih hidup, berhenti.
# (Dua run bersamaan akan saling menimpa status.json dan saling menghapus temp key.)
$lockFile = Join-Path $logDir 'deploy.lock'
if (Test-Path -LiteralPath $lockFile) {
  $lockPid = 0
  try { $lockPid = [int]((Get-Content -LiteralPath $lockFile -Raw).Trim()) } catch { }
  if ($lockPid -gt 0 -and (Get-Process -Id $lockPid -ErrorAction SilentlyContinue)) {
    Write-Host "`n❌ Deploy lain sedang berjalan (PID $lockPid). Tunggu sampai selesai, lalu jalankan lagi." -ForegroundColor Red
    if ($transcriptOn) { try { Stop-Transcript | Out-Null } catch { } }
    exit 1
  }
}
Set-Content -LiteralPath $lockFile -Value $PID -Encoding ASCII

# Private key disalin ke %TEMP% lalu ACL-nya dibatasi — OpenSSH Windows menolak key
# yang izinnya terlalu longgar ("Permissions are too open").
$keySrc = $cfg['SSH_KEY_PATH']
# Path relatif (mis. "deploy_key") dicari di folder repo ini, supaya lokasi folder di
# tiap PC boleh berbeda.
if (-not [System.IO.Path]::IsPathRooted($keySrc)) { $keySrc = Join-Path $PSScriptRoot $keySrc }
if (-not (Test-Path -LiteralPath $keySrc)) { throw "SSH key tidak ditemukan: $keySrc" }

# Bersihkan sisa salinan key dari run sebelumnya yang gagal di tengah jalan.
# File itu ACL-nya sudah dibatasi ke read-only, jadi /reset dulu supaya bisa dihapus.
Get-ChildItem -Path $env:TEMP -Filter 'kencana_deploy_key*' -File -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddMinutes(-30) } | ForEach-Object {
  & icacls $_.FullName /reset *> $null
  Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
}

# Nama unik tiap run → tidak pernah bentrok dengan sisa run sebelumnya.
$tmpKey = Join-Path $env:TEMP ("kencana_deploy_key_{0}.pem" -f (Get-Date -Format 'yyyyMMddHHmmssfff'))
Copy-Item -LiteralPath $keySrc -Destination $tmpKey -Force
& icacls $tmpKey /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null

$knownHosts = Join-Path $env:TEMP 'kencana_known_hosts'
$sshArgs = @('-i', $tmpKey, '-p', $cfg['SSH_PORT'], '-c', 'aes256-gcm@openssh.com',
             '-o', 'StrictHostKeyChecking=no', '-o', "UserKnownHostsFile=$knownHosts", '-o', 'LogLevel=ERROR',
             '-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=15', '-o', 'ServerAliveCountMax=4')
$scpArgs = @('-i', $tmpKey, '-P', $cfg['SSH_PORT'], '-c', 'aes256-gcm@openssh.com',
             '-o', 'StrictHostKeyChecking=no', '-o', "UserKnownHostsFile=$knownHosts", '-o', 'LogLevel=ERROR',
             '-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=15', '-o', 'ServerAliveCountMax=4')

function Say([string]$msg) {
  # Baris "N/10 Nama tahap" -> perbarui progress bar, judul window, dan status.json
  if ($msg -match '^(\d+)b?/(\d+)\s+(.*)$') {
    $script:StepNo     = [int]$Matches[1]
    $script:TotalSteps = [int]$Matches[2]
    $stepName = $Matches[3]
    $pct = [int](($script:StepNo / [double]$script:TotalSteps) * 100)
    try { $Host.UI.RawUI.WindowTitle = "Deploy $($script:StepNo)/$($script:TotalSteps) - $stepName" } catch { }
    try {
      Write-Progress -Activity 'Deploy Kencana ke Niagahoster' `
                     -Status "Tahap $($script:StepNo)/$($script:TotalSteps): $stepName" -PercentComplete $pct
    } catch { }
    Write-DeployStatus 'RUNNING' $stepName
  }
  Write-Host "`n▶ $msg" -ForegroundColor Cyan
}

function Invoke-Rsh([string]$Command) {
  # Exit 255 = masalah koneksi SSH (bukan perintahnya) -> dicoba ulang dengan jeda makin panjang.
  $backoff = @(5, 15, 30)
  for ($attempt = 1; $attempt -le 4; $attempt++) {
    & ssh @sshArgs $Target $Command
    if ($LASTEXITCODE -eq 0) { return }
    if ($LASTEXITCODE -ne 255 -or $attempt -eq 4) {
      throw "Perintah SSH gagal (exit $LASTEXITCODE): $Command"
    }
    $wait = $backoff[$attempt - 1]
    Write-Host "   (!) Koneksi SSH terputus (exit 255) - tunggu $wait detik lalu coba lagi ($attempt/4)..." -ForegroundColor Yellow
    Start-Sleep -Seconds $wait
  }
}

# Lock di server (atomik lewat mkdir) supaya dua deploy - dari PC maupun GitHub Actions -
# tidak berjalan bersamaan. Lock yang umurnya >30 menit dianggap ditinggal lalu diambil alih.
function Get-RemoteLock {
  $cmd = 'L=' + $HomeDir + '/.kencana-deploy.lock; if mkdir "$L" 2>/dev/null; then echo GOT; ' +
         'elif [ -d "$L" ] && [ $(( $(date +%s) - $(stat -c %Y "$L" 2>/dev/null || echo 0) )) -gt 1800 ]; then ' +
         'rm -rf "$L"; mkdir "$L" 2>/dev/null && echo GOT_STALE || echo BUSY; else echo BUSY; fi'
  $r = & ssh @sshArgs $Target $cmd 2>$null
  return "$r".Trim()
}

function Release-RemoteLock {
  try { & ssh @sshArgs $Target ('rm -rf ' + $HomeDir + '/.kencana-deploy.lock 2>/dev/null; echo REL') 2>$null | Out-Null } catch { }
}

# ── Riwayat deploy bersama di server (dipakai semua PC) ─────────────────────
# Satu baris JSON per deploy: waktu, state, PC, user, commit, release.
# Dipakai untuk: (1) tabel riwayat di halaman status, (2) lewati deploy kalau
# commit yang sama sudah sukses di-deploy PC lain.
$historyFile = $HomeDir + '/.kencana-deploy-history.jsonl'

function Get-ServerHistory {
  try {
    $raw = & ssh @sshArgs $Target ('tail -n 20 ' + $historyFile + ' 2>/dev/null')
    $list = @()
    foreach ($ln in @($raw)) {
      $t = "$ln".Trim()
      if ($t -eq '') { continue }
      try { $list += ($t | ConvertFrom-Json) } catch { }
    }
    return $list
  } catch { return @() }
}

function Add-ServerHistory([string]$State, [string]$Message) {
  try {
    $row = [ordered]@{
      time       = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
      state      = $State
      pc         = "$env:COMPUTERNAME"
      user       = "$env:USERNAME"
      commit     = $gitShort
      commitFull = $gitFull
      subject    = $gitSubject
      release    = $Timestamp
      message    = $Message
    }
    $json = $row | ConvertTo-Json -Compress
    # + newline: tiap baris riwayat harus berdiri sendiri (format JSONL)
    $b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json + "`n"))
    $cmd = "printf '%s' '$b64' | base64 -d >> '$historyFile'; " +
           "tail -n 100 '$historyFile' > '$historyFile.tmp' 2>/dev/null && mv -f '$historyFile.tmp' '$historyFile'; echo OK"
    & ssh @sshArgs $Target $cmd 2>$null | Out-Null
    $script:History = @(Get-ServerHistory)
  } catch { }
}

# Upload 1 folder: tar (Windows) → scp → extract di server. Tanpa rsync, jadi selalu full upload.
# -NoCompress dipakai untuk media (jpg/png/webp) yang sudah terkompresi → hemat waktu CPU.
function Send-Dir([string]$LocalDir, [string]$RemoteDir, [switch]$Clean, [switch]$NoCompress) {
  if (-not (Test-Path -LiteralPath $LocalDir)) { throw "Folder lokal tidak ada: $LocalDir" }
  $packFlag = '-czf'; $unpackFlag = '-xzf'; $ext = 'tgz'
  if ($NoCompress) { $packFlag = '-cf'; $unpackFlag = '-xf'; $ext = 'tar' }
  $name = "kencana_$([guid]::NewGuid().ToString('N')).$ext"
  $tmp  = Join-Path $env:TEMP $name
  # Pakai tar.exe bawaan Windows, bukan tar GNU dari Git Bash (GNU tar salah baca path C:\)
  $tarExe = Join-Path $env:SystemRoot 'System32\tar.exe'
  & $tarExe $packFlag $tmp -C $LocalDir .
  if ($LASTEXITCODE -ne 0) { throw "tar gagal: $LocalDir" }
  $scpOk = $false
  $scpBackoff = @(5, 15, 30)
  for ($try = 1; $try -le 4; $try++) {
    & scp @scpArgs $tmp "${Target}:/tmp/$name"
    if ($LASTEXITCODE -eq 0) { $scpOk = $true; break }
    if ($try -lt 4) {
      Write-Host "   (!) scp gagal (exit $LASTEXITCODE) - tunggu $($scpBackoff[$try-1]) detik lalu coba lagi ($try/4)..." -ForegroundColor Yellow
      Start-Sleep -Seconds $scpBackoff[$try-1]
    }
  }
  if (-not $scpOk) { throw "scp gagal: $name" }
  $pre = ''
  if ($Clean) { $pre = "rm -rf '$RemoteDir'/* 2>/dev/null || true; " }
  Invoke-Rsh "mkdir -p '$RemoteDir' && ${pre}tar $unpackFlag /tmp/$name -C '$RemoteDir' && rm -f /tmp/$name"
  Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
}

function Send-File([string]$LocalFile, [string]$RemotePath) {
  if (-not (Test-Path -LiteralPath $LocalFile)) { throw "File lokal tidak ada: $LocalFile" }
  $backoff = @(5, 15, 30)
  $remoteSpec = "${Target}:`"$RemotePath`""
  for ($try = 1; $try -le 4; $try++) {
    & scp @scpArgs $LocalFile $remoteSpec
    if ($LASTEXITCODE -eq 0) { return }
    if ($try -lt 4) {
      Write-Host "   (!) scp gagal (exit $LASTEXITCODE) - tunggu $($backoff[$try-1]) detik lalu coba lagi ($try/4)..." -ForegroundColor Yellow
      Start-Sleep -Seconds $backoff[$try-1]
    }
  }
  throw "scp gagal: $LocalFile"
}

# Hapus salinan private key di %TEMP%. ACL-nya read-only -> perlu /reset, dan proses ssh
# kadang masih memegang file sesaat -> dicoba beberapa kali.
function Remove-TempKey([string]$Path) {
  for ($i = 0; $i -lt 6; $i++) {
    try {
      if (Test-Path -LiteralPath $Path) { & icacls $Path /reset *> $null }
      Remove-Item -LiteralPath $Path -Force -ErrorAction Stop
      return
    } catch { Start-Sleep -Milliseconds 300 }
  }
}

# ── Status & tampilan progres ────────────────────────────────────────────────
# Tiga tampilan yang dibuat otomatis:
#   1. progress bar + judul window PowerShell (selama jalan)
#   2. logs\deploy\status.json   -> bisa dibaca script lain / dipantau
#   3. logs\deploy\latest-status.html -> dibuka di browser saat selesai/gagal
#   4. popup Windows "DEPLOY SELESAI" / "DEPLOY GAGAL"
$script:StepNo     = 0
$script:TotalSteps = 10
$script:StartTime  = Get-Date
$script:History    = @()   # riwayat deploy bersama di server
$statusFile = Join-Path $logDir 'status.json'
$latestHtml = Join-Path $logDir 'latest-status.html'

# ── Sinkron dengan origin dulu: commit partner yang baru masuk ikut ter-deploy ──
$originNote = 'tidak diketahui'
try {
  $null = & git fetch origin 2>$null
  $behindRaw = "$(& git rev-list --count HEAD..origin/main 2>$null)".Trim()
  $behind = 0
  if ($behindRaw -match '^\d+$') { $behind = [int]$behindRaw }
  if ($behind -gt 0) {
    $dirtyNow = (& git status --porcelain 2>$null)
    if (-not $dirtyNow) {
      Write-Host "  (i) origin/main punya $behind commit baru -> auto git pull --rebase..." -ForegroundColor Yellow
      # git menulis progres ke stderr; dengan ErrorActionPreference=Stop itu dianggap error
      $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
      & git pull --rebase origin main 2>&1 | ForEach-Object { Write-Host "      $_" -ForegroundColor DarkGray }
      $ErrorActionPreference = $eap
      $originNote = "auto-sync +$behind commit dari origin"
    } else {
      $originNote = "origin +$behind commit BELUM ikut (working tree kotor, tidak auto-pull)"
    }
  } else {
    $originNote = 'sinkron dengan origin/main'
  }
} catch { $originNote = 'cek origin gagal (lanjut deploy apa adanya)' }

# ── Info commit yang sedang di-deploy (tampil di halaman status, log, & popup) ──
$gitBranch = ''; $gitShort = ''; $gitFull = ''; $gitSubject = ''; $gitDirty = ''
try {
  $gitBranch  = "$(& git rev-parse --abbrev-ref HEAD 2>$null)".Trim()
  $gitShort   = "$(& git rev-parse --short HEAD 2>$null)".Trim()
  $gitFull    = "$(& git rev-parse HEAD 2>$null)".Trim()
  $gitSubject = "$(& git log -1 --pretty=%s 2>$null)".Trim()
  $porcelain  = (& git status --porcelain 2>$null)
  if ($porcelain) { $gitDirty = 'ADA perubahan belum di-commit' } else { $gitDirty = 'bersih' }
} catch { }

# Muat riwayat deploy bersama dari server (kalau gagal/kosong, halaman tetap jalan)
$script:History = @(Get-ServerHistory)

# Susun halaman HTML status. Saat RUNNING diberi auto-refresh 3 detik (jadi tampilan live
# di browser); saat SUCCESS/FAILED tanpa auto-refresh (tab yang sudah terbuka jadi final).
function ConvertTo-HtmlText([string]$Text) {
  if ($null -eq $Text) { return '' }
  return ([string]$Text).Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;')
}

function Get-StatusHtml([string]$State, [string]$Message) {
  $color = '#eab308'; $head = 'SEDANG JALAN'
  if ($State -eq 'SUCCESS') { $color = '#16a34a'; $head = 'DEPLOY SELESAI' }
  if ($State -eq 'FAILED')  { $color = '#dc2626'; $head = 'DEPLOY GAGAL' }
  if ($State -eq 'SKIPPED') { $color = '#2563eb'; $head = 'SUDAH DI-DEPLOY PARTNER' }
  if ($State -eq 'WAITING') { $color = '#f59e0b'; $head = 'MENUNGGU DEPLOY LAIN' }
  $dur = [int]((Get-Date) - $script:StartTime).TotalSeconds
  $pct = [int](($script:StepNo / [double]$script:TotalSteps) * 100)
  if ($pct -lt 0) { $pct = 0 }
  if ($pct -gt 100) { $pct = 100 }

  $lines = @()
  $lines += '<!DOCTYPE html>'
  $lines += '<html lang="id"><head><meta charset="utf-8"><title>Status Deploy Kencana</title>'
  # Selalu auto-refresh supaya tab yang dibiarkan terbuka ikut menampilkan deploy berikutnya
  $lines += '<meta http-equiv="refresh" content="3">'
  $lines += '<style>body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f1f5f9}'
  $lines += ".banner{background:$color;color:#fff;padding:26px 32px;font-size:30px;font-weight:700}"
  $lines += '.box{background:#fff;margin:22px 32px;padding:18px 24px;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,.15)}'
  $lines += '.bar{background:#e2e8f0;border-radius:999px;height:16px;overflow:hidden;margin:8px 0 16px}'
  $lines += ".bar>div{background:$color;height:16px;width:$pct%}"
  $lines += 'td{padding:6px 14px 6px 0;vertical-align:top}.k{color:#64748b}code{background:#f1f5f9;padding:2px 6px;border-radius:4px}'
  $lines += '</style></head><body>'
  $lines += "<div class=`"banner`">$head</div>"
  $lines += '<div class="box">'
  $lines += "<div style=`"color:#334155`">Tahap $($script:StepNo) / $($script:TotalSteps) &nbsp;-&nbsp; $pct% &nbsp;-&nbsp; $dur detik</div>"
  $lines += '<div class="bar"><div></div></div>'
  $lines += '<table>'
  $lines += "<tr><td class=`"k`">Pesan</td><td>$(ConvertTo-HtmlText $Message)</td></tr>"
  $lines += "<tr><td class=`"k`">Release</td><td><code>$Timestamp</code></td></tr>"
  $lines += "<tr><td class=`"k`">Commit</td><td><code>$gitShort</code> &nbsp;$(ConvertTo-HtmlText $gitSubject)</td></tr>"
  $lines += "<tr><td class=`"k`">Branch</td><td><code>$gitBranch</code> &nbsp;($gitDirty)</td></tr>"
  $lines += "<tr><td class=`"k`">Origin</td><td>$(ConvertTo-HtmlText $originNote)</td></tr>"
  $lines += "<tr><td class=`"k`">PC</td><td><code>$env:COMPUTERNAME</code> ($env:USERNAME)</td></tr>"
  $lines += "<tr><td class=`"k`">Mulai</td><td>$($script:StartTime.ToString('yyyy-MM-dd HH:mm:ss'))</td></tr>"
  $lines += "<tr><td class=`"k`">File log</td><td><code>$logFile</code></td></tr>"
  $lines += '</table></div>'
  # Riwayat deploy bersama (semua PC yang deploy ke server ini), terbaru di atas
  $histRows = @($script:History)
  if ($histRows.Count -gt 0) {
    $lines += '<div class="box"><b>Riwayat deploy (semua PC)</b>'
    $lines += '<table style="margin-top:8px">'
    $lines += '<tr><td class="k"><b>Waktu</b></td><td class="k"><b>PC</b></td><td class="k"><b>Hasil</b></td><td class="k"><b>Commit</b></td><td class="k"><b>Release</b></td></tr>'
    [array]::Reverse($histRows)
    $shown = 0
    foreach ($h in $histRows) {
      if ($shown -ge 10) { break }
      $shown++
      $hc = '#64748b'; $hs = [string]$h.state
      if ($h.state -eq 'SUCCESS') { $hc = '#16a34a'; $hs = 'SELESAI' }
      if ($h.state -eq 'FAILED')  { $hc = '#dc2626'; $hs = 'GAGAL' }
      $pcLabel = [string]$h.pc
      if ($h.pc -eq $env:COMPUTERNAME) { $pcLabel = "$pcLabel (PC ini)" }
      $lines += "<tr><td>$(ConvertTo-HtmlText ([string]$h.time))</td><td>$(ConvertTo-HtmlText $pcLabel)</td><td style=`"color:$hc;font-weight:700`">$hs</td><td><code>$(ConvertTo-HtmlText ([string]$h.commit))</code> $(ConvertTo-HtmlText ([string]$h.subject))</td><td><code>$(ConvertTo-HtmlText ([string]$h.release))</code></td></tr>"
    }
    $lines += '</table></div>'
  }
  $lines += '<div class="box">Website: <a href="https://kencanaindonesia.co.id">kencanaindonesia.co.id</a> &nbsp;|&nbsp; Admin: <a href="https://kencanaindonesia.co.id/admin">/admin</a></div>'
  $lines += '</body></html>'
  return $lines
}

function Write-DeployStatus([string]$State, [string]$Message) {
  try {
    $data = [ordered]@{
      state       = $State
      message     = $Message
      step        = $script:StepNo
      totalSteps  = $script:TotalSteps
      percent     = [int](($script:StepNo / [double]$script:TotalSteps) * 100)
      release     = $Timestamp
      commit      = $gitShort
      commitFull  = $gitFull
      commitSubject = $gitSubject
      branch      = $gitBranch
      workingTree = $gitDirty
      origin      = $originNote
      startedAt   = $script:StartTime.ToString('yyyy-MM-dd HH:mm:ss')
      updatedAt   = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
      durationSec = [int]((Get-Date) - $script:StartTime).TotalSeconds
      logFile     = $logFile
    }
    ($data | ConvertTo-Json) | Set-Content -LiteralPath $statusFile -Encoding UTF8
    (Get-StatusHtml $State $Message) | Set-Content -LiteralPath $latestHtml -Encoding UTF8
  } catch { }
}

# Fase panjang (build) yang tidak punya nomor tahap - tetap tampil di halaman status
function Set-Phase([string]$Name) {
  try { $Host.UI.RawUI.WindowTitle = "Deploy - $Name" } catch { }
  try { Write-Progress -Activity 'Deploy Kencana ke Niagahoster' -Status $Name } catch { }
  Write-DeployStatus 'RUNNING' $Name
}

function Show-DeployResult([string]$State, [string]$Message) {
  $ok   = ($State -eq 'SUCCESS')
  $head = 'DEPLOY GAGAL'
  if ($ok) { $head = 'DEPLOY SELESAI' }

  # Tulis halaman final (tanpa auto-refresh) - tab browser yang sudah terbuka ikut menampilkannya
  try { (Get-StatusHtml $State $Message) | Set-Content -LiteralPath $latestHtml -Encoding UTF8 } catch { }
  if (-not $NoPopup) {
    try {
      Add-Type -AssemblyName System.Windows.Forms
      $icon = 'Information'; if (-not $ok) { $icon = 'Error' }
      [System.Windows.Forms.MessageBox]::Show("$head`n`n$Message`nCommit: $gitShort - $gitSubject`nBranch: $gitBranch (working tree: $gitDirty)`n`nLog: $logFile", 'Deploy Kencana', 'OK', $icon) | Out-Null
    } catch { }
  }
  try { [console]::Beep(880, 180); [console]::Beep(660, 220) } catch { }
}

# Kalau ada error/throw di mana pun, tampilkan sebagai GAGAL (bukan cuma teks merah).
# PENTING: trap bisa terpicu SEBELUM fungsi-fungsi di bawah terdefinisi (mis. .env belum ada),
# jadi semua pemanggilan helper harus dijaga - kalau tidak, error aslinya tertutup.
trap {
  $errMsg = 'Error tidak diketahui'
  try { if ($_.Exception -and $_.Exception.Message) { $errMsg = $_.Exception.Message } } catch { }
  $helpersReady = [bool](Get-Command Write-DeployStatus -ErrorAction SilentlyContinue)
  try { $Host.UI.RawUI.WindowTitle = 'Deploy GAGAL' } catch { }

  if ($helpersReady) {
    try { Write-Progress -Activity 'Deploy Kencana ke Niagahoster' -Completed } catch { }
    try { if ($sshArgs -and (Get-Command Add-ServerHistory -ErrorAction SilentlyContinue)) { Add-ServerHistory 'FAILED' $errMsg } } catch { }
    Write-DeployStatus 'FAILED' $errMsg
    Write-Host "`n❌ DEPLOY GAGAL: $errMsg" -ForegroundColor Red
    Write-Host "   Tahap terakhir: $($script:StepNo)/$($script:TotalSteps) | Log: $logFile" -ForegroundColor Yellow
    Show-DeployResult 'FAILED' $errMsg
  } else {
    Write-Host "`n❌ DEPLOY GAGAL: $errMsg" -ForegroundColor Red
  }
  try { if (Get-Command Restart-DevServers -ErrorAction SilentlyContinue) { Restart-DevServers } } catch { }
  if ($remoteLock) { Release-RemoteLock }
  if ($lockFile) { Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue }
  if ($transcriptOn) { try { Stop-Transcript | Out-Null } catch { } }
  exit 1
}

# ── Cek riwayat bersama: commit ini sudah sukses di-deploy PC lain? -> lewati ──
if (-not $Force -and $gitFull) {
  $partnerRow = $null
  try {
    $partnerRow = @($script:History | Where-Object {
      $_.state -eq 'SUCCESS' -and [string]$_.commitFull -eq $gitFull -and $_.pc -and ([string]$_.pc -ne $env:COMPUTERNAME)
    }) | Select-Object -Last 1
  } catch { }
  if ($partnerRow) {
    $skipMsg = "Commit $gitShort sudah di-deploy partner (PC $($partnerRow.pc), $($partnerRow.time), release $($partnerRow.release)). Deploy di PC ini dilewati."
    Write-Host "`n⏭  $skipMsg" -ForegroundColor Green
    Write-DeployStatus 'SKIPPED' $skipMsg
    if (-not $NoPopup) {
      try {
        Add-Type -AssemblyName System.Windows.Forms
        [System.Windows.Forms.MessageBox]::Show("SUDAH DI-DEPLOY PARTNER`n`n$skipMsg", 'Deploy Kencana', 'OK', 'Information') | Out-Null
      } catch { }
    }
    Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
    if ($transcriptOn) { try { Stop-Transcript | Out-Null } catch { } }
    exit 0
  }
}

# ── Ambil lock di server: kalau ada deploy lain (PC atau GitHub Actions) yang sedang jalan -> berhenti
$remoteLock = $false
$lockRes = Get-RemoteLock
if ($lockRes -like '*BUSY*') {
  $waitMsg = 'Deploy lain sedang berjalan di server (PC partner?) - tunggu sampai selesai, lalu deploy dicek lagi.'
  Write-Host "`n⏳ $waitMsg" -ForegroundColor Yellow
  Write-DeployStatus 'WAITING' $waitMsg
  Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
  if ($transcriptOn) { try { Stop-Transcript | Out-Null } catch { } }
  exit 2
}
$remoteLock = $true

Write-Host "▶ Deploy Kencana LOKAL (0 menit GitHub Actions, tanpa WSL)" -ForegroundColor Cyan
Write-Host "  Target : $Target (port $($cfg['SSH_PORT']))" -ForegroundColor DarkGray
Write-Host "  Log    : $logFile" -ForegroundColor DarkGray
Write-Host "  Status : $statusFile  (juga: latest-status.html)" -ForegroundColor DarkGray
Write-Host "  Commit : $gitShort  $gitSubject  [$gitBranch | working tree: $gitDirty]" -ForegroundColor DarkGray
Write-Host "  Origin : $originNote" -ForegroundColor DarkGray
try { $Host.UI.RawUI.WindowTitle = 'Deploy Kencana - mulai...' } catch { }
Write-DeployStatus 'RUNNING' 'Mulai deploy'
# Buka halaman status di browser: auto-refresh 3 detik selama jalan, lalu berhenti di state final
if (-not $NoOpen) { try { Start-Process $latestHtml } catch { } }

# ── Dev server lokal (Nuxt/Vite) memegang esbuild.exe -> npm ci gagal EPERM.
# Hentikan dulu dev server yang mengunci esbuild, lalu nyalakan lagi setelah deploy.
$script:StoppedDev = @()
function Get-ListeningPid([int]$Port) {
  try {
    $c = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($c -and $c.OwningProcess -gt 0) { return [int]$c.OwningProcess }
  } catch { }
  return 0
}
function Stop-DevServers {
  $targets = @()
  $frontendDir = Join-Path $PSScriptRoot 'frontend'
  $frontendPat = [regex]::Escape($frontendDir) + '\\(website|admin)'
  $we = Get-ListeningPid 3000
  if ($we -gt 0) { $targets += [pscustomobject]@{ Name = 'website'; Pid = $we } }
  $ad = Get-ListeningPid 5173
  if ($ad -gt 0) { $targets += [pscustomobject]@{ Name = 'admin'; Pid = $ad } }
  try {
    $nodes = Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
      Where-Object { $_.CommandLine -and $_.CommandLine -match $frontendPat }
    foreach ($n in $nodes) {
      $npid = [int]$n.ProcessId
      if ($targets | Where-Object { $_.Pid -eq $npid }) { continue }
      $nm = 'website'
      if ($n.CommandLine -match '(?i)frontend\\+admin') { $nm = 'admin' }
      $targets += [pscustomobject]@{ Name = $nm; Pid = $npid }
    }
  } catch { }
  if ($targets.Count -eq 0) { return }
  $seen = @{}; $uniq = @()
  foreach ($t in $targets) {
    if ($seen.ContainsKey($t.Pid)) { continue }
    $seen[$t.Pid] = $true
    $uniq += $t
  }
  $targets = $uniq
  $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try {
    foreach ($t in $targets) {
      if (-not ($script:StoppedDev | Where-Object { $_.Name -eq $t.Name -and $_.Pid -eq $t.Pid })) { $script:StoppedDev += $t }
      if (-not (Get-Process -Id $t.Pid -ErrorAction SilentlyContinue)) { continue }
      Write-Host "   (i) Hentikan dev server $($t.Name) (PID $($t.Pid)) supaya esbuild.exe tidak terkunci..." -ForegroundColor Yellow
      & taskkill /T /F /PID $t.Pid *> $null
    }
  } finally { $ErrorActionPreference = $eap }
  Start-Sleep -Seconds 2
}
function Restart-DevServers {
  if ($script:StoppedDev.Count -eq 0) { return }
  $names = @($script:StoppedDev | ForEach-Object { $_.Name } | Select-Object -Unique)
  $script:StoppedDev = @()
  foreach ($nm in $names) {
    $dir = Join-Path $PSScriptRoot ("frontend\" + $nm)
    if (-not (Test-Path -LiteralPath $dir)) { continue }
    $cmd = "Set-Location -LiteralPath '$dir'; `$env:NODE_ENV='development'; npm run dev"
    if ($nm -eq 'website') { $cmd += ' -- --host 0.0.0.0 --port 3000' }
    try {
      Start-Process -FilePath 'powershell.exe' -ArgumentList '-NoProfile', '-Command', $cmd -WorkingDirectory $dir -WindowStyle Minimized | Out-Null
      Write-Host "   (i) Dev server $nm dinyalakan lagi." -ForegroundColor DarkGray
    } catch { }
  }
}

# ── 2. Build di Windows ──────────────────────────────────────────────────────
if (-not $UploadOnly) {
  Stop-DevServers
  # Env build Nuxt & Admin -> sama seperti di .github/workflows/deploy.yml
  # CATATAN: NODE_ENV=production TIDAK boleh diset saat `npm ci`, karena npm akan melewati
  # devDependencies (vue-tsc, vite, tailwind, dll) dan build Admin gagal.
  $env:NUXT_PUBLIC_API_BASE = ''
  foreach ($k in 'AI_PROVIDER', 'GEMINI_API_KEY', 'GEMINI_MODEL', 'GROQ_API_KEY', 'GROQ_MODEL',
                 'QDRANT_URL', 'QDRANT_API_KEY', 'QDRANT_COLLECTION',
                 'VITE_API_BASE_URL', 'VITE_LARAVEL_API_BASE_URL') {
    # Hanya set kalau ADA ISINYA. Nilai kosong tidak boleh menimpa env asli dari
    # frontend/website/.env (Nuxt membaca file itu sendiri; process env menang atas .env).
    if ($cfg.ContainsKey($k) -and -not [string]::IsNullOrWhiteSpace($cfg[$k])) {
      Set-Item -Path "Env:$k" -Value $cfg[$k]
    }
  }

  if (-not $SkipWebsite) {
    Set-Phase 'Build Nuxt website (npm ci + nuxt build - bisa 3-5 menit)'
    Say "[build 1/2] Build Nuxt website"
    Push-Location -LiteralPath 'frontend\website'
    try {
      $env:NODE_ENV = 'development'        # npm ci: devDependencies harus ikut terpasang
      $ciOk = $false
      for ($try = 1; $try -le 2; $try++) {
        npm ci --prefer-offline --no-audit --no-fund
        if ($LASTEXITCODE -eq 0) { $ciOk = $true; break }
        if ($try -lt 2) {
          Write-Host "   (!) npm ci website gagal (exit $LASTEXITCODE) - coba lagi setelah 3 detik..." -ForegroundColor Yellow
          Start-Sleep -Seconds 3
        }
      }
      if (-not $ciOk) { throw "npm ci (website) gagal" }
      $env:NODE_ENV = 'production'         # build: pakai mode production
      npm run build
      if ($LASTEXITCODE -ne 0) { throw "npm run build (website) gagal" }
    } finally { Pop-Location }
  } else { Write-Host "`n⏭  Website dilewati (-SkipWebsite)" -ForegroundColor Yellow }

  if (-not $SkipAdmin) {
    Set-Phase 'Build Admin Portal (vue-tsc + vite - bisa 1-3 menit)'
    Say "[build 2/2] Build Admin Portal"
    Push-Location -LiteralPath 'frontend\admin'
    try {
      $env:NODE_ENV = 'development'        # npm ci: devDependencies harus ikut terpasang
      $ciOk = $false
      for ($try = 1; $try -le 2; $try++) {
        npm ci --prefer-offline --no-audit --no-fund
        if ($LASTEXITCODE -eq 0) { $ciOk = $true; break }
        if ($try -lt 2) {
          Write-Host "   (!) npm ci admin gagal (exit $LASTEXITCODE) - coba lagi setelah 3 detik..." -ForegroundColor Yellow
          Start-Sleep -Seconds 3
        }
      }
      if (-not $ciOk) { throw "npm ci (admin) gagal" }
      $env:NODE_ENV = 'production'         # build: pakai mode production
      npm run build
      if ($LASTEXITCODE -ne 0) { throw "npm run build (admin) gagal" }
    } finally { Pop-Location }
  } else { Write-Host "`n⏭  Admin dilewati (-SkipAdmin)" -ForegroundColor Yellow }
} else {
  Write-Host "`n⏭  -UploadOnly: build dilewati (memakai hasil build yang sudah ada)" -ForegroundColor Yellow
}

# ── 3. Upload ke server ──────────────────────────────────────────────────────
Say "1/10 Siapkan folder di server"
# Folder release (server + _nuxt) hanya dibuat kalau website benar-benar di-build.
# Kalau tidak, folder release kosong bisa menggeser jatah 5 release untuk rollback.
$releasePart = ''
if (-not $SkipWebsite) {
  $releasePart = ("{0}/releases/{1}/server {0}/releases/{1}/public/_nuxt " -f $HomeDir, $Timestamp)
}
$basePart = ("{0}/nuxt-web/tmp {0}/public_html/_nuxt {0}/public_html/admin {0}/public_html/laravel-api " +
             "{0}/public_html/assets {0}/public_html/images {0}/public_html/fonts " +
             "{0}/public_html/models {0}/public_html/docs {0}/laravel/storage/api-docs " +
             "{0}/laravel/resources {0}/laravel/public/uploads") -f $HomeDir
Invoke-Rsh ("mkdir -p " + $releasePart + $basePart)

if (-not $SkipWebsite) {
  Say "2/10 Upload Nuxt server -> folder staging"
  Send-Dir 'frontend\website\.output\server' "$HomeDir/releases/$Timestamp/server"
  Say "3/10 Upload aset _nuxt -> staging + public_html"
  Send-Dir 'frontend\website\.output\public\_nuxt' "$HomeDir/releases/$Timestamp/public/_nuxt"
  Send-Dir 'frontend\website\.output\public\_nuxt' "$HomeDir/public_html/_nuxt"
} else { Write-Host "⏭  Upload website dilewati" -ForegroundColor Yellow }

if (-not $SkipAdmin) {
  Say "4/10 Deploy Admin Portal -> public_html/admin"
  Send-Dir 'frontend\admin\dist' "$HomeDir/public_html/admin" -Clean
} else { Write-Host "⏭  Upload admin dilewati" -ForegroundColor Yellow }

Say "5/10 Deploy bridges + .htaccess"
Send-Dir  'deploy_bridge\laravel-api'        "$HomeDir/public_html/laravel-api"
Send-Dir  'deploy_bridge\admin'              "$HomeDir/public_html/admin"
Send-File 'deploy_bridge\uploads-bridge.php' "$HomeDir/public_html/uploads-bridge.php"
Send-File 'deploy_bridge\.htaccess'          "$HomeDir/public_html/.htaccess"

if (-not $SkipBackend) {
  Say "6/10 Deploy Backend Laravel (app, routes, database, config, resources)"
  Send-Dir  'backend\laravel\app'              "$HomeDir/laravel/app"
  Send-Dir  'backend\laravel\routes'           "$HomeDir/laravel/routes"
  Send-Dir  'backend\laravel\database'         "$HomeDir/laravel/database"
  Send-Dir  'backend\laravel\config'           "$HomeDir/laravel/config"
  Send-Dir  'backend\laravel\resources'        "$HomeDir/laravel/resources"
  Send-File 'backend\laravel\composer.json'    "$HomeDir/laravel/composer.json"
  Send-File 'backend\laravel\composer.lock'    "$HomeDir/laravel/composer.lock"
  Send-Dir  'backend\laravel\storage\api-docs' "$HomeDir/laravel/storage/api-docs"

  Say "7/10 Composer install di server"
  Invoke-Rsh "cd $HomeDir/laravel && composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist 2>&1 | tail -20 && echo Composer-install-selesai"
} else { Write-Host "⏭  Backend dilewati (-SkipBackend)" -ForegroundColor Yellow }

Say "8/10 Upload file root (favicon, robots.txt, site.webmanifest)"
$pub = 'frontend\website\public'
$rootFiles = Get-ChildItem -LiteralPath $pub -File | Where-Object {
  $_.Name -like 'favicon*' -or $_.Name -eq 'apple-touch-icon.png' -or
  $_.Name -eq 'site.webmanifest' -or $_.Name -eq 'robots.txt' -or $_.Name -like 'google*.html'
}
foreach ($f in $rootFiles) { Send-File $f.FullName "$HomeDir/public_html/$($f.Name)" }

# Upload HANYA file static yang berubah (pengganti rsync Actions): file yang masih ada di
# lokal dikirim satu per satu lewat scp; file yang sudah dihapus di lokal dihapus di server.
if ($StaticFilesFile -and (Test-Path -LiteralPath $StaticFilesFile)) {
  $allowedStatic = @('assets', 'images', 'fonts', 'models', 'docs')
  $pubRoot = 'frontend/website/public/'
  $uploads = @(); $deletes = @(); $dirs = @()
  foreach ($rawLine in Get-Content -LiteralPath $StaticFilesFile) {
    $rel = "$rawLine".Trim().Replace('\', '/')
    if ($rel -eq '' -or -not $rel.StartsWith($pubRoot)) { continue }
    $rest = $rel.Substring($pubRoot.Length)
    $parts = $rest.Split('/')
    if ($parts.Count -lt 2 -or ($allowedStatic -notcontains $parts[0])) { continue }
    $localFile = Join-Path $PSScriptRoot $rel
    $remoteFile = "$HomeDir/public_html/$rest"
    $remoteDir = "$HomeDir/public_html/" + ($parts[0..($parts.Count - 2)] -join '/')
    if (Test-Path -LiteralPath $localFile -PathType Leaf) {
      $uploads += [pscustomobject]@{ Local = $localFile; Remote = $remoteFile }
      $dirs += $remoteDir
    } else {
      $deletes += $remoteFile
    }
  }
  $dirs = @($dirs | Select-Object -Unique)
  if ($dirs.Count -gt 0) {
    $mkdirCmd = ($dirs | ForEach-Object { "mkdir -p '" + $_.Replace("'", "'\''") + "'" }) -join '; '
    Invoke-Rsh $mkdirCmd
  }
  if ($uploads.Count -gt 0) {
    Say "8a/10 Upload $($uploads.Count) file static yang berubah"
    foreach ($u in $uploads) { Send-File $u.Local $u.Remote }
  }
  if ($deletes.Count -gt 0) {
    Say "8a/10 Hapus $($deletes.Count) file static yang sudah dihapus di lokal"
    $rmCmd = ($deletes | ForEach-Object { "rm -f '" + $_.Replace("'", "'\''") + "'" }) -join '; '
    Invoke-Rsh $rmCmd
  }
  if ($uploads.Count -eq 0 -and $deletes.Count -eq 0) {
    Write-Host "⏭  Tidak ada file static berubah untuk di-upload" -ForegroundColor DarkGray
  }
}

# Folder static besar (assets 487 MB, images 299 MB, docs 47 MB, models 4 MB) hanya di-upload
# penuh kalau diminta lewat -StaticFolders, karena tanpa rsync upload-nya selalu full.
if ($StaticFolders.Count -gt 0) {
  foreach ($folder in $StaticFolders) {
    $local = Join-Path $pub $folder
    if (-not (Test-Path -LiteralPath $local)) {
      throw "Folder static tidak dikenal: $folder (pilihan: assets, images, fonts, models, docs)"
    }
    Say "8b/10 Upload static folder: $folder (tanpa kompresi, bisa lama)"
    Send-Dir $local "$HomeDir/public_html/$folder" -NoCompress
  }
} else {
  Write-Host "⏭  Upload penuh folder static (assets/images/fonts/models/docs) tidak diminta (-StaticFolders)." -ForegroundColor Yellow
  Write-Host "     File static yang berubah sudah di-upload otomatis (lihat 8a/10 di atas bila ada)." -ForegroundColor DarkGray
  Write-Host "     Perlu upload penuh satu folder (mis. banyak file baru sekaligus): -StaticFolders assets,images" -ForegroundColor DarkGray
}

# ── 9. Atomic switch (hanya kalau website di-build) + permission + migrate ──
Say "9/10 Atomic switch + permission + migrate"
if (-not $SkipWebsite) {
  $rel = "$HomeDir/releases/$Timestamp"
  $switchCmd = "RELEASE_DIR=$rel; OUTPUT_LINK=$HomeDir/nuxt-web/.output; " +
               'find $RELEASE_DIR -type d -exec chmod 755 {} + 2>/dev/null || true; ' +
               'find $RELEASE_DIR -type f -exec chmod 644 {} + 2>/dev/null || true; ' +
               'ln -sfn $RELEASE_DIR $OUTPUT_LINK && echo Symlink-switched-atomic; ' +
               "touch $HomeDir/nuxt-web/tmp/restart.txt 2>/dev/null || true"
  Invoke-Rsh $switchCmd
}

$permCmd = "for d in _nuxt admin laravel-api assets images fonts models docs; do " +
           "find $HomeDir/public_html/`$d -type d -exec chmod 755 {} + 2>/dev/null || true; " +
           "find $HomeDir/public_html/`$d -type f -exec chmod 644 {} + 2>/dev/null || true; done; " +
           "find $HomeDir/laravel/resources -type d -exec chmod 755 {} + 2>/dev/null || true; " +
           "find $HomeDir/laravel/resources -type f -exec chmod 644 {} + 2>/dev/null || true; " +
           "ln -sfn $HomeDir/laravel/public/uploads $HomeDir/public_html/uploads; " +
           "ln -sfn $HomeDir/laravel/storage/app/public $HomeDir/public_html/storage; " +
           "php $HomeDir/laravel/artisan migrate --force 2>/dev/null || true; " +
           "php $HomeDir/laravel/artisan db:seed --class=RolePermissionSeeder --force 2>/dev/null || true; " +
           "php $HomeDir/laravel/artisan optimize:clear 2>/dev/null || true; " +
           "ls -dt $HomeDir/releases/* | tail -n +6 | xargs rm -rf 2>/dev/null || true; " +
           "echo Permission-migrate-prune-selesai"
Invoke-Rsh $permCmd

# ── 10. Purge Cloudflare ─────────────────────────────────────────────────────
if ($cfg['CLOUDFLARE_ZONE_ID'] -and $cfg['CLOUDFLARE_API_TOKEN']) {
  Say "10/10 Purge cache Cloudflare"
  $uri = "https://api.cloudflare.com/client/v4/zones/$($cfg['CLOUDFLARE_ZONE_ID'])/purge_cache"
  try {
    $resp = Invoke-WebRequest -Uri $uri -Method Post -UseBasicParsing -ContentType 'application/json' `
      -Headers @{ Authorization = "Bearer $($cfg['CLOUDFLARE_API_TOKEN'])" } `
      -Body '{"purge_everything":true}'
    Write-Host "   Cloudflare HTTP $($resp.StatusCode) - cache dibersihkan ✅"
  } catch {
    Write-Host "   ⚠️ Gagal purge Cloudflare: $($_.Exception.Message)" -ForegroundColor Yellow
  }
} else {
  Write-Host "`n⏭  Lewati purge Cloudflare (CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN kosong)" -ForegroundColor Yellow
}

# ── Cek lagi: ada commit baru masuk ke origin/main SELAMA deploy berjalan? ──
try {
  $null = & git fetch origin 2>$null
  $nbRaw = "$(& git rev-list --count HEAD..origin/main 2>$null)".Trim()
  if ($nbRaw -match '^\d+$' -and [int]$nbRaw -gt 0) {
    $originNote = "PERHATIAN: +$nbRaw commit baru di origin/main masuk SELAMA deploy - jalankan deploy lagi"
    Write-Host "`n   (!) $originNote" -ForegroundColor Yellow
  }
} catch { }

# Catat hasil sukses ke riwayat bersama di server (sebelum lock & key dilepas)
Add-ServerHistory 'SUCCESS' "Deploy selesai - release $Timestamp"

Restart-DevServers
Release-RemoteLock

# Salinan key di %TEMP%: ACL-nya read-only -> /reset dulu, lalu hapus (dicoba beberapa kali
# karena proses ssh bisa masih memegang file itu sesaat setelah selesai)
Remove-TempKey $tmpKey
Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue

try { Write-Progress -Activity 'Deploy Kencana ke Niagahoster' -Completed } catch { }
try { $Host.UI.RawUI.WindowTitle = "Deploy SELESAI - release $Timestamp" } catch { }

Say "🎉 Deploy lokal selesai (release $Timestamp)"
Write-Host "   Cek: https://kencanaindonesia.co.id  |  https://kencanaindonesia.co.id/admin" -ForegroundColor Green
Write-Host "   Log: $logFile" -ForegroundColor Green
Write-Host "   Status: $statusFile  |  $latestHtml" -ForegroundColor Green
Write-Host "   Commit: $gitShort  $gitSubject  [$gitBranch | working tree: $gitDirty]" -ForegroundColor Green
Write-Host "   Origin: $originNote" -ForegroundColor Green
Write-Host "   Rollback kalau perlu: powershell -ExecutionPolicy Bypass -File .\rollback.ps1" -ForegroundColor DarkGray
Write-Host "   Catatan: kalau script berhenti karena error, salinan key ada di %TEMP%\kencana_deploy_key_*.pem" -ForegroundColor DarkGray
Write-Host "            (ACL-nya dibatasi ke user ini) dan otomatis dibersihkan di awal run berikutnya." -ForegroundColor DarkGray

Write-DeployStatus 'SUCCESS' "Deploy selesai - release $Timestamp"
Show-DeployResult 'SUCCESS' "Deploy selesai - release $Timestamp"

if ($transcriptOn) { try { Stop-Transcript | Out-Null } catch { } }

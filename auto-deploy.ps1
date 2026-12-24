# Auto-deploy Kencana dari PC lokal (pengganti Actions saat kuota habis).
# Cara pakai: klik 2x AUTO-DEPLOY.bat (atau jalankan script ini). Biarkan jendela terbuka.
# Setiap INTERVAL detik script mengecek origin/main. Kalau ada commit baru yang belum
# ter-deploy (dibanding status.json terakhir yang SUCCESS), script menjalankan
# deploy-local.ps1 dan halaman logs\deploy\latest-status.html ikut ter-update live.
[CmdletBinding()]
param(
  [int]$IntervalSec = 15,
  [switch]$NoOpen,
  [switch]$Once   # hanya cek sekali (untuk uji), tidak loop
)

$ErrorActionPreference = 'Continue'
Set-Location -LiteralPath $PSScriptRoot

$logDir       = Join-Path $PSScriptRoot 'logs\deploy'
$statusFile   = Join-Path $logDir 'status.json'
$latestHtml   = Join-Path $logDir 'latest-status.html'
$lockFile     = Join-Path $logDir 'deploy.lock'
$deployScript = Join-Path $PSScriptRoot 'deploy-local.ps1'

function Say([string]$msg, [string]$color = 'Gray') {
  Write-Host ("[{0}] {1}" -f (Get-Date -Format 'HH:mm:ss'), $msg) -ForegroundColor $color
}

function Get-LastDeployed {
  try {
    if (Test-Path -LiteralPath $statusFile) {
      $s = Get-Content -LiteralPath $statusFile -Raw -Encoding UTF8 | ConvertFrom-Json
      if (($s.state -eq 'SUCCESS' -or $s.state -eq 'SKIPPED') -and $s.commitFull) { return [string]$s.commitFull }
    }
  } catch { }
  return ''
}

function Test-DeployRunning {
  if (-not (Test-Path -LiteralPath $lockFile)) { return $false }
  $p = 0
  try { $p = [int]((Get-Content -LiteralPath $lockFile -Raw).Trim()) } catch { }
  return ($p -gt 0 -and [bool](Get-Process -Id $p -ErrorAction SilentlyContinue))
}

function Invoke-Deploy([string]$Sha, [string]$Last) {
  # Putuskan app mana yang perlu di-build/upload berdasarkan file yang berubah.
  $files = @()
  if ($Last) {
    # --no-renames: rename dihitung sebagai hapus file lama + tambah file baru,
    # supaya file lama yang namanya berubah ikut terhapus di server.
    $files = @(& git -c core.quotepath=false diff --name-only --no-renames "$Last..$Sha" 2>$null)
  } else {
    $files = @('frontend/website/force', 'frontend/admin/force', 'backend/laravel/force')
  }
  $needWeb     = [bool]($files | Where-Object { $_ -like 'frontend/website/*' })
  $needAdmin   = [bool]($files | Where-Object { $_ -like 'frontend/admin/*' })
  $needBackend = [bool]($files | Where-Object { $_ -like 'backend/laravel/*' -or $_ -like 'deploy_bridge/*' })

  if (-not ($needWeb -or $needAdmin -or $needBackend)) {
    Say "Commit $($Sha.Substring(0,8)) tidak mengubah website/admin/backend - tidak perlu deploy." 'DarkGray'
    return 'SKIP'
  }

  # File static (gambar/aset) yang berubah di commit ini -> di-upload per file oleh deploy-local
  $staticFileList = ''
  $staticChanged = @($files | Where-Object { $_ -match '^frontend/website/public/(assets|images|fonts|models|docs)/' })
  if ($Last -and $staticChanged.Count -gt 0) {
    $staticFileList = Join-Path $env:TEMP ("kencana_static_{0}.txt" -f [guid]::NewGuid().ToString('N'))
    Set-Content -LiteralPath $staticFileList -Value $staticChanged -Encoding UTF8
  }

  $scriptArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $deployScript, '-NoOpen', '-NoPopup')
  if (-not $needWeb)   { $scriptArgs += '-SkipWebsite' }
  if (-not $needAdmin) { $scriptArgs += '-SkipAdmin' }
  if (-not $needBackend) { $scriptArgs += '-SkipBackend' }
  if ($staticFileList) { $scriptArgs += @('-StaticFilesFile', $staticFileList) }

  Say ("Mulai deploy {0} (website={1} admin={2} backend={3} file-static={4}) ..." -f $Sha.Substring(0,8), $needWeb, $needAdmin, $needBackend, $staticChanged.Count) 'Cyan'
  & powershell.exe @scriptArgs
  if ($staticFileList) { Remove-Item -LiteralPath $staticFileList -Force -ErrorAction SilentlyContinue }
  if ($LASTEXITCODE -eq 0) {
    $state = ''
    try { $state = [string](Get-Content -LiteralPath $statusFile -Raw -Encoding UTF8 | ConvertFrom-Json).state } catch { }
    if ($state -eq 'SKIPPED') {
      Say 'Commit ini sudah di-deploy partner - dilewati.' 'Green'
    } else {
      Say 'Deploy SELESAI.' 'Green'
    }
    return 'OK'
  }
  if ($LASTEXITCODE -eq 2) {
    Say 'Deploy lain sedang berjalan di server (PC partner?) - dicek lagi nanti.' 'Yellow'
    return 'WAIT'
  }
  Say "Deploy GAGAL (exit $LASTEXITCODE). Lihat halaman status / log di logs\deploy." 'Red'
  return 'FAIL'
}

$last = Get-LastDeployed
Say ("Auto-deploy aktif. Terakhir ter-deploy: {0}. Cek origin/main tiap {1} detik (Ctrl+C untuk berhenti)." -f $(if ($last) { $last.Substring(0,8) } else { '(belum ada)' }), $IntervalSec) 'Cyan'
if (-not $NoOpen -and (Test-Path -LiteralPath $latestHtml)) {
  try { Start-Process $latestHtml } catch { }
}

$failedSha = ''
$skippedSha = ''
while ($true) {
  if (Test-DeployRunning) {
    Say 'Deploy lain sedang berjalan - tunggu sampai selesai.' 'Yellow'
    Start-Sleep -Seconds 5
    continue
  }

  $null = & git fetch origin 2>$null
  $originSha = "$(& git rev-parse origin/main 2>$null)".Trim()
  if ($originSha -notmatch '^[0-9a-f]{40}$') {
    Say 'Tidak bisa membaca origin/main (cek koneksi git). Coba lagi nanti.' 'Yellow'
  } else {
    $last = Get-LastDeployed
    if ($originSha -ne $last -and $originSha -ne $failedSha -and $originSha -ne $skippedSha) {
      $dirty = @(& git status --porcelain 2>$null)
      if ($dirty.Count -gt 0) {
        Say 'Ada perubahan lokal yang belum di-commit - auto-deploy menunggu sampai working tree bersih.' 'Yellow'
      } else {
        $cur = "$(& git rev-parse HEAD 2>$null)".Trim()
        if ($cur -ne $originSha) {
          Say "Commit baru $($originSha.Substring(0,8)) di origin/main -> git pull --ff-only ..." 'Yellow'
          $null = & git pull --ff-only origin main 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
          $cur = "$(& git rev-parse HEAD 2>$null)".Trim()
        }
        if ($cur -eq $originSha) {
          $res = Invoke-Deploy $originSha $last
          if ($res -eq 'OK') { $failedSha = ''; $skippedSha = '' }
          elseif ($res -eq 'SKIP') { $skippedSha = $originSha }
          elseif ($res -eq 'WAIT') { }
          else { $failedSha = $originSha }
        } else {
          Say "Lokal tidak bisa fast-forward ke origin/main (mungkin ada commit lokal belum di-push). Push dulu, nanti dicoba lagi." 'Yellow'
        }
      }
    }
  }

  if ($Once) { break }
  Start-Sleep -Seconds $IntervalSec
}

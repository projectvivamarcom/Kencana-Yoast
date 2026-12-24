<#
.SYNOPSIS
  Tampilkan status deploy lokal Kencana (dari logs\deploy\status.json).

.DESCRIPTION
  File status ditulis otomatis oleh deploy-local.ps1 setiap tahap, jadi kamu bisa
  tahu deploy sedang jalan / sudah selesai / gagal TANPA melihat jendela deploy-nya.

  Isi: status (SEDANG JALAN / SELESAI / GAGAL), progress bar, tahap ke berapa,
  pesan terakhir, release, durasi, lokasi log.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1
  powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Watch
  powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Open
  powershell -ExecutionPolicy Bypass -File .\deploy-status.ps1 -Json

.NOTES
  ASCII-only supaya aman dari masalah encoding di PowerShell 5.1.
#>
[CmdletBinding()]
param(
  [switch]$Watch,          # refresh terus (Ctrl+C untuk keluar)
  [int]$IntervalSec = 2,   # jeda refresh saat -Watch
  [switch]$Open,           # buka halaman HTML status (latest-status.html)
  [switch]$Json            # tampilkan isi status.json mentah
)

$statusFile = Join-Path $PSScriptRoot 'logs\deploy\status.json'
$htmlFile   = Join-Path $PSScriptRoot 'logs\deploy\latest-status.html'

if ($Open) {
  if (Test-Path -LiteralPath $htmlFile) { Start-Process $htmlFile; exit 0 }
  Write-Host "Belum ada $htmlFile - jalankan deploy dulu." -ForegroundColor Yellow
  exit 1
}

function Show-Status {
  if (-not (Test-Path -LiteralPath $statusFile)) {
    Write-Host "Belum ada status ($statusFile)." -ForegroundColor Yellow
    Write-Host "Jalankan dulu: powershell -ExecutionPolicy Bypass -File .\deploy-local.ps1" -ForegroundColor DarkGray
    return
  }
  $raw = Get-Content -LiteralPath $statusFile -Raw -Encoding UTF8
  if ($Json) { Write-Host $raw; return }
  $s = $raw | ConvertFrom-Json

  $color = 'Yellow'
  $label = 'SEDANG JALAN'
  if ($s.state -eq 'SUCCESS') { $color = 'Green'; $label = 'SELESAI' }
  if ($s.state -eq 'FAILED')  { $color = 'Red';   $label = 'GAGAL' }

  $pct = 0
  if ($s.percent) { $pct = [int]$s.percent }
  if ($pct -gt 100) { $pct = 100 }
  $filled = [int]([math]::Round($pct / 5.0))
  $bar = (('#' * $filled) -join '').PadRight(20, '.')

  Write-Host ""
  Write-Host ("   {0}   [{1}] {2}%" -f $label, $bar, $pct) -ForegroundColor $color
  Write-Host ("   Tahap   : {0} / {1}" -f $s.step, $s.totalSteps)
  Write-Host ("   Pesan   : {0}" -f $s.message)
  Write-Host ("   Release : {0}" -f $s.release)
  Write-Host ("   Mulai   : {0}" -f $s.startedAt)
  Write-Host ("   Update  : {0}  ({1} detik)" -f $s.updatedAt, $s.durationSec)
  Write-Host ("   Log     : {0}" -f $s.logFile)
  Write-Host ""
}

if (-not $Watch) { Show-Status; exit 0 }

while ($true) {
  Clear-Host
  Write-Host "Status deploy lokal - refresh tiap $IntervalSec detik (Ctrl+C untuk keluar)" -ForegroundColor DarkGray
  Show-Status
  Start-Sleep -Seconds $IntervalSec
}

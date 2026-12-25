<#
.SYNOPSIS
  Rollback WEBSITE Nuxt Kencana ke release sebelumnya di Niagahoster - satu perintah.

.DESCRIPTION
  Yang di-rollback hanya website Nuxt: symlink ~/nuxt-web/.output dipindahkan ke folder
  release lama lalu Passenger di-restart. Zero-downtime, tanpa upload ulang.

  Admin portal (public_html/admin) dan backend Laravel TIDAK punya versi lama di server.
  Untuk dua itu, rollback = checkout commit lama lalu deploy ulang (deploy-local.ps1 atau
  Run workflow di GitHub Actions).

  Folder release (5 terakhir) dibuat otomatis oleh .github/workflows/deploy.yml:
    ~/releases/<timestamp>/server  dan  ~/releases/<timestamp>/public/_nuxt

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -List
  powershell -ExecutionPolicy Bypass -File .\rollback.ps1
  powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -Back 2
  powershell -ExecutionPolicy Bypass -File .\rollback.ps1 -To 20261224120000

.NOTES
  Kredensial dibaca dari .env.deploy.local (sama seperti deploy-local.ps1).
  Butuh ssh + icacls bawaan Windows. Tanpa WSL.
  File ini sengaja ASCII-only supaya aman dari masalah encoding/BOM di PowerShell 5.1.
#>
[CmdletBinding()]
param(
  [string]$To,      # timestamp release tujuan (lihat -List)
  [int]$Back = 1,   # mundur N langkah dari release yang aktif sekarang (default 1)
  [switch]$List,    # hanya tampilkan daftar release, tidak mengubah apa pun
  [switch]$NoPurge  # jangan purge cache Cloudflare setelah rollback
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

# -- 1. Baca .env.deploy.local -----------------------------------------------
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

$Target  = "$($cfg['SSH_USERNAME'])@$($cfg['SSH_HOST'])"
$HomeDir = "/home/$($cfg['SSH_USERNAME'])"

# -- 2. Salinan private key di %TEMP% (ACL dibatasi; OpenSSH Windows menolak izin longgar) --
$keySrc = $cfg['SSH_KEY_PATH']
# Path relatif (mis. "deploy_key") dicari di folder repo ini, supaya lokasi folder di
# tiap PC boleh berbeda.
if (-not [System.IO.Path]::IsPathRooted($keySrc)) { $keySrc = Join-Path $PSScriptRoot $keySrc }
if (-not (Test-Path -LiteralPath $keySrc)) { throw "SSH key tidak ditemukan: $keySrc" }
Get-ChildItem -Path $env:TEMP -Filter 'kencana_deploy_key*' -File -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddMinutes(-30) } | ForEach-Object {
  & icacls $_.FullName /reset *> $null
  Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
}
$tmpKey = Join-Path $env:TEMP ("kencana_deploy_key_{0}.pem" -f (Get-Date -Format 'yyyyMMddHHmmssfff'))
Copy-Item -LiteralPath $keySrc -Destination $tmpKey -Force
& icacls $tmpKey /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null

$sshArgs = @('-i', $tmpKey, '-p', $cfg['SSH_PORT'], '-c', 'aes256-gcm@openssh.com',
             '-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=NUL', '-o', 'LogLevel=ERROR',
             '-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=15', '-o', 'ServerAliveCountMax=4')

function Invoke-Rsh([string]$Command) {
  & ssh @sshArgs $Target $Command
  if ($LASTEXITCODE -ne 0) { throw "Perintah SSH gagal (exit $LASTEXITCODE): $Command" }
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

# -- 3. Daftar release + release yang aktif sekarang -------------------------
Write-Host "== Release website di server ==" -ForegroundColor Cyan
$rawList = & ssh @sshArgs $Target "ls -dt $HomeDir/releases/*/ 2>/dev/null | head -20"
if ($LASTEXITCODE -ne 0) {
  throw "SSH gagal (exit $LASTEXITCODE). Cek SSH_HOST / SSH_PORT / SSH_USERNAME / SSH_KEY_PATH di .env.deploy.local."
}
$releases = @()
foreach ($line in $rawList) {
  $t = "$line".Trim()
  if ($t -eq '') { continue }
  $releases += (($t.TrimEnd('/') -split '/')[-1])
}
if ($releases.Count -eq 0) {
  throw "Tidak ada folder release di $HomeDir/releases - belum pernah deploy lewat symlink release?"
}

$activeRaw = (& ssh @sshArgs $Target "readlink -f $HomeDir/nuxt-web/.output 2>/dev/null")
$active = ''
if ($activeRaw) { $active = ("$activeRaw".Trim().TrimEnd('/') -split '/')[-1] }

for ($i = 0; $i -lt $releases.Count; $i++) {
  $mark = '  '
  if ($releases[$i] -eq $active) { $mark = '* ' }
  Write-Host ("  {0}[{1}] {2}" -f $mark, $i, $releases[$i])
}
$activeLabel = '(tidak diketahui)'
if ($active) { $activeLabel = $active }
Write-Host "`n  Aktif sekarang: $activeLabel" -ForegroundColor DarkGray

if ($List) {
  Remove-TempKey $tmpKey
  Write-Host "`n(-List: tidak ada yang diubah)" -ForegroundColor Yellow
  exit 0
}

# -- 4. Tentukan release tujuan ---------------------------------------------
$relTarget = ''
if ($To) {
  if ($releases -notcontains $To) { throw "Release '$To' tidak ada di daftar di atas. Jalankan -List untuk melihatnya." }
  $relTarget = $To
} else {
  $idx = [array]::IndexOf($releases, $active)
  if ($idx -lt 0) { throw "Release aktif tidak diketahui (symlink ~/nuxt-web/.output belum ada?). Pakai -To <timestamp> dari daftar." }
  $newIdx = $idx + $Back
  if ($newIdx -ge $releases.Count) {
    throw "Tidak bisa mundur $Back langkah: tidak ada release lebih lama (yang tersimpan hanya $($releases.Count))."
  }
  $relTarget = $releases[$newIdx]
}
if ($relTarget -eq $active) { throw "Release tujuan sama dengan yang aktif sekarang ($active)." }

Write-Host "`n== Rollback: $active  ->  $relTarget ==" -ForegroundColor Cyan

# -- 5. Pindahkan symlink + restart Passenger -------------------------------
Invoke-Rsh "ln -sfn $HomeDir/releases/$relTarget $HomeDir/nuxt-web/.output && touch $HomeDir/nuxt-web/tmp/restart.txt && echo SYMLINK_OK"

$afterRaw = (& ssh @sshArgs $Target "readlink -f $HomeDir/nuxt-web/.output 2>/dev/null")
$after = ("$afterRaw".Trim().TrimEnd('/') -split '/')[-1]
if ($after -ne $relTarget) { throw "Verifikasi gagal: symlink sekarang menunjuk ke '$after', bukan '$relTarget'." }
Write-Host "  Symlink aktif sekarang: $after" -ForegroundColor Green

# -- 6. Purge cache Cloudflare (opsional) -----------------------------------
if ($NoPurge) {
  Write-Host "  Purge Cloudflare dilewati (-NoPurge)" -ForegroundColor Yellow
} elseif ($cfg['CLOUDFLARE_ZONE_ID'] -and $cfg['CLOUDFLARE_API_TOKEN']) {
  $uri = "https://api.cloudflare.com/client/v4/zones/$($cfg['CLOUDFLARE_ZONE_ID'])/purge_cache"
  try {
    $resp = Invoke-WebRequest -Uri $uri -Method Post -UseBasicParsing -ContentType 'application/json' `
      -Headers @{ Authorization = "Bearer $($cfg['CLOUDFLARE_API_TOKEN'])" } `
      -Body '{"purge_everything":true}'
    Write-Host "  Cloudflare HTTP $($resp.StatusCode) - cache dibersihkan" -ForegroundColor Green
  } catch {
    Write-Host "  (!) Gagal purge Cloudflare: $($_.Exception.Message)" -ForegroundColor Yellow
  }
} else {
  Write-Host "  Purge Cloudflare dilewati (CLOUDFLARE_ZONE_ID/CLOUDFLARE_API_TOKEN kosong)" -ForegroundColor Yellow
}

# Salinan key di %TEMP%: ACL-nya read-only -> /reset dulu, lalu hapus (dicoba beberapa kali)
Remove-TempKey $tmpKey

Write-Host "`nRollback selesai. Cek https://kencanaindonesia.co.id dengan Ctrl+Shift+R (hard reload)." -ForegroundColor Green
Write-Host "Mau balik ke versi sebelumnya lagi: jalankan  .\rollback.ps1 -To $active" -ForegroundColor DarkGray

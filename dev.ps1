#!/usr/bin/env pwsh
# ─────────────────────────────────────────────────────────────
# 🚀 KENCANA LOCAL DEV LAUNCHER
# Jalankan: klik kanan → "Run with PowerShell"
#           atau di terminal: .\dev.ps1
# ─────────────────────────────────────────────────────────────

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  🏗️  KENCANA INDONESIA — Local Dev Server" -ForegroundColor Cyan  
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$websiteDir = Join-Path $PSScriptRoot "frontend\website"

# Cek apakah node_modules ada
if (-not (Test-Path (Join-Path $websiteDir "node_modules"))) {
  Write-Host "📦 node_modules belum ada, install dulu..." -ForegroundColor Yellow
  Set-Location $websiteDir
  npm install
}

Write-Host "✅ Membuka browser di http://localhost:3000" -ForegroundColor Green
Write-Host "🔄 Hot-reload aktif — setiap simpan file langsung update!" -ForegroundColor Green
Write-Host ""
Write-Host "⏹️  Tekan Ctrl+C untuk stop server" -ForegroundColor Gray
Write-Host ""

# Buka browser setelah 4 detik (tunggu server ready)
Start-Job -ScriptBlock {
  Start-Sleep 4
  Start-Process "http://localhost:3000"
} | Out-Null

# Jalankan Nuxt dev server
Set-Location $websiteDir
npm run dev
